import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildReport,audienceColumns,providerAudienceColumns,orderColumns} from '../scripts/revenue.mjs';
import offers from '../data/offers.json' with {type:'json'};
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

const king=[...keys];king[4]='kingshot';
const traffic=(id,merchant,clicks=5,views=100,complete='yes')=>[
  ...id,100,30,clicks,100000,300000,0,complete,merchant,views];
const file=(...rows)=>pack(providerAudienceColumns,...rows);
const sale=(id,merchant,k='a',n=5000000)=>[...id,merchant,k.repeat(32),'approved',n];
const source=(a,o)=>({schemaVersion:1,environment:'production',traffic:'ga4-export',ads:'adsense-final',
  partner:'partner-export',audienceDigest:createHash('sha256').update(a).digest('hex'),
  ordersDigest:createHash('sha256').update(o).digest('hex')});
test('provider totals combine placements by denominators and keep identical keys across partners separate',()=>{
  const footer=[...king];footer[5]='footer';
  const a=file(traffic(king,'buffhub',10,50),traffic(footer,'buffhub',5,250),traffic(keys,'lootbar',20,100));
  const b=sale(king,'buffhub');
  const o=ledger(b,b,sale(footer,'buffhub','b',1000000),sale(keys,'lootbar','a',2000000));
  const r=buildReport(a,o,source(a,o));
  assert.equal(r.eligibleForProviderReconciliation,true);
  assert.equal(r.duplicates,1);
  assert.equal(r.providerMonthly.length,2);
  assert.equal(r.providerGames.length,2);
  const [buff,loot]=r.providerMonthly;
  assert.equal(buff.provider,'buffhub');
  assert.equal(buff.affiliateImpressions,300);
  assert.equal(buff.affiliateClicks,15);
  assert.equal(buff.clicksPerImpression,.05);
  assert.equal(buff.approved,2);
  assert.equal(buff.approvedMicros,6000000);
  assert.equal(buff.approvedOrdersPerClick,.133333);
  assert.equal(loot.provider,'lootbar');
  assert.equal(loot.approvedMicros,2000000);
  assert.equal(loot.approvedOrdersPerClick,.05);
  assert.equal(r.monthly[0].approvedMicros,8000000);
  assert.ok(!JSON.stringify(r).includes('a'.repeat(32)));
});
test('legacy traffic remains unknown even when game and partner order suggest one provider',()=>{
  const o=ledger(order),r=buildReport(audience,o,source(audience,o));
  assert.equal(r.providerTraffic,false);
  assert.equal(r.eligibleForProviderReconciliation,false);
  assert.equal(r.segments[0].provider,'unknown');
  assert.equal(r.segments[0].approvedOrdersPerClick,.04); // Existing aggregate, never provider-attributed.
  const [anonymous,paid]=r.providerGames;
  assert.equal(anonymous.provider,'unknown');
  assert.equal(anonymous.affiliateClicks,25);
  assert.equal(anonymous.approved,null);
  assert.equal(paid.provider,'lootbar');
  assert.equal(paid.affiliateClicks,null);
  assert.equal(paid.approved,1);
  assert.equal(paid.approvedMicros,5000000);
  for(const row of r.providerMonthly)assert.equal(row.approvedOrdersPerClick,null);
});
test('an order from a different provider never matches a traffic segment with equal dimensions',()=>{
  const a=file(traffic(king,'buffhub')),o=ledger(sale(king,'lootbar'));
  const r=buildReport(a,o,source(a,o));
  assert.equal(r.unmatched,1);
  assert.equal(r.eligibleForProviderReconciliation,false);
  assert.equal(r.segments[0].approved,0);
  assert.equal(r.segments[1].approved,1);
  assert.equal(r.segments[1].scope,'outside');
  assert.equal(r.segments[1].affiliateClicks,null);
  assert.equal(r.providerMonthly[1].approvedOrdersPerClick,null);
  assert.equal(r.monthly[0].netMicros,null);
});
test('new schema rejects spoofed providers, absent columns and malformed impressions',()=>{
  assert.throws(()=>buildReport(file(traffic(king,'BUFFHUB'))));
  assert.throws(()=>buildReport(file(traffic(king,''))));
  assert.throws(()=>buildReport(file(traffic(king,'buffhub',5,-1))));
  assert.throws(()=>buildReport(file(traffic(king,'buffhub',5,.5))));
  assert.throws(()=>buildReport(file(traffic(king,'buffhub')).replace('affiliate_impressions','email')));
  assert.throws(()=>buildReport(file(traffic(king,'buffhub')),ledger(sale(king,'buffhub2'))));
  assert.throws(()=>buildReport(file(traffic(king,'buffhub'),traffic(king,'buffhub'))));
});
test('missing exports and incomplete coverage do not invent purchase rates',()=>{
  for(const provider of ['unknown','buffhub','lootbar']){
    const row=traffic(king,provider,0,'','no');
    const blank=buildReport(file(row)).providerMonthly[0];
    assert.equal(blank.affiliateImpressions,null);
    assert.equal(blank.clicksPerImpression,null);
    assert.equal(blank.approvedOrdersPerClick,null);
    assert.equal(blank.approved,null);
    const partial=buildReport(file(row),ledger(sale(king,provider))).providerMonthly[0];
    assert.equal(partial.approved,1);
    assert.equal(partial.approvedOrdersPerClick,null);
  }
  const unknown=buildReport(file(traffic(king,'unknown')),ledger(sale(king,'unknown')));
  assert.equal(unknown.providerMonthly[0].approvedOrdersPerClick,null);
  assert.equal(unknown.segments[0].approvedOrdersPerClick,null);
});
test('current affiliate scope is Kingshot via BuffHub and the eleven existing LootBar games',()=>{
  const listed=Object.keys(offers.products).filter(id=>['listed','restricted'].includes(offers.products[id].state));
  assert.equal(listed.length,11);
  const paths=listed.map(id=>{const x=[...keys];x[4]=id;return traffic(x,'lootbar')});
  const r=buildReport(file(...paths,traffic(king,'buffhub')));
  assert.equal(r.providerGames.length,12);
  assert.ok(r.providerGames.every(x=>x.scope==='current'));
  const wrong=buildReport(file(traffic(king,'lootbar'),traffic(keys,'buffhub')));
  assert.ok(wrong.providerGames.every(x=>x.scope==='outside'));
  assert.equal(wrong.eligibleForProviderReconciliation,false);
});
test('new files keep currency, site and missing denominators isolated',()=>{
  const alt=[...king];alt[7]='KRW';
  const old=[...king];old[1]='kingshotdata.kr';
  const a=file(traffic(king,'buffhub',0,0),traffic(alt,'buffhub'),traffic(old,'buffhub'));
  const r=buildReport(a,ledger(sale(alt,'buffhub')));
  assert.equal(r.monthly.length,2);
  assert.equal(r.providerMonthly.length,3);
  assert.equal(r.providerMonthly[0].clicksPerImpression,null);
  assert.equal(r.providerMonthly[0].approvedOrdersPerClick,null);
  assert.equal(r.providerMonthly[1].approvedOrdersPerClick,.2);
  assert.equal(r.providerMonthly[2].scope,'other-site');
});
test('unrelated historical products cannot contaminate current provider rates or reconciliation',()=>{
  const a=file(traffic(king,'lootbar'),traffic(keys,'lootbar'));
  const o=ledger(sale(king,'lootbar'),sale(keys,'lootbar','b',2000000));
  const r=buildReport(a,o,source(a,o));
  assert.equal(r.eligibleForManualReconciliation,false);
  assert.equal(r.providerMonthly.length,2);
  const [old,current]=r.providerMonthly;
  assert.equal(old.scope,'outside');
  assert.equal(old.approvedMicros,5000000);
  assert.equal(old.matchedApprovedMicros,null);
  assert.equal(old.approvedOrdersPerClick,null);
  assert.equal(current.matchedApprovedMicros,2000000);
  assert.equal(current.approvedOrdersPerClick,.2);
  const unknown=buildReport(file(traffic(king,'buffhub',10,100,'no')),ledger());
  assert.equal(unknown.providerMonthly[0].approved,null);
  assert.equal(unknown.providerMonthly[0].approvedMicros,null);
});
