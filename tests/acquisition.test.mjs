import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {requests,report,seal} from '../scripts/acquisition-report.mjs';
import {acquisitionMap} from '../src/acquisition.mjs';
import slots from '../data/acquisition.json' with {type:'json'};
import apps from '../data/ios-products.json' with {type:'json'};
import {locales} from '../src/locales.mjs';
import catalog from '../data/catalog.json' with {type:'json'};
const read=p=>readFileSync('dist/'+p,'utf8'),domain='https://couponcountdown.com';
const script=read(read('index.html').match(/src="\/(assets\/site\.[0-9a-f]+\.js)"/)[1]);
const path='en/games/genshin-impact/',tags='?utm_source=instagram&utm_medium=organic_social&utm_campaign=cc_us_genshin-impact&utm_content=brief_01';
function view(t,p=path,q=tags,referrer,carry,consent='yes'){
 const w=new JSDOM(read(p+'index.html'),{url:domain+'/'+p+q,runScripts:'outside-only',referrer}).window;
 t.after(()=>w.close());
 w.matchMedia=()=>({matches:false});
 w.localStorage.setItem('cc-consent',JSON.stringify(consent));
 if(carry)w.sessionStorage.setItem('cc-acquisition',carry);
 const d=w.document;
 d.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault();});
 w.eval(script);
 return {w,d,click:s=>d.querySelector(s).click(),store:()=>w.sessionStorage.getItem('cc-acquisition'),
  events:n=>w.dataLayer.filter(x=>x[0]==='event'&&x[1]===n).map(x=>x[2])};
}
test('new clickers are distinct across partners within non-overlapping first-session windows',()=>{
 const q=requests(Date.parse('2026-12-26T00:10:00Z'));
 const prefix=['total','foreign','partners','newPartners'];
 for(const key of prefix){
   assert.deepEqual(q[key+'Previous7'].dateRanges,[{startDate:'2026-12-12',endDate:'2026-12-18'}]);
   assert.deepEqual(q[key+'7'].dateRanges,[{startDate:'2026-12-19',endDate:'2026-12-25'}]);
 }
 for(const [suffix,len] of [['Previous7',7],['7',7],['28',28],['90',90]]){
   const body=q['newPartners'+suffix],filters=body.dimensionFilter.andGroup.expressions;
   assert.deepEqual(body.dimensions,[]);
   assert.deepEqual(body.metrics,[{name:'totalUsers'}]);
   assert.deepEqual(filters[1].filter.inListFilter.values,['lootbar_click','buffhub_click']);
   assert.equal(filters[2].filter.fieldName,'firstSessionDate');
   const dates=filters[2].filter.inListFilter.values;
   assert.equal(new Set(dates).size,len);
   assert.equal(dates.at(0),body.dateRanges[0].startDate.replaceAll('-',''));
   assert.equal(dates.at(-1),body.dateRanges[0].endDate.replaceAll('-',''));
 }
});
test('country breakdown is independent of campaign totals and optional reports can fail safely',async()=>{
 const now=Date.parse('2026-12-26T00:10:00Z'),q=requests(now);
 const result=await report('test',now,async(url,{body})=>{
   if(body===JSON.stringify(q.newPartnersPrevious7))throw Error('optional');
   if(body===JSON.stringify(q.campaignCountries)){
     const row=(country,content)=>({
       dimensionValues:['x','organic_social','cc_us_kingshot',content,country,'buffhub_click'].map(value=>({value})),
       metricValues:[{value:'2'},{value:'1'}]
     });
     return {rows:[row('JP','x_01'),row('JP','bad@content'),row('not-a-country','x_01')]};
   }
   return {rows:[]};
 });
 assert.deepEqual(result.missing,['newPartnersPrevious7']);
 assert.deepEqual(result.rows.campaigns,[]);
 assert.deepEqual(result.rows.campaignCountries,[{sessionManualSource:'x',sessionManualMedium:'organic_social',
   sessionManualCampaignName:'cc_us_kingshot',sessionManualAdContent:'x_01',countryId:'JP',eventName:'buffhub_click',eventCount:2,totalUsers:1}]);
});
test('approved slots are exact and all destinations exist',()=>{
 const slotsMap=acquisitionMap(slots,catalog.items,locales);
 assert.ok(Object.keys(slotsMap).length>=175);
 for(const [id,route] of Object.entries(slotsMap)){
  const [,,l,g]=route.split('/');
  assert.ok(script.includes('"'+id+'":"'+route+'"'));
  assert.ok(read(l+'/games/'+g+'/index.html').includes('href="'+domain+'/'+l+'/games/'+g+'/"'));
 }
 assert.throws(()=>acquisitionMap({channels:slots.channels,entries:{'mail@host':slots.entries.brief_01}},catalog.items,locales));
});
test('consent and a language change preserve acquisition, not extra tracking on merchant hrefs',t=>{
 const f=view(t);f.click('[data-language=ko]');
 const g=view(t,'ko/games/genshin-impact/','',domain+'/'+path,f.store());
 const selector='a[data-outbound="lootbar"][data-position="detail_top"]';
 assert.ok(!g.d.querySelector(selector).href.includes('utm_'));
 g.click(selector);
 const outbound=g.events('outbound_recharge_click');
 assert.equal(outbound.length,1);
 const e=outbound[0];
 assert.equal(e.language,'ko');assert.equal(e.campaign,'cc_us_genshin-impact');
 assert.equal(e.cc_content,'brief_01');assert.equal(e.cc_source,'instagram');
 assert.equal(e.campaign_market,'US');assert.equal(e.landing_path,'/'+path);
 assert.equal(e.click_context,'detail');assert.equal(e.provider,'lootbar');
 assert.ok(Object.keys(e).length<=25);
 g.click('[data-consent=no]');g.click(selector);
 assert.equal(g.store(),null);assert.equal(g.events('outbound_recharge_click').length,1);
});
test('reject duplicate tags, unregistered landings, untrusted origins and tampered storage',t=>{
 for(const [p,q] of [[path,tags+'&utm_content=evil'],[path,tags.replace('instagram','reddit')],['ja/games/genshin-impact/',tags],[path,tags.replace('brief_01','x%40email.example')]]){
  const f=view(t,p,q,'https://perplexity.ai.example.org/');
  assert.equal(f.store(),null);assert.ok(!JSON.stringify(f.w.dataLayer).includes('email.example'));
 }
 const f=view(t,path,'',undefined,JSON.stringify([Date.now(),'google','organic','cc_us_genshin-impact','brief_01','/'+path]));
 assert.ok(f.events('game_detail_view').every(x=>x.campaign==='none'));
 const g=view(t,path,tags,undefined,null,'no');
 g.click('a[data-outbound=lootbar]');assert.equal(g.w.dataLayer.length,0);assert.equal(g.store(),null);
});
test('AI referrals use a family label and never a conversation path',t=>{
 const f=view(t,path,'?utm_source=chatgpt.com','https://chatgpt.com/c/private-thread');
 f.click('a[data-outbound=lootbar]');assert.equal(f.events('outbound_recharge_click')[0].ai_referral,'chatgpt');
 assert.ok(!JSON.stringify(f.w.dataLayer).includes('private-thread'));
});
test('localized item comparisons have trusted source, distinct items and no commercial assertions',()=>{
 for(const [slug,a] of Object.entries(apps)){
  assert.match(a.source,/^https:\/\/apps\.apple\.com\/us\/app\/[a-z0-9%.-]+\/id\d+$/i);
  assert.equal(new Set(a.examples).size,2);
  for(const l of Object.keys(locales)){
   const h=read(l+'/games/'+slug+'/index.html');
   assert.ok(h.includes('id="item-examples"')&&h.includes(a.source));
  }
 }
});
test('aggregate reporting is host-scoped, encrypted and tolerates partial availability',async()=>{
 const now=Date.parse('2026-12-26T00:10:00Z'),bodies=requests(now);
 assert.deepEqual(bodies.total90.dateRanges,[{startDate:'2026-09-27',endDate:'2026-12-25'}]);
 for(const req of Object.values(bodies))assert.equal(req.dimensionFilter.andGroup.expressions[0].filter.fieldName,'hostName');
 const result=await report('test',now,async(url,{body})=>{
   if(body===JSON.stringify(bodies.foreign90))throw Error('do not record this');
   return {rows:[]};
 });
 assert.deepEqual(result.missing,['foreign90']);
 assert.ok(!JSON.stringify(result).includes('do not record'));
 const message=seal(result);
 assert.equal(message.split('.').length,5);assert.ok(!message.includes('foreign90'));
});

test('Latin American Spanish share attribution survives numeric locale tags',t=>{
 const f=view(t,'es-419/games/kingshot/','?utm_source=share&utm_medium=organic_social&utm_campaign=cc_share&utm_content=copy');
 f.click('a[data-outbound=buffhub]');
 assert.equal(f.events('outbound_recharge_click')[0].campaign,'cc_share');
});
