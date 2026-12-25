import {partnerFor,partnerPanel,partnerJump} from './partners.mjs';
import {worksheet} from './worksheet.mjs';
import {latest,cookies,deviceTime,compare,desk} from './growth.mjs';
import {publishing,campaign} from './publishing.mjs';
import {deal} from './deal.mjs';
import {reviewDetails} from './catalog-review.mjs';
import {wording} from './reminders.mjs';
import {remindLink} from './support.mjs';
import {network} from './network-copy.mjs';
import {regionPicker,articles,reviewGame,sourcesPanel,detailsFor,listing,label,links,checkedGames,saveButton,reviewText} from './network.mjs';
import editorial from '../data/editorial.json' with {type:'json'};
import {offerFor} from './offers.mjs';
import guideSources from '../data/guide-sources.json' with {type:'json'};
const eligible=(g)=>offerFor(g).enabled;
const status=(g,l)=>availability(offerFor(g).state==='review'?'octopath-traveler':g,l);
import {viewCounter} from './page-views.mjs';
export function iconHead(origin){return `<link rel="icon" href="/icons/recharge-v3.svg" type="image/svg+xml"><link rel="icon" href="/icons/favicon-32x32.png?v=3" sizes="32x32" type="image/png"><link rel="icon" href="/icons/favicon-16x16.png?v=3" sizes="16x16" type="image/png"><link rel="shortcut icon" href="/favicon.ico?v=3"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=3" sizes="180x180"><link rel="manifest" href="/site.webmanifest?v=3"><meta name="theme-color" content="#176347"><meta property="og:image" content="${origin}/icons/recharge-og-v3.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Coupon Countdown — Game codes and events">`;}
import {copy} from './guide-copy.mjs';
import {guide,guideSlugs,helpLink,helpSection,interactionLabels,schedule} from './guides.mjs';

import {alternates,hreflang} from './seo.mjs';
import {availability,catalogOrder} from './availability.mjs';

import {marketCopy} from './markets/locales.mjs';
import { locales, localeOrder } from './locales.mjs';
export const TIKTOK='https://www.tiktok.com/coin?rc=MNN8WQ8P';
export const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fill=(s,g)=>s.replaceAll('{game}',g);
const arrow='<span aria-hidden="true">↗</span>';
const bolt='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#176347"/><path d="M35 13 20 35h11l-2 16 16-24H34z" fill="#fff"/></svg>';
export function gameName(g,lang){return g.names?.[lang]||g.names?.en||g.name;}
const route=(l,g)=>g?.marketPath?`/${l}/${g.marketPath}`:`/${l}/${g?`games/${g.slug}/`:''}`;
function outbound(url,label,kind,pos,game='',name='') {return `<a class="button ${kind==='tiktok'?'button-tiktok':''}" href="${escape(url)}" target="_blank" rel="sponsored noopener" data-outbound="${kind}" data-position="${pos}" data-game="${escape(game)}" data-name="${escape(name)}">${label} ${arrow}</a>`;}
function productCTA(g,l,label,pos){
  const state=status(g,l),offer=offerFor(g);
  const attrs=`data-game="${g.slug}" data-name="${escape(gameName(g,l))}"`;
  if(!eligible(g))return `<button class="button maintenance" disabled data-maintenance="true" ${attrs}>${state.label}</button>`;
  if((state.state==='restricted'||g.slug==='wuthering-waves') && pos!=='detail_hero')return `<a class="button" href="${route(l,g)}" data-restricted ${attrs}>${g.slug==='wuthering-waves'?network[l].check:state.label} →</a>`;
  return outbound(offer.url,escape(label),'lootbar',pos,g.slug,gameName(g,l)).replace('data-outbound=',`data-alternative="${escape(wording(l))}" data-review-until="${offer.expiresAt}" data-excluded="${offer.excluded.join(',')}" data-outbound=`);
}
function adLabel(l){return `<span class="ad-label">${locales[l].adLabel}</span>`;}
function gameMenu(l,games){
  const c=copy[l];
  const events=schedule(l,'kingshot',Date.now(),true);
  return `<section class="dispatch shell" aria-labelledby="dispatch-title">
    <div class="intro"><p class="kicker">COUPON COUNTDOWN</p><h1 id="dispatch-title">${c.headline}</h1><p>${c.summary}</p>${links(l,['guides','events','top-up'])}<a class="hot-guide" href="/${l}/games/crimson-desert/">${escape(gameName(editorial['crimson-desert'],l))} · ${network[l].guides} →</a></div>
    <div class="guides">${['kingshot','whiteout-survival','last-war-survival','tiles-survive','free-fire','roblox-robux'].map(slug=>{
      const g=games.find(x=>x.slug===slug);
      return g?`<a href="${route(l,g)}" data-guide="${slug}"><img src="${g.smallImage}" width="58" height="58" alt=""><strong>${escape(gameName(g,l))}</strong><span aria-hidden="true">→</span></a>`:'';
    }).join('')}</div>
    <div class="spotlight" ${events?'':'hidden'}><a href="/${l}/games/kingshot/"><img src="${games.find(g=>g.slug==='kingshot')?.localImage||'/icons/icon-192.png'}" width="156" height="156" alt="">${escape(gameName(games.find(g=>g.slug==='kingshot')||{name:'Kingshot'},l))} →</a>${events}${partnerJump(l,'kingshot','home_event')}</div>
  </section>`;
}
export function header(l,g){const t=locales[l];return `<a class="skip" href="#main">${t.skip}</a><header class="header shell"><a class="brand" href="/${l}/" aria-label="Coupon Countdown ${t.home}"><span class="brand-mark">${bolt}</span><span>coupon<span class="brand-light">countdown</span></span></a><nav aria-label="${t.games}">${helpLink(l,'header','','Discord')}<a class="nav-games" href="/${l}/#games" aria-label="${t.search}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span>${t.games}</span></a><details class="language"><summary><span aria-hidden="true">◎</span> ${t.label} <span aria-hidden="true">⌄</span></summary><div class="language-menu">${localeOrder.filter(k=>locales[k]).map(k=>`<a href="${route(k,g)}" lang="${locales[k].tag}" hreflang="${hreflang(k)}" data-language="${k}" ${k===l?'aria-current="true"':''}>${locales[k].label}</a>`).join('')}</div></details><button type="button" class="theme-button" data-theme-toggle aria-label="${network[l].mode}">◐</button></nav></header>`;}
function card(g,l,pos){
  const t=locales[l],name=gameName(g,l),hasGuide=guideSlugs.includes(g.slug);
  const info=hasGuide?`<a class="guide-shortcut" href="${route(l,g)}#codes">${copy[l].codes} →</a>`:'';
  const partner=partnerFor(g.slug);
  const meta=!eligible(g)?'':status(g,l).state==='restricted'?t.detail:adLabel(l)+' LootBar';
  const action=pos==='related'?(info||`<a class="guide-shortcut" href="${route(l,g)}">${t.detail} →</a>`):
    partner?info+partnerPanel(l,g,'catalog'):info+`<p>${meta}</p>`+productCTA(g,l,g.category==='top-up'?network[l].check:t.buy,pos);
  return `<article class="game-card" data-slug="${g.slug}" data-category="${g.category}" data-availability="${partner?'conditions':!eligible(g)?'maintenance':status(g,l).state==='restricted'?'restricted':'available'}" data-search="${escape([name,g.name,g.slug,...Object.values(g.names||{}),...(g.aliases||[])].join(' '))}"><a class="game-art" href="${route(l,g)}" tabindex="-1" aria-hidden="true"><img src="${g.localImage}" srcset="${g.smallImage} 160w, ${g.localImage} 320w" sizes="(max-width: 650px) 45vw, (max-width: 1100px) 23vw, 190px" alt="" width="320" height="320" loading="lazy" decoding="async"></a><div class="game-body"><h3><a href="${route(l,g)}">${escape(name)}</a></h3>${action}</div></article>`;}
function linkReason(t){return `<aside class="link-reason"><h2>${t.whyTitle}</h2><p>${t.whyText}<br>${t.whyReturn}</p></aside>`;}
function faq(t,items){return `<section class="faq shell"><div><span class="section-kicker">FAQ</span><h2>${t.faq}</h2></div><div>${items.map(([q,a])=>`<details><summary>${escape(q)}<span aria-hidden="true">+</span></summary><p>${escape(a)}</p></details>`).join('')}</div></section>`;}
export function footer(l){const t=locales[l];return `<footer class="shell">${viewCounter(l)}${links(l,['guides','events','top-up','about','terms'],'footer-nav')}<div class="footer-top"><a class="brand" href="/${l}/">${bolt}<span>couponcountdown</span></a><span>${t.footer}</span></div><p>${t.affiliate}</p><div class="footer-bottom"><span>© ${new Date().getUTCFullYear()} Coupon Countdown</span>${helpLink(l,'footer','',copy[l].help+' · SLG NEXUS')}<a href="/${l}/markets/">${marketCopy[l].title}</a><a href="/${l}/privacy/">${t.privacy}</a><button class="text-button" data-analytics-settings>${t.settings}</button></div></footer><aside class="consent" hidden><p>${t.consent}</p><button data-consent="yes">${t.allow}</button><button data-consent="no">${t.decline}</button></aside>`;}
function sticky(l,g){const t=locales[l];return `<aside class="mobile-sticky" hidden>${adLabel(l)}${g?productCTA(g,l,g.category==='top-up'?network[l].check:t.buy,'sticky'):outbound(TIKTOK,t.sticky,'tiktok','sticky')}</aside>`;}
export function head(l,title,description,path,origin,assets,extra={}){const t=locales[l],meta=publishing.seo[l+'/'+path];if(meta)({title,description}=meta);
else if(l==='es-419'&&path){
  title+=' · Latinoamérica';
  if(path==='privacy/')description='Revisa qué se guarda en tu navegador, cómo desactivar las estadísticas y qué datos evitar al pedir ayuda por Discord.';
  if(path==='terms/')description='Condiciones de uso de las guías para Latinoamérica. Consulta los límites de las promociones, los reclamos al vendedor y el canal de correcciones.';
}
return `<!doctype html><html lang="${t.tag}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)} | Coupon Countdown</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${origin}/${l}/${path}">${alternates(origin,path)}${extra.noindex?'<meta name="robots" content="noindex,follow">':''}<meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${origin}/${l}/${path}">${iconHead(origin)}<link rel="stylesheet" href="${assets.css}"><script type="module" src="${assets.js}"></script>${assets.stats?`<script type="module" src="${assets.stats}"></script>`:''}</head><body data-locale="${l}" data-game-slugs="${path==='community/'?articles.join(' '):''}" ${campaign(l,path)} data-local-label="${deviceTime(l)}" data-expired-label="${network[l].offerEnd}" data-excluded-label="${network[l].excluded}" ${interactionLabels(l)} data-results="${escape(t.searchCount)}" data-filtered-title="${escape(t.filteredTitle)}" data-all-title="${escape(t.all)}" data-ga="${escape(extra.ga||'')}">${['privacy/','community/','about/','terms/','events/','guides/','top-up/'].includes(path)?ld({'@context':'https://schema.org','@type':path==='about/'?'AboutPage':path==='community/'?'ContactPage':path==='guides/'?'CollectionPage':'WebPage',name:title,inLanguage:t.tag,url:origin+'/'+l+'/'+path,description}):''}`;}
function ld(data){return `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>`;}
export function home(l,games,origin,assets,ga){const t=locales[l];const popular=['kingshot','genshin-impact','whiteout-survival','last-war-survival','tiles-survive','honkai-star-rail'].map(slug=>games.find(g=>g.slug===slug)).filter(g=>g&&eligible(g));return head(l,t.title,t.description,'',origin,assets,{ga})+header(l)+`<main id="main">${gameMenu(l,games)}${latest(l,games,(g,x)=>escape(gameName(g,x)))}<section class="catalog shell" id="games"><div class="search-zone"><div class="search-top"><div><h2>${t.search}</h2></div><span class="catalog-total">${games.length} ${t.countLabel}</span></div><div class="search-wrap"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="1.7"/><path d="m16 16 5 5" stroke="currentColor" stroke-width="1.7"/></svg><input type="search" id="game-search" autocomplete="off" placeholder="${t.placeholder}" aria-label="${t.search}" aria-controls="all-grid"><button class="clear-search" hidden aria-label="${t.clear}">×</button><span class="search-key" aria-hidden="true">/</span></div><div class="inline-choices">${regionPicker(l)}<a href="/${l}/guides/#saved">${network[l].saved} →</a></div><div class="quick-picks"><span>${t.suggested}</span>${popular.slice(0,4).map(g=>`<button data-query="${escape(gameName(g,l))}">${escape(gameName(g,l))}</button>`).join('')}</div></div><section id="popular"><p class="disclosure">${adLabel(l)} ${t.affiliate}</p><div class="section-heading"><div><h2>${t.popular}</h2></div><a href="#all-games">${t.all} <span aria-hidden="true">↓</span></a></div><div class="game-grid popular-grid">${popular.map(g=>card(g,l,'popular')).join('')}</div></section><section class="recent-section" hidden><h2>${t.recent}</h2><p class="disclosure">${adLabel(l)} ${t.affiliate}</p><div class="recent-list"></div></section><section class="tiktok" aria-labelledby="tiktok-heading"><div class="tiktok-content">${adLabel(l)}<h2 id="tiktok-heading">${t.tiktok}</h2><p class="saving">${t.save}</p><div class="hero-actions">${outbound(TIKTOK,t.rechargeTikTok,'tiktok','hero')}</div><p class="offer-note">${t.offerNote}</p></div><div class="hero-service" aria-hidden="true"><span class="coin-symbol">♪</span><span>TikTok</span></div></section>${linkReason(t)}<section id="all-games"><p class="disclosure">${adLabel(l)} ${t.affiliate}</p><div class="section-heading"><h2 id="all-heading">${t.all}</h2><span id="result-count" role="status" aria-live="polite">${games.length} ${t.countLabel}</span></div><div class="filters" role="group" aria-label="${t.games}">${[['all',t.allTab],['top-up',t.topups],['game-key',t.keys],['gift-card',t.gifts]].map(([v,n])=>`<button data-filter="${v}" aria-pressed="${v==='all'}">${n}</button>`).join('')}</div><div class="game-grid" id="all-grid">${catalogOrder(games).map(g=>card(g,l,'catalog')).join('')}</div><button class="show-more" data-show-more hidden>${t.showMore}</button><div class="empty" hidden><h3>${t.noResults}</h3><button data-reset>${t.clear}</button>${helpLink(l,'request_game','',copy[l].help)}</div></section></section>${faq(t,t.faqItems)}</main>${footer(l)}${publishing.placement==='inline'?'':sticky(l)}${ld({'@context':'https://schema.org','@type':'WebSite',name:'Coupon Countdown',url:origin+'/'+l+'/',inLanguage:t.tag})}</body></html>`;}
export function detail(l,g,games,origin,assets,ga){
  const t=locales[l],c=copy[l],name=gameName(g,l),over=g.content?.[l]||{},offer=status(g,l);
  const partner=partnerFor(g.slug);
  const blocked=!eligible(g), restricted=offer.state==='restricted', hasGuide=guideSlugs.includes(g.slug);
  const top=g.category==='top-up', key=g.category==='game-key';
  const offerTitle=fill(top?t.gameTitle:key?t.keyTitle:t.giftTitle,name);
  const subject=offer.state==='review'?name+' · '+t[top?'topups':key?'keys':'gifts']:name;
  const heading=(!blocked&&over.h1)|| (hasGuide?name+' · '+c.codes:blocked?subject+' · '+offer.label:fill(top?t.gameH1:key?t.keyTitle:t.giftTitle,name));
  const title=(!blocked&&over.title)||(hasGuide&&!blocked?name+' · '+c.codes+' · '+network[l].topup:(hasGuide||blocked)?heading:offerTitle);
  const description=(!blocked&&!restricted&&over.description)||(hasGuide?name+' · '+reviewText(l,g.slug).about:blocked||restricted?subject+' · '+offer.note:
    (top?fill(t.gameDescription,name):title+'. '+t.keyIntro));
  const faqs=blocked||restricted?[]:over.faq||(top?t.gameFaq.map(x=>x.map(y=>fill(y,name))):t.faqItems);
  const intro=offer.note||(top?t.gameIntro:t.keyIntro);
  const recommended=games.filter(x=>x.category===g.category&&x.slug!==g.slug&&eligible(x));
  // Rotate through the category instead of always recommending the first five listings.
  const offset=games.findIndex(x=>x.slug===g.slug)%Math.max(1,recommended.length);
  const related=[...recommended.slice(offset),...recommended.slice(0,offset)].slice(0,6);
  const html=head(l,title,description,`games/${g.slug}/`,origin,assets,{ga})+header(l,g)+
    `<main id="main" class="detail-main" data-game-page="${g.slug}"><div class="shell">
      <a class="breadcrumb" href="/${l}/#games">← ${t.back}</a>
      <section class="detail-heading"><img class="product-art" src="${g.localImage}" srcset="${g.smallImage} 160w, ${g.localImage} 320w" sizes="158px" alt="" width="158" height="158" fetchpriority="high">
        <div><span class="kicker">${hasGuide?'COUPON COUNTDOWN':t[top?'topups':key?'keys':'gifts']}</span>
        <h1>${escape(heading)}</h1>${hasGuide?saveButton(g.slug,l):''}${helpLink(l,'game',g.slug,c.community+' · SLG NEXUS')}</div>
      </section>
      ${(!blocked||hasGuide)?`<div class="fast-path">${hasGuide?`<a href="#codes">${c.codes}</a>`:''}${partner?partnerJump(l,g.slug,'detail_nav'):!blocked?`<a href="#offers">${network[l].check} ↓</a>`:''}<a href="#compare">${network[l].compare} ↓</a></div>`:''}
      ${hasGuide?reviewGame(l,g.slug):''}
      ${guide(l,g.slug)}
      ${hasGuide?sourcesPanel(l,g.slug):''}
      ${partner?partnerPanel(l,g,'detail_hero'):`<section id="offers" class="product">
        <div><h2>${blocked?offer.label:escape(offerTitle)}</h2><p class="product-intro">${escape(intro)}</p>
        ${reviewDetails(l,g)}${detailsFor(l,g)}${deal(l,g)}${blocked?'':`<p class="disclosure">${adLabel(l)} ${t.affiliate}</p>`}</div>
        <div>${productCTA(g,l,over.cta||(top?network[l].check:t.buy),'detail_hero')}
          ${blocked?'':`<p class="product-note">${t.onLootbar} ${arrow}</p>`}</div>
      </section>`}
      ${blocked&&!hasGuide?worksheet(l,g):''}
      <details class="cost-tools"><summary>${network[l].compare} · ${escape(name)}</summary>${desk(l,g.slug)}</details>
      ${blocked?'':linkReason(t)}
      ${top&&!blocked?`<section class="steps"><h2>${t.how}</h2><ol>${t.steps.map(s=>`<li>${s}</li>`).join('')}</ol></section>`:''}
    </div>
    ${faqs.length?faq(t,faqs):''}
    <section class="shell related"><h2>${t.related}</h2>
      <div class="game-grid">${related.map(x=>card(x,l,'related')).join('')}</div>
    </section></main>`+footer(l)+(blocked||restricted||g.slug==='wuthering-waves'||publishing.placement==='inline'?'':sticky(l,g));
  const page={'@context':'https://schema.org','@type':'WebPage',name:title,description,url:origin+route(l,g),inLanguage:t.tag,
    mainEntity:{'@type':'Thing',name},breadcrumb:{'@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:t.home,item:origin+'/'+l+'/'},{'@type':'ListItem',position:2,name,item:origin+route(l,g)}]}};
  const schema=faqs.length?ld({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqs.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}):'';
  return html+ld(page)+schema+'</body></html>';
}

export function communityPage(l,origin,assets,ga){
  const c=copy[l];
  return head(l,c.help+' · SLG NEXUS',c.request,'community/',origin,assets,{ga})+
    header(l,{marketPath:'community/'})+helpSection(l)+footer(l)+'</body></html>';
}
export function privacy(l,origin,assets,ga){const t=locales[l];return head(l,t.privacy,t.privacyText,'privacy/',origin,assets,{ga})+header(l,{marketPath:'privacy/'})+`<main id="main" class="shell privacy"><h1>${t.privacy}</h1><p>${t.privacyText}</p><p>${t.affiliate}</p><button data-analytics-settings>${t.settings}</button>${cookies(l)}${helpLink(l,'privacy','',copy[l].help)}</main>`+footer(l)+'</body></html>';}


export function extraPage(l,key,games,origin,assets,ga) {
 const t=network[l],c=copy[l],heading=label(l,key);
 const start=head(l,heading,({about:t.editorial,terms:t.termsBody,guides:c.summary,events:c.current+' · '+c.summary,'top-up':t.price})[key],key+'/',origin,assets,{ga})+header(l,{marketPath:key+'/'});
 const directory=key==='guides';
 let html='';
 if(directory)html=listing(l,games);
 if(key==='events'){
   html=Object.entries(guideSources).filter(([,game])=>'events' in game&&game.events?.length).map(([slug])=>
     `<div class="event-group"><a href="/${l}/games/${slug}/#events" data-event-link>${escape(gameName(games.find(g=>g.slug===slug)||editorial[slug],l))} →</a>
     ${partnerJump(l,slug,'calendar')}
     ${schedule(l,slug).replace('id="events"','id="events-'+slug+'"')}<a download href="/events/${slug}.ics">${t.remind} ↓</a> · ${remindLink(l,slug)}</div>`).join('');
   html+=links(l,['guides','top-up']);
 }
 if(key==='top-up'){
   const available=checkedGames(games);
   html=`<p>${locales[l].whyText} ${locales[l].whyReturn}</p>${regionPicker(l)}
   ${compare(l)}<section id="choose-game"><h2>${t.check}</h2><p>${locales[l].affiliate}</p>
   <label class="offer-filter">${locales[l].search}<input type="search" data-offer-search autocomplete="off"></label>
   <p data-offer-empty role="status" hidden>${locales[l].noResults}</p>
   ${games.filter(g=>partnerFor(g.slug)).map(g=>partnerPanel(l,g,'topup')).join('')}
   <div class="offer-list">${available.map(g=>`<a data-offer-list data-alias="${escape([g.slug,g.name,...Object.values(g.names||{}),...(g.aliases||[])].join(' '))}" data-excluded="${offerFor(g).excluded.join(',')}" data-review-until="${offerFor(g).expiresAt}" href="${route(l,g)}#offers"><img src="${g.smallImage}" loading="lazy" alt="" width="36" height="36">${escape(gameName(g,l))} →</a>`).join('')}</div></section>`;
 }
 if(key==='terms'||key==='about')html=`<p>${key==='about'?t.editorial:t.termsBody}</p><h2>${c.help}</h2><p>${c.request}</p>
  <p>${locales[l].affiliate}</p>${helpLink(l,key,'',c.help+' →')}${links(l,['guides','events'])}`;
 return start+`<main id="main" class="shell hub-section"><span class="kicker">COUPON COUNTDOWN</span><h1>${heading}</h1>${html}</main>`+footer(l)+'</body></html>';
}

export function standalone(l,slug,origin,assets,ga){
 const name=gameName(editorial[slug],l),title=name+' · '+(['arc-raiders','crimson-desert'].includes(slug)?network[l].guides:copy[l].codes);
 const path='games/'+slug+'/';
 return head(l,title,reviewText(l,slug).about,path,origin,assets,{ga})+header(l,{slug})+
 `<main id="main" class="shell hub-section" data-game-page="${slug}"><a class="breadcrumb" href="/${l}/guides/">← ${network[l].guides}</a>
 <h1>${escape(title)}</h1>${saveButton(slug,l)}${reviewGame(l,slug)}${guide(l,slug)}${sourcesPanel(l,slug)}
 <details class="cost-tools"><summary>${network[l].compare} · ${escape(name)}</summary>${desk(l,slug)}</details>
 ${links(l,['guides','events'])}</main>`+footer(l)+ld({'@context':'https://schema.org','@type':'Article',headline:title,url:origin+'/'+l+'/'+path,inLanguage:locales[l].tag,author:{'@type':'Organization',name:'Coupon Countdown'}})+'</body></html>';
}
