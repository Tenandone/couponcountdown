import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {partnerFor} from '../src/partners.mjs';
import {localeOrder} from '../src/locales.mjs';
import policy from '../data/partners.json' with {type:'json'};
import ui from '../data/home-ux.json' with {type:'json'};
import copy from '../data/buffhub-copy.json' with {type:'json'};

const url='https://buffhub.com/top-up/kingshot.html?aff_short=kingshot';
const page=route=>fs.readFile('dist/'+route+'index.html','utf8');
const ks='kingshot',wos='whiteout-survival';

test('only the reviewed provider, game, path and exact referral are routable',()=>{
  assert.equal(partnerFor(ks).url,url);
  for(const other of [wos,'genshin-impact','taka','__proto__','',null])assert.equal(partnerFor(other),null);
  for(const bad of [null,{}, {version:1}, {version:1,games:{kingshot:null}}])assert.equal(partnerFor(ks,bad),null);
  for(const bad of [url.replace('https','http'),url.replace('buffhub.com','buffhub.com.invalid'),url.split('?')[0],url+'1',url+'#offer',url+'&aff_short=other',url.replace('/kingshot','/whiteout-survival')]){
    const item=structuredClone(policy);
    item.games[ks].url=bad;
    assert.equal(partnerFor(ks,item),null);
  }
  const item=structuredClone(policy);
  item.games[wos]={...item.games[ks]};assert.equal(partnerFor(wos,item),null);
  item.games[ks].state='blocked';assert.equal(partnerFor(ks,item),null);
  item.games[ks].state='conditions';item.providers.buffhub.origin='https://example.org';
  assert.equal(partnerFor(ks,item),null);
});

for(const l of localeOrder)test(l+' routes Kingshot only and preserves local anchors, disclosures and WOS restrictions',async()=>{
  const detail=`/${l}/games/kingshot/`;
  for(const [route,position,links] of [['','catalog',0],['games/kingshot/','detail_hero',4],['top-up/','topup',0],['guides/',null,1],['events/','calendar',1],['games/whiteout-survival/',null,0]]){
    const dom=new JSDOM(await page(l+'/'+route));
    try{
      const d=dom.window.document;
      const direct=d.querySelectorAll('a[href*="buffhub.com"]');
      const count=!position?0:position==='detail_hero'?3:1;
      assert.equal(direct.length,count);
      for(const link of direct){
        assert.equal(link.getAttribute('href'),url);assert.equal(link.dataset.outbound,'buffhub');
        assert.equal(link.dataset.game,ks);assert.ok(link.relList.contains('sponsored'));
      }
      assert.equal(d.querySelectorAll('a[data-partner="buffhub"]').length,links);
      for(const a of d.querySelectorAll('a[data-partner="buffhub"]'))assert.equal(new URL(a.getAttribute('href'),'https://couponcountdown.com/'+l+'/'+route).href,'https://couponcountdown.com'+detail+'#offers');
      assert.equal(d.querySelector('[data-outbound=lootbar]:is([data-game=kingshot],[data-game=whiteout-survival])'),null);
      if(route.startsWith('games/')){
        assert.equal(d.querySelectorAll('[data-outbound][href]').length,count);
        if(!position)assert.ok(d.querySelector('.product'));
      }
      if(!position)continue;
      const a=[...direct].find(a=>a.dataset.position===position&&!a.hasAttribute('data-affinity'));
      assert.equal(a.getAttribute('href'),url);
      assert.equal(a.dataset.outbound,'buffhub');assert.equal(a.dataset.game,ks);
      assert.equal(a.dataset.position,position);assert.equal(a.target,'_blank');
      for(const r of ['sponsored','noopener','noreferrer'])assert.ok(a.relList.contains(r));
      const panel=a.closest('.store-card, .partner-panel');
      if(position==='calendar'){
        assert.ok(a.closest('.charge-strip').textContent.includes(ui[l].fee));
        assert.ok(a.closest('.charge-strip').textContent.includes(ui[l].risks.kingshot));
      }else if(position==='detail_hero'){
        for(const field of ['terms','summary','disclosure'])assert.ok(panel.textContent.includes(copy[l][field]),field);
        assert.ok(a.textContent.includes(ui[l].buy));
      }
      else{
        assert.equal(panel.querySelector('.store-terms[href$="#offers"]').getAttribute('href'),detail+'#offers');
        assert.ok(d.querySelector('.grid-caption, .collection-fee').textContent.includes(ui[l].fee));
        assert.equal(panel.querySelectorAll('[data-outbound]').length,1);
        for(const word of [ui[l].risks.kingshot,ui[l].buy,'BuffHub'])assert.ok(panel.textContent.includes(word));
      }
      if(position==='detail_hero'){
        assert.ok(d.querySelector('#codes a[data-partner=buffhub]'));
        assert.ok(d.querySelector('#events'));assert.equal(panel.id,'offers');
        assert.doesNotMatch(panel.textContent,/lootbar|luckup|\d+%/i);
      }
    }finally{dom.window.close();}
  }
});

test('consented clicks separate sellers and never fabricate a completed purchase',async()=>{
  const dom=new JSDOM(await page('en/'),{url:'https://couponcountdown.com/en/',runScripts:'outside-only'});
  try{
    const w=dom.window,d=w.document;
    w.matchMedia=()=>({matches:true});
    d.addEventListener('click',e=>e.preventDefault());
    w.eval(await fs.readFile('public/site.js','utf8'));
    const outbound=slug=>d.querySelector('#all-grid [data-slug="'+slug+'"] [data-outbound]').click();
    const events=()=>w.dataLayer.filter(a=>a[0]==='event'&&['buffhub_click','lootbar_click','outbound_recharge_click','purchase'].includes(a[1]));
    outbound(ks);assert.equal(events().length,0);
    d.querySelector('[data-consent=yes]').click();
    outbound(ks);outbound('genshin-impact');
    assert.deepEqual(Array.from(events(),e=>[e[1],e[2].provider,e[2].game_slug]),[
      ['buffhub_click','buffhub',ks],['outbound_recharge_click','buffhub',ks],
      ['lootbar_click','lootbar','genshin-impact'],['outbound_recharge_click','lootbar','genshin-impact']
    ]);
    assert.equal(events()[0][2].link_url,url);
    d.querySelector('[data-consent=no]').click();
    outbound(ks);assert.equal(events().length,4);
  }finally{dom.window.close();}
});
