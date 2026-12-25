import {test} from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../data/catalog.json' with {type:'json'};
import book from '../data/deals.json' with {type:'json'};
import policy from '../data/offers.json' with {type:'json'};
import {localeOrder} from '../src/locales.mjs';
import {checkedQuotes,issuerFor,deal} from '../src/deal.mjs';
import {offerFor,matchesReferral} from '../src/offers.mjs';
import {regionPicker} from '../src/network.mjs';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const at=Date.parse('2026-12-25T09:00:00Z');
const shared={slug:'genshin-impact',sku:'SYNTHETIC-TEST',server:'Asia',country:'KR',currency:'KRW',quantity:1,unit:'pack',payment:'card',audience:'standard'};
const official={...shared,capturedAt:'2026-12-25T08:45:00Z',validUntil:'2026-12-25T09:45:00Z',
  sourceDigest:'1'.repeat(64),priceMicros:12000000000,taxMicros:0,feeMicros:0,discountMicros:0,payableMicros:12000000000,code:''};
const lootbar={...official,sourceDigest:'2'.repeat(64),code:'luckup',discountMicros:1000000000,payableMicros:11000000000};
const promotion={...shared,code:'luckup',discountMicros:1000000000,termsDigest:'3'.repeat(64),startsAt:official.capturedAt,endsAt:official.validUntil};
const pair={schemaVersion:1,source:'authorized-export',official,lootbar,promotion};
const approved={approvedForDisplay:true,source:policy.products[shared.slug].source,reviewedAt:'2026-12-25T08:55:00Z',pair};
const permit={name:'luckup',show:true,status:'verified'};
test('current product inventory, issuer-only rules and 8 localized templates never turn a listing into an order',()=>{
 const slugs=catalog.items.map(g=>g.slug);
 const marketCodes=[...regionPicker('ko').matchAll(/<option value="([A-Z]{2})"/g)].map(m=>m[1]);
 assert.deepEqual(Object.keys(book.countryReferences),marketCodes);
 assert.equal(Object.keys(policy.publicDiscovery.indexSha256).length,12);
 assert.deepEqual(checkedQuotes(),[]);
 const known=Object.values(book.issuerRules).flatMap(r=>r.slugs);
 assert.equal(known.length,new Set(known).size);
 assert.ok(known.every(s=>slugs.includes(s)));
 for(const g of catalog.items){
  const o=offerFor(g,'',at),rule=issuerFor(g.slug);
  const texts=new Set();
  for(const l of localeOrder){
   const html=deal(l,g,at);
   assert.equal(html.length>0,Boolean(o.enabled||rule));
   assert.equal(html.includes('data-currencies='),o.enabled);
   assert.doesNotMatch(html,/undefined|null|<a\b|luckup|data-deal-copy|data-deal-offer|data-outbound/i);
   if(rule)assert.ok(html.includes(rule.name)&&new URL(rule.source).protocol==='https:');
   if(html)texts.add(html);
  }
  if(texts.size>0)assert.ok(texts.size>=7);
  for(const code of marketCodes){
   const resolved=offerFor(g,code,at);
   assert.equal(resolved.enabled,o.enabled&&!o.excluded.includes(code));
   if(!resolved.enabled)assert.equal(resolved.url,null);
  }
 }
});
test('prepayment notices, unsupported destinations, non-picker country and unknown slugs fail safely',()=>{
 for(const l of localeOrder){
  assert.match(deal(l,'pubg',at),/deal-warning[\s\S]+PUBG MOBILE/);
  assert.match(deal(l,'wuthering-waves',at),/deal-warning[\s\S]+Midasbuy/);
  for(const slug of ['kingshot','whiteout-survival','__proto__'])assert.equal(deal(l,slug,at),'');
 }
 assert.equal(offerFor('genshin-impact','ZZ',at).enabled,false);
 assert.equal(offerFor('genshin-impact','kr',at).enabled,true);
 const fake={slug:'something-new',url:'https://www.lootbar.com/ko/shop/ten/top-up/something-new',category:'top-up'};
 assert.equal(matchesReferral(fake,fake.url),false);
});
test('synthetic explicit approval and two independent comparable offers, gated by expiry, market, exact code and terms',()=>{
 assert.throws(()=>checkedQuotes([approved],at));
 for(const l of localeOrder){
  const d=deal(l,shared.slug,at,[approved],permit);
  assert.match(d,/hidden data-deal-offer data-country="KR" data-until="2026-12-25T09:45:00Z"/);
  assert.match(d,/data-deal-copy="luckup"/);assert.match(d,/KRW/);assert.match(d,/11[,.  ]?000/);
  assert.doesNotMatch(d,/sourceDigest|termsDigest|SYNTHETIC-TEST.*http/);
  assert.doesNotMatch(deal(l,shared.slug,Date.parse(official.validUntil),[approved],permit),/data-deal-copy/);
  assert.doesNotMatch(deal(l,'honkai-star-rail',at,[approved],permit),/data-deal-copy/);
 }
});
test('do not render expired, inconsistent, unsupported or duplicate public evidence',()=>{
 const badRows=[{approvedForDisplay:false},{source:'https://example.org'},{reviewedAt:'2026-12-25T08:10:00Z'},
   {reviewedAt:'2026-12-25T10:00:00Z'},{email:'not allowed'},{pair:{...pair,promotion:null}},
   ...[{sourceDigest:[lootbar.sourceDigest]},{server:'Global'},{quantity:2},{discountMicros:1},{country:'US'},{payment:'bank'},
   {currency:'USD'},{account:'forbidden'},{sku:'<x>'}].map(v=>({pair:{...pair,lootbar:{...lootbar,...v}}}))];
 for(const diff of badRows){
  const offers=[{...approved,...diff}];
  assert.throws(()=>checkedQuotes(offers,at,permit));
  assert.doesNotMatch(deal('ko',shared.slug,at,offers,permit),/data-deal-copy|data-deal-offer/);
 }
 assert.throws(()=>checkedQuotes([approved,approved],at,permit));
});
test('a validated price without a promotion never creates a discount button',()=>{
 const standard={...approved,pair:{...pair,lootbar:{...official,sourceDigest:lootbar.sourceDigest},promotion:null}};
 const d=deal('ko',shared.slug,at,[standard]);
 assert.match(d,/data-deal-offer/);assert.doesNotMatch(d,/data-deal-copy|luckup/);
});
function fixture(slug,offers=[]){
 const o=offerFor(slug,'',at);
 const html='<html lang="ko"><body data-locale="ko"><section class="product">'+regionPicker('ko')+
 deal('ko',slug,at,offers,permit)+'<a href="/local-test-only" data-outbound="lootbar" data-link-type="purchase" data-next-review="'+o.nextReviewAt+
 '" '+(o.excluded.length?'data-market-url="/local-test-only" ':'')+'data-excluded="'+o.excluded.join(',')+'">조건 확인</a></section></body></html>';
 const dom=new JSDOM(html,{url:'http://localhost/ko/',runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,d=w.document,events=[],copied=[];
 let time=at;
 w.matchMedia=()=>({matches:false});
 w.Date.now=()=>time;
 Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async value=>copied.push(value)}});
 d.addEventListener('cc:analytics',e=>events.push(e.detail));
 w.eval(readFileSync(new URL('../public/site.js',import.meta.url),'utf8'));
 const choose=market=>{const el=d.querySelector('[data-region]');el.value=market;el.dispatchEvent(new w.Event('change'));};
 return {d,choose,events,copied,advance:()=>{time=Date.parse(official.validUntil)},close:()=>w.close()};
}
test('local synthetic checkout example hides wrong markets, rechecks expiry before copying and never transmits code',async()=>{
 const page=fixture(shared.slug,[approved]);
 try{
  const {d,choose,copied,events}=page,button=d.querySelector('[data-deal-copy]'),row=d.querySelector('[data-deal-offer]');
  assert.equal(row.hidden,true);
  choose('JP');assert.equal(row.hidden,true);assert.match(d.querySelector('[data-deal-country]').textContent,/JPY/);
  button.click();assert.deepEqual(copied,[]);
  choose('KR');assert.equal(row.hidden,false);assert.equal(d.querySelector('[data-deal-note]').hidden,true);
  button.click();await new Promise(r=>setImmediate(r));
  assert.deepEqual(copied,['luckup']);assert.equal(events.filter(e=>e.event==='discount_copy').length,1);
  assert.doesNotMatch(JSON.stringify(events),/luckup|SYNTHETIC-TEST/);
  page.advance();button.disabled=false;button.click();assert.equal(row.hidden,true);assert.equal(copied.length,1);
 }finally{page.close()}
});
test('PUBG selected region removes the outbound target and shows the restriction without clicking',()=>{
 const page=fixture('pubg');
 try{
  const {d,choose}=page;
  for(const code of ['KR','JP','VN','TW']){
   choose(code);assert.equal(d.querySelector('[data-deal-blocked]').hidden,false);
   assert.ok(!d.querySelector('[data-outbound][href]'));
  }
  choose('US');assert.ok(d.querySelector('[data-outbound][href]'));
  assert.equal(d.querySelector('[data-deal-blocked]').hidden,true);
 }finally{page.close()}
});
