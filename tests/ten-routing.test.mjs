import {test} from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../data/catalog.json' with {type:'json'};
import english from '../data/lootbar-english.raw.json' with {type:'json'};
import pairs from '../data/lootbar-global.json' with {type:'json'};
import policy from '../data/offers.json' with {type:'json'};
import {destinationFor,discovered,resolveDestination} from '../src/offers.mjs';
import {scanHTML} from '../scripts/check-offers.mjs';
import {catalogTemplate,storefrontCard} from '../src/storefront.mjs';
import {localeOrder} from '../src/locales.mjs';

const games=catalog.items,find=slug=>games.find(x=>x.slug===slug);
const sample=find('afk-journey'),approved=find('genshin-impact'),stamp=Date.parse('2026-12-26T00:00:00+09:00');
const at=(g,patch={},now=stamp)=>resolveDestination(g,{...policy.products[g.slug],...patch},'',now,'ko');
const dates=['2026-12-26','2026-12-31','2027-01-01','2027-01-06T23:59:59','2027-01-07','2027-01-07T00:00:01','2027-01-08','2027-01-15','2027-02-01','2027-03-01','2027-06-01','2028-01-01']
 .map(x=>Date.parse(x+(x.includes('T')?'':'T00:00:00')+'+09:00'));
const frozen=['whiteout-survival','squad-busters','aniimo','fortnite','rememento-white-shadow','destiny-rising','rainbow-six-mobile'];
test('separate one reminder from evidence, external validity and commission eligibility at all twelve boundaries',()=>{
 const reviewed=games.filter(g=>['listed','restricted'].includes(policy.products[g.slug].state));
 assert.equal(reviewed.length,11);
 for(const now of dates){
   for(const g of reviewed){
     assert.equal(destinationFor(g,'US',now).url,g.url);
     assert.ok(discovered(g.slug,now));
   }
   for(const slug of frozen)assert.equal(destinationFor(slug,'US',now).url,null);
   for(const region of ['KR','JP','TW','VN'])assert.equal(destinationFor('pubg',region,now).url,null);
   assert.equal(destinationFor('pubg','',now).actionable,false);
   assert.equal(destinationFor('kingshot','',now).url,'https://buffhub.com/top-up/kingshot.html?aff_short=kingshot');
   for(const game of [sample,approved]){
     assert.equal(at(game,{commissionStatus:'unknown'},now).url,game.url);
     assert.equal(at(game,{linkStatus:'temporarily_unreachable',reviewFailureCount:4},now).url,game.url);
     const end=new Date(now).toISOString();
     for(const field of ['providerExpiresAt','contractExpiresAt']){
       const patch={[field]:end};
       assert.equal(at(game,patch,now-1).url,game.url);
       assert.equal(at(game,patch,now).url,null);
       assert.equal(at(game,{[field]:'bad'},now).url,null);
     }
     const expired=at(game,{promotionExpiresAt:end,discountStatus:'verified'},now);
     assert.equal(expired.url,game.url);
     assert.equal(expired.discountStatus,'expired');
   }
 }
 assert.deepEqual(dates.slice(3,7).map(t=>at(approved,{},t).reviewStatus),['current','due','due','overdue']);
});
test('exact per-locale paths, no synthetic names, with eight languages and 238 products',()=>{
 const en=new Map(english.map(x=>[x.url,x]));
 assert.equal(games.length,238);
 assert.equal(localeOrder.length,8);
 for(const locale of localeOrder)for(const g of games){
   const d=destinationFor(g,'',stamp,locale);
   if(d.grade==='B'){
     assert.equal(d.enabled,false);
     assert.equal(d.linkType,'info');
     assert.equal(d.productStatus,'unknown');
     assert.equal(d.affiliateStatus,'referral_preserved');
   }
   if(d.linkType==='catalog')assert.equal(d.url,catalog.source);
   else if(d.provider==='lootbar'){
     if(!d.actionable&&!d.enabled){assert.equal(d.url,null);continue;}
     if(locale==='ko'){assert.equal(d.url,g.url);continue;}
     const proof=pairs.products[g.slug],item=en.get(d.url);
     assert.ok(item,g.slug+' '+locale);
     assert.equal(d.url,proof?.ten||policy.products[g.slug].englishUrl);
     assert.equal(d.url,'https://www.lootbar.com/shop/ten/'+g.category+'/'+item.slug);
     if(item.slug!==g.slug){
       assert.equal(proof.ko,'https://www.lootbar.com/ko/'+g.category+'/'+g.slug);
       assert.equal(proof.global,'https://www.lootbar.com/'+g.category+'/'+item.slug);
       assert.equal(item.image,g.image);
     }
   }
 }
});
test('confirmed redirects preserve the exact game and campaign, no shop escape after a hard stop',()=>{
 for(const game of [sample,approved]){
  const redirect={linkStatus:'redirected',finalUrl:game.url.replace('/shop/ten','')+'?utm_source=Affiliate&utm_medium=Affiliate&utm_campaign=ten'};
  assert.equal(at(game,redirect).url,game.url);
  for(const patch of [{linkStatus:'broken'},{linkStatus:'blocked'},{productStatus:'discontinued'},{productStatus:'unavailable'},
    {manualHold:true},{affiliateStatus:'contract_expired'},{affiliateStatus:'referral_lost'},{linkStatus:'redirected'},
    {finalUrl:find('nikke').url},{finalUrl:game.url.replace('www.lootbar.com','www.lootbar.com.invalid')},
    {...redirect,finalUrl:redirect.finalUrl.replace('=ten','=test')}]){
     assert.equal(at(game,patch).url,null,JSON.stringify(patch));
     assert.equal(destinationFor('nikke','',stamp).linkType,'purchase');
  }
 }
});
test('stale evidence needs independent negative signals, never mass degradation on a network failure',()=>{
 const now=dates.at(-1);
 assert.equal(at(sample,{reviewFailureCount:20},now).grade,'B');
 assert.equal(at(sample,{listingMissing:true},now).grade,'B');
 assert.equal(at(sample,{listingMissing:true,reviewFailureCount:3},now).grade,'C');
 assert.equal(at(sample,{evidenceUrl:'https://example.org'},now).linkType,'catalog');
 assert.equal(at(sample,{affiliateStatus:'referral_unconfirmed'},now).linkType,'catalog');
});
test('compact records are per game, the common template never ships a fallback href',()=>{
 const card=storefrontCard('ko',sample,'catalog',99);
 assert.ok(card.includes('data-destination="'+sample.url+'"'));
 assert.doesNotMatch(catalogTemplate('ko'),/href=|data-discovery=/);
 assert.equal(scanHTML(card,stamp,true).unsafe,0);
 for(const url of [catalog.source,approved.url,sample.url.replace('ten','other'),sample.url.replace('https:','http:')])
   assert.equal(scanHTML(card.replace(sample.url,url),stamp,true).unsafe,1);
});
