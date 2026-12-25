// Exercise popovers, search, image loading and late layout shifts on loopback builds.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {chromium} from 'playwright-core';
import {listPages,start,ready,measure} from './precision-layout.mjs';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {values:opts}=parseArgs({options:{root:{type:'string',default:path.join(repo,'dist')},out:{type:'string'},channel:{type:'string',default:'chrome'}}});
if(!opts.out)throw Error('Usage: node scripts/precision-states.mjs --out=../private-design');
const root=path.resolve(opts.root),out=path.resolve(opts.out,'states');
if([repo,root].some(p=>out.startsWith(p+path.sep)))throw Error('Output must stay outside the repository and site');
fs.mkdirSync(path.join(out,'images'),{recursive:true});
const pages=listPages(root);
const rows=pages.filter(p=>['root','home'].includes(p.type)||['/en/games/kingshot/','/ko/games/whiteout-survival/','/es-es/top-up/','/ru/guides/','/en/markets/','/ja/events/'].includes(p.url));
const cases=rows.flatMap((p,i)=>[320,360,390,768,1366,1920].map(w=>({...p,i,w})));
function coords(){
 const result={};
 for(const s of ['header','main h1','#game-search','.store-card .cta-face','.store-card .game-art','.store-card .card-risk','.detail-heading','.charge-direct','.related .game-grid','.game-card','.directory-item','footer']){
  const e=document.querySelector(s);
  if(e?.getClientRects().length){const r=e.getBoundingClientRect();result[s]=[r.left+scrollX,r.top+scrollY,r.width,r.height];}
 }
 return result;
}
function shift(a,b,code){
 const errors=[];let max=0,n=0;
 for(const [selector,rect] of Object.entries(a)){
  if(!b[selector])continue;
  const expected=b[selector],diff=Math.max(...rect.map((v,i)=>Math.abs(v-expected[i])));
  n+=4;
  max=Math.max(max,diff);
  if(diff>1)errors.push({code,selector,actual:rect,expected,delta:diff});
 }
 return {max,n,errors};
}
function popup(q){
 const e=document.querySelector(q),d=e?.closest('details'),errors=[];
 if(!d?.open||!e?.getClientRects().length)return [{code:'menu-hidden',selector:q,actual:'hidden',expected:'open',delta:1}];
 const a=e.getBoundingClientRect();
 const overflow=Math.max(-a.left,a.right-innerWidth,e.scrollWidth-e.clientWidth);
 if(overflow>1)errors.push({code:'menu-overflow',selector:q,actual:[a.left,a.right,e.scrollWidth],expected:[0,innerWidth,e.clientWidth],delta:overflow});
 for(const link of e.querySelectorAll('a')){
  const r=link.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  if(y>0&&y<innerHeight&&y<a.bottom&&y>a.top){
   const top=document.elementFromPoint(x,y);
   if(top&&!link.contains(top))errors.push({code:'menu-hidden',selector:q+' a',actual:top.tagName+'.'+top.className,expected:'link',delta:1});
  }
 }
 return errors;
}
const browser=await chromium.launch({channel:opts.channel==='default'?undefined:opts.channel,headless:true,args:['--disable-background-networking','--disable-sync','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
const server=await start(root,pages),origin='http://127.0.0.1:'+server.address().port;
const done=[];
async function worker(){
 let p;
 while((p=cases.shift())){
  const {i,w,url,lang,type}=p,h=w<600?800:w<1300?1024:900;
  const ctx=await browser.newContext({reducedMotion:'reduce',colorScheme:'light',locale:'en-US',viewport:{width:w,height:h},serviceWorkers:'block'});
  const page=await ctx.newPage(),errors=[],checks=[];
  page.setDefaultTimeout(14000);
  let release;
  const permit=new Promise(resolve=>{release=resolve;});
  const network={image:0,font:0};
  await page.route('**/*',async route=>{
   if(!route.request().url().startsWith(origin+'/'))return route.abort();
   const t=route.request().resourceType();
   if(t==='image'||t==='font'){network[t]++;await permit;}
   await route.continue();
  });
  const shot=async(label,list)=>{
   if(!list.length)return;
   const name='images/'+i+'-'+w+'-'+label+'.jpg';
   await page.screenshot({path:path.join(out,name),quality:79});
   errors.push(...list.map(e=>({...e,shot:name})));
  };
  await page.goto(origin+url,{waitUntil:'domcontentloaded'});
  const initial=await page.evaluate(coords);
  release();
  await page.evaluate(ready,false);
  const loaded=await page.evaluate(coords);
  await page.waitForTimeout(170);
  const final=await page.evaluate(coords);
  const resource=shift(initial,loaded,'resource-shift'),stable=shift(loaded,final,'late-shift');
  const fonts=await page.evaluate(()=>({status:document.fonts.status,count:document.fonts.size}));
  await shot('shift',[...resource.errors,...stable.errors]);
  for(const [label,summary,selector] of [['language','header .language summary','.language-menu'],['card','.store-card:not([hidden]) .card-more summary','.store-card .card-more[open] div']]){
   const handle=page.locator(summary).first();
   if(!await handle.isVisible())continue;
   await handle.evaluate(e=>{e.scrollIntoView({block:'center',behavior:'instant'});e.click();});
   await page.waitForTimeout(36);
   await shot(label,await page.evaluate(popup,selector));
   checks.push(label);
   await handle.evaluate(e=>{if(e.closest('details').open)e.click();scrollTo({top:0,behavior:'instant'});});
  }
  const search=page.locator('#game-search');
  let counts;
  if(await search.isVisible()){
   await search.fill('king');
   await page.waitForFunction(()=>document.querySelector('[data-slug="kingshot"]:not([hidden])')&&Array.from(document.querySelectorAll('.store-card:not([hidden])')).length<12);
   await page.evaluate(ready,false);
   const settled=await page.evaluate(measure,{type,theme:'light',catalog:false});
   counts=settled.counts;
   await shot('search',settled.errors);
   checks.push('search');
   await search.fill('zz__no_such_store_7206');
   await page.waitForFunction(()=>!document.querySelector('.store-card:not([hidden])'));
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   if(overflow>1)await shot('empty',[{code:'empty-width',selector:'html',actual:w+overflow,expected:w,delta:overflow}]);
   checks.push('empty');
  }
  const row={url,lang,w,h,theme:'light',browser:browser.version(),fonts,network,checks,counts,shift:resource.max,stable:stable.max,samples:resource.n+stable.n,errors};
  done.push(row);
  fs.appendFileSync(path.join(out,'runs.jsonl'),JSON.stringify(row)+'\n');
  await ctx.close();
 }
}
try{
 fs.writeFileSync(path.join(out,'runs.jsonl'),'');
 await Promise.all(Array.from({length:4},worker));
 console.log(done.length,'dynamic cases',done.filter(x=>x.errors.length>0).length,'flagged');
 if(done.some(x=>x.errors.length))process.exitCode=1;
}finally{await browser.close();server.close();}
