import catalog from '../data/catalog.json' with {type:'json'};
import raw from '../data/lootbar-catalog.raw.json' with {type:'json'};
import policy from '../data/offers.json' with {type:'json'};
import ui from '../data/home-ux.json' with {type:'json'};
import {partnerFor} from './partners.mjs';
import {offerFor} from './offers.mjs';
import {localeOrder} from './locales.mjs';
import {cardBenefits} from './deal.mjs';
import {guideSlugs} from './guides.mjs';

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const shop='https://www.lootbar.com/ko/shop/ten';
const bySlug=new Map(catalog.items.map(g=>[g.slug,g]));
if(raw.source!==shop||catalog.source!==shop)throw Error('Storefront attribution changed');
export function browseUrl(slug){
  // Only an explicit, unresolved catalog entry can use discovery. Never substitute for a
  // suspended, excluded or expired direct link, or a product missing from the register.
  const game=bySlug.get(slug);
  return game&&slug!=='kingshot'&&slug!=='whiteout-survival'&&policy.products[slug]?.state==='review'&&
    game.url===shop+'/'+game.category+'/'+slug?shop:null;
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
export const priority=['kingshot','genshin-impact','tiles-survive','last-war-survival','honkai-star-rail','whiteout-survival','zenless-zone-zero','nikke','wuthering-waves','sword-of-justice','pubg','gossip-harbor-merge-story','taka'];
export function storefrontOrder(games){
  const rank=g=>priority.includes(g.slug)?priority.indexOf(g.slug):guideSlugs.includes(g.slug)?priority.length:priority.length+1;
  return [...games].sort((a,b)=>rank(a)-rank(b));
}
export function discovery(l,g,position){
  const c=ui[l],url=browseUrl(g.slug);
  if(!url)return '';
  return `<a class="button find-product" href="${url}" data-discovery="lootbar" data-game="${g.slug}" data-name="${esc(g.names?.[l]||g.name)}" data-position="${position}" target="_blank" rel="sponsored noopener noreferrer">${esc(c.browse)} ${icon('arrow')}</a>`;
}
export function storefrontCard(l,g,position='catalog',index=0){
  const {slug}=g,c=ui[l],name=esc(g.names?.[l]||g.names?.en||g.name);
  const detail=`/${l}/games/${slug}/`,hasGuide=guideSlugs.includes(slug);
  const deal=offerFor(g),partner=partnerFor(slug),market=deal.enabled&&deal.state==='restricted';
  const provider=partner?.provider||(deal.enabled?'lootbar':''),explore=browseUrl(slug);
  const status=partner?'conditions':market?'restricted':deal.enabled?'available':explore?'catalog':'maintenance';
  const alias=esc([g.slug,g.name,c.items[slug]||'',...Object.values(g.names||{}),...(g.aliases||[])].join(' '));
  const risk=provider?c.risks[slug]:explore?c.browseNote:'';
  const marketLabel=market?`<span class="market-prompt">${esc(c.market)}</span>`:'';
  const attr=`data-game="${slug}" data-name="${name}" data-position="${position}"`;
  const enabled=partner||deal.enabled;
  let action='',destination='href="'+detail+'"';
  if(enabled){
    const url=esc(partner?.url||deal.url);
    const to=market?`data-market-url="${url}" aria-disabled="true"`:`href="${url}"`;
    const gate=partner?'':`data-review-until="${deal.expiresAt}" data-excluded="${deal.excluded.join(',')}"`;
    destination=`${to} ${gate} data-outbound="${provider}" ${attr} target="_blank" rel="sponsored noopener noreferrer"`;
    action=`<a class="button topup-action" ${destination}>${esc(c.buy)} ${icon('arrow')}</a>`;
  }else action=explore?discovery(l,g,position):`<a class="button info-action" data-maintenance="true" ${attr} href="${detail}">${esc(c.read)}</a>`;
  const sub=enabled||explore?`<span class="card-provider">${esc(partner?.name||'LootBar')} · ${esc(c.ad)}</span>`:'';
  const benefit=enabled?`<div class="deal-line"><a class="deal-note" data-check data-affinity="discount" ${destination}>${esc(c.check)}</a>${partner?'':cardBenefits(l,slug)}</div>`:'';
  const info=hasGuide?`<a class="read-guide" data-intent="guide" href="${detail}#guide">${icon('book')}${esc(c.guide)}</a>`:'';
  const cost=enabled||explore?`<div class="card-notes"><span class="card-risk">${esc(risk)}</span><span class="card-fee">${esc(c.fee)}</span></div>`:'';
  const first=hasGuide?`<a class="button code-action" data-intent="coupon" href="${detail}#codes">${icon('ticket')}${esc(c.view)}</a>`:`<a class="button code-action" href="${detail}">${esc(c.read)}</a>`;
  return `<article class="game-card store-card" data-slug="${slug}" data-category="${g.category}" data-search="${alias}" data-availability="${status}" ${position==='topup'?`data-offer-list data-alias="${alias}"`:''}>
    <div class="store-head"><a class="game-art" ${destination} data-affinity="art" tabindex="-1" aria-hidden="true"><img src="${g.smallImage}" width="76" height="76" alt="" ${index<3?'loading="eager"':'loading="lazy"'} decoding="async"></a>
    <div class="store-name"><h3><a ${destination} data-affinity="name">${name}</a></h3><div class="store-sub">${sub}${hasGuide&&enabled?`<a class="store-terms" href="${detail}">${esc(c.read)}</a>`:''}${enabled?`<a class="store-terms" href="${detail}#offers">${esc(c.conditions)}</a>`:''}</div></div>${info}</div>
    ${benefit}${cost}${marketLabel}<div class="store-actions">${first}${action}</div>
  </article>`;
}
