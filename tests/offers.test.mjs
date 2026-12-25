import assert from 'node:assert/strict';
import {test} from 'node:test';
import {offerFor,referralStatus,matchesReferral} from '../src/offers.mjs';
import catalog from '../data/catalog.json' with {type:'json'};
import {assess,inspectInventory,scanHTML,exportCSV} from '../scripts/check-offers.mjs';
import {compareQuotes} from '../scripts/check-quotes.mjs';
import {discovered} from '../src/offers.mjs';

const at=Date.parse('2026-12-25T04:00:00Z');
const item=slug=>catalog.items.find(g=>g.slug===slug);
const sample=item('genshin-impact');
const approved={slug:sample.slug,url:sample.url,finalUrl:sample.url,status:'available',httpStatus:200};
const feed={provider:'lootbar',schemaVersion:1,checkedAt:'2026-12-25T03:00:00Z',products:[approved]};

test('archived referrals preserve the exact storefront or documented Ten UTM',()=>{
  const report=assess({now:at});
  assert.equal(report.errors.length,0);
  assert.equal(report.counts.catalog,238);
  assert.equal(report.counts.referralMatches,238);
  assert.equal(report.counts.archivedUtm,48);
  assert.equal(report.counts.eligible,11);
  assert.equal(report.counts.unsupported,8);
  assert.equal(report.counts.reviewOnly,219);
  assert.equal(report.counts.restricted,1);
  assert.equal(report.rows.filter(r=>r.exposeLink&&r.status==='review').length,0);
  for(const slug of ['squad-busters','aniimo','fortnite','destiny-rising','rainbow-six-mobile','rememento-white-shadow']){
    const item=report.rows.find(r=>r.slug===slug);
    assert.equal(item.status,'unsupported');
    assert.ok(!item.exposeLink);
  }
  const ff=item('free-fire');
  assert.ok(matchesReferral(ff,ff.renderedVerification.finalUrl));
  assert.ok(!matchesReferral(ff,ff.renderedVerification.finalUrl.replace('campaign=ten','campaign=other')));
  assert.ok(!matchesReferral(ff,ff.renderedVerification.finalUrl+'&utm_campaign=test'));
  assert.equal(referralStatus({...sample,url:sample.url+'?user=xyz'}),'url-mismatch');
  assert.equal(offerFor({...sample,url:sample.url.replace('ten','other')},'',at).url,null);
  assert.equal(offerFor('unverified-game','US',at).url,null);
});

test('known exclusion is enforced without guessing from the page language',()=>{
  for(const region of ['KR','jp','TW','vn']){
    const result=offerFor('pubg',region,at);
    assert.equal(result.regionStatus,'excluded');
    assert.equal(result.enabled,false);
    assert.equal(result.url,null);
  }
  assert.equal(offerFor('pubg','US',at).regionStatus,'unknown');
  assert.equal(offerFor('pubg','',at).state,'restricted');
  assert.equal(offerFor('pubg','not-a-country',at).enabled,false);
  for(const slug of ['kingshot','whiteout-survival','mobile-legends-bang-bang','octopath-traveler']){
    for(const region of ['','KR','TW','US'])assert.equal(offerFor(slug,region,at).url,null);
  }
});

test('review dates produce a reminder and invalid time fails closed',()=>{
  const fresh=offerFor(sample,'',at);
  assert.equal(fresh.url,sample.url);
  assert.equal(offerFor(sample,'',Date.parse(fresh.nextReviewAt)).url,sample.url);
  assert.equal(offerFor(sample,'',Date.parse(fresh.nextReviewAt)).reviewStatus,'due');
  assert.equal(offerFor(sample,'',NaN).url,null);
  assert.equal(offerFor(sample,'',at-3*86400000).url,null);
  assert.equal(offerFor('constructor','',at).url,null);
  assert.deepEqual(offerFor('nikke','',at).servers,['KR','JP','Global','NA','SEA']);
});

test('offline seller snapshot detects missing and redirected offers, duplicates and suspension',()=>{
  assert.equal(inspectInventory(feed,at).get(sample.slug),'matched');
  for(const [override,reason] of [[{url:'https://example.org'},'url-mismatch'],[{finalUrl:sample.url.replace('/shop/ten','')},'destination-or-campaign-mismatch'],
    [{status:'hold'},'seller-hold'],[{httpStatus:404},'http-failure']]){
    const snapshot={...feed,products:[{...approved,...override}]};
    assert.equal(inspectInventory(snapshot,at).get(sample.slug),reason);
    assert.ok(assess({snapshot,now:at}).errors.includes(sample.slug));
  }
  assert.equal(assess({snapshot:feed,now:at}).errors.length,10);
  assert.throws(()=>inspectInventory({...feed,products:[approved,approved]},at));
  assert.throws(()=>inspectInventory(feed,at+20*86400000));
});

test('generated links must reference enabled games and carry sponsorship metadata',()=>{
  const link='<a data-game="'+sample.slug+'" rel="sponsored noopener" href="'+sample.url+'" data-outbound="lootbar">open</a>';
  assert.equal(scanHTML(link,at).unsafe,0);
  assert.equal(scanHTML(link,at+20*86400000).unsafe,0);
  assert.equal(scanHTML(link.replace('sponsored ',''),at).unsafe,1);
  assert.equal(scanHTML(link.replaceAll(sample.slug,'kingshot'),at).unsafe,1);
  assert.equal(scanHTML(link.replace('ten','wrong'),at).unsafe,1);
  assert.ok(exportCSV([{name:'=test'}]).includes("'=test"));
});

test('indexing alone never opens a purchase link, and strict HTML checks exclusions and review metadata',()=>{
  const indexed=catalog.items.filter(g=>discovered(g.slug,at));
  assert.equal(indexed.length,229);
  assert.equal(indexed.filter(g=>offerFor(g,'',at).enabled).length,11);
  assert.equal(discovered('kingshot',at),false);
  assert.equal(discovered('genshin-impact',at+15*86400000),true);
  assert.equal(offerFor(sample,false,at).enabled,false);
  const g=item('pubg');
  const tag='<a data-game="pubg" rel="sponsored noopener" data-market-url="'+g.url+'" aria-disabled="true" data-outbound="lootbar" data-link-type="regional" data-category="top-up" data-affiliate-status="referral_preserved" data-next-review="'+
    offerFor(g,'',at).nextReviewAt+'" data-excluded="KR,JP,VN,TW" data-position="hero" target="_blank">Check</a>';
  assert.equal(scanHTML(tag,at,true).unsafe,0);
  for(const bad of [tag.replace('KR,',''),tag.replace('2027','2030'),tag.replace('data-market-url=','href="/" data-market-url='),tag.replace('target','x')])
    assert.equal(scanHTML(bad,at,true).unsafe,1);
  assert.throws(()=>inspectInventory({...feed,checkedAt:'2026-12-24'},at));
});

const terms={slug:'genshin-impact',sku:'test-only',server:'Asia',country:'KR',currency:'KRW',quantity:1,unit:'pack',payment:'card',audience:'standard'};
const q={...terms,capturedAt:'2026-12-25T03:30:00Z',validUntil:'2026-12-25T05:00:00Z',sourceDigest:'1'.repeat(64),
  priceMicros:9000000,taxMicros:1000000,feeMicros:0,discountMicros:0,payableMicros:10000000,code:''};
const pair={schemaVersion:1,source:'authorized-export',official:q,lootbar:{...q,sourceDigest:'2'.repeat(64)},promotion:null};
test('normalized test quotes require matching product, country, server, currency, channel and total cost',()=>{
  assert.equal(compareQuotes(pair,at).differenceMicros,0);
  for(const diff of [{sku:'other'},{server:'Europe'},{country:'US'},{currency:'USD'},{quantity:9},{unit:'credits'},
    {payment:'bank'},{audience:'new'},{feeMicros:1},{extra:'not allowed'},{sourceDigest:q.sourceDigest}]){
    assert.throws(()=>compareQuotes({...pair,lootbar:{...pair.lootbar,...diff}},at));
  }
  assert.throws(()=>compareQuotes(pair,at+3600000));
  for(const slug of ['kingshot','whiteout-survival','pubg','free-fire']){
    assert.throws(()=>compareQuotes({...pair,official:{...q,slug},lootbar:{...pair.lootbar,slug}},at));
  }
});
test('synthetic discount requires separate same-market terms and never publishes',()=>{
  const lootbar={...pair.lootbar,discountMicros:1000000,code:'luckup',payableMicros:9000000};
  const promotion={...terms,code:'luckup',discountMicros:1000000,termsDigest:'3'.repeat(64),startsAt:q.capturedAt,endsAt:q.validUntil};
  const input={...pair,lootbar,promotion};
  assert.throws(()=>compareQuotes({...input,promotion:null},at));
  for(const diff of [{country:'JP'},{discountMicros:1},{endsAt:q.capturedAt},{termsDigest:q.sourceDigest}])
    assert.throws(()=>compareQuotes({...input,promotion:{...promotion,...diff}},at));
  const result=compareQuotes(input,at);
  assert.equal(result.publish,false);
  assert.equal(result.sourceAuthenticated,false);
  assert.equal(result.differenceMicros,1000000);
});
