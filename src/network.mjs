import {partnerJump} from './partners.mjs';
import {costCheck} from './reminders.mjs';
import {network} from './network-copy.mjs';
import {locales,localeOrder} from './locales.mjs';
import {copy} from './guide-copy.mjs';
import editorial from '../data/editorial.json' with {type:'json'};
import {offerFor} from './offers.mjs';
const e=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const sections=['guides','events','top-up','about','terms'];
export const articles=Object.keys(editorial);
export function label(l,key){return network[l][key==='top-up'?'topup':key];}
export function gameTitle(g,l){return g.names?.[l]||g.names?.en||g.name;}
export function nameFor(slug,l,games){return gameTitle(games.find(g=>g.slug===slug)||editorial[slug],l);}
export const sourceLink=(url,title,kind='source')=>{
 if(!url)return '';
 const u=new URL(url);
 if(u.protocol!=='https:'||u.username||u.password)throw Error('Unsupported article source');
 return `<a href="${e(url)}" data-resource="${kind}" rel="noopener noreferrer" target="_blank">${e(title)} ↗</a>`;
};
export function reviewText(l,slug){
 const entry=editorial[slug];
 const text=entry?.text[l];
 if(!text||!entry.sources?.length||!Number.isFinite(Date.parse(entry.checkedAt)))throw Error('Incomplete guide '+l+' '+slug);
 for(const key of ['about','tip','redeem','payment'])if(!text[key]?.trim()||/[<>]/.test(text[key]))throw Error('Review text '+slug+' '+l+' '+key);
 return text;
}
export function reviewGame(l,slug){
 const t=network[l],entry=editorial[slug],x=reviewText(l,slug);
 return `<section class="review-grid" id="guide"><div><h2>${t.intro}</h2><p>${e(x.about)}</p></div><div><h2>${t.tip}</h2><p>${e(x.tip)}</p></div></section>`;
}
export function sourcesPanel(l,slug){
 const t=network[l],item=editorial[slug];
 const date=new Intl.DateTimeFormat(locales[l].tag,{dateStyle:'medium',timeStyle:'short',timeZone:'UTC',hourCycle:'h23'}).format(new Date(item.checkedAt));
 return `<section class="sources-panel"><h2>${t.pay}</h2><p>${e(reviewText(l,slug).payment)}</p>
 <div class="byline">${t.checked} · <time datetime="${e(item.checkedAt)}">${date} UTC</time></div>
 <div class="sources">${item.sources.map(s=>sourceLink(s.url,s.label)).join('')}</div></section>`;
}
export function specialist(l,slug){
 const k=['en','ko','ja','zh-tw'].includes(l)?l:'en',a={'es-419':'es','es-es':'es','pt-br':'pt'}[l]||l;
 if(slug==='kingshot')return ['https://kingshotdata.kr/'+k+'/guides/kingshot-giftcode.html','https://kingshotdata.kr/'+(k==='ko'?'':k+'/')+'events/'];
 if(slug==='tiles-survive')return ['https://tilessurvive.net/'+a+'/guides/gift-code-how-to-use/','https://tilessurvive.net/'+a+'/events/calendar/'];
 return [];
}
export function regionPicker(l){
 const t=network[l],names=new Intl.DisplayNames([locales[l].tag],{type:'region'});
 return `<label class="region-picker"><span>${t.region}</span><select data-region><option value="">${t.unset}</option>${['KR','JP','TW','VN','US','GB','DE','FR','IT','ES','IN','ID','BR','MX','PH','TR','CA','TH','AU','SG','MY','HK','MO','RU','PL','SA','AE','NL','AR','CL','PT','NZ','UA'].map(code=>`<option value="${code}">${names.of(code)}</option>`).join('')}</select></label>`;
}
export function saveButton(slug,l){
 return `<button class="save-game" type="button" data-save="${e(slug)}" aria-pressed="false" data-on="${network[l].unsave}" data-off="${network[l].save}">${network[l].save}</button>`;
}
export function links(l,keys,cls='utility'){
 return `<nav class="${cls}" aria-label="${keys.map(k=>label(l,k)).join(' · ')}">${keys.map(k=>`<a href="/${l}/${k}/">${label(l,k)}</a>`).join('')}</nav>`;
}
export function listing(l,games,slugs=articles,controls=true){
 const t=network[l];
 return `<section class="guide-directory" ${controls?'id="saved"':''} data-directory>
 ${controls?`<div class="directory-tools"><input type="search" aria-label="${t.search}" placeholder="${t.search}" data-guide-search><label><input type="checkbox" data-favorites> ${t.watch}</label></div><p class="byline">${t.subscribe}</p>`:''}
 <div class="directory-grid">${slugs.map(slug=>{
 const name=nameFor(slug,l,games),g=games.find(x=>x.slug===slug),text=editorial[slug]?.text[l];
 return `<article class="directory-item" data-entry="${e(slug)}" data-lookup="${e([name,slug,...Object.values(g?.names||{}),...(g?.aliases||[])].join(' '))}">
 <a href="/${l}/games/${e(slug)}/" class="entry-heading">${g?`<img width="54" height="54" loading="lazy" src="${e(g.smallImage)}" alt="">`:`<span class="monogram" aria-hidden="true">${e(name.split(' ').map(x=>x[0]).slice(0,2).join(''))}</span>`}<strong>${e(name)}</strong></a>
 ${text?`<p>${e(text.about)}</p>`:''}<div><a class="guide-shortcut" href="/${l}/games/${e(slug)}/#${text?'codes':'offers'}">${text?(['arc-raiders','crimson-desert'].includes(slug)?t.details:copy[l].codes):t.check} →</a>${partnerJump(l,slug,'guides')}${controls?saveButton(slug,l):''}</div></article>`;
 }).join('')}</div><p data-empty-guides hidden>${locales[l].noResults}</p></section>`;
}
export function calculator(l){
 const t=network[l];
 return `<section class="calculator"><h2>${t.compare}</h2><p>${t.price} ${costCheck(l)}</p>
 ${['A','B'].map(id=>`<fieldset data-compare><legend>${id}</legend>
 <label>${t.cost}<input type="number" min="0" max="1000000000" inputmode="decimal" step="any" required></label>
 <label>${t.units}<input type="number" min="0.000001" max="1000000000" inputmode="decimal" step="any" required></label>
 <div>${t.unit}<output>—</output></div></fieldset>`).join('')}</section>`;
}
export function detailsFor(l,game){
 const o=offerFor(game);
 return !o.enabled?'':`<div class="region-line">${regionPicker(l)}<div>${o.servers.length?`<p>${network[l].servers} · ${e(o.servers.join(' / '))}</p>`:''}
 <p class="byline">${network[l].checked} · ${e(o.checkedAt)}</p></div></div>`;
}
export function checkedGames(games){return games.filter(g=>offerFor(g).enabled);}
export function validateEditorial(){
 for(const slug of articles){
  if(!/^[a-z0-9-]+$/.test(slug))throw Error('Invalid game slug');
  for(const l of localeOrder)reviewText(l,slug);
 }
}
