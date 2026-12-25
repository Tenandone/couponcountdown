// No merchant network requests. Optional private snapshots are observations, never approvals.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import catalog from '../data/catalog.json' with {type:'json'};
import policy from '../data/offers.json' with {type:'json'};
import book from '../data/deals.json' with {type:'json'};
import notes from '../data/buyer-notes.json' with {type:'json'};
import {localeOrder} from '../src/locales.mjs';
import {matchesReferral,referralStatus,destinationFor} from '../src/offers.mjs';
import {partnerFor} from '../src/partners.mjs';
const day=86400000;
const games=new Map(catalog.items.map(g=>[g.slug,g]));
export function reviewStage(nextReviewAt,now){
 const left=Date.parse(nextReviewAt)-now;
 if(!(left>0))return 'overdue';
 return left<=day?'finalDay':left<=3*day?'recheck':left<=7*day?'queue':'current';
}
const setKey=values=>Array.isArray(values)?[...new Set(values)].sort().join('|'):null;
export function diffSource(rows,now=Date.now()){
 if(!Array.isArray(rows)||rows.length>5000)throw Error('Invalid snapshot');
 const seen=new Set();
 return rows.map(row=>{
   const slug=row?.slug;
   if(typeof slug!=='string'||!/^[a-z0-9-]{1,100}$/.test(slug)||seen.has(slug))throw Error('Invalid slug');
   seen.add(slug);
   const changes=[],g=games.get(slug);
   if(!g)return {slug,changes:['new-candidate'],approved:false};
   const p=policy.products[slug],provider=partnerFor(slug);
   const url=provider?.url||g.url;
   if(row.url!==url)changes.push('source-url');
   if(row.finalUrl!==url)changes.push('redirect');
   if(provider?row.finalUrl!==url:!matchesReferral(g,row.finalUrl))changes.push('tracking-or-product');
   if(row.name!==g.name)changes.push('name');
   if(row.productId!=null&&(!p.productId||row.productId!==p.productId))changes.push('verify-sku');
   if(row.httpStatus!==200)changes.push('http');
   if(row.sale!==true)changes.push(row.sale===false?'stopped':'sale-unknown');
   if(setKey(row.excluded)!==setKey(p.excluded)||setKey(row.servers)!==setKey(p.servers))changes.push('territory');
   if(row.promotion)changes.push(Date.parse(row.promotion.validUntil)>now?'promotion-candidate':'promotion-expired-or-undated');
   const age=now-Date.parse(row.observedAt);
   if(!(age>=0&&age<14*day))changes.push('stale-or-undated');
   return {slug,changes,approved:false};
 });
}
export const digest=xml=>createHash('sha256').update(xml.replaceAll('\r\n','\n')).digest('hex');
export function growthReview(now=Date.now(),mappedDigest=''){
 const counts={current:0,queue:0,recheck:0,finalDay:0,overdue:0,staleListings:0,trackingErrors:0,expiredPromotions:0,missingNotes:0,sitemapDrift:0};
 const reviews=[];
 for(const g of catalog.items){
   const p=policy.products[g.slug];
   if(referralStatus(g)!=='archived-match')counts.trackingErrors++;
   if(p.manualHold||!['A','B'].includes(p.grade))continue;
   const stage=reviewStage(p.nextReviewAt,now);
   counts[stage]++;
   const d=destinationFor(g,'',now);
   const enabled=['purchase','regional','info'].includes(d.linkType);
   if(!enabled)counts.staleListings++;
   reviews.push({slug:g.slug,nextReviewAt:p.nextReviewAt,stage,enabled,reason:d.reviewStatus,linkType:d.linkType});
 }
 if(!partnerFor('kingshot')||partnerFor('whiteout-survival'))counts.trackingErrors++;
 for(const q of book.verifiedQuotes)if(!(Date.parse(q.pair?.lootbar?.validUntil)>now))counts.expiredPromotions++;
 for(const n of Object.values(notes))for(const l of localeOrder)if(!n[l]?.title||!n[l]?.description||!n[l]?.questions?.length)counts.missingNotes++;
 if(mappedDigest&&mappedDigest!==digest(readFileSync(new URL('../sitemap.xml',import.meta.url),'utf8')))counts.sitemapDrift++;
 return {counts,reviews};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const observations=process.argv[2]?diffSource(JSON.parse(readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))):[];
 console.log(JSON.stringify({...growthReview(),observations},null,2));
}
