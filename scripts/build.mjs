import {sections,validateEditorial} from '../src/network.mjs';
import sources from '../data/guide-sources.json' with {type:'json'};
import {guideSlugs} from '../src/guides.mjs';
import {alternates} from '../src/seo.mjs';
import {validStats,publicStats} from './ga4-stats.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {locales,localeOrder} from '../src/locales.mjs';
import {home,detail,privacy,communityPage,extraPage,standalone,iconHead} from '../src/render.mjs';
import {marketPage} from '../src/markets/render.mjs';
import {assets as marketAssets} from '../src/markets/data.mjs';
import {completedWeek,emptyWeekly,validWeekly} from '../src/markets/weekly.mjs';
const weeklyIndex=JSON.parse(await fs.readFile('data/markets/weekly-index.json','utf8').catch(()=>'{}'));
let archiveIds=(weeklyIndex.weeks||[]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x));
const archives=await Promise.all(archiveIds.map(id=>fs.readFile('data/markets/weeks/'+id+'.json','utf8').then(JSON.parse).catch(()=>null))).then(rows=>rows.filter(r=>r?.schemaVersion===3&&r.week&&r.items&&r.issues&&r.events&&(r.items.filter(q=>validWeekly(q,r.week)).length>=2||(r.items.some(q=>validWeekly(q,r.week))&&r.issues.length>=2))));
archiveIds=archives.map(r=>r.week.id);
const fallbackWeek=completedWeek();
const markets=archives.find(x=>x.week.id===weeklyIndex.latest)||archives[0]||{week:fallbackWeek,collectedAt:new Date().toISOString(),items:marketAssets.map(a=>emptyWeekly(a,fallbackWeek)),issues:[],events:[]};
const catalog=JSON.parse(await fs.readFile('data/catalog.json','utf8'));
const overrides=JSON.parse(await fs.readFile('data/game-content.json','utf8').catch(()=>'{}'));
const games=catalog.items.map(g=>({...g,...overrides[g.slug]}));
const origin=(process.env.SITE_ORIGIN||'https://couponcountdown.com').replace(/\/$/,'');
if(!/^https?:\/\/[a-zA-Z0-9.-]+(?::\d{1,5})?$/.test(origin)||new URL(origin).origin!==origin)throw new Error('Invalid SITE_ORIGIN');
const siteConfig=JSON.parse(await fs.readFile('data/site-config.json','utf8'));
const ga=process.env.GA4_MEASUREMENT_ID||siteConfig.ga4MeasurementId;
if(ga&&!/^G-[A-Z0-9]+$/.test(ga))throw new Error('Invalid GA4_MEASUREMENT_ID');
validateEditorial();
const outputRoot=path.resolve('dist');
if(outputRoot!==path.join(process.cwd(),'dist')||path.dirname(outputRoot)!==process.cwd())throw new Error('Unsafe output path');
await fs.rm(outputRoot,{recursive:true,force:true});
await fs.mkdir('dist/assets',{recursive:true});
async function write(file,value){await fs.mkdir(path.dirname('dist/'+file),{recursive:true});await fs.writeFile('dist/'+file,value);}
const experiment=JSON.parse(await fs.readFile('data/experiment.json','utf8'));

const assets={experiment:experiment.active};
for(const [key,file] of [['css','site.css'],['js','site.js']]){const content=await fs.readFile('public/'+file);const hash=createHash('sha256').update(content).digest('hex').slice(0,10);assets[key]=`/assets/site.${hash}.${key}`;await write(assets[key].slice(1),content);}
const statsJS=await fs.readFile('public/page-views.mjs');
assets.stats=`/assets/views.${createHash('sha256').update(statsJS).digest('hex').slice(0,10)}.js`;await write(assets.stats.slice(1),statsJS);
try{const stats=JSON.parse(await fs.readFile('data/stats.json','utf8'));if(validStats(stats))await write('data/stats.json',JSON.stringify(publicStats(stats),null,2)+'\n');}catch{/* No real GA4 data: do not generate a placeholder. */}
const marketCSS=await fs.readFile('public/markets.css');
assets.marketsCss=`/assets/markets.${createHash('sha256').update(marketCSS).digest('hex').slice(0,10)}.css`;
await write(assets.marketsCss.slice(1),marketCSS);
await fs.cp('public/icons','dist/icons',{recursive:true});
for(const name of ['favicon.ico','favicon-16x16.png','favicon-32x32.png','apple-touch-icon.png'])await fs.copyFile('public/icons/'+name,'dist/'+name);
await fs.copyFile('public/reminders.js','dist/reminders.js');
await fs.copyFile('public/site.webmanifest','dist/site.webmanifest');
await fs.cp('public/games','dist/games',{recursive:true});await fs.copyFile('public/favicon.svg','dist/favicon.svg');
for(const file of ['CNAME','naver7a9341e4440758476c83a2a85ef02628.html'])await fs.copyFile(file,'dist/'+file);
const urls=[];
const utc=s=>new Date(s).toISOString().replaceAll(/[-:]/g,'').split('.')[0]+'Z';
for(const [slug,row] of Object.entries(sources)){
 if(!row.events?.length)continue;
 const events=row.events.map(event=>{
   if(!/^[a-z0-9 -]+$/i.test(event.name)||!/^https:\/\/[^\s]+$/.test(event.source))throw Error('Invalid calendar data');
   return ['BEGIN:VEVENT','UID:'+slug+'-'+event.name.toLowerCase().replaceAll(' ','-')+'-'+utc(event.start)+'@couponcountdown.com',
    'DTSTAMP:'+utc(event.start),'SUMMARY:'+slug+' - '+event.name,'DTSTART:'+utc(event.start),'DTEND:'+utc(event.end),'URL:'+event.source,'END:VEVENT'].join('\r\n');
 });
 const calendar=rows=>['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Coupon Countdown//Game Events//EN',...rows,'END:VCALENDAR',''].join('\r\n');
 await write('events/'+slug+'.ics',calendar(events));
 const alarm=['BEGIN:VALARM','ACTION:DISPLAY','TRIGGER;RELATED=END:-PT24H','DESCRIPTION:'+slug+' - 24h','END:VALARM','END:VEVENT'].join('\r\n');
 await write('events/'+slug+'-alarm.ics',calendar(events.map(event=>event.replace('END:VEVENT',alarm))));
}
for(const l of localeOrder.filter(x=>locales[x])){
 await write(`${l}/markets/index.html`,marketPage(l,markets,origin,assets,ga,{archiveIds}));urls.push({l,path:'markets/'});
 for(const a of markets.items){await write(`${l}/markets/${a.slug}/index.html`,marketPage(l,markets,origin,assets,ga,{slug:a.slug,archiveIds}));if(validWeekly(a,markets.week))urls.push({l,path:`markets/${a.slug}/`});}
 for(const report of archives){await write(`${l}/markets/weeks/${report.week.id}/index.html`,marketPage(l,report,origin,assets,ga,{archive:true,archiveIds}));urls.push({l,path:`markets/weeks/${report.week.id}/`});}
 await write(l+'/index.html',home(l,games,origin,assets,ga));urls.push({l,path:''});
 await write(l+'/privacy/index.html',privacy(l,origin,assets,ga));urls.push({l,path:'privacy/'});
 await write(l+'/community/index.html',communityPage(l,origin,assets,ga));urls.push({l,path:'community/'});
 for(const key of sections){await write(l+'/'+key+'/index.html',extraPage(l,key,games,origin,assets,ga));urls.push({l,path:key+'/'});}
 for(const slug of guideSlugs.filter(s=>!games.some(g=>g.slug===s))){
   await write(l+'/games/'+slug+'/index.html',standalone(l,slug,origin,assets,ga));
   urls.push({l,path:'games/'+slug+'/'});
 }
 // Keep each previously published game address and its reciprocal alternates.
 for(const g of games){await write(`${l}/games/${g.slug}/index.html`,detail(l,g,games,origin,assets,ga));urls.push({l,path:`games/${g.slug}/`});}
}
await write('index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Game codes &amp; events | Coupon Countdown</title><meta name="description" content="Choose a language to find game codes, redemption guides and event deadlines."><link rel="canonical" href="${origin}/"><meta property="og:title" content="Game codes &amp; events"><meta property="og:description" content="Game guides and event deadlines."><meta property="og:url" content="${origin}/"><meta property="og:type" content="website">${iconHead(origin)}<link rel="stylesheet" href="${assets.css}"><script type="module" src="${assets.js}"></script>${alternates(origin,'')}</head><body data-root="true" data-ga="${ga}"><script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"WebSite","name":"Coupon Countdown",url:origin+"/"})}</script><main class="language-landing"><p class="eyebrow">COUPON COUNTDOWN</p><h1>Game codes &amp; events</h1><p>Check a code, compare package costs or save an event deadline. Choose your language.</p><nav class="language-options">${localeOrder.filter(x=>locales[x]).map(l=>`<a href="/${l}/" lang="${locales[l].tag}" data-language="${l}">${locales[l].label}</a>`).join('')}</nav><section class="entry-guides"><h2>New game guides</h2>
<a href="/en/games/nikke/">NIKKE · Events &amp; rewards</a>
<a href="/en/games/sword-of-justice/">Sword of Justice · Jade types</a>
<a href="/en/games/wuthering-waves/">Wuthering Waves · Monthly pass</a>
<a href="/en/games/pubg/">PUBG Mobile · UC &amp; regions</a></section>
<div class="entry-links"><a href="/en/about/">About</a> · <a href="/en/community/">Contact</a> · <a href="/en/privacy/">Privacy</a> · <a href="/en/terms/">Terms</a> · <button class="text-button" data-analytics-settings>Analytics choices</button></div></main>
<aside class="consent" hidden><p>${locales.en.consent}</p><button data-consent="yes">${locales.en.allow}</button><button data-consent="no">${locales.en.decline}</button></aside></body></html>`);
await write('404.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Coupon Countdown</title>${iconHead(origin)}<link rel="stylesheet" href="${assets.css}"></head><body><main class="language-landing"><p>404</p><h1>Let's find your game.</h1><p>This page is no longer available.</p><a class="button" href="/">Find your game →</a></main></body></html>`);
await write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"><url><loc>${origin}/</loc>${alternates(origin,'',true)}</url>${urls.map(({l,path})=>`<url><loc>${origin}/${l}/${path}</loc>${alternates(origin,path,true)}</url>`).join('')}</urlset>`);
await write('robots.txt',`User-agent: *\nAllow: /\nDisallow: /dist/\nDisallow: /src/\nDisallow: /public/\nDisallow: /data/\nDisallow: /docs/\nDisallow: /tests/\nDisallow: /scripts/\nSitemap: ${origin}/sitemap.xml\n`);
const redirects=JSON.parse(await fs.readFile('data/redirects.json','utf8'));
await write('_redirects',Object.entries(redirects).map(([from,to])=>`${from} ${to} 301`).join('\n')+'\n');
await write('_headers','/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/games/*\n  Cache-Control: public, max-age=86400, stale-while-revalidate=604800\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n');
const {publishing}=await import('../src/publishing.mjs');
for(const key of Object.keys(publishing.seo)){
 const h=await fs.readFile('dist/'+key+'index.html','utf8');
 if(!h.includes('rel="canonical" href="'+origin+'/'+key+'"')||key.includes('/markets/'))throw Error('Invalid editorial metadata target');
}
// Verification only. This never loads ads, sends ad requests or starts a review.
if(publishing.publisher){
 await write('ads.txt',`google.com, ${publishing.publisher.slice(3)}, DIRECT, f08c47fec0942fa0\n`);
 const root=await fs.readFile('dist/index.html','utf8');
 await write('index.html',root.replace('</head>',`<meta name="google-adsense-account" content="${publishing.publisher}"></head>`));
}
console.log(`Built guides, community, Markets and catalog; ${urls.length+1} sitemap URLs, ${games.length} products, ${Object.keys(locales).length} locales. JS ${((await fs.stat('dist'+assets.js)).size/1024).toFixed(1)} KiB.`);

await write('.nojekyll','');
// GitHub Pages uses the existing main / source. Static redirect stubs preserve legacy URLs.
for(const [from,to]of Object.entries(redirects)){if(!from.endsWith('/')&&!from.endsWith('.html'))continue;await write(from.endsWith('/')?from.slice(1)+'index.html':from.slice(1),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${to}"><link rel="canonical" href="${origin}${to}">${iconHead(origin)}<title>Page moved</title><script>location.replace(${JSON.stringify(to)}+location.search+location.hash)</script></head><body><a href="${to}">Continue to page</a></body></html>`);}
