import {scheduledAudit} from './ten-review.mjs';
import {growthReview} from './growth-review.mjs';
import {discoveryAudit} from './discovery-audit.mjs';
import offerPolicy from '../data/offers.json' with {type:'json'};
export function pendingReviews(now=Date.now(),policy=offerPolicy){
 return Object.values(policy.products).filter(o=>!o.manualHold&&(['listed','restricted'].includes(o.state)||o.grade==='B')&&
  !(Date.parse(o.nextReviewAt)>now+7*86400000)).length;
}
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {parseArgs} from 'node:util';
import {fileURLToPath} from 'node:url';
import {run} from './operations.mjs';
import {articles} from '../src/network.mjs';
import {collect} from './monitor-sources.mjs';
import {health,makeChecker} from './monitor-health.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const hash=value=>createHash('sha256').update(value).digest('hex');
const readable=async file=>{try{await fs.access(file);return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}};
async function atomic(file,object){
 const temp=file+'.'+process.pid+'.tmp';
 await fs.writeFile(temp,JSON.stringify(object,null,2)+'\n',{mode:0o600,flag:'wx'});
 await fs.rename(temp,file);
}
async function previous(folder){
 for(const key of ['monitor.json','monitor.previous.json']){
   const file=path.join(folder,key);
   if(!await readable(file))continue;
   try{
     const prior=JSON.parse(await fs.readFile(file,'utf8'));
     if(prior.version===1&&Array.isArray(prior.candidates)&&Array.isArray(prior.checks))return {prior,key};
   }catch{ /* try the prior snapshot */ }
 }
 if(await readable(path.join(folder,'monitor.json')))throw Error('SNAPSHOT_INVALID');
 return {prior:null,key:null};
}
async function fingerprints(file){
 if(!await readable(file))return {seen:[],issues:[]};
 const data=JSON.parse(await fs.readFile(file,'utf8'));
 for(const key of ['seen','issues']){
   if(!Array.isArray(data[key])||data[key].length>4096||data[key].some(x=>typeof x!=='string'||!/^[a-f0-9]{64}$/.test(x)))throw Error('BAD_CACHE');
 }
 return data;
}
// Persist only hashes across hosted runners. Public CI never uploads the review snapshot.
export function changes(checks,queue,candidates,history){
 const seen=new Set(history.seen),old=new Set(history.issues),issues=[],alerts=[];
 for(const entry of checks.filter(item=>item.state!=='ok')){
   const id=hash(entry.key+'|'+entry.code);
   issues.push(id);
   if(!old.has(id))alerts.push({kind:'operator_alert',key:entry.key,code:entry.code,send:false});
 }
 const recovered=history.issues.filter(id=>!issues.includes(id)).length;
 function count(list,type){
   let n=0;
   for(const entry of list){
     const id=hash(type+'|'+entry.key);
     if(!seen.has(id))n++;
     seen.delete(id);seen.add(id);
   }
   return n;
 }
 const newItems=count(queue,'alert'),newCandidates=count(candidates,'candidate');
 return {alerts,recovered,newItems,newCandidates,cache:{seen:[...seen].slice(-4096),issues}};
}
export function mergeCandidates(incoming,previous,rows,calendar,now){
 const at=new Date(now).toISOString(),records=new Map();
 for(const old of previous){
   if(old.key&&Date.parse(old.checkedAt)>=now-90*86400000)records.set(old.key,{...old,observed:false,send:false});
 }
 for(const item of incoming){
   const prior=records.get(item.key);
   records.set(item.key,{...item,firstSeenAt:prior?.firstSeenAt||at,checkedAt:at,observed:true});
 }
 const list=[];
 for(const item of records.values()){
   if(item.kind==='coupon'){
     const row=rows.find(r=>r.key===item.slug+'|'+item.code.toUpperCase());
     item.linkedStatus=row?.status||null;
     if(row?.review&&row.status!=='unconfirmed')continue;
   }else if(item.kind==='event'){
     if(calendar.some(e=>e.slug===item.slug&&e.source===item.source&&Date.parse(e.start)===Date.parse(item.start)&&Date.parse(e.end)===Date.parse(item.end)))continue;
   }else continue;
   item.status=item.end&&Date.parse(item.end)<=now?'expired':'unconfirmed';
   list.push(item);
 }
 return list;
}
export async function monitor({storage,now=Date.now(),fetcher,sleep,includeArchive=false,preview=false,decisions,feed}){
 const target=path.resolve(storage);
 const inside=p=>{const rel=path.relative(root,p);return !rel||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel));};
 if(inside(target))throw Error('USE_PRIVATE_PATH');
 await fs.mkdir(target,{recursive:true,mode:0o700});
 if(inside(await fs.realpath(target)))throw Error('USE_PRIVATE_PATH');
 const file=name=>path.join(target,name);
 const stop=()=>readable(file('STOP'));
 if(await stop())throw Error('OPERATOR_STOP');
 const lock=await fs.open(file('monitor.lock'),'wx',0o600).catch(e=>{if(e.code==='EEXIST')throw Error('ALREADY_RUNNING');throw e;});
 try{
   const {prior,key}=await previous(target);
   const history=await fingerprints(file('monitor-hashes.json'));
   const checks=[];
   const check=makeChecker({checks,fetcher,sleep,stop});
   const site=await health(check,now);
   const incoming=await collect(check,{includeArchive});
   if(await stop())throw Error('OPERATOR_STOP');
   // An all-guides preview is editorial only. It has no registered recipients or send path.
   const out=await run({storage:target,now,feed,decisions,subscriptions:preview?articles:[]});
   if(await stop())throw Error('OPERATOR_STOP');
   const candidates=mergeCandidates(incoming,prior?.candidates||[],out.rows,out.calendar,now);
   const unresolved=candidates.filter(x=>x.status==='unconfirmed'&&x.observed);
   const {cache,...diff}=changes(checks,out.queue,unresolved,history);
   const failures=checks.filter(x=>x.state==='failed').length;
   const warnings=checks.filter(x=>x.state==='warning').length;
   const result={version:1,...out,at:out.status.at,site,checks,failures,warnings,candidates,observed:incoming.length,
     alreadyScheduled:incoming.filter(x=>x.kind==='event'&&!candidates.some(item=>item.key===x.key)).length,...diff,sent:0,blocked:failures+warnings>0,preview,
     restored:key==='monitor.previous.json'};
   if(key==='monitor.json')await atomic(file('monitor.previous.json'),prior);
   await atomic(file('monitor.json'),result);
   await atomic(file('monitor-hashes.json'),cache);
   await fs.appendFile(file('monitor.ndjson'),JSON.stringify({at:result.at,failures,warnings,
     newItems:result.newItems,newCandidates:result.newCandidates,alerts:diff.alerts,recovered:diff.recovered})+'\n',{mode:0o600});
   return result;
 }catch(error){
   const reason=['OPERATOR_STOP','SNAPSHOT_INVALID','BAD_CACHE','FEED_NOT_AUTHORIZED','REVIEW_EVIDENCE_REQUIRED'].includes(error.message)?error.message:'CHECK_INPUT';
   await fs.appendFile(file('monitor.ndjson'),JSON.stringify({at:new Date(now).toISOString(),error:reason})+'\n',{mode:0o600});
   throw Error(reason);
 }finally{
   await lock.close();
   await fs.unlink(file('monitor.lock'));
 }
}
export function publicSummary(result){
 // Category names and integer counters only. No invitation, coupon, game, URL or private output.
 const {checks,status,failures,warnings,observed,newCandidates,newItems,recovered}=result;
 const groups={site:0,discord:0,feed:0};
 for(const row of checks)if(row.state!=='ok')groups[row.key.split('.')[0]]++;
 return {checks:checks.length,failures,warnings,...groups,recovered,
   input:status.input,unique:status.unique,duplicates:status.duplicates,...status.counts,
   observations:observed,newCandidates,newItems,sent:0};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 try{
   const {values}=parseArgs({options:{storage:{type:'string'},preview:{type:'boolean'},'include-archive':{type:'boolean'},
     feed:{type:'string'},decisions:{type:'string'}}});
   if(!values.storage)throw Error('USE_PRIVATE_PATH');
   const result=await monitor({...values,includeArchive:values['include-archive']});
   const {counts:watch}=growthReview(Date.now(),result.site.mappedDigest);
   const {counts:ten}=await scheduledAudit({storage:values.storage});
   const {counts:discovery}=await discoveryAudit({online:true,stop:()=>readable(path.join(values.storage,'STOP'))});
   const counts={...publicSummary(result),reviewDue:pendingReviews(),...watch,...ten,...discovery};
   console.log(JSON.stringify(counts));
   if(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_STEP_SUMMARY){
     await fs.appendFile(process.env.GITHUB_STEP_SUMMARY,'## Coupon Countdown · review only\n\n| Category | Count |\n|---|---:|\n'+
      Object.entries(counts).map(([k,v])=>'| '+k+' | '+v+' |').join('\n')+'\n');
   }
   if(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_OUTPUT)await fs.appendFile(process.env.GITHUB_OUTPUT,'hashes_ready=true\n');
   if(ten.tenCritical||watch.sitemapDrift||watch.trackingErrors||watch.staleListings||watch.missingNotes||watch.expiredPromotions){
     console.error('::error::Check referral integrity, locale evidence, promotions and served sitemap.');process.exitCode=1;
   }
   if(ten.tenIndexFailure||ten.tenIndexDrift)console.error('::warning::Public index unavailable or changed. Preserve historical records and review candidates.');
   if(discovery.discoveryCritical){
     console.error('::error::Check published discovery files, canonical tags and product actions.');process.exitCode=1;
   }
   if(discovery.liveRobotsDrift||discovery.liveTopupsDrift||discovery.liveCoreDrift||discovery.liveDiscoveryUnavailable>1)
     console.error('::warning::Recheck first-party discovery pages after cache and deployment updates.');
   if(discovery.ga4SnapshotInvalid||discovery.ga4SnapshotAgeHours>=24)
     console.error('::warning::Check the GA4 stats snapshot and scheduled collector.');
   if(counts.reviewDue)console.error('::warning::Merchant reviews due within 7 days or overdue. Review evidence separately.');
   if(result.blocked){
     console.error('::error::Monitor failed or renewal due. Site '+counts.site+' / Discord '+counts.discord+' / source '+counts.feed);
     process.exitCode=1;
   }
 }catch(error){
   const code=['OPERATOR_STOP','ALREADY_RUNNING','USE_PRIVATE_PATH','BAD_CACHE','SNAPSHOT_INVALID'].includes(error.message)?error.message:'LOCAL_REVIEW_FAILED';
   console.error('::error::'+code);process.exitCode=1;
 }
}
