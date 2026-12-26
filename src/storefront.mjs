import catalog from '../data/catalog.json' with {type:'json'};
import raw from '../data/lootbar-catalog.raw.json' with {type:'json'};
import holds from '../data/merchant-holds.json' with {type:'json'};
import ui from '../data/home-ux.json' with {type:'json'};
import {partnerFor} from './partners.mjs';
import {offerFor,destinationFor} from './offers.mjs';
import {localeOrder} from './locales.mjs';
import {cardBenefits} from './deal.mjs';
import {guideSlugs} from './guides.mjs';

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const shop='https://www.lootbar.com/ko/shop/ten';
const bySlug=new Map(catalog.items.map(g=>[g.slug,g]));
if(raw.source!==shop||catalog.source!==shop)throw Error('Storefront attribution changed');
export function browseUrl(slug,locale='ko',now=Date.now()){
  const d=destinationFor(slug,'',now,locale);
  return d.linkType==='catalog'?d.url:null;
}
export function riskFor(c,g,d){
  if(d.linkType!=='info')return c.browseNote;
  if(g.category==='game-key')return c.editionRisk;
  if(g.category==='gift-card')return c.giftRisk;
  return /^(brawl-stars|clash-|hay-day|evony|love-and-deepspace)/.test(g.slug)?c.sellerRisk:c.accountRisk;
}
export function routingAttributes(d,l){
  const common=`data-link-type="${d.linkType}" data-category="${d.category}" data-review-status="${d.reviewStatus}" data-affiliate-status="${d.affiliateStatus}"`;
  const timer=d.nextReviewAt?` data-next-review="${esc(d.nextReviewAt)}"`:'';
  const stop=d.externalUntil?` inert data-external-until="${esc(d.externalUntil)}"`:'';
  const gate=d.enabled?` data-excluded="${d.excluded.join(',')}" data-info-label="${esc(ui[l].product)}"`:'';
  return common+timer+stop+gate;
}
for(const l of localeOrder){
  for(const key of Object.keys(ui.ko))if(!ui[l]?.[key])throw Error('Missing storefront copy '+l+' '+key);
  for(const game of catalog.items)if((partnerFor(game.slug)||offerFor(game).enabled)&&!ui[l].risks[game.slug])throw Error('Missing risk '+game.slug);
}
const symbols={
 ticket:'<path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM9 5v2m0 4v2m0 4v2"/>',
 book:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14"/>',
 arrow:'<path d="M6 18 18 6M7 6h11v11"/>',
 search:'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
 bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>'
};
export const icon=key=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">${symbols[key]}</svg>`;
import order from '../data/featured.json' with {type:'json'};
if(new Set(order).size!==order.length||order.some(s=>!bySlug.has(s)))throw Error('Invalid featured product');
export const priority=order;
export function storefrontOrder(games){
  const rank=g=>priority.includes(g.slug)?priority.indexOf(g.slug):guideSlugs.includes(g.slug)?priority.length:priority.length+1;
  return [...games].sort((a,b)=>rank(a)-rank(b));
}
export function discovery(l,g,position){
  const c=ui[l],d=destinationFor(g,'',Date.now(),l);
  if(!['info','catalog'].includes(d.linkType))return '';
  return `<a class="button find-product" href="${esc(d.url)}" ${d.grade==='B'?'data-outbound':'data-discovery'}="lootbar" ${routingAttributes(d,l)} data-game="${g.slug}" data-name="${esc(g.names?.[l]||g.name)}" data-position="${position}" target="_blank" rel="sponsored noopener noreferrer">${esc(d.grade==='B'?c.product:c.browse)} ${icon('arrow')}</a>`;
}

// All game directories stay in the HTML. Secondary actions live behind a single disclosure.
export function holdFor(slug){return Object.hasOwn(holds,slug)?holds[slug]:null;}
// Reserve the original localized line footprint even when the new, shorter
// disclosure wraps differently. Only the actual product condition is spoken.
function riskSlot(c,text){
  return `<div class="risk-slot" data-measure="${esc(c.browseNote)}"><span class="card-risk">${esc(text)}</span></div>`;
}
export function storefrontCard(l,g,position='catalog',index=0){
 const {slug}=g,c=ui[l],name=esc(g.names?.[l]||g.names?.en||g.name),detail=`/${l}/games/${slug}/`;
 const deal=destinationFor(g,'',Date.now(),l),p=partnerFor(slug),market=deal.enabled&&deal.state==='restricted',direct=!!p||deal.enabled;
 const provider=p?.provider||'lootbar',info=deal.grade==='B',explore=info||deal.grade==='C',hasGuide=guideSlugs.includes(slug);
 const status=p?'conditions':market?'restricted':deal.enabled?'available':info?'information':explore?'catalog':'maintenance';
 const alias=esc([...new Set([g.slug,g.name,c.items[slug],...Object.values(g.names||{}),...(g.aliases||[])].filter(Boolean))].join('|'));
 const img=`<img class="game-art" data-affinity="art" src="${g.smallImage}" alt="" width="96" height="96" ${index<3?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
 const compact=explore&&!hasGuide&&position==='catalog'&&index>=12;
 const record=compact?`data-destination="${esc(deal.url)}" data-type="${deal.linkType}" data-risk="${esc(riskFor(c,g,deal))}" data-review="${deal.reviewStatus}" data-affiliate="${deal.affiliateStatus}" data-next="${esc(deal.nextReviewAt||'')}"${deal.externalUntil?` data-stop="${esc(deal.externalUntil)}"`:''}`:'';
 const article=`<article class="game-card store-card" data-slug="${slug}" data-category="${g.category}" data-search="${alias}" data-availability="${status}" ${position==='topup'?'data-offer-list':record}>`;
 if(compact){
   // A small, crawlable server-rendered index. Attach the common catalog template only for visible rows.
   return article+`<h3><a class="code-action" href="${detail}">${name}</a></h3></article>`;
 }
 const more=`<details class="card-more"><summary aria-label="${esc(c.more)} · ${name}"><span aria-hidden="true">•••</span></summary><div>
    <a href="${detail}">${esc(c.read)}</a>
    ${hasGuide?`<a class="code-action" data-intent="coupon" href="${detail}#codes">${esc(c.view)}</a><a class="read-guide" data-intent="guide" href="${detail}#guide">${esc(c.guide)}</a>`:''}
    ${direct?`<a class="store-terms" href="${detail}#offers">${esc(c.conditions)}</a>`:''}</div></details>`;
 const gate=direct||explore?routingAttributes(deal,l):'';
 const attr=`data-game="${slug}" data-name="${name}" data-position="${position}"`;
 const url=esc(p?.url||deal.url||detail);
 const target=market?`data-market-url="${url}" role="button" aria-disabled="true"`:`href="${url}"`;
 const buy=direct||info?`${target} ${gate} data-outbound="${provider}"`:explore?`href="${url}" ${gate} data-discovery="lootbar"`:`href="${detail}" data-maintenance="true"`;
 const reason=holdFor(slug)?.reason;
 const risk=direct?c.risks[slug]:explore?riskFor(c,g,deal):reason?c[reason]:'';
 const caption=direct?(deal.enabled&&deal.conservative?c.product:c.buy):info?c.product:explore?c.browse:c.read;
 return article+`<div class="store-actions"><a class="button ${direct?'topup-action':explore?'find-product':'info-action'}" ${buy} ${attr} ${direct||explore?'target="_blank" rel="sponsored noopener noreferrer"':''}>
 ${img}<h3 data-affinity="name">${name}</h3>
 <span class="store-sub">${direct||explore?`<span class="card-provider">${esc(p?.name||'LootBar')} · ${esc(c.ad)}</span>`:esc(c.guide)}
 ${direct?`<span class="deal-line" data-affinity="discount"><span class="deal-note" data-check>${esc(c.look)}</span>${p?'':cardBenefits(l,slug)}</span>`:''}</span>
 <span class="cta-face">${esc(caption)}</span></a></div>
 ${market?`<button type="button" class="market-prompt" data-pick-market>${esc(c.market)} ↓</button>`:''}
 ${info&&position==='catalog'?riskSlot(c,risk):risk?`<span class="card-risk">${esc(risk)}</span>`:''}${more}</article>`;
}

export function catalogTemplate(l){
 const c=ui[l];
 // Preserve the local slug as the analytics key when a verified global product has a different slug.
 const aliases={};
 if(l!=='ko')for(const g of catalog.items){
   const d=destinationFor(g,'',Date.now(),l);
   if(d.linkType!=='info')continue;
   const productSlug=d.url.split('/').at(-1);
   if(productSlug!==g.slug)aliases[g.slug]=productSlug;
 }
 return `<template id="catalog-row" data-ten-aliases="${esc(JSON.stringify(aliases))}"><div class="store-actions">
 <a class="button find-product" data-product-template="${esc(c.product)}" data-position="catalog" target="_blank" rel="sponsored noopener noreferrer">
 <img width="96" height="96" class="game-art" data-affinity="art" loading="lazy" decoding="async" alt=""><h3 data-affinity="name"></h3>
 <span class="store-sub">LootBar · ${esc(c.ad)}</span><span class="cta-face">${esc(c.browse)}</span></a></div>
 ${riskSlot(c,c.browseNote)}<details class="card-more"><summary aria-label="${esc(c.more)}"><span aria-hidden="true">•••</span></summary><div><a class="code-action">${esc(c.read)}</a></div></details></template>`;
}
