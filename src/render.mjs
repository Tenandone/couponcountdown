import {issuerChecks} from './issuer-checks.mjs';
import {iosItems} from './ios-products.mjs';
import {esCheck} from './es-checks.mjs';
import {standards,globalRoutes,englishRoutes,readingList,sellerWarning} from './acquisition-content.mjs';
import {productIntent,intentTitle,intentDescription} from './product-intent.mjs';
import {shareBar,buyerIndex} from './share.mjs';
import {buyerNotes,buyerTitle,buyerDescription} from './buyer-notes.mjs';
import ui from '../data/home-ux.json' with {type:'json'};
import {catalogTemplate,holdFor,routingAttributes,riskFor,discovery,icon,storefrontCard,storefrontOrder} from './storefront.mjs';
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
import {offerFor,destinationFor} from './offers.mjs';
import guideSources from '../data/guide-sources.json' with {type:'json'};
const eligible=(g)=>offerFor(g).enabled;
const status=(g,l)=>availability(g,l,offerFor(g).state==='review'?'review':null);
import {viewCounter} from './page-views.mjs';
export function iconHead(origin,custom=false){return `<link rel="icon" href="/favicon.svg?v=4" type="image/svg+xml"><link rel="icon" href="/icons/favicon-32x32.png?v=4" sizes="32x32" type="image/png"><link rel="icon" href="/icons/favicon-16x16.png?v=4" sizes="16x16" type="image/png"><link rel="shortcut icon" href="/favicon.ico?v=4"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=4" sizes="180x180"><link rel="manifest" href="/site.webmanifest?v=4"><meta name="theme-color" content="#3449e6">${custom?'':`<meta property="og:image" content="${origin}/icons/topup-4.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Coupon Countdown · Game top-ups and codes">`}`;}
import {copy} from './guide-copy.mjs';
import {guide,guideSlugs,helpLink,helpSection,interactionLabels,schedule} from './guides.mjs';

import {alternates,hreflang} from './seo.mjs';
import {availability} from './availability.mjs';

import {marketCopy} from './markets/locales.mjs';
import { locales, localeOrder } from './locales.mjs';
export const TIKTOK='https://www.tiktok.com/coin?rc=MNN8WQ8P';
export const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fill=(s,g)=>s.replaceAll('{game}',g);
const arrow='<span aria-hidden="true">↗</span>';
const bolt='<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="64" height="64" rx="18" fill="#3449e6"/><path d="M50 21A21 21 0 1 0 50 43" fill="none" stroke="white" stroke-width="8" stroke-linecap="round"/><path d="M41 9 22 35H34L30 55 50 28H38Z" fill="#9bffda"/></svg>';
export function gameName(g,lang){return g.names?.[lang]||g.names?.en||g.name;}
const route=(l,g)=>g?.marketPath?`/${l}/${g.marketPath}`:`/${l}/${g?`games/${g.slug}/`:''}`;
function outbound(url,label,kind,pos,game='',name='') {return `<a class="button ${kind==='tiktok'?'button-tiktok':''}" href="${escape(url)}" target="_blank" rel="sponsored noopener" data-outbound="${kind}" data-position="${pos}" data-game="${escape(game)}" data-name="${escape(name)}">${label} ${arrow}</a>`;}
function productCTA(g,l,label,pos){
  const state=status(g,l),offer=offerFor(g);
  const attrs=`data-game="${g.slug}" data-name="${escape(gameName(g,l))}"`;
  if(!eligible(g))return `<button class="button maintenance" disabled data-maintenance="true" ${attrs}>${state.label}</button>`;
  const link=outbound(offer.url,escape(offer.conservative?ui[l].product:label),'lootbar',pos,g.slug,gameName(g,l)).replace('data-outbound=',`data-alternative="${escape(wording(l))}" ${routingAttributes(destinationFor(g,'',Date.now(),l),l)} data-outbound=`);
  return state.state==='restricted'?link.replace(' href=', ' role="button" aria-disabled="true" data-market-url='):link;
}
function adLabel(l){return `<span class="ad-label">${locales[l].adLabel}</span>`;}
export function header(l,g){const t=locales[l];return `<a class="skip" href="#main">${t.skip}</a><header class="header shell"><a class="brand" href="/${l}/" aria-label="CouponCountdown ${t.home}"><span class="brand-mark">${bolt}</span><span>Coupon<span class="brand-light">Countdown</span></span></a><nav aria-label="${t.games}">${helpLink(l,'header','','Discord')}<a class="nav-games" href="/${l}/#games" aria-label="${t.games} · ${t.search}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span>${t.games}</span></a><details class="language"><summary><span class="globe" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg></span><span class="language-full">${t.label}</span><span class="language-mini">${l.toUpperCase()}</span></summary><div class="language-menu">${localeOrder.filter(k=>locales[k]).map(k=>`<a href="${route(k,g)}" lang="${locales[k].tag}" hreflang="${hreflang(k)}" data-language="${k}" ${k===l?'aria-current="true"':''}>${locales[k].label}</a>`).join('')}</div></details><button type="button" class="theme-button" data-theme-toggle aria-label="${network[l].mode}"><svg class="night-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/></svg><svg class="day-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg></button></nav></header>`;}
function relatedCard(g,l){
  const t=locales[l],name=gameName(g,l),hasGuide=guideSlugs.includes(g.slug);
  const info=hasGuide?`<a class="guide-shortcut" aria-label="${escape(name)} · ${escape(copy[l].codes)} →" href="${route(l,g)}#codes">${copy[l].codes} →</a>`:'';
  const target=`href="${route(l,g)}"`;
  const action=info||`<a class="guide-shortcut" aria-label="${escape(name)} · ${escape(t.detail)} →" href="${route(l,g)}">${t.detail} →</a>`;
  return `<article class="game-card" data-slug="${g.slug}" data-category="${g.category}" data-availability="${!eligible(g)?'maintenance':status(g,l).state==='restricted'?'restricted':'available'}" data-search="${escape([name,g.name,g.slug,...Object.values(g.names||{}),...(g.aliases||[])].join(' '))}"><a class="game-art" ${target} tabindex="-1" aria-label="${escape(name)}"><img src="${g.localImage}" srcset="${g.smallImage} 160w${g.artWidth>160?`, ${g.localImage} ${g.artWidth}w`:''}" sizes="(max-width: 650px) 45vw, (max-width: 1100px) 23vw, 190px" alt="" width="320" height="320" loading="lazy" decoding="async"></a><div class="game-body"><h3><a ${target}>${escape(name)}</a></h3>${action}</div></article>`;}
function linkReason(t){return `<aside class="link-reason"><h2>${t.whyTitle}</h2><p>${t.whyText}<br>${t.whyReturn}</p></aside>`;}
function faq(t,items){return `<section class="faq shell"><div><span class="section-kicker">FAQ</span><h2>${t.faq}</h2></div><div>${items.map(([q,a])=>`<details><summary>${escape(q)}<span aria-hidden="true">+</span></summary><p>${escape(a)}</p></details>`).join('')}</div></section>`;}
export function footer(l,includeMarkets=false){const t=locales[l];return `<footer class="shell">${viewCounter(l)}${links(l,['guides','events','top-up','about','terms'],'footer-nav')}<div class="footer-top"><a class="brand" href="/${l}/"><span class="brand-mark">${bolt}</span><span>Coupon<span class="brand-light">Countdown</span></span></a><span>${t.footer}</span></div><p>${t.affiliate}</p><div class="footer-bottom"><span>© ${new Date().getUTCFullYear()} Coupon Countdown</span>${helpLink(l,'footer','',copy[l].help+' · SLG NEXUS')}${includeMarkets?`<a href="/${l}/markets/">${marketCopy[l].title}</a>`:''}<a href="/${l}/privacy/">${t.privacy}</a><button class="text-button" data-analytics-settings>${t.settings}</button></div></footer><aside class="consent" aria-label="${escape(t.settings)}" hidden><p>${t.consent}</p><button data-consent="yes">${t.allow}</button><button data-consent="no">${t.decline}</button></aside>`;}
function purchaseBar(l,g,pos){
  if(!g)return '';
  const c=ui[l],p=partnerFor(g.slug),offer=destinationFor(g,'',Date.now(),l),info=offer.grade==='B';
  if(!p&&!offer.enabled&&!info)return '';
  const label=info||offer.enabled&&offer.conservative?c.product:c.buy;
  const name=escape(gameName(g,l)),fixed=pos==='sticky',market=offer.state==='restricted';
  const action=info?discovery(l,g,pos):p?outbound(p.url,c.buy,p.provider,pos,g.slug,gameName(g,l)).replace('sponsored noopener','sponsored noopener noreferrer').replace('data-outbound=',routingAttributes(offer,l)+' data-outbound='):
    productCTA(g,l,c.buy,pos);
  const detail=pos==='calendar'?route(l,g)+'#offers':'#offers';
  return `<aside class="charge-strip ${fixed?'mobile-sticky':'quick-charge'}" data-provider="${p?.provider||'lootbar'}" aria-label="${name} · ${fixed?label:c.conditions}" ${fixed?'hidden':''}>
     <div class="charge-copy"><a class="charge-terms" data-partner="${p?.provider||'lootbar'}" href="${detail}">${p?.name||'LootBar'} · ${c.ad} · ${c.conditions}</a>
     ${fixed||info?'':'<strong class="deal-note">'+escape([c.items[g.slug],c.check].filter(Boolean).join(' · '))+'</strong>'}<span>${escape(info?riskFor(c,g,offer):c.risks[g.slug])}</span><small>${escape(c.fee)}</small></div>
     ${market&&pos==='detail_top'?regionPicker(l):''}
     <div class="charge-direct">${action.replace('class="button','aria-label="'+escape(label)+' · '+name+'" class="button')}</div></aside>`;
}
export function head(l,title,description,path,origin,assets,extra={}){const t=locales[l],meta=publishing.seo[l+'/'+path];if(meta)({title,description}=meta);
else if(l==='es-419'&&path){
  title+=' · Latinoamérica';
  if(path==='privacy/')description='Revisa qué se guarda en tu navegador, cómo desactivar las estadísticas y qué datos evitar al pedir ayuda por Discord.';
  if(path==='terms/')description='Condiciones de uso de las guías para Latinoamérica. Consulta los límites de las promociones, los reclamos al vendedor y el canal de correcciones.';
}
const game=extra.game;
if(game&&buyerTitle(l,game)){title=game.content?.[l]?.title||buyerTitle(l,game);description=game.content?.[l]?.description||buyerDescription(l,game);}
const card=game?origin+'/icons/share/'+game.slug+'.jpg':'';
const social=card?`<meta property="og:image" content="${card}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${escape(gameName(game,l))}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${card}"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}">`:'';
return `<!doctype html><html lang="${t.tag}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)} | Coupon Countdown</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${origin}/${l}/${path}">${alternates(origin,path)}${extra.noindex?'<meta name="robots" content="noindex,follow">':''}<meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${origin}/${l}/${path}">${social}${iconHead(origin,!!card)}<link rel="stylesheet" href="${assets.css}"><script type="module" src="${assets.js}"></script>${assets.stats?`<script type="module" src="${assets.stats}"></script>`:''}</head><body data-locale="${l}" data-game-slugs="${path==='community/'?articles.join(' '):''}" ${campaign(l,path)} data-local-label="${deviceTime(l)}" data-expired-label="${network[l].offerEnd}" data-excluded-label="${network[l].excluded}" ${interactionLabels(l)} data-results="${escape(t.searchCount)}" data-filtered-title="${escape(t.filteredTitle)}" data-all-title="${escape(t.all)}" data-ga="${escape(extra.ga||'')}">${['privacy/','community/','about/','terms/','events/','guides/','top-up/'].includes(path)?ld({'@context':'https://schema.org','@type':path==='about/'?'AboutPage':path==='community/'?'ContactPage':path==='guides/'?'CollectionPage':'WebPage',name:title,inLanguage:t.tag,url:origin+'/'+l+'/'+path,description}):''}`;}
function ld(data){return `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>`;}
export function home(l,games,origin,assets,ga,root=false){
 const t=locales[l],c=ui[l],ks=games.find(g=>g.slug==='kingshot'),events=schedule(l,'kingshot',Date.now(),true);
 const filter=(v,n)=>`<button type="button" data-filter="${v}" aria-pressed="${v==='all'}">${escape(n)}</button>`;
 const title=root?'Game Recharge Offers & Top-Up Discounts Worldwide':c.heading;
 let doc=head(l,title,root?'Find game top-up deals by title, check regional restrictions, fees and promo terms, then go straight to the seller. Browse free redeem codes separately.':c.meta,'',origin,assets,{ga});
 const firstArt=storefrontOrder(games)[0]?.smallImage;
 if(firstArt)doc=doc.replace('</head>','<link rel="preload" as="image" fetchpriority="high" href="'+escape(firstArt)+'"></head>');
 if(root)doc=doc.replace('rel="canonical" href="'+origin+'/en/"','rel="canonical" href="'+origin+'/"')
  .replace('property="og:url" content="'+origin+'/en/"','property="og:url" content="'+origin+'/"')
  .replace('<body ','<body data-root="true" ');
 return doc+header(l)+`<main id="main" class="shop-home">
 <section class="catalog shell" id="games" aria-labelledby="dispatch-title">
  <div class="dispatch"><a class="suggest-locale" data-browser-lang hidden></a>
   <h1 id="dispatch-title">${escape(root?'Game top-ups & deals':c.heading)}</h1>
   <nav class="utility" aria-label="${escape(c.guide+' · '+c.events)}">${[['guides',c.guide],['events',c.events],['top-up',c.topup]].map(([k,short])=>`<a href="/${l}/${k}/" aria-label="${escape(short+' · '+label(l,k))}">${escape(short)}</a>`).join('')}</nav>
   <a class="saved-shortcut" href="/${l}/guides/#saved">${icon('bookmark')}${escape(c.saved)}</a>
  </div>
  <div class="search-zone"><div class="search-wrap">${icon('search')}<input type="search" id="game-search" autocomplete="off" spellcheck="false" enterkeyhint="search" autocapitalize="off" placeholder="${escape(c.search)}" data-compact="${({ko:'게임 검색',en:'Search games',ja:'ゲーム検索','zh-tw':'搜尋遊戲','es-es':'Buscar juegos','es-419':'Buscar juegos','pt-br':'Buscar jogos',ru:'Найти игру'})[l]}" aria-label="${escape(c.search)}" aria-controls="all-grid"><button class="clear-search" hidden aria-label="${t.clear}">×</button><span class="search-key" aria-hidden="true">/</span></div>
   <div class="market-field">${regionPicker(l)}<span class="market-display" aria-hidden="true" data-market-label="${escape(c.country)}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg><span>${escape(c.country)}</span></span></div>
  </div>
  <div class="suggestions" data-suggestions data-clear-history="${escape(c.forget)}" data-history-label="${escape(c.recentQuery)}" data-try="${escape(c.tryLabel)}" hidden></div>
  <section id="all-games" aria-labelledby="all-heading">
    <h2 id="all-heading" class="visually-hidden">${escape(t.all)}</h2>
    <div class="catalog-tools" id="popular"><div class="filters" role="group" aria-label="${t.games}">
     ${filter('all',t.allTab)}${filter('available',c.topup)}${filter('coupon',c.coupons)}
     <select data-kind aria-label="${escape(c.type)}"><option value="">${escape(c.type)}</option><option value="top-up">${escape(t.topups)}</option><option value="game-key">${escape(t.keys)}</option><option value="gift-card">${escape(t.gifts)}</option></select>
    </div><span id="result-count" role="status" aria-live="polite">${games.length} ${escape(t.countLabel)}</span></div>
    <div class="grid-caption"><strong data-picks>${escape(c.picks)}</strong><small>${escape(c.fee)}</small></div>
    ${catalogTemplate(l)}
    <div class="game-grid store-grid" id="all-grid">${storefrontOrder(games).map((g,index)=>storefrontCard(l,g,'catalog',index)).join('')}</div>
    <button class="show-more" data-show-more hidden>${t.showMore}</button>
    <div class="empty" hidden><h3 data-empty-search="${escape(t.noResults)}">${t.noResults}</h3><div data-alternatives aria-label="${escape(c.also)}"></div><button data-reset>${t.clear}</button>${helpLink(l,'request_game','',copy[l].help)}</div>
  </section>
  ${root?'<p class="purchase-note"><strong>Buying from another country?</strong> Choose the region of your game account, even when travelling. The currency shown at checkout can differ from the one you use at home. Compare the final price with your in-game store, including exchange fees. <a href="/en/top-up/">Top-up guide →</a></p>':''}
  <section class="recent-section" hidden><h2>${t.recent}</h2><div class="recent-list"></div></section>
 </section>
 ${root?globalRoutes():l==='en'?englishRoutes():''}
 ${buyerIndex(l,games,escape)}
 <div class="shell home-news">
  <div class="spotlight" ${events?'':'hidden'}><a href="/${l}/games/kingshot/"><img src="${ks?.smallImage||'/icons/icon-192.png'}" width="52" height="52" loading="lazy" alt="">${escape(gameName(ks||{name:'Kingshot'},l))} →</a>${events}</div>
  <div class="home-more">${latest(l,games,(g,x)=>escape(gameName(g,x)))}
  <a class="hot-guide" href="/${l}/guides/#saved">${network[l].saved} →</a> <a class="hot-guide" href="/${l}/games/crimson-desert/">${escape(gameName(editorial['crimson-desert'],l))} · ${network[l].guides} →</a></div>
 </div>

 <section class="shell tiktok" aria-labelledby="tiktok-heading"><div class="tiktok-content">${adLabel(l)}<h2 id="tiktok-heading">${t.tiktok}</h2><p class="offer-note">${t.offerNote}</p></div><div class="hero-actions">${outbound(TIKTOK,t.rechargeTikTok,'tiktok','hero')}</div></section>
 ${faq(t,t.faqItems)}<nav class="mini-nav" aria-label="${escape(c.topup+' · '+c.guide+' · '+c.events)}"><a href="#games">${icon('search')}${escape(c.topup)}</a><a href="/${l}/guides/">${icon('book')}${escape(c.guide)}</a><a href="/${l}/events/">${icon('ticket')}${escape(c.events)}</a><a href="/${l}/guides/#saved">${icon('bookmark')}${escape(c.saved)}</a></nav></main>${footer(l,true)}${ld({'@context':'https://schema.org','@type':'WebSite',name:'Coupon Countdown',url:root?origin+'/':origin+'/'+l+'/',inLanguage:t.tag})}</body></html>`;
}
export function detail(l,g,games,origin,assets,ga){
  const t=locales[l],c=copy[l],name=gameName(g,l),over=g.content?.[l]||{},offer=status(g,l);
  const partner=partnerFor(g.slug);
  const d=destinationFor(g,'',Date.now(),l),info=d.grade==='B',note=info?ui[l].productNote:ui[l].browseNote;
  const hold=holdFor(g.slug),browse=info||d.grade==='C',blocked=!eligible(g), restricted=offer.state==='restricted', hasGuide=guideSlugs.includes(g.slug);
  const top=g.category==='top-up', key=g.category==='game-key';
  const offerTitle=fill(top?t.gameTitle:key?t.keyTitle:t.giftTitle,name);
  const subject=offer.state==='review'?name+' · '+t[top?'topups':key?'keys':'gifts']:name;
  const heading=buyerTitle(l,g)&&(partner||!blocked)&&!over.cta?name+' · '+ui[l].topup:hold?name+' · '+ui[l][hold.reason]:browse&&!hasGuide?subject:(!blocked&&over.h1)|| (hasGuide?name+' · '+(partner||!blocked?ui[l].topup+' · ':'')+c.codes:blocked?subject+' · '+offer.label:fill(top?t.gameH1:key?t.keyTitle:t.giftTitle,name));
  const sku=ui[l].items[g.slug]||'';
  const productName=[name,sku].filter(Boolean).join(' ');
  const title=(!blocked&&over.title)||buyerTitle(l,g)||intentTitle(l,g)||(partner||!blocked?productName+' · '+ui[l].intent+(hasGuide?' · '+c.codes:'') :heading);
  const description=(!blocked&&over.description)||buyerDescription(l,g)||intentDescription(l,g)||esCheck(l,g)||(hold?heading+' · '+ui[l].conditions:(partner||!blocked)&&!over.description?[productName,partner?.name||"LootBar",ui[l].savings,ui[l].risks[g.slug]].join(" · "):browse&&!hasGuide?subject+' · '+note:(!blocked&&!restricted&&over.description)||(hasGuide?name+' · '+reviewText(l,g.slug).about:blocked||restricted?subject+' · '+offer.note:
    (top?fill(t.gameDescription,name):title+'. '+t.keyIntro)));
  const faqs=blocked||restricted?[]:over.faq||(top?t.gameFaq.map(x=>x.map(y=>fill(y,name))):t.faqItems);
  const intro=hold?ui[l][hold.reason]:browse?note:offer.note||(top?t.gameIntro:t.keyIntro);
  const recommended=games.filter(x=>x.category===g.category&&x.slug!==g.slug&&(eligible(x)||info&&destinationFor(x).grade==='B'));
  // Rotate through the category instead of always recommending the first five listings.
  const offset=games.findIndex(x=>x.slug===g.slug)%Math.max(1,recommended.length);
  const related=[...recommended.slice(offset),...recommended.slice(0,offset)].slice(0,6);
  const html=head(l,title,description,`games/${g.slug}/`,origin,assets,{ga,game:g})+header(l,g)+
    `<main id="main" class="detail-main" data-game-page="${g.slug}"><div class="shell">
      <a class="breadcrumb" href="/${l}/#games">← ${t.back}</a>
      <section class="detail-heading"><img class="product-art" src="${g.localImage}" srcset="${g.smallImage} 160w${g.artWidth>160?`, ${g.localImage} ${g.artWidth}w`:''}" sizes="158px" alt="${escape(name)}" width="158" height="158" fetchpriority="high">
        <div><span class="kicker">${hasGuide?'COUPON COUNTDOWN':t[top?'topups':key?'keys':'gifts']}</span>
        <h1>${escape(heading)}</h1>${hasGuide?saveButton(g.slug,l):''}${helpLink(l,'game',g.slug,c.community+' · SLG NEXUS')}</div>
      </section>
      ${purchaseBar(l,g,'detail_top')}
      ${(!blocked||hasGuide)?`<div class="fast-path">${hasGuide?`<a href="#codes">${c.codes}</a>`:''}${partner?partnerJump(l,g.slug,'detail_nav'):!blocked?`<a href="#offers">${ui[l].conditions} ↓</a>`:''}${hold?'':`<a href="#compare">${network[l].compare} ↓</a>`}</div>`:''}
      ${shareBar(l)}
      ${buyerNotes(l,g)}${productIntent(l,g)}${sellerWarning(l,g)}${issuerChecks(l,g)}${iosItems(l,g,escape)}
      ${hasGuide?reviewGame(l,g.slug):''}
      ${guide(l,g.slug)}
      ${hasGuide?sourcesPanel(l,g.slug):''}
      ${partner?partnerPanel(l,g,'detail_hero'):`<section id="offers" class="product">
        <div><h2>${hold||browse?ui[l].conditions:blocked?offer.label:escape(offerTitle)}</h2><p class="product-intro">${escape(intro)}</p>
        ${hold?`<a class="issuer-notice" href="${escape(hold.source)}" target="_blank" rel="noopener noreferrer">${escape(name)} · ${escape(ui[l][hold.reason])} ↗</a>`:issuerTip(l,g.slug)+reviewDetails(l,g)+detailsFor(l,g)+deal(l,g)}${blocked?'':`<p class="disclosure">${adLabel(l)} ${t.affiliate}</p>`}</div>
        <div>${browse?`<div class="discovery-info"><p class="card-fee">${adLabel(l)} ${ui[l].fee}</p>${discovery(l,g,'detail_hero')}</div>`:blocked?`<p data-maintenance="true" class="product-note">${escape(ui[l].blocked)}</p>`:productCTA(g,l,over.cta||(top?ui[l].buy:t.buy),'detail_hero')}
          ${restricted?`<span class="market-prompt">${ui[l].market}</span>`:''}${blocked?'':`<p class="product-note">${t.onLootbar} ${arrow}</p>`}</div>
      </section>`}
      ${(blocked||info)&&!hasGuide?(hold?`<details class="archived"><summary>${escape(ui[l].conditions)}</summary>${worksheet(l,g)}</details>`:worksheet(l,g)):''}
      ${hold?'':`<details class="cost-tools"><summary>${network[l].compare} · ${escape(name)}</summary>${desk(l,g.slug)}</details>`}
      ${blocked?'':linkReason(t)}
      ${top&&!blocked?`<section class="steps"><h2>${t.how}</h2><ol>${t.steps.map(s=>`<li>${s}</li>`).join('')}</ol></section>`:''}
    </div>
    ${faqs.length?faq(t,faqs):''}
    <section class="shell related"><h2>${t.related}</h2>
      <div class="game-grid">${related.map(x=>relatedCard(x,l)).join('')}</div>
    </section></main>`+footer(l)+((blocked&&!partner&&!info)||publishing.placement==='inline'?'':purchaseBar(l,g,'sticky'));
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
 const t=network[l],c=copy[l],heading=key==='top-up'?ui[l].intent:label(l,key);
 const start=head(l,heading,({about:t.editorial,terms:t.termsBody,guides:c.summary,events:c.current+' · '+c.summary,'top-up':ui[l].savings+' '+ui[l].meta})[key],key+'/',origin,assets,{ga})+header(l,{marketPath:key+'/'});
 const directory=key==='guides';
 let html='';
 if(directory)html=listing(l,games);
 if(key==='events'){
   html=regionPicker(l)+Object.entries(guideSources).filter(([,game])=>'events' in game&&game.events?.length).map(([slug])=>
     `<div class="event-group"><a href="/${l}/games/${slug}/#events" data-event-link>${escape(gameName(games.find(g=>g.slug===slug)||editorial[slug],l))} →</a>
     ${purchaseBar(l,games.find(g=>g.slug===slug),'calendar')}
     ${schedule(l,slug).replace('id="events"','id="events-'+slug+'"')}<a download href="/events/${slug}.ics">${t.remind} ↓</a> · ${remindLink(l,slug)}</div>`).join('');
   html+=links(l,['guides','top-up']);
 }
 if(key==='top-up'){
   const available=storefrontOrder([...games.filter(g=>partnerFor(g.slug)),...checkedGames(games),...games.filter(g=>g.category==='top-up'&&destinationFor(g).grade==='B')]);
   html=`${regionPicker(l)}
   <section id="choose-game"><h2>${ui[l].topup}</h2>
   <label class="offer-filter">${locales[l].search}<input type="search" data-offer-search autocomplete="off"></label>
   <p data-offer-empty role="status" hidden>${locales[l].noResults}</p>
   <p class="collection-fee">${ui[l].fee}</p><div class="store-grid offer-list">${available.map((g,i)=>storefrontCard(l,g,'topup',i)).join('')}</div></section>${buyerIndex(l,games,escape)}${readingList(l,games,ui[l].conditions,escape)}${compare(l)}`;
 }
 if(key==='terms'||key==='about')html=`<p>${key==='about'?t.editorial:t.termsBody}</p>${key==='about'?standards(l):''}<h2>${c.help}</h2><p>${c.request}</p>
  <p>${locales[l].affiliate}</p>${helpLink(l,key,'',c.help+' →')}${links(l,['guides','events'])}`;
 return start+`<main id="main" class="shell hub-section"><span class="kicker">COUPON COUNTDOWN</span><h1>${heading}</h1>${html}</main>`+footer(l)+'</body></html>';
}

export function standalone(l,slug,origin,assets,ga){
 const name=gameName(editorial[slug],l),title=name+' · '+(['arc-raiders','crimson-desert'].includes(slug)?network[l].guides:copy[l].codes);
 const path='games/'+slug+'/';
 return head(l,title,reviewText(l,slug).about,path,origin,assets,{ga,game:{...editorial[slug],slug}})+header(l,{slug})+
 `<main id="main" class="shell hub-section" data-game-page="${slug}"><a class="breadcrumb" href="/${l}/guides/">← ${network[l].guides}</a>
 <h1>${escape(title)}</h1>${saveButton(slug,l)}${reviewGame(l,slug)}${guide(l,slug)}${sourcesPanel(l,slug)}
 <details class="cost-tools"><summary>${network[l].compare} · ${escape(name)}</summary>${desk(l,slug)}</details>
 ${shareBar(l)}${links(l,['guides','events'])}</main>`+footer(l)+ld({'@context':'https://schema.org','@type':'Article',headline:title,...(editorial[slug].published?{datePublished:editorial[slug].published,dateModified:editorial[slug].published}:{}),url:origin+'/'+l+'/'+path,inLanguage:locales[l].tag,author:{'@type':'Organization',name:'Coupon Countdown'}})+'</body></html>';
}

function issuerTip(l,slug){
 if(slug!=='afk-journey')return '';
 const tips={
  ko:'영웅 모집이 목적이라면 패키지의 초대장 수와 다이아를 구분하세요. 영지 보상에서 이미 받을 수 있는 초대장도 먼저 확인하세요.',
  en:'Recruiting heroes? Check the number of Invite Letters separately from Diamonds. Look at unclaimed Homestead rewards before choosing a bundle.',
  ja:'英雄募集が目的なら、パックの招待状とダイヤを別々に数えましょう。ホームで受け取れる報酬も先に確認してください。',
  'zh-tw':'想招募英雄時，請分開計算禮包裡的邀請函與鑽石。購買前，先看看家園裡還有哪些獎勵沒領取。',
  'es-419':'Si buscas héroes, cuenta las cartas de invitación del paquete por separado de los diamantes. Revisa las recompensas de tu hogar que te quedan por recoger.',
  'es-es':'Para reclutar héroes, comprueba cuántas cartas de invitación trae el lote, aparte de los diamantes. Antes de pagar, revisa las recompensas pendientes de tu hogar.',
  'pt-br':'Para recrutar heróis, conte as cartas de convite do pacote separadamente dos diamantes. Veja se ainda há recompensas para resgatar no seu lar.',
  ru:'Для найма героев считайте приглашения в наборе отдельно от алмазов. Проверьте, остались ли в поместье неполученные награды.'
 };
 return '<p class="issuer-note">'+escape(tips[l])+' <a href="https://afkjourney.farlightgames.com/news/a0ae0b8ad8c35da97805079b672b7287">AFK Journey · Homestead ↗</a></p>';
}
