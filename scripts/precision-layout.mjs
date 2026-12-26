// Run with Playwright Core (Chromium) installed in an ancestor directory.
// node scripts/precision-layout.mjs --out=../private-design --suite=basic
// Repeat with --suite=extended, --suite=quick or --suite=catalog. No public screenshots.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
const script=fileURLToPath(import.meta.url),repository=path.resolve(path.dirname(script),'..');
export const baseWidths=[360,390,1366,1920];
export const widths=[320,344,355,360,375,380,390,393,412,414,428,430,440,480,600,720,768,820,840,900,1024,1180,1190,1280,1366,1440,1536,1550,1600,1920,2560,3440,3840,5120];
export function cuts(css){
 return [...new Set([...css.matchAll(/@media\s*([^{]+)/gi)].flatMap(m=>[...m[1].matchAll(/(?:width\s*[:<>=]+\s*|(?=\d+(?:\.\d+)?(?:px|em|rem)\s*[<>=]+\s*width))(\d+(?:\.\d+)?)(px|em|rem)/gi)].map(q=>Number(q[1])*(q[2]==='px'?1:16))))].sort((a,b)=>a-b);
}
export function listPages(root){
 const map=[...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(r=>new URL(r[1]).pathname);
 const pages=[],ids=new Set(map);if(!map.length||ids.size!==map.length)throw Error('Sitemap locations');
 for(const rel of fs.readdirSync(root,{recursive:true}).filter(s=>s.endsWith('.html')).sort()){
  const file=rel.replaceAll('\\','/'),url='/'+file.replace(/(^|\/)index\.html$/,'$1'),html=fs.readFileSync(path.join(root,file),'utf8');
  const redirect=html.match(/<meta\b[^>]*http-equiv=["']refresh["'][^>]*url=([^"']+)/i)?.[1];
  const lang=html.match(/data-locale="([^"]+)"/)?.[1]||html.match(/<html lang="([^"]+)"/)?.[1]||'';
  const type=ids.has(url)?url==='/'?'root':url.split('/')[2]||'home':redirect?'redirect':url==='/404.html'?'404':/^\/(naver|google)[a-z0-9]+\.html$/.test(url)?'verification':url.includes('/markets/')?'markets':'other';
  const template=type==='games'?html.includes('class="detail-main')?'detail':'standalone':type==='markets'?url.includes('/weeks/')?'weekly':url.split('/')[3]?'asset':'markets':type;
  const components=['header','brand','catalog','store-grid','detail-heading','charge-strip','buyer-notes','share-bar','mobile-sticky','product','related','faq','market-main','community','consent','footer','table','form','details','guide','event','search','filter'].filter(c=>new RegExp('(?:class="[^"<>]*\\b'+c+'\\b|<'+c+'[ >]|data-'+c+'[ =>])').test(html.slice(html.indexOf('<body'))));
  const styles=[...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map(m=>m[1]);
  const runtime=html.includes('<script type="module"')?'HTML+JS':'HTML';
  if(redirect&&(!redirect.startsWith('/')||!map.includes(redirect.split('#')[0])))throw Error('Unexpected redirect '+file);
  const title=html.match(/<h1[^>]*>([^<]+)/)?.[1]||'';
  pages.push({file,url,lang,type,template,components,styles,runtime,redirect,title,listed:ids.has(url),bytes:Buffer.byteLength(html)});ids.delete(url);
 }
 if(ids.size)throw Error('Missing pages '+[...ids].slice(0,2));
 return pages;
}
export function measure({type,theme,catalog}){
 const q=s=>document.querySelector(s),nodes=(s,e=document)=>Array.from(e.querySelectorAll(s)),b=e=>e.getBoundingClientRect(),show=e=>e&&e.getClientRects().length&&b(e).width>0&&b(e).height>0&&getComputedStyle(e).visibility==='visible'&&e.checkVisibility({contentVisibilityAuto:false});
 const css=e=>e.id?'#'+e.id:e.tagName.toLowerCase()+(e.classList.length?'.'+Array.from(e.classList).join('.'):'');
 const desc=e=>[e.closest('[data-slug]')?.dataset.slug,css(e)].filter(Boolean).join(' ');
 const round=n=>Math.round(n*100)/100,V=document.documentElement.clientWidth;
 const errors=[],notes=[],counts={},totals={};
 function row(code,e,actual,expected,delta,advice=false){
  const list=advice?notes:errors,id=(advice?'note:':'')+code;
  counts[id]=(counts[id]||0)+1;
  if(counts[id]<=4){
   const box=b(e);list.push({code,selector:desc(e),rect:[box.left,box.top,box.width,box.height].map(round),actual,expected,delta:round(delta)});
  }
 }
 function size(code,e,a,z,tol=1){
  const d=Math.abs(a-z),r=totals[code]??=[0,0,0];
  r[0]++;r[1]+=d;r[2]=Math.max(r[2],d);
  if(d>tol+1e-5)row(code,e,round(a),round(z),d);
 }
 const doc=document.documentElement,main=q('main'),header=q('header.header'),footer=q('footer'),area=q('main.shell, main > .shell');
 const overflow=doc.scrollWidth-V;
 if(overflow>1)row('page-width',doc,doc.scrollWidth,V,overflow);
 if(type!=='redirect'&&(!main||!q('main h1')))row('structure',doc,'missing','main h1',1);
 if(!['404','redirect'].includes(type)&&(!header||!footer))row('structure',doc,'missing','header/footer',1);
 const isCore=type==='home'||type==='root'||type==='top-up';
 for(const e of [header,footer,area].filter(show)){
  const r=b(e);
  const frame=b(document.body);
  size('center',e,r.left-frame.left,frame.right-r.right);
  if(header&&e!==header){
   size('left',e,r.left,b(header).left);
   size('right',e,r.right,b(header).right);
  }
 }
 if(header&&show(q('header .brand')))size('brand-start',q('header .brand'),b(q('header .brand')).left,b(header).left);
 if(area&&show(area)){
  const headings=nodes(':scope > h1,:scope > h2,:scope > section > h2',area).filter(e=>show(e)&&!e.classList.contains('visually-hidden')&&getComputedStyle(e).textAlign!=='center'&&getComputedStyle(e.parentElement).backgroundColor==='rgba(0, 0, 0, 0)');
  for(const e of headings){
    const p=e.parentElement,cs=getComputedStyle(p);
    if(!['grid','flex'].includes(cs.display))size('heading-inset',e,b(e).left,b(p).left+parseFloat(cs.paddingLeft)+parseFloat(cs.borderLeftWidth)+parseFloat(getComputedStyle(e).marginLeft));
  }
 }
 const cards=nodes('.store-card').filter(show);
 const unique=new Map(),rows=new Map();
 function compare(key,name,e,a){
   const id=key+':'+name;
   if(!unique.has(id))unique.set(id,a);
   else size(name,e,a,unique.get(id));
 }
 for(const card of cards){
  const box=b(card),img=card.querySelector('.game-art'),btn=show(card.querySelector('.market-prompt'))?card.querySelector('.market-prompt'):card.querySelector('.cta-face');
  if(!show(img)||!show(btn)){row('missing-element',card,'absent','art+button',1);continue;}
  const y=Math.round(box.top),group=rows.get(y)||[];
  group.push(card);rows.set(y,group);
 }
 let prevRow=null,previousY=null,index=0;
 for(const [y,group] of rows){
  const first=b(group[0]),grid=group[0].parentElement;
  const style=getComputedStyle(grid),gap=parseFloat(style.columnGap),vGap=parseFloat(style.rowGap);
  if(prevRow&&previousY!=null&&Number.isFinite(vGap)){
   const after=prevRow.at(-1).nextElementSibling;
   if(after===group[0]||after?.matches('[hidden]'))size('vertical-gap',group[0],first.top-b(prevRow[0]).bottom,vGap);
  }
  if(style.display==='grid')size('grid-start',group[0],first.left,b(grid).left+parseFloat(style.paddingLeft)+parseFloat(style.borderLeftWidth));
  group.forEach((card,i)=>{
   const box=b(card),pick=s=>card.querySelector(s),art=pick('.game-art'),cta=show(pick('.market-prompt'))?pick('.market-prompt'):pick('.cta-face'),title=pick('h3');
   const a=b(art),r=b(cta),heading=b(title);
   if(i&&Number.isFinite(gap))size('horizontal-gap',card,box.left-b(group[i-1]).right,gap);
   for(const key of ['top','bottom','height'])size('card-'+key,card,box[key],first[key]);
   compare('col'+i,'col-left',card,box.left);
   compare('col'+i,'col-right',card,box.right);
   compare('grid','art-height',art,a.height);compare('grid','art-width',art,a.width);
   compare('r'+index,'art-top',art,a.top);compare('r'+index,'art-center-y',art,a.top+a.height/2);
   compare('c'+i,'art-center-x',art,a.left+a.width/2);
   compare('r'+index,'title-top',title,heading.top);
   compare('c'+i,'title-left',title,heading.left);
   for(const key of ['top','bottom','height'])compare('r'+index,'button-'+key,cta,r[key]);
   for(const s of ['.store-sub','.card-provider','.deal-line','.card-risk']){
    const node=pick(s);if(show(node))compare('r'+index,s.slice(1)+'-top',node,b(node).top);
   }
   compare('grid','art-inset',art,a.left-box.left);
   if(r.width<43.95||r.height<43.95)row('target',cta,round(Math.min(r.width,r.height)),44,44-Math.min(r.width,r.height));
   if(a.bottom>r.top+1&&a.right>r.left+1&&a.left<r.right-1&&a.top<r.bottom-1)row('art-button',cta,'overlap','separate',1);
   if(heading.bottom>r.top+1&&heading.right>r.left+1&&heading.left<r.right-1)row('title-button',title,round(heading.bottom),round(r.top),heading.bottom-r.top);
   const menu=pick('.card-more summary');
   if(show(menu)&&heading.right>b(menu).left+1&&heading.top<b(menu).bottom-1&&heading.bottom>b(menu).top+1){
    const range=document.createRange();range.selectNodeContents(title);
    for(const line of range.getClientRects())if(line.right>b(menu).left+1&&line.top<b(menu).bottom-1&&line.bottom>b(menu).top+1){row('title-menu',title,round(line.right),round(b(menu).left),line.right-b(menu).left);break;}
   }
  });
  prevRow=group;previousY=y;index++;
 }
 const primary=nodes('.brand,.header .theme-button,.header .language summary,.header .nav-games,.header .community-link,.utility a,#game-search,[data-region],[data-filter],[data-kind],[data-offer-search],.quick-charge a.button,.card-more summary,.share-bar button,.market-prompt,.button[data-outbound],.button[data-discovery]').filter(show);
 for(const e of primary){
  const z=b(e),min=Math.min(z.width,z.height);
  if(min<43.95)row('target',e,round(min),44,44-min);
  if(z.bottom>0&&z.top>=0&&z.bottom<=innerHeight&&z.right<V&&z.left>=0&&!e.closest('[inert]')){
   const top=document.elementFromPoint(z.left+z.width/2,z.top+z.height/2);
   if(top&&!e.contains(top)&&!top.contains(e)&&!top.closest('.mobile-sticky'))row('obstruction',e,css(top),'hit',1);
  }
 }
 for(const grid of nodes('.related .game-grid,.directory-grid').filter(show)){
  const family=grid.matches('.directory-grid')?'directory':'related',record=new Map();
  for(const item of nodes(':scope > .game-card,:scope > .directory-item',grid).filter(show)){
   const curr=b(item),line=Math.round(curr.top);
   if(!record.has(line))record.set(line,[curr,item]);
   else{
    const [first,peer]=record.get(line);
    size(family+'-top',item,curr.top,first.top);
    size(family+'-bottom',item,curr.bottom,first.bottom);
    for(const part of ['.game-art','h3','.entry-heading','.guide-shortcut']){
     const a=item.querySelector(part),z=peer.querySelector(part);
     if(show(a)&&show(z))size(family+'-'+part+'-top',a,b(a).top,b(z).top);
    }
   }
  }
 }
 const search=q('#game-search'),region=q('[data-region]');
 if(show(search)&&show(region)){size('control-height',search,b(search).height,b(region).height);size('control-center',search,b(search).top+b(search).height/2,b(region).top+b(region).height/2);}
 const filters=nodes('[data-filter],[data-kind]').filter(show);
 if(filters.length)for(const e of filters){size('filter-height',e,b(e).height,b(filters[0]).height);const peer=filters.find(p=>b(e).bottom>b(p).top+1&&b(p).bottom>b(e).top+1);if(peer)size('filter-top',e,b(e).top,b(peer).top);}
 const text=nodes('h1,h2,h3,h4,p,button,input,summary,label,a,small,.card-risk,.store-sub,.cta-face,.badge,.button,td,th,dt,dd,figcaption,time,code,.button span').filter(show);
 for(const e of text){
  if(e.closest('svg')||!e.clientWidth||e.classList.contains('skip')||e.closest('.visually-hidden,sr-only'))continue;
  const r=b(e),cs=getComputedStyle(e),x=e.scrollWidth-e.clientWidth,y=e.scrollHeight-e.clientHeight;
  if((r.left<-1||r.right>V+1)&&!e.closest('table,pre,[role="region"]'))row('outside',e,[round(r.left),round(r.right)],[0,V],Math.max(-r.left,r.right-V));
  if((x>1||y>1)&&!e.matches('input,select')&&[cs.overflowX,cs.overflowY].some(v=>v==='hidden'||v==='clip'))row('clipped',e,[e.scrollWidth,e.scrollHeight],[e.clientWidth,e.clientHeight],Math.max(x,y));
  if(x>1&&isCore&&e.matches('h3,.cta-face,.card-risk,.store-sub')&&cs.overflowX==='visible')row('text-overflow',e,e.scrollWidth,e.clientWidth,x);
 }
 const images=nodes('img').filter(show);
 for(const img of images)if(!img.complete||!img.naturalWidth)row('image',img,img.naturalWidth,'decoded',1);
 if(!catalog&&isCore&&cards.length===0)row('empty',main||doc,0,'>0',1);
 if(document.fonts.status!=='loaded')row('font-loading',doc,document.fonts.status,'loaded',1);
 if(!['404','redirect'].includes(type)&&(doc.dataset.theme||'light')!==theme)row('theme',doc,doc.dataset.theme,theme,1);
 for(const e of nodes('img:not([alt]),button:not([aria-label]):not([aria-labelledby]),a[href]:not([aria-label]):not([aria-labelledby])').filter(show)){
  if((e.tagName==='IMG'||!e.textContent.trim())&&!e.querySelector('img[alt]:not([alt=""])'))row('missing-name',e,'','label',1,true);
 }
 let themeShift=0;
 if(theme==='light'&&q('[data-theme-toggle]')){
  const compareNodes=[header,footer,area,q('main h1'),q('.store-card .game-art'),q('.store-card .cta-face'),q('.charge-direct'),search].filter(show);
  const positions=compareNodes.map(e=>b(e));
  q('[data-theme-toggle]').click();
  compareNodes.forEach((e,i)=>{
   const curr=b(e);
   for(const axis of ['left','top','width','height']){
    size('theme-'+axis,e,curr[axis],positions[i][axis]);
    themeShift=Math.max(themeShift,Math.abs(curr[axis]-positions[i][axis]));
   }
  });
  q('[data-theme-toggle]').click();
 }
 const state={themeShift,w:innerWidth,h:innerHeight,theme,over:overflow,controls:primary.length,images:images.length,fonts:document.fonts.status,text:text.length,cards:cards.length,rows:rows.size,totals,errors,notes,counts};
 for(const a of Object.values(totals)){a[1]=round(a[1]);a[2]=round(a[2]);}
 return state;
}

export function targets(all,suite){
 const pages=all.filter(x=>x.type!=='verification');
 if(suite==='basic')return pages;
 const home=pages.filter(x=>x.type==='root'||x.type==='home');
 if(suite==='catalog')return home;
 const group=new Map();
 for(const r of pages)if(!group.has(r.template))group.set(r.template,r);
 const union=[...group.values(),...pages.filter(r=>/^\/(en|ko)\/games\/(kingshot|pubg|whiteout-survival|genshin-impact|tiles-survive|afk-journey|brawl-stars|rise-of-kingdoms|dark-war-survival|nikke)\/$/.test(r.url)),...home];
 for(const f of [/^\/en\/games\/.*gift-card/,/^\/en\/games\/.*steam/,/^\/es-419\/top-up/,/^\/pt-br\/games\/whiteout-survival/,/^\/ru\/events/,/^\/ru\/privacy/,/^\/ja\/markets\/weeks/,/^\/zh-tw\/guides/,/^\/kingshot\//]){
  const hit=pages.find(p=>f.test(p.url));
  if(hit)union.push(hit);
 }
 const details=pages.filter(p=>p.template==='detail');
 if(details.length)union.push(details.sort((a,b)=>b.title.length-a.title.length)[0],details.sort((a,b)=>b.url.length-a.url.length)[0],details.sort((a,b)=>b.bytes-a.bytes)[0]);
 return [...new Set(union)];
}
export function start(root,pages){
 const cache=new Map(),types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',webp:'image/webp',woff:'font/woff',woff2:'font/woff2',ico:'image/x-icon',webmanifest:'application/manifest+json'};
 const redirects=new Set(pages.filter(x=>x.redirect).map(x=>x.file));
 const server=http.createServer((req,res)=>{
  try{
   let url=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   if(url.endsWith('/'))url+='index.html';
   const file=path.resolve(root,'.'+url);
   if(!file.startsWith(root+path.sep)||!types[url.split('.').at(-1)]||req.method!=='GET')throw Error();
   if(!cache.has(file)){
    let src=fs.readFileSync(file);
    if(redirects.has(url.slice(1)))src=Buffer.from(src.toString().replace(/<meta\b[^>]*http-equiv=["']refresh["'][^>]*>/gi,'').replace(/<script>location\.replace[^<]*<\/script>/,''));
    cache.set(file,src);
   }
   res.writeHead(200,{'Content-Type':types[url.split('.').at(-1)],'Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'",'Cache-Control':'public, max-age=3600'});
   res.end(cache.get(file));
  }catch{res.writeHead(404);res.end();}
 });
 return new Promise(resolve=>server.listen(0,'127.0.0.1',()=>resolve(server)));
}
export async function ready(catalog){
 const $=s=>document.querySelector(s),toggle=$('[data-theme-toggle]'),lang=$('header .language');
 const test={};
 const main=$('main details:not(.card-more):not([open])');
 if(main&&main.getClientRects().length&&main.querySelector('summary')){
  const trigger=main.querySelector('summary');
  trigger.click();test.details=main.open;trigger.click();
 }
 if(lang){
  lang.querySelector('summary').click();
  const box=lang.querySelector('a')?.getBoundingClientRect();
  test.language=!!(lang.open&&box?.width);
  lang.querySelector('summary').click();
 }
 if(toggle){
  const value=document.documentElement.dataset.theme;
  toggle.click();
  test.theme=value!==document.documentElement.dataset.theme;
  toggle.click();
 }
 if(catalog){
  const more=$('[data-show-more]');
  for(let i=0;more&&!more.hidden&&i<50;i++){more.click();await new Promise(resolve=>setTimeout(resolve,12));}
 }
 const imgs=Array.from(document.images).filter(i=>i.getClientRects().length);
 for(const i of imgs)i.loading='eager';
 await document.fonts.ready;
 await Promise.all(imgs.map(i=>i.decode().catch(()=>null)));
 return test;
}
export function plan(root,all,suite){
 const media=cuts([...new Set(all.flatMap(p=>p.styles))].map(f=>fs.readFileSync(path.join(root,f.split('?')[0]),'utf8')).join('\n'));
 const expanded=[...new Set([...widths,...media.flatMap(x=>[Math.floor(x)-1,Math.round(x),Math.ceil(x)+1])])].sort((a,b)=>a-b);
 const sizes=suite==='extended'?expanded:baseWidths;
 const themes=['extended','quick'].includes(suite)?['light','dark']:['light'];
 const pages=targets(all,suite);
 return {pages,sizes,themes,media,count:pages.length*sizes.length*themes.length};
}
async function main(){
 const {values:opts}=parseArgs({options:{root:{type:'string',default:path.join(repository,'dist')},out:{type:'string'},suite:{type:'string',default:'quick'},workers:{type:'string',default:'6'},snap:{type:'string',default:'issues'},channel:{type:'string',default:'chrome'}}});
 if(!opts.out||!['basic','extended','quick','catalog'].includes(opts.suite)||!Number.isInteger(+opts.workers)||+opts.workers<1||+opts.workers>16)throw Error('Use --out=../private-design --suite=quick --workers=6');
 const root=path.resolve(opts.root),suite=opts.suite,out=path.resolve(opts.out,suite);
 if(out.startsWith(repository+path.sep)||out.startsWith(root+path.sep))throw Error('Keep results outside the repository and production build');
 fs.mkdirSync(path.join(out,'images'),{recursive:true});
 const startTime=Date.now(),all=listPages(root);
 const {pages,sizes,themes,media,count}=plan(root,all,suite);
 const ts=()=>Math.round((Date.now()-startTime)/1000);
 const signature=createHash('sha256').update(fs.readFileSync(script)).update(JSON.stringify([pages,sizes,themes]));
 for(const f of fs.readdirSync(root,{recursive:true}).sort().filter(f=>/\.(html|js|css|woff2?|webp|json|png|svg)$/.test(f)))signature.update(f).update(fs.readFileSync(path.join(root,f)));
 const hash=signature.digest('hex'),meta=path.join(out,'metadata.json'),results=path.join(out,'runs.jsonl');
 const done=new Set(),errors=new Set(),photos=new Set(),before=fs.existsSync(meta)&&JSON.parse(fs.readFileSync(meta,'utf8'));
 const {chromium}=await import('playwright-core');
 const browser=await chromium.launch({channel:opts.channel==='default'?undefined:opts.channel,headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync','--disable-gpu','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
 const version='Chromium '+browser.version();
 if(before&&(before.hash!==hash||before.version!==version)){await browser.close();throw Error('Inputs changed. Use a different --out directory.');}
 const info={hash,version,suite,sizes,themes,media,count,pages:pages.length,urls:pages.map(p=>p.url),started:before?.started||new Date().toISOString()};
 fs.writeFileSync(meta,JSON.stringify(info,null,1));
 fs.writeFileSync(path.join(out,'inventory.json'),JSON.stringify(all,null,1));
 const key=x=>[x.url,x.w,x.theme].join('|');
 if(fs.existsSync(results)){
  const raw=fs.readFileSync(results,'utf8'),end=raw.lastIndexOf('\n')+1;
  if(end<raw.length)fs.truncateSync(results,Buffer.byteLength(raw.slice(0,end)));
  for(const line of raw.slice(0,end).split('\n').filter(Boolean)){
   const r=JSON.parse(line);done.add(key(r));if(r.errors.length)errors.add(key(r));if(r.shot)photos.add(r.url);
  }
 }
 console.log(version,suite,pages.length+' pages × '+sizes.length+' sizes × '+themes.length+' modes = '+count,done.size+' resumed');
 const server=await start(root,all),origin='http://127.0.0.1:'+server.address().port;
 const work=pages.map((x,i)=>({...x,i})).filter(p=>!sizes.every(w=>themes.every(theme=>done.has(key({url:p.url,w,theme})))));
 async function worker(){
  const ctx=await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce',colorScheme:'light',locale:'en-US'});
  const page=await ctx.newPage();page.setDefaultTimeout(12000);
  const failures=new Set();
  page.on('console',m=>{if(m.type()==='error')failures.add(m.text().slice(0,200));});
  page.on('pageerror',m=>failures.add(m.message.slice(0,200)));
  page.on('response',r=>{if(r.status()>=400)failures.add(r.status()+' '+new URL(r.url()).pathname);});
  let p;
  while((p=work.shift())){
   const {url,lang,template,type}=p;
   let open=false,actions;
   for(const w of sizes){
    const h=w<=480?800:w<=840?1024:w<=1550?900:1080;
    if(themes.every(theme=>done.has(key({url,w,theme}))))continue;
    await page.setViewportSize({width:w,height:h});
    if(!open){
     failures.clear();
     const response=await page.goto(origin+url,{waitUntil:'load'});
     if(!response.ok()||page.url()!==origin+url)throw Error('Unexpected navigation '+url);
     actions=await page.evaluate(ready,suite==='catalog');open=true;
    }
    for(const theme of themes){
     if(done.has(key({url,w,theme})))continue;
     if(themes.length>1)await page.evaluate(t=>{if((document.documentElement.dataset.theme||'light')!==t){const b=document.querySelector('[data-theme-toggle]');if(b)b.click();else document.documentElement.dataset.theme=t;}},theme);
     // A new viewport can switch srcset after the initial load. Wait for the
     // newly selected source before checking naturalWidth and geometry.
     await page.evaluate(async()=>{
       const pending=Array.from(document.images).filter(img=>img.getClientRects().length&&!img.complete);
       await Promise.all(pending.map(img=>img.decode().catch(()=>null)));
     });
     const r={url,lang,template,type,actions,...await page.evaluate(measure,{theme,type,catalog:suite==='catalog'})};
     for(const code of [...failures,...Object.keys(actions).filter(c=>!actions[c]).map(c=>'interaction:'+c)]){
      const id=code.startsWith('interaction:')?code:'console';r.errors.push({code:id,selector:'body',actual:code,expected:'ok',delta:1});r.counts[id]=(r.counts[id]||0)+1;
     }
     if(r.errors.length){
      errors.add(key(r));
      if(opts.snap!=='off'&&(!photos.has(url)||opts.snap==='all')){
       const issue=r.errors.find(e=>e.rect&&e.rect[1]>h-20);
       if(issue)await page.evaluate(y=>scrollTo({top:y-120,behavior:'instant'}),issue.rect[1]);
       r.shot='images/'+[p.i,w,theme].join('-')+'.jpg';
       r.scroll=await page.evaluate(()=>scrollY);
       await page.screenshot({path:path.join(out,r.shot),quality:76,timeout:60000});
       photos.add(url);
       if(issue)await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      }
     }
     fs.appendFileSync(results,JSON.stringify(r)+'\n');done.add(key(r));
     if(done.size%400===0)console.log(ts()+'s',done.size+'/'+count,errors.size+' issues',photos.size+' captures');
    }
   }
  }
  await ctx.close();
 }
 try{
  await Promise.all(Array.from({length:+opts.workers},worker));
  if(done.size!==count)throw Error('Incomplete run');
  fs.writeFileSync(meta,JSON.stringify({...info,elapsed:ts(),finished:new Date().toISOString(),checks:done.size,flagged:errors.size,photos:photos.size},null,1));
  console.log(ts()+'s',done.size+'/'+count,errors.size+' flagged',photos.size+' captures');
  if(errors.size)process.exitCode=1;
 }finally{await browser.close();server.close();}
}
if(process.argv[1]&&path.resolve(process.argv[1])===script)main().catch(e=>{console.error(e);process.exitCode=2;});
