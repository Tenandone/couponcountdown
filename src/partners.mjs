// Routing exceptions are a separate policy. They must never enable a LootBar listing.
import ui from '../data/home-ux.json' with {type:'json'};
import registry from '../data/partners.json' with {type:'json'};
import messages from '../data/buffhub-copy.json' with {type:'json'};
import {locales,localeOrder} from './locales.mjs';

const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const approved={
  buffhub:{name:'BuffHub',origin:'https://buffhub.com',path:'/top-up/kingshot.html',slug:'kingshot',key:'aff_short',value:'kingshot',messages}
};
export function partnerFor(slug,policy=registry){
  if(!slug||policy?.version!==1||!policy.games||!Object.hasOwn(policy.games,slug))return null;
  const item=policy.games[slug];
  if(item?.state!=='conditions'||!Object.hasOwn(approved,item.provider))return null;
  const spec=approved[item.provider],vendor=policy.providers?.[item.provider];
  if(slug!==spec.slug||vendor?.name!==spec.name||vendor.origin!==spec.origin||vendor?.attribution!==spec.key)return null;
  const expected=spec.origin+spec.path+'?'+spec.key+'='+spec.value;
  if(item.url!==expected||!/^\d{4}-\d\d-\d\d$/.test(item.checkedAt)||!Number.isFinite(Date.parse(item.checkedAt)))return null;
  return {slug,provider:item.provider,name:vendor.name,url:expected,checkedAt:item.checkedAt,labels:spec.messages};
}
for(const [slug,entry] of Object.entries(registry.games)){
  if(entry.state==='blocked')continue;
  const item=partnerFor(slug);
  if(!item)throw Error('Unexpected partner or unapproved destination');
  for(const l of localeOrder)for(const field of ['title','button','short','summary','terms','caution','disclosure','fee']){
    const value=item.labels[l]?.[field];
    if(typeof value!=='string'||!value.trim()||/[<>]/.test(value))throw Error('Incomplete partner copy: '+l+' '+field);
  }
}
export function partnerJump(l,slug,position){
  const p=partnerFor(slug);if(!p)return '';
  return `<a class="partner-jump" data-partner="${p.provider}" data-position="${position}" href="/${l}/games/${p.slug}/#offers">${escape(p.name+' · '+ui[l].conditions)} →</a>`;
}
export function partnerPanel(l,g,position){
  const p=partnerFor(g?.slug);if(!p)return '';
  const c=p.labels[l],t=locales[l],card=position==='catalog',detail=position==='detail_hero';
  if(!['catalog','detail_hero','topup'].includes(position))throw Error('Unapproved partner placement');
  const name=g.names?.[l]||g.names?.en||g.name;
  const link=`<a class="button partner-cta" href="${escape(p.url)}" target="_blank" rel="sponsored noopener noreferrer" data-link-type="buffhub" data-category="top-up" data-review-status="manual_review" data-affiliate-status="referral_preserved" data-outbound="${p.provider}" data-position="${position}" data-game="${p.slug}" data-name="${escape(name)}">${escape(card?c.short:ui[l].buy+' · '+p.name)} <span aria-hidden="true">↗</span></a>`;
  const label=`<span class="ad-label">${escape(t.adLabel)}</span>`;
  if(card)return `<div class="partner-card"><span>${label} · ${escape(p.name)}</span><small>${escape(c.caution)}</small><small>${escape(c.fee)}</small>${link}</div>`;
  const aliases=escape([g.slug,g.name,...Object.values(g.names||{}),...(g.aliases||[])].join(' '));
  const date=new Intl.DateTimeFormat(t.tag,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(p.checkedAt));
  return `<section ${detail?'id="offers"':`data-partner-list data-alias="${aliases}"`} class="product partner-panel" data-partner-panel="${p.provider}" data-game="${p.slug}">
    <div><h2>${escape(c.title)}</h2><p>${escape(c.summary)}</p><p class="partner-terms">${escape(c.terms)}</p>
    <small>${escape(p.name)} · <time datetime="${p.checkedAt}">${escape(date)}</time></small></div>
    <div class="partner-action"><p class="disclosure">${label} ${escape(c.disclosure)}</p>${link}</div>
  </section>`;
}
