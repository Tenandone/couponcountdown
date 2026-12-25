import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {JSDOM} from 'jsdom';
import catalog from '../data/catalog.json' with {type:'json'};
import copy from '../data/game-content.json' with {type:'json'};
import lexicon from '../data/search-lexicon.json' with {type:'json'};
import {localeOrder} from '../src/locales.mjs';

const marker='/*CC_SEARCH_LEXICON*/{}';
const raw=readFileSync('public/search-engine.js','utf8');
const engine=runInNewContext(raw.replace(marker,()=>JSON.stringify(lexicon))+'\nccSearch;');
const games=catalog.items.map(g=>({...g,...copy[g.slug]}));
const bySlug=new Set(games.map(g=>g.slug));
const fixtures=locale=>games.map(game=>{
  const {slug,name,names,aliases}=game;
  const title=names?.[locale]||names?.en||name;
  return {dataset:{slug,search:[slug,name,...Object.values(names||{}),...(aliases||[])].join('|')},
    querySelector(selector){return selector==='h3,h2'?{textContent:title}:null;}};
});

test('search index contains only reviewed slug keys and localized literal synonyms',()=>{
  assert.equal(raw.split(marker).length,2);
  assert.deepEqual(Object.keys(lexicon.intents).sort(),[...localeOrder].sort());
  for(const field of [lexicon.aliases,lexicon.currencies]){
    for(const [slug,values] of Object.entries(field)){
      assert.ok(bySlug.has(slug),slug);
      assert.ok(Array.isArray(values)&&values.length);
      for(const v of values)assert.ok(typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=80&&!/[<>|@:/\\]/u.test(v),slug+' '+v);
    }
  }
  for(const idiom of Object.values(lexicon.intents)){
    for(const key of ['topup','discount','coupon'])assert.ok(idiom[key].length>1);
  }
});

test('all catalog slugs and display names remain searchable in every language',()=>{
  for(const l of localeOrder){
    const rows=fixtures(l),lookup=engine.create(rows,l);
    assert.equal(lookup('').hits.length,games.length);
    for(const el of rows){
      assert.ok(lookup(el.dataset.slug).hits.includes(el),el.dataset.slug);
      assert.ok(lookup(el.querySelector('h3,h2').textContent).hits.includes(el),l+' '+el.dataset.slug);
    }
  }
});

const examples={
 'genshin-impact':['원신','원신 충전','원신 할인','원신 창세의결정','Genshin','Genshin top up','Genshin Impact recharge','Genshin discount','cheap Genshin crystals','원 신','ㅇㅅ','げんしん 割引','原神創世結晶','Ｇｅｎｓｈｉｎ','Cristales Génesis de Genshin Impact','comprar cristais genesis','Геншин Импакт пополнение'],
 kingshot:['킹샷','킹샷 충전','킹샷 할인','Kingshot top up','Kingshot discount','ㅋㅅ','King-Shot','キングショット 課金','Kingshot 優惠','recarga de Kingshot','Кингшот скидки'],
 'tiles-survive':['타일서바이벌','타일즈 서바이브','Tiles Survive','Tiles Survive discount','타일 서바이브','타일즈서바이벌','Tiles Survival','Tiles Survive Waypoints','タイルズサバイブ 割引','ㅌㅇㅈㅅㅂㅇㅂ'],
 'brawl-stars':['브롤스타즈','브롤 스타즈','Brawl Stars gems','Supercell Brawl Stars Gems','ブロスタ エメラルド','荒野亂鬥 寶石','gemas do Brawl Stars'],
 pubg:['배그','배그 모바일','PUBG UC','배그모바일UC','PUBG Mobile UC discount','絕地求生M UC','купить UC PUBG Mobile'],
 pubgcoins:['PUBG G-Coin'],
 nikke:['니케','NIKKE top up','ニケ 課金','妮姬 儲值','пополнение NIKKE'],
 'wuthering-waves':['명조','Wuthering Waves recharge','WuWa Lunite','鳴潮 儲值','recarga Wuthering Waves'],
 'whiteout-survival':['WOS top up','화이트아웃','W.O.S.','寒霜啟示錄'],
 'dark-war-survival':['Dark War Survival Dawn Badges','다크워 서바이벌'],
 'afk-journey':['AFK Journey Dragon Crystals'],
 'rise-of-kingdoms':['라이즈 오브 킹덤즈 Flux Scrips']
};
test('local language, aliases, initials and currency terms work without a locale redirect',()=>{
  for(const l of localeOrder){
    const lookup=engine.create(fixtures(l),l);
    for(const [slug,queries] of Object.entries(examples)){
      for(const q of queries)assert.equal(lookup(q).hits[0]?.dataset.slug,slug,l+' '+q);
    }
  }
});

test('one-edit matching requires an unambiguous candidate and cannot replace an exact item',()=>{
  const lookup=engine.create(fixtures('en'),'en');
  for(const [input,slug] of [['Genshn top up','genshin-impact'],['Genshni Impact','genshin-impact'],['Kignshot','kingshot'],['Genshinn','genshin-impact']]){
    const result=lookup(input);
    assert.equal(result.hits.length,1,input);assert.equal(result.mode,'typo');assert.equal(result.hits[0].dataset.slug,slug);
  }
  assert.equal(lookup('arknights').hits[0].dataset.slug,'arknights');
  for(const q of ['zzqxzzqx90','????','<script>alert(1234)</script>','1234567890123456','xx'.repeat(400),'Genshin Kingshot','원신 UC'])assert.equal(lookup(q).hits.length,0,q);
  const sample=['poppy','puppy'].map(slug=>({dataset:{slug},querySelector(){return null;}}));
  assert.equal(engine.create(sample)('peppy').hits.length,0);
});

test('query intents never relax eligibility and do not cause remote actions',()=>{
  const sample=fixtures('en');
  const live=sample.find(x=>x.dataset.slug==='kingshot');
  let enabled=true;
  live.querySelector=key=>key==='[data-outbound][href]'&&enabled?{}:null;
  const lookup=engine.create(sample,'ko');
  assert.equal(lookup('할인').mode,'intent');assert.equal(lookup('충전').hits[0],live);
  enabled=false;assert.equal(lookup('top up').hits.length,0);
  assert.equal(lookup('WOS top up').hits[0].dataset.slug,'whiteout-survival');
  assert.equal(lookup('원신 쿠폰').intent,'coupon');assert.equal(lookup('genshin promo code').intent,'discount');
  assert.equal(lookup('원신 창세의결정').mode,'alias');
  assert.equal(lookup('ㅋㅅ 할인').mode,'initial');
});

test('compiled storefront search runs on real rendered cards without consent or partner requests',()=>{
  const dom=new JSDOM(readFileSync('dist/ko/index.html','utf8'),{url:'https://couponcountdown.com/ko/',runScripts:'outside-only',pretendToBeVisual:true});
  const w=dom.window,d=w.document;
  try{
    w.matchMedia=()=>({matches:false});
    w.localStorage.setItem('cc-consent','"no"');
    const src=d.querySelector('script[src*="/assets/site."]').getAttribute('src');
    assert.match(src,/^\/assets\/site\.[a-f0-9]+\.js$/);
    const bundle=readFileSync('dist'+src,'utf8');
    assert.equal(bundle.includes(marker),false);
    w.eval(bundle);
    const input=d.getElementById('game-search');
    assert.equal(d.querySelectorAll('#all-grid [data-slug].game-card').length,games.length);
    for(const [query,slug] of [['원신 충전','genshin-impact'],['타일서바이벌','tiles-survive'],['브롤스타즈','brawl-stars'],['킹샷 할인','kingshot'],['PUBG UC','pubg'],['WOS top up','whiteout-survival']]){
      input.value=query;input.dispatchEvent(new w.Event('input',{bubbles:true}));
      const first=d.querySelector('#all-grid .game-card[data-slug]:not([hidden])');
      assert.equal(first?.dataset.slug,slug,query);
      if(slug==='kingshot')assert.equal(first.querySelector('[data-outbound][href]')?.href,'https://buffhub.com/top-up/kingshot.html?aff_short=kingshot');
      if(['pubg','whiteout-survival'].includes(slug))assert.equal(first.querySelector('[data-outbound][href]'),null);
    }
    assert.equal(w.dataLayer.length,0);
  }finally{w.close();}
});
