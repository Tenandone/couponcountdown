import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {diffSource,growthReview,reviewStage,digest} from '../scripts/growth-review.mjs';
import {offerFor,matchesReferral} from '../src/offers.mjs';
import catalog from '../data/catalog.json' with {type:'json'};
import {localeOrder} from '../src/locales.mjs';
import {JSDOM} from 'jsdom';

const now=Date.parse('2026-12-26T12:00:00+09:00'),day=86400000;
const product=catalog.items.find(g=>g.slug==='genshin-impact');
test('internal review boundaries queue work, independent server exclusions stay in force',()=>{
 const stop='2027-01-07T00:00:00+09:00';
 const stages=[8,7,4,3,2,1,0,-1].map(d=>reviewStage(stop,Date.parse(stop)-d*day));
 assert.deepEqual(stages,['current','queue','queue','recheck','recheck','finalDay','overdue','overdue']);
 assert.equal(reviewStage('unknown',now),'overdue');
 assert.equal(offerFor(product,'US',Date.parse(stop)).enabled,true);
 assert.equal(offerFor('pubg','',now).actionable,false);
 for(const cc of ['KR','JP','TW','VN','zz'])assert.equal(offerFor('pubg',cc,now).actionable,false);
 assert.equal(offerFor('pubg','US',now).actionable,true);
 const result=growthReview(now,'wrong');
 assert.equal(result.counts.sitemapDrift,1);
 assert.equal(digest('a\nb'),digest('a\r\nb'));
 assert.equal(result.counts.missingNotes,0);
});
test('archived TEN redirect evidence must match the exact destination and product',()=>{
 const {slug,url,name}=product;
 const legacy=url.replace('/shop/ten','')+'?utm_source=Affiliate&utm_medium=Affiliate&utm_campaign=ten';
 assert.equal(matchesReferral(product,legacy),true);
 for(const changed of [url.replace('www.lootbar.com','merchant.invalid'),url+'#x',url+'/',url.replace('/ko/','/ja/'),legacy.replace('=ten','=other'),legacy.split('?')[0],legacy+'&utm_campaign=ten',legacy.replace(slug,'nikke')]){
   assert.equal(matchesReferral(product,changed),false);
   const [r]=diffSource([{slug,url,name,finalUrl:changed,sale:false,excluded:['KR'],promotion:{validUntil:'2000-01-01'}}],now);
   assert.equal(r.approved,false);
   for(const reason of ['redirect','tracking-or-product','stopped','territory','promotion-expired-or-undated','stale-or-undated'])assert.ok(r.changes.includes(reason));
 }
 const [n,s]=diffSource([{slug:'new-game'},{slug,name:'new name',promotion:{validUntil:'2027-02-15'}}],now);
 assert.deepEqual(n.changes,['new-candidate']);
 assert.ok(s.changes.includes('promotion-candidate')&&s.changes.includes('name'));
 assert.throws(()=>diffSource([{slug},{slug}]));
});
test('buyer sitemap is a genuine dated subset, each regional URL has a static path and one share image',()=>{
 const main=readFileSync('dist/sitemap.xml','utf8'),hubs=readFileSync('dist/sitemap-topups.xml','utf8');
 const rows=[...hubs.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>(.*?)<\/url>/g)];
 assert.equal(rows.length,64);assert.equal(new Set(rows.map(a=>a[1])).size,64);
 for(const [,url,date,links]of rows){
   assert.ok(main.includes('<loc>'+url+'</loc>'));
   const path=new URL(url).pathname;
   assert.ok(localeOrder.includes(path.split('/')[1]));
   assert.equal(links.match(/hreflang=/g).length,9);
   const page=readFileSync('dist'+path+'index.html','utf8');
   assert.ok(page.includes('datetime="'+date+'"'));
   assert.equal(page.match(/property="og:image"/g).length,1);
   assert.ok(page.includes('name="twitter:card"')&&page.includes('data-sharing'));
   assert.ok(readFileSync('dist/'+path.split('/')[1]+'/top-up/index.html','utf8').includes(path+'#buyer-notes'));
 }
});
test('static HTML retains verified targets past internal review, and campaign events respect first consent',async()=>{
 const path='/en/games/genshin-impact/';
 const globalTen='https://www.lootbar.com/shop/ten/top-up/genshin-impact-top-up';
 const originals=JSON.parse(readFileSync('data/lootbar-english.raw.json','utf8'));
 assert.ok(originals.some(r=>r.url===globalTen&&r.image===product.image));
 const dom=new JSDOM(readFileSync('dist'+path+'index.html','utf8'),{runScripts:'outside-only',url:'https://couponcountdown.com'+path+'?utm_source=x&utm_medium=organic_social&utm_campaign=cc_us_genshin'});
 const w=dom.window,d=w.document;
 try{
   w.matchMedia=()=>({matches:false});
   const anchors=[...d.querySelectorAll('a[data-outbound="lootbar"][data-game="genshin-impact"]')];
   assert.ok(anchors.length&&anchors.every(a=>a.href===globalTen));
   let time=now;w.Date.now=()=>time;
   const copied=[];
   Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async url=>copied.push(url)}});
   w.eval(readFileSync('public/site.js','utf8'));
   const grant=d.querySelector('[data-consent=yes]');
   assert.equal(w.dataLayer.length,0);
   grant.click();
   const share=()=>d.querySelector('[data-share=copy]').click();
   share();
   const events=()=>w.dataLayer.filter(e=>e[0]==='event'&&e[1]==='share_click');
   assert.equal(events().length,1);
   assert.equal(events()[0][2].campaign,'cc_us_genshin');
   assert.ok(copied[0].startsWith('https://couponcountdown.com'+path+'?utm_source=share&'));
   assert.ok(anchors.every(a=>a.href===globalTen&&!a.hasAttribute('inert')));
   time+=1800001;share();assert.equal(events()[1][2].campaign,'none');
   time=Date.parse('2027-01-07T00:00:00+09:00');w.dispatchEvent(new w.Event('pageshow'));
   assert.ok(anchors.every(a=>a.href===globalTen&&!a.hasAttribute('inert')));
   d.querySelector('[data-consent=no]').click();share();assert.equal(events().length,2);
 }finally{dom.window.close();}
});
