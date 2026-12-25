import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {scheduledAudit,cadence,compareExport,recordObservations,inspect,runAudit,manualChange,servedTargets} from '../scripts/ten-review.mjs';
import catalog from '../data/catalog.json' with {type:'json'};
import policy from '../data/offers.json' with {type:'json'};
import deals from '../data/deals.json' with {type:'json'};
import {pendingReviews} from '../scripts/monitor.mjs';

const now=Date.parse('2026-12-26T12:00:00+09:00');
const slug='afk-journey',game=catalog.items.find(g=>g.slug===slug);
const feed={source:catalog.source,observedAt:new Date(now).toISOString(),items:[{slug,url:game.url}]};
function folder(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cc-ten-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));return dir;
}
test('one daily trigger also runs each Monday and first of month on Korea time',()=>{
 assert.deepEqual(cadence(now),{daily:true,weekly:false,monthly:false});
 assert.deepEqual(cadence(Date.parse('2027-01-31T15:00:00Z')),{daily:true,weekly:true,monthly:true});
 assert.throws(()=>cadence(now,'bad'));
 const state=inspect({period:'all',now});
 assert.equal(state.rows.length,238);
 assert.equal(state.markets.length,Object.keys(deals.countryReferences).length);
 assert.ok(state.markets.every(r=>r.individual+r.catalog+r.blocked===238));
 assert.equal(state.revenuePriority,null);
 assert.equal(state.counts.tenCritical,0,JSON.stringify(state.rows.filter(r=>r.alerts.length).map(r=>[r.slug,r.alerts])));
 assert.equal(state.baseline.length,0);
 const after=Date.parse('2027-03-01T00:00:00+09:00');
 assert.ok(pendingReviews(after)>pendingReviews(now));
 assert.equal(inspect({now:after}).rows.find(r=>r.slug===slug).url,game.url);
 assert.throws(()=>inspect({now,period:'all',settled:[{slug,status:'clicked',amount:1,currency:'USD'}]}),/BAD_SETTLEMENT/);
});
test('snapshot deltas stay candidates, partial input and later failures preserve prior success',()=>{
 const first=compareExport(feed,now);
 assert.equal(first.length,1);
 assert.equal(first[0].approved,false);
 const active=recordObservations(first);
 const second=compareExport({...feed,observedAt:new Date(now+1000).toISOString(),complete:true,
   items:[{slug,url:'changed',name:'changed',httpStatus:503,finalUrl:'removed',sale:false,serviceEnded:true,
    contractEnded:true,referralRetained:false,excluded:['KR']},{slug:'new-product'}]},now+1000);
 for(const flag of ['source-url','name','temporary-http','tracking-or-product','stopped-candidate','referral-lost','territory','service-ended','contract-ended'])
   assert.ok(second[0].checks.includes(flag),flag);
 assert.deepEqual(second[1].checks,['new-candidate']);
 assert.ok(second.slice(2).every(e=>e.checks[0]==='not-in-snapshot'));
 const next=recordObservations(second,active);
 assert.equal(next[slug].lastMatch,active[slug].lastMatch);
 assert.equal(next[slug].failures,1);
 assert.deepEqual(recordObservations(first,next),next);
 assert.throws(()=>compareExport({...feed,source:'https://example.org'},now));
 assert.throws(()=>compareExport({...feed,items:[...feed.items,...feed.items]},now));
});
test('served anchor check rejects misrouted, prohibited and unlabeled targets without requests',()=>{
 const one='<a data-game="kingshot" rel="sponsored" href="https://buffhub.com/top-up/kingshot.html?aff_short=kingshot" data-outbound="buffhub">KS</a>';
 assert.equal(servedTargets(one,now).issues.length,0);
 const entry='pubgcoins',original=policy.products[entry];
 try{
   const serviceCutoffAt='2027-01-15T00:00:00+09:00';
   policy.products[entry]={...original,serviceCutoffAt};
   const compact='<article data-type="catalog" data-slug="'+entry+'" data-destination="'+catalog.source+'" data-stop="'+serviceCutoffAt+'"></article>';
   const future=Date.parse('2027-03-01T00:00:00+09:00');
   assert.equal(servedTargets(one+compact,future).issues.length,0);
   assert.ok(servedTargets(one+compact.replace('data-stop','other'),future).issues.length);
 }finally{policy.products[entry]=original;}
 for(const html of [one.replace('sponsored',''),one.replace('aff_short','changed'),one.replace('kingshot','whiteout-survival'),one.replace('buffhub.com','wrong.example')])
  assert.ok(servedTargets(html,now).issues.length);
});
test('manual evidence checks require one fresh record, cannot alter A eligibility, holds, or external expiry',()=>{
 const {revision}=inspect({now}).rows.find(r=>r.slug===slug);
 const p=policy.products[slug];
 const req={slug,revision,action:'approve',url:game.url,finalUrl:game.url,heading:game.name,
   source:game.url.replace('/shop/ten',''),checkedAt:new Date(now-1000).toISOString()};
 const next=manualChange(p,req,slug,now);
 assert.equal(next.grade,'B');
 assert.equal(next.productStatus,p.productStatus);
 assert.equal(next.commissionStatus,p.commissionStatus);
 for(const patch of [{slug:'kingshot'},{slug:'whiteout-survival'},{slug:'pubg'},{heading:'another game'},
   {revision:null},{checkedAt:'2025-09-19T00:00:00Z'},{finalUrl:game.url+'/'},{extra:true}])
  assert.throws(()=>manualChange(p,{...req,...patch},patch.slug||slug,now));
 assert.throws(()=>manualChange(p,[req],slug,now));
 const held=manualChange(p,{slug,action:'hold',revision},slug,now);
 assert.ok(held.manualHold);
 assert.throws(()=>manualChange(held,req,slug,now));
 const current=policy.products[slug];
 try{
  policy.products[slug]={...p,contractExpiresAt:'2026-12-25T00:00:00Z'};
  const {revision}=inspect({now}).rows.find(r=>r.slug===slug);
  assert.throws(()=>manualChange(policy.products[slug],{...req,revision},slug,now),/EXPIRED_EXTERNAL/);
 }finally{policy.products[slug]=current;}
});
test('scan failures are private, audited and never replace a valid snapshot',t=>{
 const storage=folder(t);
 const counts=runAudit({storage,now,period:'all'}).counts;
 assert.ok(Object.values(counts).every(Number.isInteger));
 const before=fs.readFileSync(path.join(storage,'ten-state.json'),'utf8');
 assert.throws(()=>runAudit({storage,now,feed:path.join(storage,'invalid')}));
 assert.equal(fs.readFileSync(path.join(storage,'ten-state.json'),'utf8'),before);
 assert.match(fs.readFileSync(path.join(storage,'ten-failures.ndjson'),'utf8'),/CHECK_INPUT/);
 assert.throws(()=>runAudit({storage:'./data',now}),/USE_PRIVATE_PATH/);
});
test('isolated copy CLI makes a single auditable hold and exact guarded restoration',t=>{
 const root=folder(t),copy=path.join(root,'copy'),storage=path.join(root,'audit');
 for(const name of ['scripts','src','data'])fs.cpSync(name,path.join(copy,name),{recursive:true});
 const read=()=>JSON.parse(fs.readFileSync(path.join(copy,'data','offers.json'),'utf8'));
 const before=read(),req=path.join(root,'request.json');
 function submit(row,ok){
  fs.writeFileSync(req,JSON.stringify(row));
  const res=spawnSync(process.execPath,['scripts/ten-review.mjs','--storage',storage,'--request',req,'--confirm',slug],{cwd:copy,encoding:'utf8'});
  assert.equal(res.status,ok?0:1,res.stderr);
  return ok?JSON.parse(res.stdout):null;
 }
 const {revision}=inspect({now}).rows.find(r=>r.slug===slug);
 const hold={slug,action:'hold',revision};
 const receipt=submit(hold,true);
 assert.ok(read().products[slug].manualHold);
 submit(hold,false);
 submit({slug,action:'restore',receipt:receipt.receipt,revision:receipt.revision},true);
 assert.deepEqual(read(),before);
 assert.equal(fs.readFileSync(path.join(storage,'ten-history.ndjson'),'utf8').match(/"status":"applied"/g).length,2);
 const approve=submit({slug,action:'approve',revision,source:game.url.replace('/shop/ten',''),url:game.url,
    finalUrl:game.url,heading:game.name,checkedAt:new Date(Date.now()-1000).toISOString()},true);
 assert.equal(read().products[slug].manualProof.heading,game.name);
 submit({slug,action:'restore',receipt:approve.receipt,revision:approve.revision},true);
 assert.deepEqual(read(),before);
});

test('weekly checks query only two official XML indexes and stop at first restriction without touching prior files',async t=>{
 const storage=folder(t),requests=[];
 let blocked=false;
 const fetcher=async(url,opts)=>{
  assert.match(url,/^https:\/\/www\.lootbar\.com\/sitemap-(?:cdkey-)?ko\.xml$/);
  assert.equal(opts.redirect,'manual');assert.equal(opts.credentials,'omit');
  requests.push(url);
  return blocked?new Response('slow down',{status:429}):new Response('<urlset><url><loc>https://www.lootbar.com/ko/top-up/afk-journey</loc></url></urlset>');
 };
 await scheduledAudit({storage,now,fetcher});
 assert.equal(requests.length,0);
 const first=await scheduledAudit({storage,now,fetcher,period:'weekly'});
 assert.equal(first.counts.tenFeedAttached,1);
 assert.equal(requests.length,2);
 const prior=fs.readFileSync(path.join(storage,'ten-index.json'),'utf8');
 blocked=true;
 const second=await scheduledAudit({storage,now:now+1000,fetcher,period:'weekly'});
 assert.equal(requests.length,3);
 assert.equal(second.counts.tenIndexFailure,1);
 assert.equal(fs.readFileSync(path.join(storage,'ten-index.json'),'utf8'),prior);
 assert.match(fs.readFileSync(path.join(storage,'ten-failures.ndjson'),'utf8'),/INDEX_HTTP_429/);
});
