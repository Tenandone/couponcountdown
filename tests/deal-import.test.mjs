import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm,rmdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {JSDOM} from 'jsdom';
import {importReview,prepareReview} from '../scripts/deal-import.mjs';
import {cardBenefits,checkedQuotes,deal} from '../src/deal.mjs';
import {localeOrder} from '../src/locales.mjs';
import policy from '../data/offers.json' with {type:'json'};
import book from '../data/deals.json' with {type:'json'};

// Synthetic, non-published values only. The nominal coupon is larger than net savings.
const now=Date.parse('2026-12-25T08:20:00Z');
const data={slug:'genshin-impact',sku:'LOCAL-QA',country:'KR',server:'Asia',currency:'KRW',quantity:1,unit:'pack',payment:'card',audience:'new'};
const official={...data,capturedAt:'2026-12-25T08:00:00Z',validUntil:'2026-12-25T09:00:00Z',
 sourceDigest:'a'.repeat(64),priceMicros:10000000000,taxMicros:500000000,feeMicros:0,discountMicros:0,payableMicros:10500000000,code:''};
const lootbar={...official,sourceDigest:'b'.repeat(64),feeMicros:800000000,discountMicros:1000000000,payableMicros:10300000000,code:'luckup'};
const promotion={...data,code:'luckup',termsDigest:'c'.repeat(64),startsAt:official.capturedAt,endsAt:official.validUntil,discountMicros:1000000000};
const pair={schemaVersion:1,source:'authorized-export',official,lootbar,promotion};
const record={source:policy.products[data.slug].source,pair,approvedForDisplay:true,reviewedAt:'2026-12-25T08:10:00Z'};
const input={schemaVersion:1,provider:'lootbar',publicationPermission:'approved',promoCode:{name:'luckup',show:true,status:'verified'},verifiedQuotes:[record]};
const render=(i,l='ko',time=now)=>cardBenefits(l,data.slug,time,i.verifiedQuotes,i.promoCode);

test('cards use net, not face discount, and remain hidden until market and time eligibility in all locales',()=>{
 const bundle=prepareReview(input,now);
 assert.equal(bundle.deals.verifiedQuotes.length,1);
 assert.deepEqual(bundle.offers.products,policy.products);assert.deepEqual(bundle.deals.issuerRules,book.issuerRules);
 for(const l of localeOrder){
  const html=render(input,l);
  const row=JSDOM.fragment(html).firstElementChild;
  assert.ok(row.hidden);assert.equal(row.dataset.verifiedMarket,'KR');
  assert.equal(row.dataset.start,record.reviewedAt);assert.equal(row.dataset.end,lootbar.validUntil);
  assert.match(row.querySelector('strong').textContent,/200/);
  assert.doesNotMatch(html,/1[,. ]?000|sourceDigest|termsDigest|href=|<a\b/);
  assert.match(row.textContent,/KRW/);assert.match(row.textContent,/Asia/);
 }
 assert.equal(render(input,'en',Date.parse(lootbar.validUntil)),'');
 assert.equal(render(input,'en',Date.parse(record.reviewedAt)-1),'');
 assert.equal(render(input,'zz'),'');
 assert.equal(cardBenefits('ko','kingshot',now,[record],input.promoCode),'');
});

test('nonpositive net discounts, shorter official validity, concealed precision and conflicting markets are withheld',()=>{
 for(const change of [
   q=>{q.lootbar.feeMicros=1000000000;q.lootbar.payableMicros=10500000000;},
   q=>{q.lootbar.feeMicros=1500000000;q.lootbar.payableMicros=11000000000;},
   q=>{q.official.validUntil='2026-12-25T08:59:59Z';},
   q=>{q.official.taxMicros++;q.official.priceMicros--;},
   q=>{q.lootbar.country='US';},q=>{q.promotion.audience='standard';},
   q=>{q.lootbar.server='Europe';},q=>{q.lootbar.payment='carrier';},
   q=>{q.promotion.endsAt='2026-12-25T08:25:00Z';},
   q=>{for(const r of [q.official,q.lootbar,q.promotion])r.sku='ACCOUNT-123456789';}
 ]){
  const bad=structuredClone(input);change(bad.verifiedQuotes[0].pair);
  assert.throws(()=>prepareReview(bad,now));assert.equal(render(bad),'');
  assert.doesNotMatch(deal('ko',data.slug,now,bad.verifiedQuotes,bad.promoCode),/data-deal-offer|luckup/);
 }
 const plain=structuredClone(input);
 plain.promoCode={name:'luckup',show:false,status:'unverified'};
 plain.verifiedQuotes[0].pair.lootbar={...official,sourceDigest:lootbar.sourceDigest};
 plain.verifiedQuotes[0].pair.promotion=null;
 assert.equal(prepareReview(plain,now).offers.promoCode.show,false);
 assert.equal(render(plain),'');
 assert.throws(()=>checkedQuotes([record],NaN,input.promoCode));
});
test('unreviewed, unrelated, conflicting or personal data cannot enter the operator bundle',()=>{
 for(const change of [
   i=>{i.publicationPermission='no';},i=>{i.provider='buffhub';},i=>{i.promoCode.show=false;},
   i=>{i.verifiedQuotes[0].source='https://example.invalid/';},i=>{i.verifiedQuotes[0].approvedForDisplay=false;},
   i=>{i.verifiedQuotes.push(record);},i=>{i.verifiedQuotes[0].pair.lootbar.email='forbidden';},
   i=>{i.verifiedQuotes[0].reviewedAt='2026-12-25T07:00:00Z';},i=>{i.customer='forbidden';}
 ]){
  const bad=structuredClone(input);change(bad);assert.throws(()=>prepareReview(bad,now));
 }
 assert.throws(()=>prepareReview(input,Date.parse(lootbar.validUntil)));
});

test('offline import creates only a new review file outside the repo and never writes operational data',async t=>{
 const folder=await mkdtemp(join(tmpdir(),'cc-local-quote-'));
 const source=join(folder,'input.json'),dest=join(folder,'output.review.json');
 t.after(async()=>{await rm(source,{force:true});await rm(dest,{force:true});await rmdir(folder);});
 await writeFile(source,JSON.stringify(input));
 const result=await importReview(source,dest,now);
 assert.equal(result.published,false);assert.equal(result.sourceAuthenticated,false);assert.equal(result.rows,1);
 assert.deepEqual(JSON.parse(await readFile(dest,'utf8')),prepareReview(input,now));
 await assert.rejects(importReview(source,dest,now));
 await assert.rejects(importReview(source,'data/blocked.review.json',now));
 await assert.rejects(importReview('https://example.invalid/offer.json',dest,now));
 await assert.rejects(importReview(source,join(folder,'unsafe.json'),now));
});
