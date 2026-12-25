const body=document.body;
const locale=body.dataset.locale||'en';
const safeStore={get(key,fallback=null){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}},set(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}};
const recentSlugs=()=>{const value=safeStore.get('cc-recent',[]);return Array.isArray(value)?value.filter(x=>typeof x==='string'):[];};
const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();

// Saved choices are local. Never infer the account's market from its UI language.
const regionOptions=[...document.querySelectorAll('[data-region]')];
const knownMarkets='KR JP TW VN US GB DE FR IT ES IN ID BR MX PH TR CA TH AU SG MY HK MO RU PL SA AE NL AR CL PT NZ UA'.split(' ');
let region=safeStore.get('cc-region','');
if(!knownMarkets.includes(region))region='';
let experiment='',variant='';
const keyedLinks=new WeakMap();
const statusText=new WeakMap();
function refreshEligibility(){
  let wait=Infinity;
  for(const link of document.querySelectorAll('a[data-review-until]')){
    if(!keyedLinks.has(link))keyedLinks.set(link,[link.getAttribute('href'),link.innerHTML]);
    const [href,html]=keyedLinks.get(link);
    const remaining=Date.parse(link.dataset.reviewUntil)-Date.now();
    const excluded=region&&link.dataset.excluded?.split(',').includes(region);
    const disabled=!(remaining>0)||excluded;
    if(remaining>0)wait=Math.min(wait,remaining);
    if(disabled){
      link.removeAttribute('href');
      link.setAttribute('aria-disabled','true');
      if(!statusText.has(link))statusText.set(link,link.textContent);
      link.textContent=excluded?body.dataset.excludedLabel:body.dataset.expiredLabel;
    }else if(!link.hasAttribute('href')){
      link.removeAttribute('aria-disabled');
      link.setAttribute('href',href);
      link.innerHTML=html;
    }
  }
  for(const box of document.querySelectorAll('[data-deal]')){
    const excluded=!!region&&box.dataset.excluded?.split(',').includes(region);
    const market=box.querySelector('[data-deal-country]');
    const currency=box.dataset.currencies?.split(',').find(x=>x.startsWith(region+':'))?.slice(3);
    if(market)market.textContent=region?new Intl.DisplayNames([document.documentElement.lang||'en'],{type:'region'}).of(region)+(currency?' · '+currency:''):'';
    const blocked=box.querySelector('[data-deal-blocked]');
    if(blocked)blocked.hidden=!excluded;
    let shown=false;
    for(const row of box.querySelectorAll('[data-deal-offer]')){
      const left=Date.parse(row.dataset.until)-Date.now();
      row.hidden=!region||row.dataset.country!==region||excluded||!(left>0)||!document.querySelector('.product [data-outbound][href]');
      if(!row.hidden){shown=true;wait=Math.min(wait,left);}
    }
    const note=box.querySelector('[data-deal-note]');
    if(note)note.hidden=shown;
  }
  return wait;
}
let reviewTimer;
function scheduleReview(){
  clearTimeout(reviewTimer);
  const next=refreshEligibility();
  if(Number.isFinite(next))reviewTimer=setTimeout(scheduleReview,Math.min(next,2147483647));
}
for(const picker of regionOptions){
  picker.value=region;
  picker.addEventListener('change',()=>{
    if(picker.value&&!knownMarkets.includes(picker.value))return;
    region=picker.value;safeStore.set('cc-region',region);
    for(const el of regionOptions)el.value=region;
    scheduleReview();
    changeCurrency();
    updateClocks();
    refreshImpressions();
    track('market_selected',dimensions());
    if(granted())contentViews();
  });
}
scheduleReview();
window.addEventListener('pageshow',scheduleReview);
document.addEventListener('visibilitychange',scheduleReview);

const savedSet=()=>{const slugs=safeStore.get('cc-games',[]);return new Set(Array.isArray(slugs)?slugs.filter(x=>typeof x==='string'&&/^[a-z0-9-]+$/.test(x)).slice(0,80):[]);};
const favorites=savedSet(),guideSearch=document.querySelector('[data-guide-search]'),savedOnly=document.querySelector('[data-favorites]');
if(savedOnly&&location.hash==='#saved')savedOnly.checked=true;
function drawDirectory(){
  const query=normalize(guideSearch?.value||'');
  let count=0;
  for(const b of document.querySelectorAll('[data-save]')){
    const yes=favorites.has(b.dataset.save);
    b.setAttribute('aria-pressed',String(yes));
    b.textContent=yes?b.dataset.on:b.dataset.off;
  }
  for(const entry of document.querySelectorAll('[data-entry]')){
    entry.hidden=(savedOnly?.checked&&!favorites.has(entry.dataset.entry))||!normalize(entry.dataset.lookup).includes(query);
    if(!entry.hidden)count++;
  }
  const empty=document.querySelector('[data-empty-guides]');
  if(empty)empty.hidden=count>0;
}
guideSearch?.addEventListener('input',drawDirectory);
savedOnly?.addEventListener('change',drawDirectory);
window.addEventListener('hashchange',()=>{if(savedOnly){savedOnly.checked=location.hash==='#saved';drawDirectory();}});
for(const b of document.querySelectorAll('[data-save]'))b.addEventListener('click',()=>{
  const slug=b.dataset.save;
  if(favorites.has(slug))favorites.delete(slug);else favorites.add(slug);
  safeStore.set('cc-games',[...favorites]);drawDirectory();
  track('game_saved',{...dimensions(),game:slug,saved:favorites.has(slug)?1:0});
});
drawDirectory();
const compareUnits=document.querySelector('[data-currency]');
function changeCurrency(){
  const data=document.querySelector('#compare')?.dataset.currencies;
  if(!compareUnits||!data)return;
  const next=data.split('|').find(x=>x.startsWith(region+','))?.slice(3)||'';
  if(![...document.querySelectorAll('[data-compare] input')].some(el=>el.value))compareUnits.value=next;
}
changeCurrency();
const offerSearch=document.querySelector('[data-offer-search]');
offerSearch?.addEventListener('input',()=>{
  const parts=normalize(offerSearch.value).split(/\s+/);
  let count=0;
  for(const link of document.querySelectorAll('[data-offer-list], [data-partner-list]')){
    link.hidden=!parts.every(x=>normalize(link.dataset.alias||link.textContent).includes(x));
    if(!link.hidden)count++;
  }
  document.querySelector('[data-offer-empty]').hidden=!!count;
});
function openComparison(){
  const panel=document.querySelector('.cost-tools');
  if(panel&&location.hash==='#compare'){panel.open=true;document.querySelector('#compare')?.scrollIntoView?.();}
}
window.addEventListener('hashchange',openComparison);
openComparison();
for(const btn of document.querySelectorAll('[data-deal-copy]')){
  btn.addEventListener('click',async()=>{
    refreshEligibility();
    if(!btn.closest('[data-deal-offer]')||btn.closest('[hidden]')||!btn.dataset.dealCopy)return;
    try{
      await navigator.clipboard.writeText(btn.dataset.dealCopy);
      const before=btn.textContent;
      btn.disabled=true;btn.textContent=btn.dataset.copied;
      setTimeout(()=>{btn.textContent=before;btn.disabled=false;},2000);
      track('discount_copy',dimensions());
    }catch{btn.focus();}
  });
}
const memory=document.querySelector('[data-memory]');
const amounts=()=>[...document.querySelectorAll('[data-compare] input')];
if(memory&&compareUnits){
  const key='cc-units-v1:'+memory.dataset.memory;
  const save=memory.querySelector('[data-keep]'),load=memory.querySelector('[data-recall]'),note=memory.querySelector('[role=status]');
  const getSaved=()=>{
    const v=safeStore.get(key);
    if(!v||!Array.isArray(v.n)||v.n.length!==4||!v.n.every((n,i)=>Number.isFinite(n)&&n>=((i%2)?0.000001:0)&&n<=1e9))return;
    if(![...compareUnits.options].some(o=>o.value&&o.value===v.currency)||!Number.isFinite(v.at)||v.at>Date.now())return;
    return v;
  };
  const update=()=>{
    const state=getSaved();
    load.hidden=!state;
    save.disabled=!compareUnits.value||amounts().some(el=>!el.validity.valid);
    note.textContent=state?state.currency+' · '+new Date(state.at).toLocaleString(document.documentElement.lang||'en'):'';
  };
  update();
  for(const el of [...amounts(),compareUnits])el.addEventListener('input',update);
  compareUnits.addEventListener('change',update);
  save.addEventListener('click',()=>{
    update();if(save.disabled)return;
    const at=Date.now();
    safeStore.set(key,{at,currency:compareUnits.value,n:amounts().map(el=>el.valueAsNumber)});
    update();
    note.textContent=getSaved()?.at===at?memory.dataset.ok+' · '+note.textContent:memory.dataset.fail;
  });
  load.addEventListener('click',()=>{
    const v=getSaved();if(!v)return;
    compareUnits.value=v.currency;
    amounts().forEach((el,i)=>{el.value=String(v.n[i]);el.dispatchEvent(new Event('input',{bubbles:true}));});
    update();
  });
}
function calculateDifference(){
  const vals=[...document.querySelectorAll('[data-compare]')].map(group=>{
    const [a,b]=group.querySelectorAll('input');
    return a.validity.valid&&b.validity.valid?a.valueAsNumber/b.valueAsNumber:NaN;
  });
  const diff=document.querySelector('[data-difference]'),v=vals[0]-vals[1];
  const currency=compareUnits?.value;
  if(diff)diff.value=Number.isFinite(v)?(v===0?'A = B':(v<0?'A < B':'B < A')+' · '+new Intl.NumberFormat(document.documentElement.lang||'en',{maximumSignificantDigits:7,...(currency?{style:'currency',currency,currencyDisplay:'code'}:{})}).format(Math.abs(v))):'—';
}
compareUnits?.addEventListener('change',calculateDifference);
for(const group of document.querySelectorAll('[data-compare]')){
  const [cost,units]=group.querySelectorAll('input');
  group.addEventListener('input',()=>{
    const result=cost.valueAsNumber/units.valueAsNumber;
    const ok=cost.validity.valid&&units.validity.valid&&Number.isFinite(result);
    group.querySelector('output').value=ok?new Intl.NumberFormat(document.documentElement.lang||'en',{maximumSignificantDigits:7}).format(result):'—';
    calculateDifference();
    if(ok&&!group.dataset.calculated){
      group.dataset.calculated='1';track('calculator_used',{...dimensions(),calculator:'unit_cost'});
    }
  });
}
const theme=document.querySelector('[data-theme-toggle]');
function setTheme(value){
  document.documentElement.dataset.theme=value;
  theme?.setAttribute('aria-pressed',String(value==='dark'));
}
setTheme(safeStore.get('cc-theme')==='dark'?'dark':'light');
theme?.addEventListener('click',()=>{
  const value=document.documentElement.dataset.theme==='dark'?'light':'dark';
  safeStore.set('cc-theme',value);setTheme(value);
});
function runExperiment(){
  if(experiment||!granted())return;
  const id=body.dataset.experiment;
  const local=['127.0.0.1','localhost'].includes(location.hostname);
  const request=local?new URLSearchParams(location.search).get('test'):'';
  const [test,choice]=/^(E01|E02|E03|E22|E37|E38|E39|E40|E41)_[AB]$/.test(request||'')?request.split('_'):[id,null];
  if(!choice&&body.dataset.testStart&&!(Date.parse(body.dataset.testStart)<=Date.now()&&Date.now()<Date.parse(body.dataset.testUntil)))return;
  const selectors={E01:'.dispatch',E02:'.detail-main .product',E03:'.dispatch',E22:'.save-game',E37:'.detail-main .product',E38:'.fresh',E39:'#choose-game',E40:'.product .region-picker',E41:'[data-deal-note]'};
  if(!Object.hasOwn(selectors,test))return;
  const target=document.querySelector(selectors[test]);
  if(!target||['E02','E37','E40','E41'].includes(test)&&!document.querySelector('.product [data-outbound][href]'))return;
  if(test==='E02'&&!document.querySelector('.faq'))return;
  if(test==='E39'&&!document.querySelector('[data-offer-list][href]'))return;
  experiment=test;
  const key='cc-'+test;
  variant=choice||safeStore.get(key);
  if(!['A','B'].includes(variant)){variant=Math.random()<0.5?'A':'B';safeStore.set(key,variant);}
  if(variant==='B'){
    if(test==='E01'){
      const catalog=document.querySelector('.catalog'),primary=document.querySelector('.search-zone');
      if(catalog&&primary){primary.classList.add('shell');target.before(primary);}
    }
    if(test==='E02'){
      const faq=document.querySelector('.faq');
      if(faq){target.classList.add('shell');faq.after(target);}
    }
    if(test==='E37'){
      const link=target.querySelector('[data-outbound]');
      if(link?.dataset.alternative&&link.hasAttribute('href')){
        link.textContent=link.dataset.alternative+' ↗';
        keyedLinks.set(link,[link.getAttribute('href'),link.innerHTML]);
      }
    }
    if(test==='E22'||test==='E40'||test==='E41')target.classList.add('focus-choice');
    if(test==='E38'){
      const row=target.querySelector('[data-recommend]');
      if(row?.children.length>1)row.prepend(row.children[1]);
    }
    if(test==='E39')document.querySelector('#compare')?.before(target);
    if(test==='E03')target.querySelector('.utility a[href$="/events/"]')?.classList.add('featured');
  }
  track('experiment_view',dimensions());
}

const search=document.querySelector('#game-search');
const cards=[...document.querySelectorAll('#all-grid .game-card')];
const indexed=cards.map(el=>({el,text:normalize(el.dataset.search),category:el.dataset.category}));
let category='all';
let visibleLimit=12;
function filter(){
  const query=normalize(search.value),parts=query.split(/\s+/).filter(Boolean);let count=0;
  for(const item of indexed){const match=(category==='all'||item.category===category)&&parts.every(p=>item.text.includes(p));if(match)count++;item.el.hidden=!match||(!query&&count>visibleLimit);}
  const more=document.querySelector('[data-show-more]');if(more)more.hidden=!!query||count<=visibleLimit;
  document.querySelector('#result-count').textContent=body.dataset.results.replace('{count}',String(count));
  document.querySelector('#all-heading').textContent=query?body.dataset.filteredTitle:body.dataset.allTitle;
  document.querySelector('#popular').hidden=!!query||category!=='all';
  document.querySelector('.catalog .link-reason').hidden=!!query;
  document.querySelector('.catalog .tiktok').hidden=!!query||category!=='all';
  const recent=document.querySelector('.recent-section');if(recent)recent.hidden=!!query||!recent.querySelector('.recent-list').children.length;
  document.querySelector('.empty').hidden=count!==0;
  document.querySelector('.clear-search').hidden=!search.value;
  document.querySelector('.search-key').hidden=!!search.value;
  for(const b of document.querySelectorAll('[data-filter]'))b.setAttribute('aria-pressed',String(b.dataset.filter===category));
  for(const a of document.querySelectorAll('#all-grid [data-outbound]'))a.dataset.position=query?'search':'catalog';
  if(document.querySelector('.mobile-sticky') && (query||category!=='all'))document.querySelector('.mobile-sticky').hidden=true;
  if(window.IntersectionObserver)queueMicrotask(refreshImpressions);
}
let searchTimer,lastSearch='';
function recordSearch(position='search'){
  clearTimeout(searchTimer);
  const query=normalize(search.value);
  if(!query){lastSearch='';return;}
  const key=category+':'+query;
  if(key===lastSearch)return;
  lastSearch=key;
  const matches=cards.filter(x=>!x.hidden);
  // Do not send arbitrary typed text to Analytics.
  track('game_search',{...dimensions(),game:matches.length===1?matches[0].dataset.slug:'',cta_position:position,destination:location.origin+location.pathname+'#all-games',result_count:matches.length,query_length:query.length,category});
}
search?.addEventListener('input',()=>{filter();clearTimeout(searchTimer);searchTimer=setTimeout(()=>recordSearch(),350);});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;visibleLimit=12;filter();}));
document.querySelector('[data-show-more]')?.addEventListener('click',()=>{visibleLimit+=24;filter();});
if(search)filter();
document.querySelectorAll('[data-query]').forEach(b=>b.addEventListener('click',()=>{search.value=b.dataset.query;category='all';filter();recordSearch('quick_pick');search.focus();}));
function clear(){if(!search)return;clearTimeout(searchTimer);lastSearch='';visibleLimit=12;search.value='';category='all';filter();search.focus();}
document.querySelector('.clear-search')?.addEventListener('click',clear);document.querySelector('[data-reset]')?.addEventListener('click',clear);
document.addEventListener('keydown',e=>{if(e.key==='/'&&search&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!(document.activeElement instanceof HTMLElement&&document.activeElement.isContentEditable)){e.preventDefault();search.focus();}if(e.key==='Escape'){document.querySelectorAll('.language[open]').forEach(x=>x.open=false);}});
document.querySelectorAll('[data-language]').forEach(a=>a.addEventListener('click',()=>{safeStore.set('cc-locale',a.dataset.language);track('language_change',{...dimensions(),game:location.pathname.match(/\/games\/([^/]+)/)?.[1]||'',target_locale:a.dataset.language,cta_position:'language_menu',destination:a.origin+a.pathname});}));
// The language selector is a stable x-default page. Pass inbound campaign data to the chosen path only.
if(body.dataset.root==='true'){
  const saved=safeStore.get('cc-locale');
  for(const a of document.querySelectorAll('[data-language]')){
    const next=new URL(a.href);
    for(const [k,v] of new URLSearchParams(location.search)){
      if(/^utm_(source|medium|campaign|content|term)$/.test(k)&&/^[a-z0-9_-]{1,64}$/i.test(v))next.searchParams.set(k,v);
    }
    if(/^#[a-z-]{1,32}$/i.test(location.hash))next.hash=location.hash;
    a.href=next.href;
    if(a.dataset.language===saved)a.classList.add('preferred');
  }
}

const params=new URLSearchParams(location.search);
const selected=params.get('game')||'';
const contextGame=body.dataset.gameSlugs?.split(' ').includes(selected)?selected:(selected==='kingshot'?'kingshot':'');
const helpGame=document.querySelector('.help-game');
if(helpGame&&contextGame){
  helpGame.textContent=contextGame;
  helpGame.hidden=false;
  for(const a of document.querySelectorAll('[data-language]'))a.search='?game='+contextGame;
}

const topic=document.querySelector('[data-topic]'),draft=document.querySelector('[data-draft]');
if(topic&&draft){
 const choose=()=>{
  const category=topic.value;
  draft.hidden=!['code','bug','correction','request'].includes(category);
  if(draft.hidden){draft.removeAttribute('href');return;}
  const subject=['Coupon Countdown',locale,category,contextGame].filter(Boolean).join(' · ');
  const page='https://couponcountdown.com/'+locale+'/'+(contextGame?'games/'+contextGame+'/':'');
  draft.href='mailto:nomadten@nomadeten.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(page+'\r\n');
 };
 choose();
 topic.addEventListener('change',choose);
 draft.addEventListener('click',()=>{if(!draft.hidden)track('support_draft',{...dimensions(),game:contextGame,category:topic.value});});
}

function expireInvite(){
  const link=document.querySelector('[data-invite]');
  if(!link)return;
  const remaining=Date.parse(link.dataset.expires)-Date.now();
  if(!(remaining>0)){
    link.removeAttribute('href');
    link.removeAttribute('data-invite');
    link.hidden=true;
    document.querySelector('[data-invite-off]').hidden=false;
  }else{
    link.href=link.dataset.invite;
    link.hidden=false;
    document.querySelector('[data-invite-off]').hidden=true;
    setTimeout(expireInvite,Math.min(remaining,2147483647));
  }
}
expireInvite();

for(const event of document.querySelectorAll('[data-timer]')){
  if(event.classList.contains('code')||!body.dataset.localLabel)continue;
  const fmt=new Intl.DateTimeFormat(document.documentElement.lang||'en',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'});
  const localTime=document.createElement('small');
  localTime.className='local-time';
  localTime.textContent=body.dataset.localLabel+' · '+[event.dataset.start,event.dataset.end].map(x=>fmt.format(new Date(x))).join(' → ');
  event.append(localTime);
}
const timed=[...document.querySelectorAll('[data-timer]')];
function updateClocks(){
  const now=Date.now();
  let pending=false;
  for(const item of timed){
    const start=Date.parse(item.dataset.start),end=Date.parse(item.dataset.end);
    const finished=!(now<end),early=now<start;
    const sec=Math.max(0,Math.ceil(((early?start:end)-now)/1000));
    const hhmmss=[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':');
    item.querySelector('.timer').textContent=finished?body.dataset.ended:(early?body.dataset.starts+' ':'')+hhmmss;
    if(item.classList.contains('code')){
      const outside=region&&item.dataset.countries&&!item.dataset.countries.split(',').includes(region);
      item.hidden=!!(finished||early||outside);
    }
    item.classList.toggle('ended',finished);
    if(!finished)pending=true;
  }
  const empty=document.querySelector('[data-no-code]');
  if(empty)empty.hidden=!!document.querySelector('.code:not([hidden])');
  const box=document.querySelector('.spotlight');
  if(box)box.hidden=!box.querySelector('[data-timer]:not(.ended)');
  return pending;
}
let tick;
function resume(){
  clearInterval(tick);
  if(!document.hidden&&updateClocks())tick=setInterval(()=>{if(!updateClocks())clearInterval(tick);},1000);
}
resume();
document.addEventListener('visibilitychange',resume);
window.addEventListener('pageshow',resume);
window.addEventListener('pagehide',()=>clearInterval(tick));
document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{
  const item=button.closest('.code');
  updateClocks();
  if(item.hidden)return;
  const status=item.querySelector('[role=status]');
  try{
    await navigator.clipboard.writeText(button.dataset.copy);
    status.textContent=body.dataset.copied;
    track('coupon_copy',{...dimensions(),game:location.pathname.split('/')[3]});
  }catch{
    const range=document.createRange();
    range.selectNodeContents(item.querySelector('code'));
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent=body.dataset.manual;
  }
}));

function showRecent(){const section=document.querySelector('.recent-section'),list=document.querySelector('.recent-list');if(!section)return;list.replaceChildren();for(const slug of recentSlugs().slice(0,5)){const card=cards.find(x=>x.dataset.slug===slug);if(!card||card.dataset.availability!=='available'||!card.querySelector('a[data-outbound][href]'))continue;const original=card.querySelector('[data-outbound]'),a=/** @type {HTMLAnchorElement} */(original.cloneNode(false)),image=/** @type {HTMLImageElement} */(card.querySelector('img').cloneNode());a.className='';a.dataset.position='recent';image.width=40;image.height=40;a.append(image,document.createTextNode(original.dataset.name+' ↗'));list.append(a);}section.hidden=!list.children.length;}
showRecent();
const primaryCTA=document.querySelector('.hero-actions [data-outbound], .product [data-outbound]');
const stickyCTA=document.querySelector('.mobile-sticky');
if(primaryCTA&&stickyCTA&&'IntersectionObserver' in window){
  const visibility=new IntersectionObserver(([entry])=>{stickyCTA.hidden=entry.isIntersecting||!entry.boundingClientRect||entry.boundingClientRect.bottom>=0||!!primaryCTA.closest('[hidden]');},{threshold:0});
  visibility.observe(primaryCTA);
}
// The adapter works without a GA account: all events are observable through
// `cc:analytics`. GA4 forwarding is enabled only with a real ID and consent.
window.dataLayer=window.dataLayer||[];
/** @param {...unknown} args */
function gtag(...args){if(args.length)window.dataLayer.push(arguments);}
let analyticsReady=false,view=null,viewSent=false;
const granted=()=>safeStore.get('cc-consent')==='yes';
function forward(name,params){
  gtag('event',name,{...params,transport_type:'beacon'});
}
function enableAnalytics(){
  if(analyticsReady||!granted()||!/^G-[A-Z0-9]+$/.test(body.dataset.ga||''))return;
  analyticsReady=true;
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
  gtag('js',new Date());
  gtag('config',body.dataset.ga,{page_location:location.origin+location.pathname,page_referrer:(()=>{try{return new URL(document.referrer).origin}catch{return ''}})(),send_page_view:true,allow_google_signals:false,allow_ad_personalization_signals:false});
  const script=document.createElement('script');
  script.async=true;
  script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(body.dataset.ga);
  if(location.hostname==='couponcountdown.com'&&!navigator.webdriver)document.head.append(script);
  else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('qa')==='1'){
    script.type='application/x-cc-test';document.head.append(script);
  }

}
function track(name,params){
  const isView=name==='hub_view'||name==='market_page_view';
  if(isView)view={name,params};
  const detail={event:name,...params};
  document.dispatchEvent(new CustomEvent('cc:analytics',{detail}));
  if(!granted())return;
  if(analyticsReady){
    if(!isView||!viewSent)forward(name,params);
    if(isView)viewSent=true;
  }else window.dataLayer.push(detail);
}

// Count a placement once per page, after a full second at 50% visibility with analytics consent.
const impressed=new Set(),timers=new Map();
let impressionObserver;
function stopImpressions(){
  impressionObserver?.disconnect();
  for(const id of timers.values())clearTimeout(id);
  timers.clear();
}
function observeImpressions(){
  if(!granted()||document.hidden||!('IntersectionObserver' in window))return;
  impressionObserver??=new IntersectionObserver(entries=>{
    for(const {target:a,isIntersecting,intersectionRatio} of entries){
      if(!(a instanceof HTMLAnchorElement))continue;
      clearTimeout(timers.get(a));
      timers.delete(a);
      if(!a.hasAttribute('href')||!isIntersecting||intersectionRatio<0.5||!granted()||document.hidden)continue;
      const pos=a.dataset.position,game=a.dataset.game||'tiktok-coins';
      const key=[a.dataset.outbound,pos,game].join('|');
      if(impressed.has(key))continue;
      timers.set(a,setTimeout(()=>{
        timers.delete(a);
        if(!a.hasAttribute('href')||impressed.has(key)||!a.isConnected||a.closest('[hidden]')||a.dataset.position!==pos||document.hidden||!granted())return;
        impressed.add(key);
        track('affiliate_impression',{...dimensions(),provider:a.dataset.outbound,game,game_slug:game,cta_position:pos});
      },1000));
    }
  },{threshold:0.5});
  for(const a of document.querySelectorAll('[data-outbound]'))impressionObserver.observe(a);
}
function refreshImpressions(){
  stopImpressions();
  observeImpressions();
}
const observedViews=new Set();
let contentObserver;
function contentViews(){
  const once=(event,params={})=>{
    if(granted()&&!observedViews.has(event)){
      observedViews.add(event);
      track(event,{...dimensions(),...params});
    }
  };
  if(document.querySelector('[data-game-page]'))once('game_detail_view');
  if(document.querySelector('[data-offer-search]'))once('topup_guide_view');
  if(!('IntersectionObserver' in window)||document.hidden)return;
  contentObserver??=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting||!granted()||document.hidden)continue;
      if(target.matches('[data-events]'))once('event_view');
      if(target.matches('[data-deal], [data-partner-panel]')){
        const link=target.closest('.product')?.querySelector('a[data-outbound][href]');
        if(link instanceof HTMLAnchorElement)once('topup_product_view',{provider:link.dataset.outbound,game:link.dataset.game,game_slug:link.dataset.game,cta_position:link.dataset.position});
      }
    }
  });
  for(const elem of document.querySelectorAll('[data-events], [data-deal], [data-partner-panel]'))contentObserver.observe(elem);
}
document.addEventListener('visibilitychange',()=>{if(granted()&&!document.hidden)contentViews();});
function syncConsent(){
  if(granted()){
    window['ga-disable-'+body.dataset.ga]=false;
    if(analyticsReady)gtag('consent','update',{analytics_storage:'granted'});
    enableAnalytics();
    runExperiment();
    if(analyticsReady&&view&&!viewSent){forward(view.name,{...view.params,...dimensions()});viewSent=true;}
    contentViews();
    observeImpressions();
  }else{
    stopImpressions();
    contentObserver?.disconnect();
    if(analyticsReady){
      window['ga-disable-'+body.dataset.ga]=true;
      gtag('consent','update',{analytics_storage:'denied'});
      for(const part of document.cookie.split(';')){
        const name=part.trim().split('=')[0];
        if(/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)){
          document.cookie=name+'=; Max-Age=0; Path=/';
          if(location.hostname==='couponcountdown.com')document.cookie=name+'=; Max-Age=0; Path=/; Domain=couponcountdown.com';
        }
      }
    }
  }
}
const consent=document.querySelector('.consent');
if(consent&&body.dataset.ga&&!safeStore.get('cc-consent'))consent.hidden=false;
document.querySelectorAll('[data-analytics-settings]').forEach(b=>b.addEventListener('click',()=>{if(consent)consent.hidden=false;}));
document.querySelectorAll('[data-consent]').forEach(b=>b.addEventListener('click',()=>{
  safeStore.set('cc-consent',b.dataset.consent);
  if(consent)consent.hidden=true;
  syncConsent();
}));
window.addEventListener('storage',e=>{if(!e.key||e.key==='cc-consent')syncConsent();});
document.addEventListener('visibilitychange',refreshImpressions);
window.addEventListener('pagehide',stopImpressions);
window.addEventListener('pageshow',refreshImpressions);
syncConsent();
function dimensions(){return{locale,game:document.querySelector('[data-game-page]')?.dataset.gamePage||'',account_market:region||'unspecified',experiment_id:experiment||'none',variant:variant||'none',device:matchMedia('(max-width: 650px)').matches?'mobile':matchMedia('(max-width: 1100px)').matches?'tablet':'desktop',page:location.pathname};}
function click(event){
  if(event.type==='auxclick'&&event.button!==1)return;
  const a=event.target.closest('a');if(!a)return;
  if(a.hasAttribute('data-review-until')){
    refreshEligibility();
    if(!a.hasAttribute('href')){event.preventDefault();return;}
  }
  if(a.dataset.pick)track('recommendation_click',{...dimensions(),game:a.dataset.pick});
  if(a.hasAttribute('data-offer-list'))track('product_select',{...dimensions(),provider:'lootbar',game:a.pathname.split('/')[3]});
  if(a.hash==='#offers')track('product_intent',{...dimensions(),game:a.pathname.split('/')[3],provider:a.dataset.partner||'lootbar',cta_position:a.dataset.position||'internal'});
  if(a.hasAttribute('data-event-link')||a.pathname?.endsWith('/events/'))track('event_open',{...dimensions(),cta_position:a.hasAttribute('data-event-link')?'calendar':'navigation'});
  if(a.dataset.resource==='partner'||['kingshotdata.kr','tilessurvive.net'].includes(a.hostname)){
    track('guide_site_click',{...dimensions(),target_host:a.hostname,cta_position:a.dataset.resource||'contact'});
    if(!a.dataset.communityPosition)return;
  }
  if(a.hasAttribute('data-invite')){
    if(!(Date.parse(a.dataset.expires)>Date.now())){event.preventDefault();expireInvite();return;}
    track('discord_click',{...dimensions(),game:contextGame,cta_position:'community',community:'slg_nexus'});
    return;
  }
  if(a.dataset.communityPosition){
    track('community_open',{...dimensions(),game:location.pathname.match(/\/games\/([^/]+)/)?.[1]||'',cta_position:a.dataset.communityPosition});
    return;
  }
  const marketEvent=a.dataset.marketEvent;
  if(['market_asset_click','markets_to_games_click','markets_to_tiktok_click'].includes(marketEvent)){
    track(marketEvent,{...dimensions(),asset:a.dataset.asset||body.dataset.marketPage||'overview',source_section:a.dataset.sourceSection||'market_list'});
  }
  const card=a.closest('.game-card'),game=a.dataset.game||card?.dataset.slug||'';
  const params={...dimensions(),game:game||'tiktok-coins',cta_position:a.dataset.position||card?.querySelector('[data-outbound]')?.dataset.position||'card',destination:a.href};
  if(card)track('game_card_click',{...params,provider:a.dataset.outbound||'internal',interaction:a.dataset.outbound?'recharge':'details'});
  if(!a.dataset.outbound||!a.hasAttribute('href'))return;
  if(game){safeStore.set('cc-recent',[game,...recentSlugs().filter(x=>x!==game)].slice(0,5));showRecent();observeImpressions();}
  const outbound={...params,provider:a.dataset.outbound,game_name:a.dataset.name||'TikTok Coins',game_slug:game||'tiktok-coins',link_url:a.href};
  const clickNames={tiktok:'tiktok_cta_click',lootbar:'lootbar_click',buffhub:'buffhub_click'};
  if(!Object.hasOwn(clickNames,a.dataset.outbound))return;
  track(clickNames[a.dataset.outbound],outbound);
  if(a.dataset.position?.includes('sticky'))track('sticky_cta_click',outbound);
  // Common outbound intent only. Provider clicks are a breakdown, never a completed order.
  track('outbound_recharge_click',outbound);
}
document.addEventListener('click',click);document.addEventListener('auxclick',click);
if(body.dataset.marketPage)track('market_page_view',{...dimensions(),asset:body.dataset.marketPage,source_section:'markets'});
else if(!body.dataset.root)track('hub_view',dimensions());
if(search&&document.modelContext?.registerTool){
  const lifecycle=new AbortController();
  try{Promise.resolve(document.modelContext.registerTool({
    name:'search_recharge_catalog',title:'Find a recharge product',
    description:'Filter the visible catalog by name or alias and return up to 20 direct product links. Does not navigate or purchase.',
    inputSchema:{type:'object',properties:{query:{type:'string',maxLength:256}},required:['query'],additionalProperties:false},
    annotations:{readOnlyHint:false,untrustedContentHint:false},
    execute(input){if(!input||typeof input.query!=='string'||input.query.length>256||Object.keys(input).some(k=>k!=='query'))throw new Error('Expected query string, at most 256 characters.');search.value=input.query;category='all';filter();recordSearch('assistant_search');const matches=cards.filter(x=>!x.hidden);return{count:matches.length,locale,results:matches.slice(0,20).map(x=>{const a=x.querySelector('[data-outbound], [data-maintenance], [data-restricted]');return{slug:x.dataset.slug,name:a.dataset.name,status:x.dataset.availability,provider:a.dataset.outbound||null,conditions:x.querySelector('.partner-card small')?.textContent||null,rechargeUrl:a.dataset.outbound&&a.hasAttribute('href')?a.getAttribute('href'):null};})};}
  },{signal:lifecycle.signal})).catch(()=>{});}catch{}
  addEventListener('pagehide',()=>lifecycle.abort(),{once:true});
}

// Local opt-in, scoped to the open event tab. Calendar export is always available.
for(const button of document.querySelectorAll('[data-tab-reminder]')){
  const box=button.parentElement;
  const due=Date.parse(button.dataset.tabReminder)-86400000;
  if(!(due>Date.now())||!window.isSecureContext||!('serviceWorker' in navigator)||!('Notification' in window))continue;
  box.hidden=false;
  let timer,enabled=false;
  const toggle=on=>{
    enabled=on;
    button.setAttribute('aria-pressed',String(on));
    button.textContent=on?button.dataset.cancel:button.dataset.add;
  };
  const unavailable=()=>{toggle(false);box.querySelector('[role=status]').textContent=button.dataset.error;};
  button.addEventListener('click',async()=>{
    if(enabled){clearTimeout(timer);toggle(false);return;}
    button.disabled=true;
    try{
      if(Date.now()>=due||await Notification.requestPermission()!=='granted')return unavailable();
      await navigator.serviceWorker.register('/reminders.js',{scope:'/'});
      const worker=await navigator.serviceWorker.ready;
      if(!worker.active)return unavailable();
      box.querySelector('[role=status]').textContent='';
      toggle(true);
      function check(){
        if(!enabled)return;
        if(Date.now()<due){timer=setTimeout(check,Math.min(due-Date.now(),2147483647));return;}
        toggle(false);box.hidden=true;
        if(Notification.permission==='granted'&&Date.now()<due+86400000){
          worker.active.postMessage({type:'due',path:location.pathname,end:button.dataset.tabReminder,title:button.dataset.title,name:button.closest('article').querySelector('strong').textContent});
        }
      }
      check();
    }catch{unavailable();}finally{button.disabled=false;}
  });
}
