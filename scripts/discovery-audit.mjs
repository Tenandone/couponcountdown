// Read-only audit of the Pages checkout. Network targets are fixed first-party
// documents, never URLs supplied by a sitemap, a link or a redirect.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import catalog from '../data/catalog.json' with {type:'json'};
import {localeOrder} from '../src/locales.mjs';
import {destinationFor} from '../src/offers.mjs';

const origin='https://couponcountdown.com';
const core=['kingshot','genshin-impact','honkai-star-rail','zenless-zone-zero','last-war-survival','nikke','tiles-survive','wuthering-waves'];
const focus=new Set(core.flatMap(s=>localeOrder.map(l=>'/'+l+'/games/'+s+'/')));
const products=new Set(catalog.items.map(g=>g.slug));
const paths=new Set(catalog.items.flatMap(g=>localeOrder.map(l=>'/'+l+'/games/'+g.slug+'/')));
const published=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const safeRead=(read,file)=>{try{return read(file);}catch{return '';}};
const withoutScripts=html=>html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
const attr=(tag,name)=>tag?.match(new RegExp('\\s'+name+'\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27|([^\\s>]+))','i'))?.slice(1).find(v=>v!==undefined)?.replaceAll('&amp;','&');
const blocked=value=>/(?:^|[\s,:])(noindex|none|nofollow)(?:[\s,;]|$)/i.test(value||'');

function sitemap(xml){
 const clean=xml.replace(/<!--[\s\S]*?-->/g,'');
 const rows=[...clean.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)];
 const urls=new Set();
 let errors=Number(!/<urlset\b/i.test(clean)||!/<\/urlset>\s*$/i.test(clean)||!rows.length||
   rows.length!==(clean.match(/<url\b/gi)||[]).length||rows.length!==(clean.match(/<loc\b/gi)||[]).length);
 for(const [,row] of rows){
   const loc=row.match(/<loc>\s*([^<\s]+)\s*<\/loc>/i)?.[1]??'';
   const pathname=loc.slice(origin.length);
   // Accept only the static directory routes emitted by this site.
   if(!loc.startsWith(origin)||!/^\/(?:[a-z0-9-]+\/)*$/.test(pathname)||urls.has(pathname)){errors++;continue;}
   urls.add(pathname);
 }
 return {urls,errors};
}

function robots(text){
 const groups=[],maps=new Set();
 let group=null;
 const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).map(s=>s.split('#')[0].trim()).filter(Boolean);
 for(const line of lines){
   const [,field,value]=line.match(/^([\w-]+)\s*:\s*(.*)$/)||[];
   switch(field?.toLowerCase()){
    case 'sitemap': maps.add(value);break;
    case 'user-agent':
     if(!group||group.rules.length){group={agents:[],rules:[]};groups.push(group);}
     group.agents.push(value.toLowerCase());break;
    case 'allow':
    case 'disallow':
     if(group&&value){
       const literal=value.replace(/\$$/,'').split('*').map(part=>part.replace(/[.*+?^{}()|[\]\\]/g,'\\$&')).join('.*');
       group.rules.push({allow:field.toLowerCase()==='allow',size:value.length,pattern:new RegExp('^'+literal+(value.endsWith('$')?'$':''))});
     }
   }
 }
 const fallback=groups.filter(g=>g.agents.includes('*'));
 const rules=['googlebot','bingbot'].map(agent=>{
   const targeted=groups.filter(g=>g.agents.includes(agent));
   return (targeted.length?targeted:fallback).flatMap(g=>g.rules).sort((a,b)=>b.size-a.size||Number(b.allow)-Number(a.allow));
 });
 return {
  invalid:!fallback.length||!maps.has(origin+'/sitemap.xml')||!maps.has(origin+'/sitemap-topups.xml'),
  denied:path=>rules.some(set=>set.find(r=>r.pattern.test(path))?.allow===false),
  signature:lines.map(l=>l.replace(/\s*:\s*/,': ')).join('\n')
 };
}

export function pageSignals(html,pathname,robotsHeader=''){
 const head=withoutScripts(html.split(/<\/head>/i,1)[0]);
 const canonicals=(head.match(/<link\b[^>]*>/gi)||[]).filter(tag=>attr(tag,'rel')?.toLowerCase().split(/\s+/).includes('canonical'));
 const hidden=(head.match(/<meta\b[^>]*>/gi)||[]).some(tag=>/^(robots|googlebot|bingbot)$/i.test(attr(tag,'name'))&&blocked(attr(tag,'content')));
 const heading=html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi)||[];
 const main=focus.has(pathname);
 return {
   canonical:canonicals.length===1&&attr(canonicals[0],'href')===origin+pathname,
   indexable:!hidden&&!blocked(robotsHeader),
   core:!main||(
     attr(head.match(/<html\b[^>]*>/i)?.[0],'lang')?.toLowerCase()===pathname.split('/')[1]&&
     /<title\b[^>]*>\s*[^<\s]/i.test(head)&&heading.length===1&&
     /<section\b[^>]*\bid=["']buyer-notes["']/i.test(html)&&
     (head.match(/<meta\b[^>]*>/gi)||[]).some(tag=>attr(tag,'name')==='description'&&attr(tag,'content')?.trim())
   )
 };
}

// An affiliate label alone cannot prove the destination. Compare every action
// (including related cards) with its policy and require the owning game's CTA.
export function productSignals(html,pathname,now=Date.now()){
 const [,locale,,owner]=pathname.split('/');
 const expected=destinationFor(owner,'',now,locale);
 let errors=0,actions=0,own=0;
 for(const [tag] of withoutScripts(html).matchAll(/<a\b[^>]*>/gi)){
   const href=attr(tag,'href'),provider=attr(tag,'data-outbound'),discovery=attr(tag,'data-discovery'),gate=attr(tag,'data-market-url');
   if(!provider&&!discovery&&!gate&&!/(?:buffhub|lootbar)\./i.test(href||''))continue;
   const slug=attr(tag,'data-game'),kind=attr(tag,'data-link-type'),related=attr(tag,'data-position')==='related';
   const d=slug===owner?expected:products.has(slug)?destinationFor(slug,'',now,locale):null;
   const regional=kind==='regional',browse=kind==='catalog';
   actions++;
   if(!d?.url||kind!==d.linkType||(!related&&slug!==owner)||
     (regional?(href!==undefined||gate!==d.url||attr(tag,'data-excluded')!==d.excluded.join(',')):(href!==d.url||gate!==undefined))||
     (browse?(discovery!=='lootbar'||provider!==undefined):(provider!==d.provider||discovery!==undefined))||
     !attr(tag,'rel')?.split(/\s+/).includes('sponsored')){errors++;continue;}
   if(!related&&slug===owner)own++;
 }
 if(expected.url&&!own)errors++;
 return {actions,errors};
}

export function statsSignals(stats,now=Date.now()){
 const age=now-Date.parse(stats?.updatedAt),limit=stats?.staleAfterHours;
 const invalid=stats?.source!=='GA4'||stats.metric!=='page_view'||!Number.isFinite(age)||age< -300_000||
   !Number.isFinite(limit)||limit<=0||!Number.isSafeInteger(stats.totalPageViews)||stats.totalPageViews<0;
 return {ga4SnapshotInvalid:Number(invalid),ga4SnapshotStale:Number(!invalid&&age>limit*3600_000),
   ga4SnapshotAgeHours:invalid?-1:Math.max(0,Math.floor(age/3600_000))};
}

export function publishedDiscovery({read=published,now=Date.now()}={}){
 const main=sitemap(safeRead(read,'sitemap.xml')),special=sitemap(safeRead(read,'sitemap-topups.xml'));
 const policy=robots(safeRead(read,'robots.txt'));
 let stats=null;
 try{stats=JSON.parse(safeRead(read,'data/stats.json'));}catch{ /* distinguish unavailable from stale */ }
 const counts={discoveryCritical:0,mappedDocuments:main.urls.size,discoveryMapErrors:main.errors+special.errors+Number(!main.urls.has('/')),
  discoveryRobotsErrors:Number(policy.invalid),discoveryMissing:0,canonicalErrors:0,indexingBlocks:0,coreDocuments:0,
  corePageErrors:0,productDocuments:0,productActions:0,productLinkErrors:0,...statsSignals(stats,now)};
 for(const path of focus)if(!special.urls.has(path))counts.discoveryMapErrors++;
 for(const path of special.urls)if(!focus.has(path)||!main.urls.has(path))counts.discoveryMapErrors++;
 for(const path of paths)if(!main.urls.has(path))counts.discoveryMapErrors++;
 for(const path of main.urls){
   if(policy.denied(path))counts.discoveryRobotsErrors++;
   const html=safeRead(read,path.slice(1)+'index.html');
   if(!html){counts.discoveryMissing++;continue;}
   const signals=pageSignals(html,path);
   if(!signals.canonical)counts.canonicalErrors++;
   if(!signals.indexable)counts.indexingBlocks++;
   if(focus.has(path)){
     counts.coreDocuments++;
     if(!signals.core)counts.corePageErrors++;
   }
   if(paths.has(path)){
     const links=productSignals(html,path,now);
     counts.productDocuments++;
     counts.productActions+=links.actions;
     counts.productLinkErrors+=links.errors;
   }
 }
 counts.discoveryCritical=counts.discoveryMapErrors+counts.discoveryRobotsErrors+counts.discoveryMissing+
   counts.canonicalErrors+counts.indexingBlocks+counts.corePageErrors+counts.productLinkErrors;
 return counts;
}

// Four different games and locales a day. Each 16-day cycle covers 64 pairs.
export function dailyPaths(now=Date.now()){
 const day=Math.floor((now+9*3600_000)/86_400_000)%16;
 return ['/robots.txt','/sitemap-topups.xml',...Array.from({length:4},(_,j)=>{
   const l=localeOrder[(day+j+(day>=8?4:0))%8];
   return '/'+l+'/games/'+core[(day+2*j)%8]+'/';
 })];
}

async function loadPublic(path,fetcher){
 if(path!=='/robots.txt'&&path!=='/sitemap-topups.xml'&&!focus.has(path))throw Error('TARGET_BLOCKED');
 const response=await fetcher(origin+path,{method:'GET',credentials:'omit',redirect:'manual',cache:'no-store',
   signal:AbortSignal.timeout(8000),headers:{'User-Agent':'CouponCountdownMonitor/1.0 (+https://couponcountdown.com/en/about/)'}});
 if(response.status!==200){await response.body?.cancel();throw Error('UNAVAILABLE');}
 let bytes=0,text='';
 const decoder=new TextDecoder();
 for await(const chunk of response.body||[]){
   bytes+=chunk.byteLength;
   if(bytes>512_000)throw Error('TOO_LARGE');
   text+=decoder.decode(chunk,{stream:true});
 }
 return {text:text+decoder.decode(),header:response.headers.get('x-robots-tag')};
}

export async function liveDiscovery({read=published,now=Date.now(),fetcher=fetch,stop=()=>false}={}){
 const counts={liveDiscoveryChecks:0,liveDiscoveryUnavailable:0,liveRobotsDrift:0,liveTopupsDrift:0,liveCoreDrift:0};
 for(const path of dailyPaths(now)){
   if(await stop())throw Error('OPERATOR_STOP');
   counts.liveDiscoveryChecks++;
   let result;
   try{result=await loadPublic(path,fetcher);}
   catch{counts.liveDiscoveryUnavailable++;continue;}
   const {text,header}=result;
   if(path==='/robots.txt'){
     const live=robots(text);
     counts.liveRobotsDrift=Number(live.invalid||live.signature!==robots(safeRead(read,'robots.txt')).signature);
   }else if(path==='/sitemap-topups.xml'){
     const live=sitemap(text);
     counts.liveTopupsDrift=Number(live.errors>0||live.urls.size!==focus.size||[...focus].some(p=>!live.urls.has(p)));
   }else{
     const signals=pageSignals(text,path,header);
     if(!signals.canonical||!signals.indexable||!signals.core||productSignals(text,path,now).errors)counts.liveCoreDrift++;
   }
 }
 return counts;
}

// Hosted logs contain numbers only. A deployment in progress or a transient
// network failure is a signal to recheck, not evidence of a broken checkout.
export async function discoveryAudit(options={}){
 const now=options.now??Date.now();
 const counts=publishedDiscovery({...options,now});
 if(options.online)Object.assign(counts,await liveDiscovery({...options,now}));
 return {counts};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const {counts}=await discoveryAudit({online:process.argv.includes('--online')});
 console.log(JSON.stringify(counts));
 if(counts.discoveryCritical)process.exitCode=1;
}
