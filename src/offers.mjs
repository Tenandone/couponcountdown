import holds from '../data/merchant-holds.json' with {type:'json'};
import catalog from '../data/catalog.json' with {type:'json'};
import launch from '../data/launch-link-verification.json' with {type:'json'};
import policy from '../data/offers.json' with {type:'json'};
import deals from '../data/deals.json' with {type:'json'};
import {availability,underMaintenance} from './availability.mjs';

const DAY=86400000;
function dayStamp(value){
  if(typeof value!=='string'||!/^20\d{2}-\d{2}-\d{2}$/.test(value))return NaN;
  const utc=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(utc)&&new Date(utc).toISOString().slice(0,10)===value?utc-9*3600000:NaN;
}
// Index discovery is a negative gate only. An indexed URL cannot unlock a product.
export function discovered(slug,now=Date.now()){
  const entry=Object.hasOwn(policy.products,slug)?policy.products[slug]:null;
  const index=policy.publicDiscovery,age=now-dayStamp(index?.checkedAt);
  return age>=0&&age<14*DAY&&index?.source==='https://www.lootbar.com/sitemap.xml'&&
     typeof entry?.indexLanguages==='string'&&entry.indexLanguages.split('|').includes('ko');
}
const canonical=new Map(catalog.items.map(g=>[g.slug,g]));
const evidence=new Map(launch.items.map(g=>[g.slug,g]));

export function matchesReferral(g,destination) {
  if(!g||typeof g.url!=='string'||typeof destination!=='string')return false;
  if(!/^[a-z0-9-]+$/.test(g.slug)||!['top-up','game-key','gift-card'].includes(g.category)||
    canonical.get(g.slug)?.url!==g.url)return false;
  if(g.url!=='https://www.lootbar.com/ko/shop/ten/'+g.category+'/'+g.slug)return false;
  if(destination===g.url)return true;
  // The original Sep browser capture sometimes converted the storefront into this exact campaign.
  return destination===g.url.replace('/shop/ten','')+'?utm_source=Affiliate&utm_medium=Affiliate&utm_campaign=ten';
}

export function referralStatus(g) {
  const original=canonical.get(g?.slug),proof=evidence.get(g?.slug);
  if(!original||original.category!==g.category||!['top-up','game-key','gift-card'].includes(g.category))return 'missing-catalog';
  if(!/^[a-z0-9-]+$/.test(g.slug)||g.url!=='https://www.lootbar.com/ko/shop/ten/'+g.category+'/'+g.slug||g.url!==original.url)
    return 'url-mismatch';
  if(!proof||proof.sourceUrl!==g.url||proof.httpStatus!==200||proof.httpFinalUrl!==g.url||
    !matchesReferral(g,proof.renderedFinalUrl)||proof.referralRetained!==true||!proof.renderedTitle||
    !matchesReferral(g,original.renderedVerification?.finalUrl)||!original.renderedVerification?.referralRetained)
    return 'unverified-referral';
  return 'archived-match';
}

// This adapter verifies public product pages, never checkout eligibility or sale attribution.
// Adding another provider requires its own review rules, link validator and report source.
export function createOfferAdapter({provider,products,lookup,verify,publicSource,blocked}) {
  return function resolve(game,country='',now=Date.now()){
    const g=typeof game==='string'?lookup(game):game;
    const slug=g?.slug;
    const p=Object.hasOwn(products,slug)?products[slug]:null;
    const source=typeof g?.url==='string'&&p?.source===publicSource(g)?p.source:null;
    const excluded=Array.isArray(p?.excluded)?p.excluded:[];
    const servers=Array.isArray(p?.servers)?p.servers:[];
    const region=typeof country==='string'?country.toUpperCase():'invalid';
    const excludedRegion=excluded.includes(region);
    const base={provider,source,excluded,servers,checkedAt:p?.checkedAt??null,expiresAt:p?.expiresAt??null,
      regionStatus:excludedRegion?'excluded':'unknown',regionSource:excluded.length||servers.length?'server':'none'};
    const reject=(reason,state='review')=>({...base,state,reason,enabled:false,actionable:false,url:null});
    if(!g||!p)return reject('missing-review');
    if(blocked(g)==='unsupported'||p.state==='unsupported')return reject('unsupported','unsupported');
    const status=verify(g);
    if(status!=='archived-match')return reject(status);
    if(blocked(g)==='review'||!['listed','restricted'].includes(p.state))return reject(p.reason||'review');
    if(p.reason!=='reviewed-product-page'||!source)return reject('unverified-product');
    if(!Array.isArray(p.excluded)||!Array.isArray(p.servers)||
      excluded.some(x=>typeof x!=='string'||!/^[A-Z]{2}$/.test(x))||
      servers.some(x=>typeof x!=='string'||!/^[A-Za-z0-9 /-]{1,40}$/.test(x)))return reject('invalid-region-data');
    const start=dayStamp(p.checkedAt),stop=Date.parse(p.expiresAt);
    if(!/^20\d\d-\d\d-\d\dT00:00:00\+09:00$/.test(p.expiresAt)||
      stop!==dayStamp(p.expiresAt.slice(0,10))||!(start<=now&&now<stop&&stop-start<=14*DAY))return reject('expired-review');
    if(region&&(!/^[A-Z]{2}$/.test(region)||!Object.hasOwn(deals.countryReferences,region)))return reject('invalid-country');
    if(excludedRegion)return reject('excluded-server','restricted');
    if(p.state==='restricted'&&!excluded.length)return reject('missing-exclusions');
    return {...base,state:p.state,reason:p.reason,enabled:true,actionable:p.state!=='restricted'||!!region,url:g.url};
  };
}
const lootbar=createOfferAdapter({
  provider:'lootbar',products:policy.products,lookup:slug=>canonical.get(slug),verify:referralStatus,
  publicSource:g=>g.url.replace('/shop/ten',''),
  blocked:g=>{
    if(Object.hasOwn(holds,g.slug))return 'unsupported';
    if(g.slug==='pubg'&&(!['KR','JP','VN','TW'].every(v=>policy.products.pubg?.excluded?.includes(v))||policy.products.pubg.state!=='restricted'))return 'review';
    return underMaintenance(g)?availability(g,'en').state:null;
  }
});
export function offerFor(game,country='',now=Date.now()){
  const result=lootbar(game,country,now);
  if(result.enabled&&!discovered(typeof game==='string'?game:game.slug,now))
    return {...result,state:'review',reason:'missing-public-listing',enabled:false,actionable:false,url:null};
  return result;
}
