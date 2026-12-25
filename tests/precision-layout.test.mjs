// Daily offline gate (npm run build && npm test). For Chromium geometry use scripts/precision-layout.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {JSDOM} from 'jsdom';
import {localeOrder} from '../src/locales.mjs';
import {baseWidths,widths,cuts,listPages,plan} from '../scripts/precision-layout.mjs';
import catalog from '../data/catalog.json' with {type:'json'};
const root=path.resolve('dist');
const read=s=>fs.readFileSync(path.join(root,s),'utf8');
const all=listPages(root), visible=all.filter(p=>p.type!=='verification');
const css=[...new Set(all.flatMap(p=>p.styles))].map(f=>read(f.split('?')[0])).join('\n');

test('Inventory reconciles sitemap paths, 404 and all non-verification HTML',()=>{
 const routes=new Set(visible.map(p=>p.url));
 assert.equal(routes.size,visible.length);
 assert.ok(routes.has('/404.html')&&routes.has('/'));
 assert.equal(localeOrder.length,8);
 for(const p of visible){
  assert.notEqual(p.template,'other','Register a new template in precision-layout.mjs for '+p.url);
  if(p.redirect)assert.ok(routes.has(p.redirect.split('#')[0]),p.url);
  else assert.ok(p.styles.length>0,p.url+' missing CSS');
 }
 for(const lang of localeOrder)for(const item of catalog.items)assert.ok(routes.has('/'+lang+'/games/'+item.slug+'/'),lang+' '+item.slug);
});

test('Responsive grid uses shared tokens and covers every CSS width boundary',()=>{
 assert.deepEqual(baseWidths,[360,390,1366,1920]);
 assert.equal(new Set(widths).size,34);
 assert.deepEqual(cuts('@media(max-width:490px){} @media(44em <= width < 60rem){}'),[490,704,960]);
 for(const name of ['brand','paper','ink','gap','max','rail','radius','art','touch','cta','focus','motion','line','shadow','space-1','icon','z-menu','cols']){
  assert.ok(new RegExp('--'+name+'\\s*:').test(css),'Missing design token --'+name);
 }
 const gate=plan(root,all,'extended');
 assert.deepEqual(new Set(gate.pages.map(p=>p.template)),new Set(visible.map(p=>p.template)));
 assert.deepEqual(gate.themes,['light','dark']);
 assert.ok(gate.media.length>0);
 for(const cut of gate.media)for(const width of [Math.floor(cut)-1,Math.round(cut),Math.ceil(cut)+1])assert.ok(gate.sizes.includes(width));
 assert.match(css,/\.store-grid[^{}]*\{[^}]*grid-template-columns\s*:/);
 assert.match(css,/\.store-card[^{}]*\{[^}]*grid-template-rows\s*:\s*subgrid/);
 assert.match(css,/\.cta-face[^{}]*\{[^}]*height\s*:/);
 assert.ok(!/\.store-card[^{}]*h3[^{}]*\{[^}]*(?:line-clamp\s*:\s*[1-9]|text-overflow\s*:\s*ellipsis)/.test(css),'Long catalog names must wrap');
});

test('Eight language homes preserve card geometry contracts, image reservations and partner routing',()=>{
 const longest=catalog.items.toSorted((a,b)=>b.name.length-a.name.length)[0];
 for(const lang of localeOrder){
  const home=read(lang+'/index.html');
  const dom=new JSDOM(home),d=dom.window.document;
  try{
   const cards=Array.from(d.querySelectorAll('.store-grid .store-card'));
   assert.equal(cards.length,catalog.items.length,lang);
   assert.equal(new Set(cards.map(e=>e.dataset.slug)).size,cards.length,lang);
   const template=d.querySelector('#catalog-row')?.content;
   assert.ok(template&&d.querySelector('#game-search')&&d.querySelector('[data-region]'),lang);
   for(const item of [...cards,template]){
    if(['catalog','information'].includes(item.dataset?.availability)&&!item.querySelector('.game-art')){
     assert.equal(item.dataset.type,item.dataset.availability==='information'?'info':'catalog');
     assert.ok(item.dataset.destination.startsWith('https://www.lootbar.com/'));
     const fallback=item.querySelector('h3 a');
     assert.ok(fallback?.textContent.trim()&&fallback.href==='/'+lang+'/games/'+item.dataset.slug+'/',lang+' '+item.dataset.slug);
     assert.ok(fs.existsSync(path.join(root,'games',item.dataset.slug+'-160.webp')),item.dataset.slug);
     continue;
    }
    for(const s of ['.game-art','h3','.store-sub','.cta-face','.card-more summary'])assert.equal(item.querySelectorAll(s).length,1,s+' '+lang);
    const image=item.querySelector('.game-art');
    assert.ok(Number(image.width)>0&&image.width===image.height,lang+' art ratio');
    if(item!==template){
     assert.ok(image.getAttribute('src')?.startsWith('/')&&fs.existsSync(path.join(root,image.getAttribute('src').split('?')[0])),lang+' '+item.dataset.slug);
     assert.ok(item.querySelector('h3').textContent.trim()&&item.querySelector('.cta-face').textContent.trim(),lang);
    }
   }
   const kingshot=cards.find(e=>e.dataset.slug==='kingshot');
   assert.equal(kingshot?.querySelector('[data-outbound]')?.getAttribute('href'),'https://buffhub.com/top-up/kingshot.html?aff_short=kingshot');
   const wos=cards.find(e=>e.dataset.slug==='whiteout-survival');
   if(wos)assert.equal(wos.querySelector('[data-outbound],[data-discovery],a[href^="http"]'),null);
   const page=read(lang+'/games/'+longest.slug+'/index.html');
   assert.ok(page.includes('/'+lang+'/games/'+longest.slug+'/')&&/<h1\b[^>]*>[^<]{5,}/.test(page));
   assert.ok(d.querySelector('link[rel=canonical]')?.href.endsWith('/'+lang+'/'));
  }finally{dom.window.close();}
 }
});
