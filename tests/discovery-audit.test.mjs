import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyPaths,discoveryAudit,liveDiscovery,pageSignals,productSignals,publishedDiscovery,statsSignals} from '../scripts/discovery-audit.mjs';
import {destinationFor} from '../src/offers.mjs';
import {localeOrder} from '../src/locales.mjs';
import catalog from '../data/catalog.json' with {type:'json'};
import buyers from '../data/buyer-notes.json' with {type:'json'};

const origin='https://couponcountdown.com';
const now=Date.parse('2026-12-26T13:00:00+09:00');
const routes=keys=>keys.flatMap(s=>localeOrder.map(l=>'/'+l+'/games/'+s+'/'));
const pages=['/',...routes(catalog.items.map(g=>g.slug))];
const priority=routes(Object.keys(buyers));
const map=paths=>'<urlset>'+paths.map(p=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>';
const stats={source:'GA4',metric:'page_view',updatedAt:new Date(now).toISOString(),totalPageViews:0,staleAfterHours:3};
const robots='User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\nSitemap: '+origin+'/sitemap-topups.xml\n';

function markup(path){
 const [,locale,,slug]=path.split('/');
 const d=slug&&destinationFor(slug,'',now,locale);
 let action='';
 if(d?.url){
   const type=d.linkType;
   const gate=type==='regional'?'data-market-url="'+d.url+'" data-excluded="'+d.excluded.join(',')+'"':'href="'+d.url+'"';
   const provider=type==='catalog'?'data-discovery="lootbar"':'data-outbound="'+d.provider+'"';
   action='<a '+gate+' '+provider+' data-game="'+slug+'" data-link-type="'+type+'" data-position="detail_hero" rel="sponsored noreferrer">Product</a>';
 }
 return '<html lang="'+(locale||'en')+'"><head><title>Info</title><meta name="description" content="Guide">'+
  '<link href="'+origin+path+'" rel="canonical"></head><body><h1>Game</h1>'+action+
  '<section id="buyer-notes">Verified terms</section></body></html>';
}

const fixtures=new Map([['robots.txt',robots],['sitemap.xml',map(pages)],['sitemap-topups.xml',map(priority)],['data/stats.json',JSON.stringify(stats)]]);
for(const path of pages)fixtures.set(path.slice(1)+'index.html',markup(path));
const reader=file=>fixtures.get(file)??'';

test('offline daily checkout walks every sitemap route and the full policy matrix without a request',async()=>{
 const {counts}=await discoveryAudit({read:reader,now,fetcher:()=>assert.fail('offline mode attempted a request')});
 assert.equal(counts.mappedDocuments,pages.length);
 assert.equal(counts.coreDocuments,64);
 assert.equal(counts.productDocuments,238*8);
 assert.equal(counts.discoveryCritical,0);
 assert.ok(Object.values(counts).every(Number.isInteger));
 assert.equal(counts.liveDiscoveryChecks,undefined);
});

test('sitemaps reject duplicate, off-origin and traversal paths before reading any files',()=>{
 const seen=new Set();
 const read=file=>{
   seen.add(file);
   if(file==='sitemap.xml')return map(['/','/','/x/../','/%2e%2e/','/en/?ref=page']).replace('</urlset>','<url><loc>https://example.org/</loc></url></urlset>');
   if(file==='sitemap-topups.xml')return map(priority.slice(1));
   return reader(file);
 };
 const counts=publishedDiscovery({read,now});
 assert.ok(counts.discoveryMapErrors>0);
 assert.deepEqual([...seen].sort(),['data/stats.json','index.html','robots.txt','sitemap-topups.xml','sitemap.xml']);
});

test('missing generated page and a bot-specific disallow are detected independently',()=>{
 const read=file=>{
   if(file==='robots.txt')return robots+'User-agent: Googlebot\nDisallow: /ko/games/*\nAllow: /ko/games/kingshot/\n';
   if(file==='en/games/nikke/index.html')throw Error('missing');
   return reader(file);
 };
 const counts=publishedDiscovery({read,now});
 assert.equal(counts.discoveryRobotsErrors,237);
 assert.equal(counts.discoveryMissing,1);
 assert.equal(counts.coreDocuments,63);
});

test('canonical checks ignore comments and script literals and detect crawler restrictions',()=>{
 const path='/en/games/nikke/',html=markup(path);
 assert.deepEqual(pageSignals(html,path),{canonical:true,indexable:true,core:true});
 const duplicate='<link rel="canonical" href="'+origin+path+'">';
 assert.equal(pageSignals(html.replace('</head>',duplicate+'</head>'),path).canonical,false);
 assert.equal(pageSignals(html.replace('</head>','<script>'+duplicate+'</script><!--'+duplicate+'--></head>'),path).canonical,true);
 assert.equal(pageSignals(html,path,'googlebot: noindex, follow').indexable,false);
 assert.equal(pageSignals(html.replace('</head>',"<meta content='none' name='robots'></head>"),path).indexable,false);
 assert.equal(pageSignals(html.replace('buyer-notes','other'),path).core,false);
 assert.equal(pageSignals(html.replace('lang="en"','lang="ja"'),path).core,false);
 assert.equal(pageSignals(html,'/en/games/kingshot/').canonical,false);
});

test('missing, swapped and unguarded destinations fail without navigating any link',()=>{
 const cases=[
  ['kingshot','aff_short=kingshot','aff_short=other'],
  ['pubg','data-market-url','href'],
  ['pubg','KR,JP,VN,TW','JP'],
  ['afk-journey','/shop/ten/','/shop/random/'],
  ['pubgcoins','data-discovery','data-placeholder'],
  ['genshin-impact','sponsored','nofollow'],
  ['nikke','data-game="nikke"','data-game="kingshot"'],
  ['whiteout-survival','</body>','<a href="https://www.lootbar.com/ko/shop/ten">Buy</a></body>']
 ];
 for(const [s,from,to] of cases){
   const path='/en/games/'+s+'/',html=markup(path);
   assert.equal(productSignals(html,path,now).errors,0,s);
   assert.ok(productSignals(html.replace(from,to),path,now).errors>0,s);
 }
 assert.ok(productSignals('', '/en/games/kingshot/',now).errors>0);
});

test('snapshot freshness checks timestamps and shape, never equating zero views with a broken collector',()=>{
 assert.equal(statsSignals(stats,now).ga4SnapshotInvalid,0);
 assert.equal(statsSignals(stats,now+3600_000).ga4SnapshotStale,0);
 assert.equal(statsSignals(stats,now+4*3600_000).ga4SnapshotStale,1);
 assert.equal(statsSignals(null,now).ga4SnapshotInvalid,1);
 assert.equal(statsSignals({...stats,updatedAt:'invalid'},now).ga4SnapshotAgeHours,-1);
 assert.equal(statsSignals({...stats,source:'other'},now).ga4SnapshotInvalid,1);
 assert.equal(statsSignals(stats,now-3600_000).ga4SnapshotInvalid,1);
});

test('fixed live sampler covers 64 combinations per cycle and ignores redirects and merchant URLs',async()=>{
 const unique=new Set(Array.from({length:16},(_,i)=>dailyPaths(now+86_400_000*i).slice(2)).flat());
 assert.deepEqual(unique,new Set(priority));
 const calls=[];
 const fetcher=async(url,options)=>{
   calls.push({url,options});
   const path=new URL(url).pathname;
   if(path==='/robots.txt')return new Response(robots+'Disallow: /en/\n');
   if(path==='/sitemap-topups.xml')return new Response(map(priority.slice(1)));
   if(calls.length===3)return new Response(null,{status:302,headers:{location:'https://example.org/'},});
   if(calls.length===4)return new Response(markup(path),{headers:{'X-Robots-Tag':'noindex'}});
   return new Response(markup(path));
 };
 const counts=await liveDiscovery({read:reader,now,fetcher});
 assert.deepEqual(calls.map(c=>c.url),dailyPaths(now).map(path=>origin+path));
 assert.ok(calls.every(c=>c.options.method==='GET'&&c.options.credentials==='omit'&&c.options.redirect==='manual'));
 assert.deepEqual(counts,{liveDiscoveryChecks:6,liveDiscoveryUnavailable:1,liveRobotsDrift:1,liveTopupsDrift:1,liveCoreDrift:1});
 assert.doesNotMatch(JSON.stringify(counts),/https?:|kingshot|lootbar/i);
 await assert.rejects(liveDiscovery({read:reader,now,fetcher,stop:()=>true}),/OPERATOR_STOP/);
 assert.equal(calls.length,6);
});
