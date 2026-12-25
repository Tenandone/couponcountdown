import {partnerJump} from './partners.mjs';
import {reminder} from './reminders.mjs';
import {form,winter,tilesSchedule} from './support.mjs';
import approvedRecords from '../data/approvals.json' with {type:'json'};
import {classify,approved} from './review-queue.mjs';
classify([],approvedRecords);
import {readFileSync} from 'node:fs';
import sources from '../data/guide-sources.json' with {type:'json'};
import community from '../data/community.json' with {type:'json'};
import {copy} from './guide-copy.mjs';
import {instructions} from './game-instructions.mjs';
import editorial from '../data/editorial.json' with {type:'json'};
import {articles,reviewText,sourceLink,specialist,regionPicker} from './network.mjs';
import {network} from './network-copy.mjs';
import {locales} from './locales.mjs';

export const guideSlugs = [...new Set([...Object.keys(sources),...articles])];
const archives = Object.fromEntries(guideSlugs.map(slug=>{
  const key=sources[slug]?.archive;
  if(key&&!['kingshot','wos','lastwar','tilessurvive'].includes(key))throw Error('Invalid archive');
  const rows=key?JSON.parse(readFileSync(new URL('../data/'+key+'-coupons.json',import.meta.url),'utf8')).coupons:[];
  return [slug,rows];
}));

const https = url => typeof url==='string' && /^https:\/\/[^\s"<>]+$/.test(url);
const validCode = code => /^[a-zA-Z0-9_-]{2,64}$/.test(code);
export function classifyCodes(archive,verified,now) {
  // The legacy "permanent" flag and third-party claims cannot authorize an active listing.
  const seen=new Set();
  const active = verified.filter(c => validCode(c.code) && https(c.source) &&
    c.evidence==='official-announcement' && Date.parse(c.checkedAt)<=now &&
    Date.parse(c.start)<=now && now<Date.parse(c.end) &&
    !seen.has(c.code.toUpperCase()) && seen.add(c.code.toUpperCase()));
  const expired = [...new Set(archive.filter(c=>validCode(c.code) && Date.parse(c.expiresAt)<=now)
    .map(c=>c.code).filter(code=>!active.some(c=>c.code.toLowerCase()===code.toLowerCase())))];
  return {active,expired};
}

export function helpLink(l,position,slug='',label=copy[l].community){
  return `<a class="community-link" data-community-position="${position}" href="/${l}/community/${slug?'?game='+encodeURIComponent(slug):''}">${label}</a>`;
}

export function helpSection(l,now=Date.now()){
  const t=copy[l];
  if(!/^https:\/\/discord\.gg\/[a-zA-Z0-9]+$/.test(community.invite)||!https(community.fallback))throw new Error('Check community configuration');
  const isValid=Date.parse(community.expiresAt)>now;
  return `<main id="main" class="shell help-page"><span class="kicker">SLG NEXUS · Discord</span>
    <h1>${t.help}</h1><p>${t.request}</p><p class="help-game" hidden></p>
    ${form(l,t.help)}<p class="safety">${t.safety}</p>
    ${isValid?`<a class="button join" hidden data-invite="${community.invite}" data-expires="${community.expiresAt}" target="_blank" rel="noopener noreferrer">${t.join} ↗</a>`:''}
    <p data-invite-off>${t.fallback}</p>
    <a class="contact-alt" target="_blank" rel="noopener noreferrer" href="${community.fallback}">${t.alternative} ↗</a>
    <div class="guide-links"><a href="https://kingshotdata.kr/">KingshotData ↗</a><a href="https://tilessurvive.net/en/">Tiles Survive ↗</a></div></main>`;
}

const stamp=(iso,l)=>new Intl.DateTimeFormat(locales[l].tag,{timeZone:'UTC',dateStyle:'medium',timeStyle:'short',hourCycle:'h23'}).format(new Date(iso))+' UTC';
export function schedule(l,slug,now=Date.now(),home=false) {
  const t=copy[l], items=sources[slug]?.events||[];
  const events=items.filter(e=>!home || Date.parse(e.end)>now);
  if(!events.length)return slug==='tiles-survive'&&!home?`<section id="events" class="event-list"><h2>${t.current} · Tiles Survive</h2><p>${tilesSchedule[l]}</p>${sourceLink(specialist(l,slug)[1],t.current,'partner')}</section>`:'';
  return `${slug==='kingshot'?winter(l,items):''}<section class="event-list" id="events" data-events><h2>${t.current}</h2>${events.map(e=>{
    if(!https(e.source)||!(Date.parse(e.start)<Date.parse(e.end))||!/^[-a-zA-Z0-9 ]+$/.test(e.name))throw new Error('Invalid event');
    return `<article data-timer data-start="${e.start}" data-end="${e.end}">
      <strong>${e.name}</strong><time datetime="${e.end}">${stamp(e.end,l)}</time>
      <span class="timer">${now>=Date.parse(e.end)?t.ended:''}</span>
      <a href="${e.source}" data-event-link target="_blank" rel="noopener noreferrer">${t.source} ↗</a>${home?'':reminder(l,e)}</article>`;
  }).join('')}</section>`;
}

export function guide(l,slug,now=Date.now()) {
  const row=sources[slug]||editorial[slug],t=copy[l];
  if(!row)return '';
  const items=approvedRecords.filter(c=>c.slug===slug&&approved(c,now));
  const ended=items.map(c=>({code:c.code,expiresAt:c.end}));
  const {active,expired}=classifyCodes([...(archives[slug]||[]),...ended],items,now);
  const [guideUrl,eventUrl]=specialist(l,slug);
  const linkGuide=guideUrl||row.guide;
  const info=reviewText(l,slug);
  const checked=new Date(editorial[slug].checkedAt).toISOString().slice(0,16).replace('T',' ');
  const link=(url,label)=>https(url)?`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`:'';
  return `<section class="guide" id="codes"><h2>${['arc-raiders','crimson-desert'].includes(slug)?network[l].details:t.codes}</h2>
    <p>${instructions[slug]?.[l]||info.redeem}</p>
    <div class="guide-links">${link(row.redeem,t.redeem)}${link(row.official,t.official)}${sourceLink(linkGuide,t.guide,guideUrl?'partner':'source')}${slug==='tiles-survive'?'':sourceLink(eventUrl,t.current,'partner')}</div>
    ${active.some(c=>c.countries.length)?regionPicker(l):''}<p data-no-code ${active.length?'hidden':''}>${['arc-raiders','crimson-desert'].includes(slug)?'':t.none+' '+network[l].why}</p>
    <p class="byline">${network[l].checked} · ${checked} UTC</p>
    ${active.map(c=>`<article class="code" data-countries="${c.countries.join(',')}" data-timer data-start="${c.start}" data-end="${c.end}" hidden>
      <code>${c.code}</code><span>${[...c.countries,...c.servers].join(' / ')}</span><small>${network[l].checked} · ${c.checkedAt}</small><button data-copy="${c.code}">${t.copy}</button><span role="status"></span>
      <time datetime="${c.end}">${stamp(c.end,l)}</time><span class="timer"></span>${link(c.source,t.source)}</article>`).join('')}
    ${expired.length?`<details><summary>${t.history} (${expired.length})</summary><p>${t.archiveNote}</p>${expired.map(code=>`<code>${code}</code>`).join(' ')}</details>`:''}
    ${helpLink(l,'report_code',slug,['arc-raiders','crimson-desert'].includes(slug)?t.help:t.report)}${partnerJump(l,slug,'codes')}</section>${schedule(l,slug,now)}`;
}

export function interactionLabels(l){
  const t=copy[l];
  return `data-ended="${t.ended}" data-starts="${t.upcoming}" data-copied="${t.copied}" data-manual="${t.manual}"`;
}
