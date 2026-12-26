import holds from '../data/merchant-holds.json' with {type:'json'};
import catalog from '../data/catalog.json' with {type:'json'};
import launch from '../data/launch-link-verification.json' with {type:'json'};
import policy from '../data/offers.json' with {type:'json'};
import deals from '../data/deals.json' with {type:'json'};
import raw from '../data/lootbar-catalog.raw.json' with {type:'json'};
import english from '../data/lootbar-english.raw.json' with {type:'json'};
import globalPairs from '../data/lootbar-global.json' with {type:'json'};
import {localeOrder} from './locales.mjs';
import names from '../data/game-content.json' with {type:'json'};
import {partnerFor} from './partners.mjs';

const DAY=86400000;
function dayStamp(value){
  if(typeof value!=='string'||!/^20\d{2}-\d{2}-\d{2}$/.test(value))return NaN;
  const utc=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(utc)&&new Date(utc).toISOString().slice(0,10)===value?utc-9*3600000:NaN;
}

const shop='https://www.lootbar.com/ko/shop/ten';
const sources=new Map(raw.items.map(g=>[g.slug,g]));
const localized=new Map(english.map(g=>[g.url,g]));
const get=slug=>Object.hasOwn(policy.products,slug)?policy.products[slug]:null;
function indexMatch(p,lang){
  const entry=lang==='ko'?p?.indexPath:p?.englishIndexPath;
  const hash=lang==='ko'?p?.indexHash:p?.englishHash;
  return [ '/sitemap-'+lang+'.xml','/sitemap-cdkey-'+lang+'.xml' ].includes(entry)&&
    /^[a-f0-9]{64}$/.test(hash)&&policy.publicDiscovery?.indexSha256?.[entry]===hash&&
    typeof p?.indexLanguages==='string'&&p.indexLanguages.split('|').includes(lang);
}
// A historical listing is evidence of identity, never a rolling sales contract.
export function discovered(slug,now=Date.now()){
  const p=get(slug),g=canonical.get(slug),index=policy.publicDiscovery;
  return !!(g&&now>=dayStamp(index?.checkedAt)&&index?.source==='https://www.lootbar.com/sitemap.xml'&&
    p?.listedPath==='/ko/'+g.category+'/'+slug&&indexMatch(p,'ko'));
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
  const source=sources.get(g.slug);
  if(!source||source.url!==g.url||source.category!==g.category||source.name!==original.name||
    g.name!==original.name||!proof||proof.name!==original.name||!proof.renderedTitle?.includes(original.name)||proof.sourceUrl!==g.url||proof.httpStatus!==200||proof.httpFinalUrl!==g.url||
    !matchesReferral(g,proof.renderedFinalUrl)||proof.referralRetained!==true||!proof.renderedTitle||
    !matchesReferral(g,original.renderedVerification?.finalUrl)||!original.renderedVerification?.referralRetained)
    return 'unverified-referral';
  return 'archived-match';
}


export function reviewStatus(p,now){
  if(p?.reviewStatus==='manual_review'||!Number.isFinite(Date.parse(p?.nextReviewAt)))return 'manual_review';
  if(p.reviewFailureCount>0||p.linkStatus==='temporarily_unreachable'||p.reviewStatus==='verification_failed')return 'verification_failed';
  const remaining=Date.parse(p.nextReviewAt)-now;
  return remaining>0?'current':remaining>-DAY?'due':'overdue';
}
function hardStop(g,p,now){
  if(!g||!p||!Number.isFinite(now))return 'missing-review';
  if(['whiteout-survival','kingshot','squad-busters','aniimo','fortnite'].includes(g.slug)||Object.hasOwn(holds,g.slug)||p.state==='unsupported')return 'unsupported';
  if(p.manualHold!==false||p.holdReason||p.grade==='D')return 'operator-hold';
  if(['unavailable','discontinued'].includes(p.productStatus))return 'sale-ended';
  if(!['available','unknown','restricted'].includes(p.productStatus)||!['verified','previously_verified','unknown','temporarily_unreachable','broken','redirected','blocked'].includes(p.linkStatus))return 'invalid-status';
  if(p.affiliateStatus==='contract_expired'||p.affiliateStatus==='referral_lost')return p.affiliateStatus;
  if(!['referral_preserved','referral_unconfirmed'].includes(p.affiliateStatus))return 'invalid-affiliate';
  if(p.linkStatus==='blocked'||p.linkStatus==='broken')return 'invalid-link';
  if((p.linkStatus==='redirected'||p.finalUrl!=null)&&!matchesReferral(g,p.finalUrl))return 'unsafe-redirect';
  for(const field of ['providerExpiresAt','contractExpiresAt','serviceCutoffAt'])if(p[field]!=null&&
    (!/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?(?:Z|[+-]\d\d:\d\d)$/.test(p[field])||!(now<Date.parse(p[field]))))return field;
  if(g.slug==='pubg'&&(p.state!=='restricted'||!['KR','JP','VN','TW'].every(v=>p.excluded?.includes(v))))return 'missing-exclusions';
  return null;
}
function fields(p,now){
  const {nextReviewAt,providerExpiresAt,contractExpiresAt,promotionExpiresAt,linkStatus,productStatus,affiliateStatus,commissionStatus,discountStatus}=p||{};
  const externalUntil=[providerExpiresAt,contractExpiresAt,p?.serviceCutoffAt].filter(Boolean).sort((a,b)=>Date.parse(a)-Date.parse(b))[0]||null;
  return {nextReviewAt,externalUntil,providerExpiresAt,contractExpiresAt,promotionExpiresAt,linkStatus,productStatus,affiliateStatus,commissionStatus,
    discountStatus:promotionExpiresAt&&!(now<Date.parse(promotionExpiresAt))?'expired':discountStatus,reviewStatus:reviewStatus(p,now),
    conservative:now>=Date.parse(nextReviewAt)||linkStatus==='temporarily_unreachable'||!!p?.reviewFailureCount};
}
function validRegion(country){
  return country===''||typeof country==='string'&&/^[a-z]{2}$/i.test(country)&&Object.hasOwn(deals.countryReferences,country.toUpperCase());
}
const regionList=list=>Array.isArray(list)&&list.every(x=>typeof x==='string'&&/^[A-Z]{2}$/.test(x));
const goodHistory=p=>['previously_verified','verified','temporarily_unreachable','redirected'].includes(p.linkStatus)&&
  p.affiliateStatus==='referral_preserved'&&Number.isFinite(Date.parse(p.lastSuccessfulCheckAt));
// The purchase adapter is intentionally narrower than the routing resolver.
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
    const base={provider,source,excluded,servers,checkedAt:p?.checkedAt??null,...fields(p,now),
      regionStatus:excludedRegion?'excluded':'unknown',regionSource:excluded.length||servers.length?'server':'none'};
    const reject=(reason,state='review')=>({...base,state,reason,enabled:false,actionable:false,url:null});
    if(!g||!p)return reject('missing-review');
    const stop=hardStop(g,p,now);
    if(stop||blocked(g)==='unsupported')return reject(stop||'unsupported','unsupported');
    const status=verify(g);
    if(status!=='archived-match')return reject(status);
    if(blocked(g)==='review'||!['listed','restricted'].includes(p.state))return reject(p.reason||'review');
    if(p.grade!=='A'||!goodHistory(p)||!['available','restricted'].includes(p.productStatus)||p.reason!=='reviewed-product-page'||!source||!(dayStamp(p.checkedAt)<=now))return reject('unverified-product');
    if(!Array.isArray(p.excluded)||!Array.isArray(p.servers)||
      excluded.some(x=>typeof x!=='string'||!/^[A-Z]{2}$/.test(x))||
      servers.some(x=>typeof x!=='string'||!/^[A-Za-z0-9 /-]{1,40}$/.test(x)))return reject('invalid-region-data');
    if(!validRegion(country))return reject('invalid-country');
    if(excludedRegion)return reject('excluded-server','restricted');
    if((p.state==='restricted')!==!!excluded.length||p.productStatus==='restricted'&&!excluded.length)return reject('missing-exclusions');
    return {...base,state:p.state,reason:p.reason,enabled:true,actionable:p.state!=='restricted'||!!region,url:g.url};
  };
}
function adapter(products){
  return createOfferAdapter({provider:'lootbar',products,lookup:slug=>canonical.get(slug),verify:referralStatus,
    publicSource:g=>g.url.replace('/shop/ten',''),blocked:()=>null});
}
export const offerFor=adapter(policy.products);

function localizedUrl(g,p,locale){
  if(locale==='ko'||!localeOrder.includes(locale))return g.url;
  // The unprefixed TEN store is the merchant's x-default. No localized TEN URL is synthesized.
  // A product may have a different slug in that store. Require its exact ko/global sitemap pair.
  const pair=Object.hasOwn(globalPairs.products,g.slug)?globalPairs.products[g.slug]:null;
  if(pair){
    const item=localized.get(pair.ten);
    if(item&&/^[a-z0-9-]+$/.test(item.slug)&&pair.ko==='https://www.lootbar.com/ko/'+g.category+'/'+g.slug&&
       pair.global==='https://www.lootbar.com/'+g.category+'/'+item.slug&&
       item.url==='https://www.lootbar.com/shop/ten/'+g.category+'/'+item.slug&&
       (g.slug===item.slug||g.image&&item.image===g.image))return item.url;
    return g.url;
  }
  const row=localized.get(p.englishUrl);
  if(row&&row.slug===g.slug&&row.url==='https://www.lootbar.com/shop/ten/'+g.category+'/'+g.slug&&
     (row.name===names[g.slug]?.names?.en||row.image===g.image)&&indexMatch(p,'en'))return row.url;
  return g.url;
}
function supported(g,p,now){
  const m=p.manualProof;
  if(!goodHistory(p)||!Number.isFinite(Date.parse(p.evidenceAt)))return false;
  if(m)return m.url===g.url&&m.slug===g.slug&&m.source===g.url.replace('/shop/ten','')&&
    [g.name,g.renderedVerification?.heading].filter(Boolean).includes(m.heading)&&Date.parse(m.checkedAt)<=now;
  return discovered(g.slug,now)&&p.evidenceUrl==='https://www.lootbar.com'+p.indexPath;
}
export function destinationFor(game,country='',now=Date.now(),locale='ko'){
  const g=typeof game==='string'?canonical.get(game):game;
  return resolveDestination(g,get(g?.slug),country,now,locale);
}
// A single-record evaluator also lets the reviewer preview one proposed change without touching the registry.
export function resolveDestination(g,p,country='',now=Date.now(),locale='ko'){
  const a=(p===get(g?.slug)?offerFor:adapter({[g?.slug]:p}))(g,country,now);
  const base={...a,category:g?.category,grade:'D',linkType:'blocked',url:null,actionable:false};
  const deny=reason=>({...base,enabled:false,reason});
  if(!g||!p||!validRegion(country)||!Number.isFinite(now))return deny('invalid-input');
  const partner=partnerFor(g.slug);
  if(partner)return {...base,state:'conditions',grade:'A',provider:partner.provider,actionable:true,url:partner.url,linkType:'buffhub',reason:'owner-partner',
    productStatus:'unknown',linkStatus:'previously_verified',affiliateStatus:'referral_preserved',reviewStatus:'manual_review',externalUntil:null,nextReviewAt:null};
  if(a.enabled)return {...base,...a,url:localizedUrl(g,p,locale),grade:'A',linkType:a.state==='restricted'?'regional':'purchase'};
  if(p.state!=='review'||!['B','C'].includes(p.grade)||hardStop(g,p,now)||referralStatus(g)!=='archived-match'||
    !regionList(p.excluded??[])||p.excluded?.length||p.productStatus==='restricted'||raw.source!==shop||catalog.source!==shop)return deny(a.reason);
  // Review age and transient failures alone never unpublish a known destination.
  const weakened=now-Date.parse(p.lastSuccessfulCheckAt)>90*DAY&&p.reviewFailureCount>=3&&p.listingMissing===true;
  if(!weakened&&p.grade==='B'&&supported(g,p,now))return {...base,grade:'B',actionable:true,
    reason:p.gradeReason,url:localizedUrl(g,p,locale),linkType:'info'};
  return {...base,grade:'C',url:shop,actionable:true,linkType:'catalog',reason:weakened?'weak-evidence':'needs-evidence'};
}
