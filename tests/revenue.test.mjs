import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildReport,audienceColumns,orderColumns} from '../scripts/revenue.mjs';
import {createHash} from 'node:crypto';

const keys=['2026-12','couponcountdown.com','KR','ko','genshin-impact','detail_hero','E02_A','USD'];
const metrics=[...keys,1000,20,25,3000000,1000000,2000000,'yes'];
const order=[...keys,'lootbar','a'.repeat(32),'approved',5000000];
const pack=(header,...rows)=>'\ufeff'+[header,...rows].map(a=>a.join(',')).join('\r\n')+'\r\n';
const audience=pack(audienceColumns,metrics);
const ledger=(...rows)=>pack(orderColumns,...rows);
test('revenue deduplicates and omits transaction keys; approved commission only',()=>{
  const paid=ledger(order,order,...['pending','declined','refunded'].map((status,i)=>[...keys,'lootbar',String(i).repeat(32),status,9000000]));
  const result=buildReport(audience,paid);
  assert.equal(result.duplicates,1);
  assert.equal(result.segments[0].approved,1);
  assert.equal(result.segments[0].refunded,1);
  assert.equal(result.segments[0].revenueMicros,8000000);
  assert.equal(result.segments[0].netMicros,5000000);
  assert.equal(result.segments[0].approvedOrdersPerClick,0.04);
  assert.equal(result.segments[0].revenuePer1000VisitorsMicros,8000000);
  assert.equal(result.segments[0].acquisitionPerNewUserMicros,100000);
  assert.equal(result.monthly[0].approvedMicros,5000000);
  assert.ok(!JSON.stringify(result).includes(order[9]));
});
test('clicks alone, incomplete coverage and empty fields cannot generate revenue',()=>{
  const without=buildReport(audience);
  assert.equal(without.monthly[0].approved,null);
  assert.equal(without.monthly[0].netMicros,null);
  assert.equal(without.segments[0].approvedOrdersPerClick,null);
  const partial=buildReport(audience.replace(',yes',',no'),ledger(order));
  assert.equal(partial.monthly[0].approved,1);
  assert.equal(partial.monthly[0].revenueMicros,null);
  const missing=buildReport(audience.replace(',3000000,',',,'),ledger(order));
  assert.equal(missing.monthly[0].revenueMicros,null);
  assert.equal(buildReport(audience.replace(',1000,20,',',0,0,'),ledger()).segments[0].revenuePer1000VisitorsMicros,null);
});
test('cross-site duplicates, conflicting updates, stray PII and non-integer amounts are rejected',()=>{
  const other=[...order];other[1]='kingshotdata.kr';
  assert.throws(()=>buildReport(audience,ledger(order,other)));
  assert.throws(()=>buildReport(audience,ledger(order,[...order.slice(0,10),'refunded',0])));
  assert.throws(()=>buildReport(audience,ledger(order).replace(order[9],'pii@example.org')));
  assert.throws(()=>buildReport(audience.replace('visitors','email')));
  assert.throws(()=>buildReport(audience.replace('3000000','0.25')));
  assert.throws(()=>buildReport(pack(audienceColumns,metrics,metrics)));
});
test('unmatched or mixed-currency sales remain separate with unknown costs',()=>{
  const other=[...order];other[7]='KRW';
  const result=buildReport(audience,ledger(other));
  assert.equal(result.unmatched,1);
  assert.equal(result.monthly.length,2);
  const missing=result.monthly.find(x=>x.currency==='KRW');
  assert.equal(missing.approvedMicros,5000000);
  assert.equal(missing.netMicros,null);
});
test('QA data, missing coverage or unmarked inputs never qualify for live reconciliation',()=>{
  const sha=s=>createHash('sha256').update(s).digest('hex');
  const orders=ledger(order);
  const m={schemaVersion:1,environment:'qa',traffic:'ga4-export',ads:'adsense-final',partner:'partner-export',
    audienceDigest:sha(audience),ordersDigest:sha(orders)};
  assert.equal(buildReport(audience,orders).eligibleForManualReconciliation,false);
  assert.equal(buildReport(audience,orders,m).eligibleForManualReconciliation,false);
  const live={...m,environment:'production'};
  const r=buildReport(audience,orders,live);
  assert.equal(r.eligibleForManualReconciliation,true);
  assert.equal(r.sourceAuthenticated,false);
  assert.throws(()=>buildReport(audience.replace('1000','1001'),orders,live));
  assert.throws(()=>buildReport(audience,ledger(),live));
  assert.throws(()=>buildReport(audience,orders,{...live,ads:'unavailable'}));
  assert.throws(()=>buildReport(audience,orders,{...live,pii:'forbidden'}));
  assert.throws(()=>buildReport(pack(audienceColumns),orders));
  const unknown=audience.replace(',yes',',no').replace(',3000000,',',,');
  const absent=buildReport(unknown,null,{...live,ads:'unavailable',partner:'unavailable',ordersDigest:null,audienceDigest:sha(unknown)});
  assert.equal(absent.eligibleForManualReconciliation,false);
  assert.equal(absent.monthly[0].revenueMicros,null);
});
