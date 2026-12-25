import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';
import {validateSettings,publishing} from '../src/publishing.mjs';
import plan from '../data/experiment.json' with {type:'json'};
const js=fs.readFileSync('public/site.js','utf8');
const fixture=(path,consent,variant='B',clock='2026-12-26T00:00:00Z',queued='')=>{
 const dom=new JSDOM(fs.readFileSync('dist/'+path+'index.html','utf8'),{url:'https://couponcountdown.com/'+path,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,d=w.document;
 w.Date.now=()=>Date.parse(clock);w.matchMedia=()=>({matches:false});
 w.IntersectionObserver=class{constructor(f){this.f=f;}observe(target){this.f([{target,isIntersecting:true,intersectionRatio:1}]);}disconnect(){}};
 if(consent)w.localStorage.setItem('cc-consent','"yes"');
 if(queued)Object.assign(d.body.dataset,{experiment:queued,testStart:plan.start,testUntil:plan.until});
 w.localStorage.setItem('cc-'+d.body.dataset.experiment,JSON.stringify(variant));
 d.addEventListener('click',e=>e.preventDefault());
 w.eval(js);
 return {d,w,s:x=>d.querySelector(x),seen:name=>w.dataLayer.filter(a=>a[0]==='event'&&a[1]===name).map(a=>a[2]),close:()=>w.close()};
};
test('root is a consent-aware storefront, never an automatic redirect',()=>{
 const f=fixture('',false);try{
  assert.equal(f.d.querySelectorAll('.store-card').length,238);
  assert.deepEqual(plan.live,[]);
  assert.equal(f.s('link[rel=canonical]').href,'https://couponcountdown.com/');
  assert.equal(f.s('script[src*="gtag"]'),null);assert.equal(f.d.querySelectorAll('[data-language]').length,8);
  f.s('[data-consent=yes]').click();f.s('[data-language=ko]').click();
  assert.equal(f.seen('language_change').length,1);assert.equal(f.w.dataLayer.filter(a=>a[0]==='config').length,1);
  f.s('[data-consent=no]').click();f.s('[data-language=ja]').click();assert.equal(f.seen('language_change').length,1);
 }finally{f.close();}
});
const cases={E01:'ko/',E02:'en/games/genshin-impact/',E03:'ja/',E22:'en/games/kingshot/',E37:'ru/games/honkai-star-rail/',E38:'en/',E39:'ko/top-up/',E40:'ja/games/nikke/',E41:'ko/games/sword-of-justice/'};
for(const [id,path] of Object.entries(cases))test('Consent, stable selection, dimensions and expiry '+id,()=>{
 const f=fixture(path,false,'B',undefined,id);
 try{
  assert.equal(f.seen('experiment_view').length,0);assert.equal(f.w.dataLayer.length,0);
  f.s('[data-consent=yes]').click();f.s('[data-consent=yes]').click();
  assert.deepEqual(f.seen('experiment_view').map(x=>x.experiment_id+'_'+x.variant).join(','),id+'_B');
  if(path.includes('/games/'))assert.equal(f.seen('game_detail_view').length,1);
  if(id==='E40')assert.equal(f.seen('topup_product_view').length,1);
  if(id==='E22')assert.equal(f.seen('topup_product_view')[0].provider,'buffhub');
  if(id==='E38')assert.equal(f.s('[data-pick]').dataset.pick,'sword-of-justice');
  if(id==='E39')assert.equal(f.s('#choose-game').nextElementSibling.id,'compare');
 }finally{f.close();}
 const g=fixture(path,true,'A','2027-01-23T00:00:00Z',id);
 try{assert.equal(g.seen('experiment_view').length,0);}finally{g.close();}
});
test('new calculator never transmits amounts, filters aliases locally and invalidates stale comparisons',()=>{
 const f=fixture('ko/top-up/',true);
 try{
  const set=(el,v,type='input')=>{el.value=v;el.dispatchEvent(new f.w.Event(type,{bubbles:true}));};
  set(f.s('[data-region]'),'KR','change');assert.equal(f.s('[data-currency]').value,'KRW');
  [...f.d.querySelectorAll('[data-compare] input')].forEach((el,i)=>set(el,['72345','20','4750','10'][i]));
  assert.match(f.s('[data-difference]').value,/B < A.*KRW/);
  set(f.s('[data-compare] input'),'');assert.equal(f.s('[data-difference]').value,'—');
  set(f.s('[data-offer-search]'),'genshin');assert.equal(f.d.querySelectorAll('[data-offer-list]:not([hidden])').length,1);
  assert.ok(!JSON.stringify(f.w.dataLayer).includes('72345'));assert.equal(f.seen('purchase').length,0);
 }finally{f.close();}
});
test('a blocked country has no dealer link or discount and a known currency is not a quote',()=>{
 const f=fixture('ko/games/pubg/',true);
 try{
  const region=f.s('[data-region]');region.value='KR';region.dispatchEvent(new f.w.Event('change'));
  assert.equal(f.s('[data-deal-blocked]').hidden,false);assert.match(f.s('[data-deal-country]').textContent,/KRW/);
  assert.equal(f.s('#offers [data-outbound][href]'),null);assert.equal(f.s('[data-deal-copy]'),null);
  assert.equal(f.seen('country_change')[0].account_market,'KR');
 }finally{f.close();}
});
test('operator controls accept only constrained SEO, campaign and publisher values',()=>{
 for(const conf of [{publisher:'ca-pub-x'},{placement:'popunder'},{seo:{'../':{title:'x',description:'y'}}},{seo:{'ko/':{title:'<img>',description:'x'}}}])assert.throws(()=>validateSettings(plan,{...publishing,...conf}));
 assert.throws(()=>validateSettings({...plan,live:['E34']}));
 assert.throws(()=>validateSettings({...plan,until:plan.start}));
 assert.ok(!fs.existsSync('dist/ads.txt')||publishing.publisher);
});

test('a review warning starts a week before the review date and rejects missing dates',async()=>{
 const {pendingReviews}=await import('../scripts/monitor.mjs');
 const p={products:{ok:{state:'listed',nextReviewAt:'2027-01-07T00:00:00+09:00'},other:{state:'review'},blocked:{state:'unsupported'},missing:{state:'restricted'}}};
 assert.equal(pendingReviews(Date.parse('2026-12-30T23:59:59+09:00'),p),1);
 assert.equal(pendingReviews(Date.parse('2026-12-31T00:00:00+09:00'),p),2);
});

test('unit notes require an explicit action, stay product-specific and are excluded from events',()=>{
 const f=fixture('en/games/last-z-survival-shooter/',true);
 try{
  const key='cc-units-v1:last-z-survival-shooter';
  f.s('[data-currency]').value='USD';
  const inputs=[...f.d.querySelectorAll('[data-compare] input')];
  const put=(n,value)=>{inputs[n].value=value;inputs[n].dispatchEvent(new f.w.Event('input',{bubbles:true}));};
  ['130.71','500','500.1','2000'].forEach((v,i)=>put(i,v));assert.equal(f.w.localStorage.getItem(key),null);
  f.s('[data-keep]').click();assert.equal(JSON.parse(f.w.localStorage.getItem(key)).currency,'USD');
  put(0,'100');f.s('[data-recall]').click();assert.equal(inputs[0].value,'130.71');
  assert.ok(!JSON.stringify(f.w.dataLayer).includes('130.71'));assert.equal(f.s('.product a[data-outbound]').dataset.linkType,'info');assert.ok(!f.s('.product a[data-outbound]').href.includes('130.71'));
 }finally{f.close();}
});
