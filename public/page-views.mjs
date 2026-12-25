const HOUR=3600000;
const FRESH_LIMIT=3*HOUR;
const ARCHIVE_LIMIT=48*HOUR;
const kstDay=ms=>new Date(ms+9*HOUR).toISOString().slice(0,10);
export function formatViews(n,locale){
 return new Intl.NumberFormat(locale,{maximumFractionDigits:0,useGrouping:true}).format(n);
}

// Reused by the collector and static build. Legacy derived values are never
// read for display, even if an older response still lives in a browser cache.
export function validStats(s){
 if(s?.source!=='GA4'||s.metric!=='page_view'||s.propertyTimeZone!=='Asia/Seoul')return false;
 if(!Number.isSafeInteger(s.totalPageViews)||s.totalPageViews<0||
    !Number.isSafeInteger(s.todayPageViews)||s.todayPageViews<0||s.todayPageViews>s.totalPageViews)return false;
 if(typeof s.updatedAt!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?(?:Z|\+09:00)$/.test(s.updatedAt))return false;
 const timestamp=Date.parse(s.updatedAt);
 if(!Number.isFinite(timestamp)||kstDay(timestamp)!==s.reportingDate)return false;
 return s.totalStartDate===undefined||(
  typeof s.totalStartDate==='string'&&/^\d{4}-\d\d-\d\d$/.test(s.totalStartDate)&&
  Number.isFinite(Date.parse(s.totalStartDate))&&kstDay(Date.parse(s.totalStartDate))===s.totalStartDate&&
  s.totalStartDate<=s.reportingDate);
}

export function statsState(s,now=Date.now()){
 if(!validStats(s))return 'unavailable';
 const age=now-Date.parse(s.updatedAt);
 if(!Number.isFinite(age)||age<0||age>=ARCHIVE_LIMIT)return 'unavailable';
 return age<FRESH_LIMIT&&s.reportingDate===kstDay(+now)?'fresh':'snapshot';
}

export function usableStats(s,now=Date.now()){
 return statsState(s,now)==='fresh';
}

function display(element,stats,now,locale){
 const state=statsState(stats,now);
 const total=element.querySelector('[data-total-views]');
 const today=element.querySelector('[data-today-views]');
 const time=element.querySelector('[data-stats-time]');
 element.dataset.freshness=state;
 today.hidden=state!=='fresh';
 today.textContent=state==='fresh'?element.dataset.todayLabel.replace('{n}',formatViews(stats.todayPageViews,locale)):'';
 if(state==='unavailable'){
  total.textContent='';
  time.textContent='';
  element.dataset.state='unavailable';
  element.setAttribute('aria-hidden','true');
  return;
 }
 total.textContent=element.dataset.totalLabel.replace('{n}',formatViews(stats.totalPageViews,locale));
 const timestamp=new Intl.DateTimeFormat(locale,{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(stats.updatedAt));
 time.textContent=element.dataset.updatedLabel+' '+timestamp+' KST';
 element.dataset.state='ready';
 element.removeAttribute('aria-hidden');
}

/** @param {any} element @param {{request?:typeof fetch,now?:number,locale?:string}} [options] */
export async function loadViews(element,{request=fetch,now,locale='en'}={}){
 try{
  const r=await request('/data/stats.json?h='+Math.floor((now??Date.now())/HOUR),{cache:'no-cache',credentials:'omit',signal:AbortSignal.timeout(5000)});
  if(!r.ok)throw new Error('unavailable');
  const stats=await r.json();
  display(element,stats,now??Date.now(),locale);
  return stats;
 }catch{
  display(element,null,now??Date.now(),locale);
  return null;
 }
}

if(typeof document!=='undefined'){
 const element=document.querySelector('[data-page-views]');
 if(element&&typeof fetch==='function'){
  const locale=document.documentElement.lang||'en';
  const run=async()=>{
   const stats=await loadViews(element,{locale});
   if(!validStats(stats))return;
   // Expire even if the page stays open or is restored from the back/forward cache.
   let timer;
   function refresh(){
    clearTimeout(timer);
    const now=Date.now();
    display(element,stats,now,locale);
    if(element.dataset.freshness==='unavailable')return;
    const timestamp=Date.parse(stats.updatedAt);
    const midnight=Date.parse(stats.reportingDate+'T00:00:00+09:00')+24*HOUR;
    const next=element.dataset.freshness==='fresh'?Math.min(timestamp+FRESH_LIMIT,midnight):timestamp+ARCHIVE_LIMIT;
    timer=setTimeout(refresh,next-now);
   }
   refresh();
   document.addEventListener('visibilitychange',refresh);
   window.addEventListener('pageshow',refresh);
  };
  if('requestIdleCallback' in window)window.requestIdleCallback(run,{timeout:2000});else setTimeout(run,0);
 }
}
