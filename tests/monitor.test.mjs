import catalog from '../data/catalog.json' with {type:'json'};
import {destinationFor} from '../src/offers.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import {mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {monitor,publicSummary} from '../scripts/monitor.mjs';
import {extract,centuryPosts,indexes,latest} from '../scripts/monitor-sources.mjs';
import {verifyInvite,makeChecker} from '../scripts/monitor-health.mjs';
import {run} from '../scripts/operations.mjs';
import community from '../data/community.json' with {type:'json'};
import {articles} from '../src/network.mjs';

const day=86400000,expiry=Date.parse(community.expiresAt),now=expiry-30*day;
const welcome={code:community.invite.split('/').at(-1),guild:{id:'1482491421155000524',name:'SLG NEXUS'},
  channel:{id:'1585876786212773918',name:'welcome'},expires_at:community.expiresAt};
const iso=n=>new Date(now+n*day).toISOString();
const temp=()=>mkdtemp(path.join(os.tmpdir(),'coupon-monitor-'));
const source='https://www.centurygames.com/kingshot-event-preview/';
const wp=[{date_gmt:'2026-12-24T00:00:00',link:source,content:{rendered:
  '<p>Gift Code: MOCK_CODE </p><p>Event Schedule UTC 12/24/2026 00:00:00 – 12/26/2026 23:59:59</p>'}}];
const site='https://couponcountdown.com',page=site+'/ko/community/';
const articlePaths=['/sea/news/update/20260101/123_456.html','/na/news/official/20260101/123_456.html',
  '/news/an-event','/en/news/mtg-arena/spring','/en/article/2314/','/news/summer-season','/news/222-update'];
const article='<html><title>Test</title><p>'+('Only the official announcement. '.repeat(10))+'</p><p>Event news.</p></html>';
function mock(mode={}){
 return async (url,opts)=>{
   assert.equal(opts.method,'GET');assert.equal(opts.redirect,'manual');assert.equal(opts.credentials,'omit');
   const ok=text=>new Response(text);
   if(url.startsWith('http://'))return new Response(null,{status:301,headers:{location:site+'/'}});
   if(url===site+'/')return ok('<html><title>Home</title>'+catalog.items.map(g=>{
     const d=destinationFor(g,'',now,'en');
     if(!d.url)return '';
     if(['catalog','info'].includes(d.linkType))return '<article data-slug="'+g.slug+'" data-destination="'+d.url+'" data-type="'+d.linkType+'" data-stop="'+(d.externalUntil||'')+'"></article>';
     return '<a rel="sponsored" data-game="'+g.slug+'" data-outbound="'+d.provider+'" '+(d.linkType==='regional'?'data-market-url':'href')+'="'+d.url+'">Game</a>';
   }).join('')+'</html>');
   if(url===site+'/robots.txt')return ok('User-agent: *\nSitemap: '+site+'/sitemap.xml');
   if(url===site+'/sitemap.xml')return ok('<urlset><url><loc>'+page+'</loc></url></urlset>');
   if(url===page)return ok('<html><title>Community</title><link rel="canonical" href="'+page+'"><h1>Join</h1><a data-invite="'+community.invite+'" data-expires="'+community.expiresAt+'"></a><a href="'+community.fallback+'"></a></html>');
   if(url.startsWith('https://discord.com/'))return ok(JSON.stringify({...welcome,inviter:{name:'do-not-store@example.test'}}));
   if(url.startsWith('https://www.centurygames.com/'))return mode.broken?new Response(null,{status:503}):ok(JSON.stringify(wp));
   const i=indexes.findIndex(([,base])=>url===base);
   if(i>=0)return ok('<a href="'+articlePaths[i]+'">News</a>');
   return ok(article);
 };
}
test('official article parsing separates UTC schedules, referral parameters, unrelated HTML and coupon tokens',()=>{
 const [coupon,event]=centuryPosts(JSON.stringify(wp));
 assert.equal(coupon.code,'MOCK_CODE');
 assert.equal(coupon.status,'unconfirmed');assert.equal(coupon.end,null);assert.equal(coupon.scope,'unknown');
 assert.equal(event.end,'2026-12-26T23:59:59Z');
 assert.equal(extract('kingshot',source,'<script>Gift code: PRIVATE</script> https://store.centurygames.com/?code=NOT_A_GIFT').length,0);
 assert.equal(extract('kingshot',source,'UTC 02/30/2026 00:00:00 to 03/05/2026 00:00:00').length,0);
 assert.throws(()=>extract('kingshot','https://example.org/',article));
 for(const bad of ['https://example.org/news/an-event','//example.org/news/an-event','/news/safe?x=unsafe','/news/../news/hidden']){
  assert.throws(()=>latest('<a href="'+bad+'">Read</a>',indexes[2]));
 }
});
test('public welcome must match guild, channel, code and expiry, with an early and a seven-day warning',()=>{
 assert.equal(verifyInvite(welcome,community,now).warning,null);
 assert.equal(verifyInvite(welcome,community,expiry-8*day).warning,'INVITE_RENEW_8D');
 assert.equal(verifyInvite(welcome,community,expiry-7*day).warning,'INVITE_RENEW_7D');
 assert.throws(()=>verifyInvite(welcome,community,expiry),/INVITE_EXPIRED/);
 for(const changed of [{channel:{...welcome.channel,name:'general'}},{code:'wrong'},{guild:{...welcome.guild,id:'1'}},{expires_at:iso(1)}]){
   assert.throws(()=>verifyInvite({...welcome,...changed},community,now));
 }
});
test('transient errors retry twice. Long backoff, invalid target or redirects terminate without following URLs',async()=>{
 let calls=0;const checks=[],sleeps=[];
 const check=makeChecker({checks,sleep:async n=>sleeps.push(n),fetcher:async()=>{
   calls++;
   if(calls<3)return new Response(null,{status:429,headers:{'retry-after':'2'}});
   if(calls===3)return new Response('OK');
   if(calls===4)return new Response(null,{status:429,headers:{'retry-after':'180'}});
   return new Response(null,{status:302,headers:{location:'https://example.org/'}});
 }});
 assert.equal(await check('site.root',site+'/',r=>r.body),'OK');
 assert.deepEqual(sleeps,[2000,2000]);
 await check('site.root',site+'/',()=>{});
 await check('site.root',site+'/',()=>{});
 await check('site.root','https://example.org/',()=>{});
 assert.equal(calls,5);assert.deepEqual(checks.map(x=>x.code),['OK','HTTP_429','HTTP_302','TARGET_BLOCKED']);
});
test('local independent review, dedupe across fresh runners, failure preservation, STOP and backup recovery',async()=>{
 const storage=await temp(),mode={},opts={storage,now,includeArchive:true,preview:true,fetcher:mock(mode),sleep:async()=>{}};
 const first=await monitor(opts);
 assert.equal(first.status.input,first.observations.length);
 assert.ok(first.status.input>=131);assert.equal(first.observations.filter(x=>x.origin==='monitor-archive').length,76);
 assert.equal(first.status.guides,articles.length);assert.equal(first.failures,0);assert.equal(first.sent,0);
 assert.ok(first.newCandidates>0);assert.ok(first.newItems>0);assert.ok(first.queue.every(x=>x.send===false));
 assert.doesNotMatch(JSON.stringify(first),/do-not-store/);
 const fresh=await temp(),cache=await readFile(path.join(storage,'monitor-hashes.json'),'utf8');
 assert.doesNotMatch(cache,/MOCK_CODE|https|@|coupon|event/);
 await writeFile(path.join(fresh,'monitor-hashes.json'),cache);
 const hosted=await monitor({...opts,storage:fresh});
 assert.equal(hosted.newItems,0);assert.equal(hosted.newCandidates,0);
 assert.doesNotMatch(JSON.stringify(publicSummary(hosted)),/MOCK_CODE|https|@/);
 mode.broken=true;
 const failed=await monitor(opts);
 assert.ok(failed.blocked);assert.equal(failed.alerts.length,1);
 assert.equal(failed.checks.find(x=>x.key==='feed.century').attempts,3);
 assert.equal(failed.candidates.find(c=>c.code==='MOCK_CODE').observed,false);
 assert.equal((await monitor(opts)).alerts.length,0);
 mode.broken=false;
 const recovered=await monitor(opts);
 assert.equal(recovered.recovered,1);assert.equal(recovered.newCandidates,0);
 await writeFile(path.join(storage,'monitor.json'),'{corrupt');
 assert.equal((await monitor(opts)).restored,true);
 await writeFile(path.join(storage,'STOP'),'');
 await assert.rejects(monitor(opts),/OPERATOR_STOP/);
 await writeFile(path.join(fresh,'monitor.lock'),'');
 await assert.rejects(monitor({...opts,storage:fresh}),/ALREADY_RUNNING/);
});
test('approval made between runs retains regional restrictions and code expiry removes future alerts',async()=>{
 const storage=await temp(),decisions=path.join(storage,'decisions.json');
 const draft={slug:'kingshot',code:'MOCK_ONLY',scope:'checked',servers:['Asia'],countries:['KR'],source,
   evidence:'official-announcement',decision:'approved',start:iso(-2),checkedAt:iso(-1),end:iso(3)};
 await writeFile(decisions,JSON.stringify([draft]));
 const opts={storage,decisions,now,subscriptions:['kingshot']};
 const result=await run(opts);
 const item=result.queue.find(x=>x.kind==='coupon_new'&&x.subject===draft.code);
 assert.ok(item&&item.send===false);assert.deepEqual(item.servers,['Asia']);assert.deepEqual(item.countries,['KR']);
 assert.equal((await run(opts)).status.newItems,0);
 assert.ok(!(await run({...opts,now:Date.parse(draft.end)})).queue.some(x=>x.subject===draft.code));
});
test('hosted workflow stays read-only, public and default-branch only. No runner state or token export',async()=>{
 const script=await readFile(new URL('../.github/workflows/monitor-review.yml',import.meta.url),'utf8');
 assert.match(script,/cron: '23 4 \* \* \*'/);assert.match(script,/workflow_dispatch:/);
 assert.match(script,/contents: read/);assert.match(script,/github\.event\.repository\.private == false/);
 assert.match(script,/refs\/heads\/main/);assert.match(script,/CC_MONITOR_PAUSED/);
 assert.doesNotMatch(script,/secrets\.|upload-artifact|git push|write-all|contents: write|pull_request|pages: write/);
 assert.equal((script.match(/monitor-hashes\.json/g)||[]).length,2);
});
