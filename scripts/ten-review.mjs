// Offline TEN review. Trusted exports are supplied as local files, never opened as links.
// node scripts/ten-review.mjs --storage ../private-review --period all [--feed ...] [--settled ...]
// node scripts/ten-review.mjs --storage ../private-review --request ... --confirm <single-slug>
// The second command changes one policy record only. Rebuild, test and deploy separately.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {createHash,randomUUID} from 'node:crypto';
import catalog from '../data/catalog.json' with {type:'json'};
import source from '../data/lootbar-catalog.raw.json' with {type:'json'};
import policy from '../data/offers.json' with {type:'json'};
import holds from '../data/merchant-holds.json' with {type:'json'};
import deals from '../data/deals.json' with {type:'json'};
import {destinationFor,resolveDestination,matchesReferral,referralStatus} from '../src/offers.mjs';

const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file=path.join(repo,'data','offers.json');
const day=86400000, iso=n=>new Date(n).toISOString();
const king='https://buffhub.com/top-up/kingshot.html?aff_short=kingshot';
const store='https://www.lootbar.com/ko/shop/ten';
const countries=Object.keys(deals.countryReferences);
const lookup=new Map(catalog.items.map(g=>[g.slug,g]));
const fixed=slug=>['whiteout-survival','kingshot'].includes(slug)||Object.hasOwn(holds,slug);
const gradeA=p=>['listed','restricted'].includes(p.state);
const parse=value=>JSON.parse(value.replace(/^\uFEFF/,''));
const serialize=obj=>JSON.stringify(obj,null,2)+'\n';
const fail=(ok,msg='INVALID_RECORD')=>{if(!ok)throw Error(msg);};
const official=g=>g.url.replace('/shop/ten/','/');
const age=(s,now)=>now-Date.parse(s);
const at=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?(Z|[+-]\d\d:\d\d)$/.test(v)&&Number.isFinite(Date.parse(v));
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const fresh=(row,now)=>at(row.checkedAt)&&age(row.checkedAt,now)>=0&&age(row.checkedAt,now)<day*14;
export function cadence(now=Date.now(),period='scheduled'){
 fail(['scheduled','daily','weekly','monthly','all'].includes(period),'BAD_PERIOD');
 const kst=new Date(now+9*3600000);
 return {daily:true,weekly:period==='all'||period==='weekly'||(period==='scheduled'&&kst.getUTCDay()===1),
  monthly:period==='all'||period==='monthly'||(period==='scheduled'&&kst.getUTCDate()===1)};
}
// Validate only the markup already received by the site health check. Never follow its anchors.
export function servedTargets(html,now=Date.now(),locale='en',complete=false){
 const seen=new Set(),issues=[];
 for(const [anchor]of html.matchAll(/<(?:a|article)\b[^>]*>/gi)){
  const a=Object.fromEntries([...anchor.matchAll(/\s([\w-]+)=(?:"([^"]*)"|'([^']*)')/g)]
    .map(([,k,v,w])=>[k,(v??w).replaceAll('&amp;','&')]));
  if(a['data-destination']){
   const slug=a['data-slug'],d=destinationFor(slug,'',now,locale);
   // An expired compact inert record has no href. The same timer must suppress it in the site runtime.
   if(d.linkType==='blocked'&&d.externalUntil&&Date.parse(d.externalUntil)<=now&&a['data-stop']===d.externalUntil){
    const before=destinationFor(slug,'',Date.parse(d.externalUntil)-1,locale);
    if(['info','catalog'].includes(before.linkType)&&a['data-type']===before.linkType&&a['data-destination']===before.url)continue;
   }
   if(!lookup.has(slug)||!['info','catalog'].includes(d.linkType)||a['data-destination']!==d.url||a['data-type']!==d.linkType||
      (d.externalUntil&&a['data-stop']!==d.externalUntil))issues.push(slug||'unknown-card');
   else seen.add(slug);
   continue;
  }
  const slug=a['data-game'],provider=a['data-outbound'],discovery=a['data-discovery'];
  if(!discovery&&!['buffhub','lootbar','purchase','regional','info'].includes(provider)&&!/(?:lootbar|buffhub)\./i.test(a.href||''))continue;
  if(discovery&&!slug&&a.href===store)continue;
  if(!lookup.has(slug)){issues.push('unknown-product');continue;}
  const d=destinationFor(slug,'',now,locale);
  const link=d.linkType==='regional'?a['data-market-url']:a.href;
  const target=d.url;
  if(!target||link!==target||a['data-link-type']&&a['data-link-type']!==d.linkType||
    discovery&&d.linkType!=='catalog'||provider&&provider!==d.linkType&&provider!==(slug==='kingshot'?'buffhub':'lootbar')||
    (d.linkType==='regional'&&!!a.href)||!a.rel?.split(/\s+/).includes('sponsored'))issues.push(slug);
  else seen.add(slug);
 }
 if(!seen.has('kingshot'))issues.push('kingshot');
 if(complete)for(const g of catalog.items)if(!seen.has(g.slug)&&destinationFor(g,'',now,locale).url)issues.push(g.slug);
 return {issues,seen:seen.size};
}
function recordStatus(g,p,destination,now){
 const {slug,url:original}=g;
 const alerts=[];
 if(referralStatus(g)!=='archived-match'||!matchesReferral(g,original))alerts.push('invalid-archive');
 if(slug==='kingshot'&&destination.url!==king)alerts.push('kingshot-route');
 if((slug==='whiteout-survival'||Object.hasOwn(holds,slug)||p.manualHold&&slug!=='kingshot')&&destination.url)alerts.push('hold-leak');
 if(slug!=='kingshot'&&destination.url&&destination.url!==(destination.linkType==='catalog'?store:original))alerts.push('wrong-target');
 if(destination.url&&[p.contractExpiresAt,p.providerExpiresAt,p.serviceCutoffAt].some(t=>t&&(!at(t)||Date.parse(t)<=now)))alerts.push('contract-leak');
 if(slug==='pubg'&&['KR','JP','VN','TW'].some(c=>destinationFor(g,c,now).url))alerts.push('server-leak');
 return {slug,category:g.category,name:g.name,original,publicPage:official(g),revision:hash(p),url:destination.url||null,
   grade:destination.grade,linkType:destination.linkType,reviewStatus:destination.reviewStatus,
   nextReviewAt:destination.nextReviewAt||null,alerts};
}
function snapshotRows(rows){
 fail(Array.isArray(rows)&&rows.length<=5000,'BAD_ROWS');
 const seen=new Set();
 for(const x of rows){
  fail(obj(x)&&typeof x.slug==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x.slug)&&x.slug.length<=128&&!seen.has(x.slug),'BAD_SLUG');
  seen.add(x.slug);
 }
 return seen;
}
const normal=x=>Array.isArray(x)?JSON.stringify([...new Set(x)].sort()):'';
export function compareExport(feed,now=Date.now()){
 // Complete lists can mark missing candidates. A partial list must not imply delisting.
 fail(obj(feed)&&[store,'https://www.lootbar.com/sitemap.xml','https://www.lootbar.com/sitemap-ko.xml'].includes(feed.source)&&at(feed.observedAt)&&Date.parse(feed.observedAt)<=now,'BAD_SOURCE');
 const ids=snapshotRows(feed.items),events=[];
 for(const row of feed.items){
  const {slug}=row,g=lookup.get(slug),p=policy.products[slug],checks=[];
  if(!g)checks.push('new-candidate');
  else{
   if(row.url!==g.url&&row.url!==official(g))checks.push('source-url');
   if(row.category!=null&&row.category!==g.category)checks.push('category');
   if(row.name!=null&&row.name!==g.name)checks.push('name');
   if(row.productId!=null&&row.productId!==p.productId)checks.push('product-id');
   if(row.httpStatus!=null&&row.httpStatus!==200){
    if([404,410].includes(row.httpStatus))checks.push('missing-candidate');
    else checks.push('temporary-http');
   }
   if(row.finalUrl!=null&&!matchesReferral(g,row.finalUrl))checks.push('tracking-or-product');
   if(row.referralRetained===false)checks.push('referral-lost');
   if(row.sale===false||['discontinued','unavailable'].includes(row.productStatus))checks.push('stopped-candidate');
   if(row.serviceEnded===true)checks.push('service-ended');
   if(row.contractEnded===true)checks.push('contract-ended');
   if(['excluded','servers','supportedCountries'].some(k=>row[k]!=null&&(!Array.isArray(row[k])||normal(row[k])!==normal(p[k]||[]))))checks.push('territory');
   if(row.url===official(g)&&!p.indexLanguages?.split('|').includes('ko'))checks.push('listing-candidate');
  }
  events.push({slug,observedAt:feed.observedAt,checks,approved:false});
 }
 if(feed.complete===true)for(const g of catalog.items)if(!ids.has(g.slug))events.push({slug:g.slug,observedAt:feed.observedAt,checks:['not-in-snapshot'],approved:false});
 return events;
}
export function recordObservations(events,last={}){
 const result={...last};
 for(const e of events){
  const old=result[e.slug]||{};
  if(Date.parse(old.attempt)>=Date.parse(e.observedAt))continue;
  result[e.slug]={attempt:e.observedAt,lastMatch:e.checks.length?old.lastMatch||null:e.observedAt,
   failures:e.checks.length?(old.failures||0)+1:0,checks:e.checks};
 }
 return result;
}
function priorities(rows,settled){
 if(!settled)return null;
 snapshotRows(settled);
 // Only aggregated settled commissions in ONE currency, no IDs or order-level data.
 const units=new Set();
 const order=settled.map(r=>{
  fail(lookup.has(r.slug)&&/^[A-Z]{3}$/.test(r.currency)&&r.status==='settled'&&Number.isFinite(r.amount)&&
    Object.keys(r).every(k=>['slug','currency','status','amount'].includes(k)),'BAD_SETTLEMENT');
  units.add(r.currency);return {slug:r.slug,amount:r.amount};
 });
 fail(units.size===1,'MIXED_CURRENCY');
 const queue=new Set(rows.filter(r=>r.reviewStatus!=='current'||r.alerts.length).map(r=>r.slug));
 return order.sort((a,b)=>b.amount-a.amount).filter(r=>queue.has(r.slug)).map(r=>r.slug);
}
export function inspect({now=Date.now(),period='scheduled',feed,settled,prior={}}={}){
 const jobs=cadence(now,period);
 fail(store===source.source&&store===catalog.source&&lookup.size===catalog.items.length&&lookup.size===Object.keys(policy.products).length,'INVENTORY_DRIFT');
 const rows=catalog.items.map(g=>recordStatus(g,policy.products[g.slug],destinationFor(g,'',now),now));
 const baseline=jobs.weekly?compareExport({...source,complete:true},now).filter(x=>x.checks.length):[];
 const events=feed?compareExport(feed,now):[];
 const observations=recordObservations(events,prior.observations);
 const queue=rows.filter(r=>r.alerts.length||r.reviewStatus!=='current'||r.linkType==='catalog'||observations[r.slug]?.checks?.length||
   r.nextReviewAt&&Date.parse(r.nextReviewAt)<=now+7*day).map(r=>r.slug);
 const changes=[];
 const old=new Map((prior.rows||[]).map(r=>[r.slug,r]));
 for(const row of rows){
  const last=old.get(row.slug);
  if(last&&(last.revision!==row.revision||last.url!==row.url||last.linkType!==row.linkType))changes.push({slug:row.slug,
   previous:last.url,current:row.url,from:last.linkType,to:row.linkType,fromRevision:last.revision,toRevision:row.revision});
 }
 const markets=jobs.monthly?countries.map(country=>{
  const actions=catalog.items.map(g=>destinationFor(g,country,now).linkType);
  const n=actions.filter(t=>['purchase','info','regional','buffhub'].includes(t)).length;
  return {country,total:actions.length,individual:n,share:n/actions.length,catalog:actions.filter(t=>t==='catalog').length,
   blocked:actions.filter(t=>t==='blocked').length};
 }):[];
 const stale=jobs.monthly?rows.filter(r=>!fixed(r.slug)&&(!policy.products[r.slug].lastSuccessfulCheckAt||
   age(policy.products[r.slug].lastSuccessfulCheckAt,now)>90*day)).map(r=>r.slug):[];
 const revenuePriority=jobs.monthly?priorities(rows,settled):null;
 const counts={tenItems:rows.length,tenCritical:rows.filter(r=>r.alerts.length).length,tenQueue:queue.length,
   tenWeekly:Number(jobs.weekly),tenBaselineChanges:baseline.length,tenObservationFlags:events.filter(e=>e.checks.length).length,
   tenFeedAttached:Number(!!feed),tenMonthly:Number(jobs.monthly),tenCountries:markets.length,tenOld:stale.length};
 return {schemaVersion:1,at:iso(now),jobs,counts,rows,queue,observations,changes,baseline,events,markets,stale,revenuePriority,
  sourceObservedAt:source.observedAt,feedObservedAt:feed?.observedAt||prior.feedObservedAt||null,
  monthlyAt:jobs.monthly?iso(now):prior.monthlyAt||null};
}

export function manualChange(p,r,confirm,now=Date.now()){
 fail(obj(p)&&obj(r)&&r.slug===confirm&&lookup.has(confirm)&&!fixed(confirm)&&r.revision===hash(p),'INVALID_TARGET');
 const g=lookup.get(confirm);
 const approval=r.action==='approve';
 const keys=['slug','action','revision',...(approval?['checkedAt','url','source','finalUrl','heading']:[])];
 fail(Object.keys(r).length===keys.length&&keys.every(k=>Object.hasOwn(r,k)),'REQUEST_FIELDS');
 if(r.action==='hold'){
   fail(!p.manualHold,'ALREADY_HELD');
   return {...p,manualHold:true,holdReason:'operator-hold',reviewStatus:'manual_review'};
 }
 fail(approval&&!gradeA(p)&&p.state==='review'&&['B','C'].includes(p.grade)&&!p.manualHold&&!p.holdReason,'NOT_APPROVABLE');
 fail(![p.providerExpiresAt,p.contractExpiresAt,p.serviceCutoffAt].some(x=>x!=null&&(!at(x)||Date.parse(x)<=now)),'EXPIRED_EXTERNAL');
 fail(fresh(r,now)&&!(Date.parse(p.lastVerifiedAt)>Date.parse(r.checkedAt))&&r.source===official(g)&&
  r.url===g.url&&referralStatus(g)==='archived-match'&&matchesReferral(g,r.finalUrl)&&
  [g.name,g.renderedVerification?.heading].filter(Boolean).includes(r.heading),'MISSING_PROOF');
 fail(p.productStatus==='unknown'&&p.linkStatus==='previously_verified'&&p.affiliateStatus==='referral_preserved','BLOCKED_RECORD');
 const {slug,url,source,checkedAt,heading}=r;
 const next={...p,grade:'B',gradeReason:'manual',reviewStatus:'current',affiliateStatus:'referral_preserved',
   evidenceAt:checkedAt,evidenceUrl:source,lastVerifiedAt:checkedAt,lastSuccessfulCheckAt:checkedAt,
   lastReviewAttemptAt:checkedAt,reviewFailureCount:0,nextReviewAt:iso(Date.parse(checkedAt)+day*14),
   manualProof:{slug,url,source,checkedAt,heading}};
 return next;
}

const indexes=['/sitemap-ko.xml','/sitemap-cdkey-ko.xml'];
// At most one request per public index. No retries, redirect following, session, product or tracking URLs.
export async function publicIndexes({fetcher=fetch,now=Date.now(),stop=()=>false}={}){
 const items=new Map(),hashes={};
 for(const endpoint of indexes){
  fail(!stop(),'OPERATOR_STOP');
  const response=await fetcher('https://www.lootbar.com'+endpoint,{
   redirect:'manual',credentials:'omit',signal:AbortSignal.timeout(12000),
   headers:{'User-Agent':'CouponCountdownMonitor/1.0 (+https://couponcountdown.com/en/about/)'}});
  if(response.status!==200){await response.body?.cancel();throw Error('INDEX_HTTP_'+response.status);}
  const chunks=[];let size=0;
  for await(const bytes of response.body||[]){
   size+=bytes.length;fail(size<4_000_000,'INDEX_TOO_LARGE');chunks.push(bytes);
  }
  const bytes=Buffer.concat(chunks),xml=bytes.toString('utf8');
  fail(/<urlset\b/i.test(xml)&&/<\/urlset>/i.test(xml)&&!/<(?:html|!DOCTYPE)\b/i.test(xml),'BAD_INDEX');
  hashes[endpoint]=createHash('sha256').update(bytes).digest('hex');
  let matched=0;
  for(const [,url,category,slug]of xml.matchAll(/<loc>\s*(https:\/\/www\.lootbar\.com\/ko\/(top-up|game-key|gift-card)\/([a-z0-9]+(?:-[a-z0-9]+)*))\s*<\/loc>/gi)){
   const candidate={slug,url,category};
   // Multiple category variants must not displace a matching exact product.
   if(!items.has(slug)||lookup.get(slug)?.category===category)items.set(slug,candidate);
   matched++;
  }
  fail(matched>0,'EMPTY_INDEX');
 }
 return {source:'https://www.lootbar.com/sitemap.xml',observedAt:iso(now),complete:true,hashes,items:[...items.values()]};
}
export async function scheduledAudit({storage,period='scheduled',now=Date.now(),fetcher}){
 const dir=privateDir(storage);
 if(!cadence(now,period).weekly)return runAudit({storage,now,period});
 const feed=path.join(dir,'ten-index.json');
 let snapshot;
 try{
  snapshot=await publicIndexes({fetcher,now,stop:()=>fs.existsSync(path.join(dir,'STOP'))});
 }catch(error){
  if(error.message==='OPERATOR_STOP')throw error;
  const reason=/^INDEX_HTTP_\d{3}$/.test(error.message)?error.message:'INDEX_FETCH_FAILED';
  append(path.join(dir,'ten-failures.ndjson'),{at:iso(now),error:reason});
  return runAudit({storage,now,period,indexFailure:reason});
 }
 atomic(feed,snapshot);
 return runAudit({storage,now,period,feed});
}

function privateDir(storage){
 fail(typeof storage==='string'&&!!storage,'USE_PRIVATE_PATH');
 const dir=path.resolve(storage);
 const outside=x=>{const rel=path.relative(repo,x);return path.isAbsolute(rel)||rel==='..'||rel.startsWith('..'+path.sep);};
 fail(outside(dir),'USE_PRIVATE_PATH');
 let anchor=dir;
 while(!fs.existsSync(anchor))anchor=path.dirname(anchor);
 fail(outside(fs.realpathSync(anchor)),'USE_PRIVATE_PATH');
 fs.mkdirSync(dir,{recursive:true,mode:0o700});
 fail(outside(fs.realpathSync(dir))&&!fs.existsSync(path.join(dir,'STOP')),'OPERATOR_STOP');
 return fs.realpathSync(dir);
}
function atomic(name,obj){
 const temp=name+'.'+randomUUID()+'.tmp';
 fs.writeFileSync(temp,serialize(obj),{flag:'wx',mode:0o600,flush:true});
 try{fs.renameSync(temp,name);}finally{fs.rmSync(temp,{force:true});}
}
function read(name){
 const stats=fs.lstatSync(name);
 fail(stats.isFile()&&stats.size<=12_000_000,'BAD_FILE');
 return parse(fs.readFileSync(name,'utf8'));
}
function append(name,record){
 if(fs.existsSync(name))fail(fs.lstatSync(name).isFile()&&fs.statSync(name).nlink===1,'BAD_LOG');
 fs.appendFileSync(name,JSON.stringify(record)+'\n',{mode:0o600,flush:true});
}
export function runAudit({storage,period='scheduled',now=Date.now(),feed,settled,request,confirm,indexFailure=null}){
 const dir=privateDir(storage),local=name=>path.join(dir,name);
 const lock=local('ten.lock'),state=local('ten-state.json'),log=local('ten-history.ndjson');
 const fd=fs.openSync(lock,'wx',0o600);
 let slug;
 try{
  if(request||confirm){
   fail(request&&confirm&&!feed&&!settled&&period==='scheduled','ONE_REQUEST_ONLY');
   const r=read(request);
   fail(obj(r)&&r.slug===confirm&&lookup.has(confirm)&&!fixed(confirm),'INVALID_TARGET');
   slug=confirm;
   const current=read(file),before=current.products[slug];
   fail(before&&hash(current)===hash(policy)&&r.revision===hash(before),'STALE_REQUEST');
   let after;
   if(r.action==='restore'){
     fail(/^[a-f0-9-]{36}$/.test(r.receipt)&&Object.keys(r).length===4,'INVALID_RECEIPT');
     const prior=read(local('ten-'+r.receipt+'.json'));
     fail(prior.id===r.receipt&&prior.slug===slug&&prior.afterRevision===r.revision&&
      prior.beforeRevision===hash(prior.before)&&prior.original===lookup.get(slug).url,'RECEIPT_MISMATCH');
     const entries=fs.readFileSync(log,'utf8').split(/\r?\n/).filter(Boolean).map(parse);
     const change=entries.findLast(row=>row.slug===slug&&row.status==='applied');
     fail(change?.id===prior.id&&change.beforeRevision===prior.beforeRevision&&change.afterRevision===prior.afterRevision,
      'RECEIPT_MISMATCH');
     after=prior.before;
   }else after=manualChange(before,r,slug,now);
   // Check the actual resolver before committing. Never override an independent restriction.
   if(r.action==='approve'){
    const d=resolveDestination(lookup.get(slug),after,'',now);
    fail(d.linkType==='info'&&d.url===r.url&&d.grade==='B','REJECTED_BY_POLICY');
   }
   const id=randomUUID(),at=iso(now),action=r.action;
   const entry={id,at,action,slug,original:lookup.get(slug).url,beforeRevision:r.revision,afterRevision:hash(after)};
   const receipt=local('ten-'+id+'.json');
   atomic(receipt,{...entry,before,after,request:r});
   append(log,{...entry,status:'prepared'});
   current.products[slug]=after;
   fail(hash(read(file))===hash(policy),'STALE_FILE');
   atomic(file,current);
   append(log,{...entry,status:'applied'});
   return {receipt:id,slug,revision:entry.afterRevision,action};
  }
  const prior=fs.existsSync(state)?read(state):{};
  const incoming=feed?read(feed):undefined;
  const data=inspect({now,period,prior,feed:incoming,settled:settled?read(settled):undefined});
  data.indexFailure=indexFailure;
  data.counts.tenIndexFailure=Number(!!indexFailure);
  data.counts.tenIndexDrift=indexes.filter(k=>incoming?.hashes?.[k]&&incoming.hashes[k]!==policy.publicDiscovery.indexSha256[k]).length;
  data.counts.tenOutsideCatalog=data.events.filter(e=>e.checks.includes('new-candidate')).length;
  if(data.jobs.monthly)atomic(local('ten-monthly.json'),{at:data.at,markets:data.markets,
   revenuePriority:data.revenuePriority,stale:data.stale});
  if(data.jobs.weekly)atomic(local('ten-weekly.json'),{at:data.at,baseline:data.baseline,
   feedObservedAt:data.feedObservedAt,events:data.events,queue:data.queue,indexFailure});
  if(fs.existsSync(state))atomic(local('ten-previous.json'),prior);
  append(log,{at:data.at,counts:data.counts,status:'scan',changes:data.changes,events:data.events.filter(e=>e.checks.length)});
  atomic(state,data);
  return {counts:data.counts};
 }catch(e){
  append(local('ten-failures.ndjson'),{at:iso(now),slug,error:/^[A-Z_]+$/.test(e.message)?e.message:'CHECK_INPUT'});
  throw e;
 }finally{fs.closeSync(fd);fs.unlinkSync(lock);}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 try{
  const {values}=parseArgs({options:{official:{type:'boolean'},...Object.fromEntries(['storage','feed','settled','period','request','confirm'].map(name=>[name,{type:'string'}]))}});
  if(values.official)fail(!values.feed&&!values.request&&!values.confirm&&!values.settled&&['weekly','all'].includes(values.period),'BAD_INDEX_OPTIONS');
  const result=values.official?await scheduledAudit(values):runAudit(values);
  console.log(JSON.stringify(result));
  if(result.counts?.tenCritical)process.exitCode=1;
 }catch(e){console.error(/^[A-Z_]+$/.test(e.message)?e.message:'CHECK_INPUT');process.exitCode=1;}
}
