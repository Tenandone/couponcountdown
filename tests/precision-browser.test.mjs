// GitHub's existing Ubuntu validation job has Chrome. Opt in locally with CC_UI_BROWSER=1.
// No third-party navigation, screenshots or production events during the daily check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { listPages, start, ready, measure } from '../scripts/precision-layout.mjs';
import { localeOrder } from '../src/locales.mjs';

if(process.env.GITHUB_ACTIONS==='true'||process.env.CC_UI_BROWSER==='1'){
 test('Rendered mobile and desktop geometry across locales and commercial states', {timeout:150000}, async()=>{
  const root=path.resolve('dist'),all=listPages(root);
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const server=await start(root,all);
  try{
   const origin='http://127.0.0.1:'+server.address().port;
   const p=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce'});
   await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const paths=['/',...localeOrder.map(l=>'/'+l+'/'),'/ko/games/kingshot/','/en/games/pubg/',
    '/ja/games/whiteout-survival/','/pt-br/top-up/','/es-es/guides/','/ru/markets/'];
   for(const url of paths){
    const {type}=all.find(x=>x.url===url);
    await p.setViewportSize({width:360,height:800});
    assert.ok((await p.goto(origin+url)).ok(),url);
    const actions=await p.evaluate(ready,type==='home'||type==='root');
    assert.ok(Object.values(actions).every(Boolean),url+' controls');
    for(const [width,theme] of [[360,'light'],[1440,'dark']]){
     await p.setViewportSize({width,height:900});
     await p.evaluate(t=>{document.documentElement.dataset.theme=t;},theme);
     const r=await p.evaluate(measure,{type,theme,catalog:type==='home'||type==='root'});
     assert.equal(r.errors.length,0,url+' @'+width+' '+JSON.stringify(r.errors.slice(0,3)));
    }
   }
   assert.deepEqual(errors,[]);
  }finally{server.close();await browser.close();}
 });
}
