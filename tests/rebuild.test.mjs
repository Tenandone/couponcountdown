import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {guideSlugs,helpSection,guide,classifyCodes,interactionLabels} from '../src/guides.mjs';
import {localeOrder} from '../src/locales.mjs';
import config from '../data/community.json' with {type:'json'};
import editorial from '../data/editorial.json' with {type:'json'};
import {instructions} from '../src/game-instructions.mjs';

const js=await fs.readFile('public/site.js','utf8');
const stamp=Date.parse('2026-12-24T06:00:00Z');
function simulate(markup,when=stamp,location='/ko/'){
  const dom=new JSDOM(`<body data-locale="ko" data-ga="G-TEST" ${interactionLabels('ko')}>${markup}</body>`,{
    url:'https://couponcountdown.com'+location,runScripts:'outside-only',pretendToBeVisual:true
  });
  const w=dom.window,d=w.document;
  const events=[];
  let now=when,callback;
  w.Date.now=()=>now;
  w.matchMedia=()=>({matches:false});
  w.IntersectionObserver=class{
    constructor(handler){callback=handler;}
    observe(){}
    disconnect(){}
  };
  d.addEventListener('click',e=>e.preventDefault());
  d.addEventListener('cc:analytics',e=>events.push(e.detail));
  w.eval(js);
  return {d,w,events,close:()=>w.close(),time:value=>{now=value;d.dispatchEvent(new w.Event('visibilitychange'));},
    show:(target,ratio)=>callback([{target,isIntersecting:true,intersectionRatio:ratio}])};
}
const consent='<button data-consent="yes">Y</button><button data-consent="no">N</button>';

test('language choice is explicit, keeps the campaign, and the root is x-default',async()=>{
  const html=await fs.readFile('dist/index.html','utf8');
  const d=new JSDOM(html,{url:'https://couponcountdown.com/?utm_source=a#games',runScripts:'outside-only'});
  try{
    const w=d.window;
    w.localStorage.setItem('cc-locale','"ja"');
    w.eval(js);
    assert.equal(w.location.pathname,'/');
    assert.equal(w.document.querySelector('a.preferred').getAttribute('href'),'https://couponcountdown.com/ja/?utm_source=a#games');
    assert.equal(w.document.querySelector('link[hreflang="x-default"]').href,'https://couponcountdown.com/');
    assert.equal(new URL(w.document.querySelector('link[hreflang="es"]').href).pathname,'/es-419/');
    assert.equal(w.document.querySelector('link[hreflang="es-419"]'),null);
  }finally{d.window.close();}
});

test('no unsupported code can become active on the strength of a permanent flag',()=>{
  const sample={code:'FIXTURE',source:'https://example.org/',checkedAt:new Date(stamp-100).toISOString(),
    evidence:'official-announcement',start:new Date(stamp-2000).toISOString(),end:new Date(stamp+1000).toISOString()};
  const data=classifyCodes([{code:'NEVER',permanent:true},{code:'OLD',expiresAt:sample.start}],
    [sample,{...sample,source:'javascript:bad'},{...sample,evidence:'unknown'},{...sample,checkedAt:sample.end}],stamp);
  assert.deepEqual(data,{active:[sample],expired:['OLD']});
  assert.equal(classifyCodes([],[sample],stamp+1000).active.length,0);
  let total=0;
  for(const slug of guideSlugs){
    const html=guide('en',slug,stamp);
    total+=(html.match(/<code>/g)||[]).length;
    assert.doesNotMatch(html,/TS777|TS888|TS999|data-copy=/);
  }
  assert.equal(total,52);
});

test('countdown, clipboard and expiry are enforced on a tab left open',async()=>{
  const f=simulate('<p data-no-code hidden></p><article data-timer class="code" data-start="2026-12-23T00:00:00Z" data-end="2026-12-24T06:00:01Z" hidden><code>TEST</code><button data-copy="TEST"></button><span role="status"></span><span class="timer"></span></article>',stamp,'/ko/games/kingshot/');
  try{
    const copied=[];
    Object.defineProperty(f.w.navigator,'clipboard',{value:{writeText:async text=>copied.push(text)}});
    const button=f.d.querySelector('button');
    assert.equal(f.d.querySelector('.timer').textContent,'00:00:01');
    button.click();
    await new Promise(resolve=>setTimeout(resolve,10));
    assert.ok(f.events.some(e=>e.event==='coupon_copy'&&e.game==='kingshot'));
    f.time(stamp+1000);
    button.click();
    assert.deepEqual(copied,['TEST']);
    assert.ok(f.d.querySelector('article').hidden);
    assert.equal(f.d.querySelector('[data-no-code]').hidden,false);
  }finally{f.close();}
});

test('SLG NEXUS expiry removes the invite, leaves support, and never counts as a sale',()=>{
  const end=Date.parse(config.expiresAt);
  const f=simulate(helpSection('ko',end-5000)+consent,end-5000,'/ko/community/?game=kingshot');
  try{
    const a=f.d.querySelector('[data-invite]');
    assert.equal(a.href,config.invite);
    f.d.querySelector('[data-consent=yes]').click();
    a.click();
    const sent=f.w.dataLayer.filter(e=>e[1]==='discord_click');
    assert.equal(sent.length,1);
    assert.equal(sent[0][2].game,'kingshot');
    assert.ok(!JSON.stringify(sent).includes(config.invite));
    f.time(end);
    a.click();
    assert.ok(a.hidden&&!a.hasAttribute('href'));
    assert.ok(!f.d.querySelector('[data-invite-off]').hidden);
    assert.equal(f.d.querySelector('.contact-alt').href,config.fallback);
    assert.ok(!f.events.some(e=>e.event==='outbound_recharge_click'));
    assert.equal(f.events.filter(e=>e.event==='discord_click').length,1);
    assert.ok(!helpSection('ko',end).includes(config.invite));
  }finally{f.close();}
});

test('delayed consent reports only one view, and sustained visible impressions are deduplicated',async()=>{
  const f=simulate(consent+'<a data-outbound="lootbar" data-game="abc" data-position="catalog" href="https://example.org/">shop</a>');
  try{
    const a=f.d.querySelector('a');
    a.click();
    assert.equal(f.w.dataLayer.length,0);
    f.d.querySelector('[data-consent=yes]').click();
    f.d.querySelector('[data-consent=yes]').click();
    const sent=name=>f.w.dataLayer.filter(e=>e[0]==='event'&&e[1]===name);
    assert.equal(sent('hub_view').length,1);
    assert.equal(sent('outbound_recharge_click').length,0);
    await new Promise(resolve=>setTimeout(resolve,20));
    f.show(a,0.6);f.show(a,0.49);
    await new Promise(resolve=>setTimeout(resolve,1050));
    assert.equal(sent('affiliate_impression').length,0);
    f.show(a,0.5);
    await new Promise(resolve=>setTimeout(resolve,1050));
    assert.equal(sent('affiliate_impression').length,1);
    f.show(a,1);
    f.d.querySelector('[data-consent=no]').click();
    a.click();
    assert.equal(sent('outbound_recharge_click').length,0);
    assert.equal(f.w['ga-disable-G-TEST'],true);
    assert.equal(sent('affiliate_impression').length,1);
  }finally{f.close();}
});

test('reviewed game guides and community have indexable links in all locales',async()=>{
  const xml=await fs.readFile('dist/sitemap.xml','utf8');
  assert.ok(!xml.includes('hreflang="es-419"'));
  assert.ok(xml.includes('games/octopath-traveler/'));
  for(const l of localeOrder){
    for(const slug of guideSlugs){
      const path=`/${l}/games/${slug}/`;
      const html=await fs.readFile('dist'+path+'index.html','utf8');
      assert.ok(xml.includes(`<loc>https://couponcountdown.com${path}</loc>`));
      assert.ok(html.includes(instructions[slug]?.[l]||editorial[slug].text[l].redeem));
      assert.ok(html.includes('data-community-position="report_code"'));
      assert.doesNotMatch(html,/name="robots" content="noindex/);
    }
    const html=await fs.readFile(`dist/${l}/community/index.html`,'utf8');
    assert.ok(xml.includes(`<loc>https://couponcountdown.com/${l}/community/</loc>`));
    assert.ok(html.includes(config.fallback));
    assert.ok(!html.includes('data-outbound='));
    assert.ok(!html.includes('href="https://discord.gg/'));
  }
});

test('all languages have reachable Tiles event and saved-guide anchors',async()=>{
 for(const l of localeOrder){
  const doc=await fs.readFile('dist/'+l+'/games/tiles-survive/index.html','utf8');
  assert.match(doc,/<section id="events"[^>]*>[\s\S]*?tilessurvive.net\/[^/]+\/events\/calendar\//);
  assert.equal(doc.split('id="events"').length,2);
  assert.ok((await fs.readFile('dist/'+l+'/guides/index.html','utf8')).includes('id="saved"'));
 }
});
