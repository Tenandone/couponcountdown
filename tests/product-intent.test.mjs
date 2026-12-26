import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import articles from '../data/product-intent.json' with {type:'json'};
import catalog from '../data/catalog.json' with {type:'json'};
import names from '../data/game-content.json' with {type:'json'};
import {detail} from '../src/render.mjs';
import {localeOrder} from '../src/locales.mjs';
import {buyerTitle} from '../src/buyer-notes.mjs';
import {productIntent,intentTitle,intentDescription,intentDate} from '../src/product-intent.mjs';

const sources = new Set([
  'store.farlightgames.com',
  'apps.apple.com',
  'store.lilith.com',
  'cdn.midasbuy.com',
  'store.supercell.com',
  'sg.support.codashop.com',
  'niantic.helpshift.com',
  'ffsupport.garena.com',
  'en.help.roblox.com',
  'forum.nexon.com',
  'arknights.global',
  'support-wildrift.riotgames.com',
  'community.king.com',
  'dreamgames.helpshift.com',
  'support.monopolygo.com',
  'www.konami.com',
  'support.pokemon.com'
]);

test('Product questions have distinct fields, real source labels and no affiliate action', () => {
  const text = new Set();
  assert.equal(Object.keys(articles).length,20);
  assert.equal(localeOrder.length,8);
  for (const [slug,article] of Object.entries(articles)) {
    assert.deepEqual(new Set(Object.keys(article)),new Set(['checked','source',...localeOrder]));
    assert.equal(intentDate(slug),new Date(article.checked).toISOString().slice(0,10));
    const url = new URL(article.source.url);
    assert.equal(url.protocol,'https:');
    assert.ok(sources.has(url.host));
    assert.equal(url.username+url.password+url.hash,'');
    assert.ok([...url.searchParams.keys()].every(k=>['region','board','thread'].includes(k)));
    for (const l of localeOrder) {
      const d = article[l];
      const key = l+'/'+slug;
      assert.deepEqual(Object.keys(d).sort(),['answer','question','title']);
      for (const s of Object.values(d)) {
        assert.equal(typeof s,'string');
        assert.ok(s.trim() && s===s.trim() && !text.has(s),key+' '+s);
        assert.doesNotMatch(s,/luckup|%|https?:\/\/|<[^>]*>/i);
        text.add(s);
      }
      assert.ok(d.title.length<=60,key);
      assert.match(d.question,/[?？]$/,key);
      assert.match(d.answer,/[.。!]$/,key);
      assert.ok(d.answer.length>=32 && d.answer.length<=160,key);
      assert.equal(intentTitle(l,{slug}),d.title);
      assert.equal(intentDescription(l,slug),d.answer);
      assert.equal(buyerTitle(l,slug),'');
      const frag = JSDOM.fragment(productIntent(l,slug));
      assert.equal(frag.querySelector('h2')?.textContent,d.question);
      assert.equal(frag.querySelector('p')?.textContent,d.answer);
      assert.equal(frag.querySelector('time')?.dateTime,article.checked);
      assert.equal(frag.querySelector('[data-outbound],[data-game],button,form,input,script,h1'),null);
      assert.equal(frag.querySelectorAll('a').length,1);
      const source = frag.querySelector('.buyer-sources a');
      assert.equal(source?.href,article.source.url);
      assert.equal(source.rel,'noopener noreferrer');
      assert.equal(source.textContent,article.source.name);
    }
  }
});

test('No fallback to another locale, publisher or global game variant', () => {
  for (const fn of [productIntent,intentTitle,intentDescription]) {
    assert.equal(fn('ko','whiteout-survival'),'');
    assert.equal(fn('en','kingshot'),'');
    assert.equal(fn('ko','pubgcoins'),'');
    assert.equal(fn('constructor','pubg'),'');
    assert.equal(fn('en','__proto__'),'');
    assert.equal(fn('de','pubg'),'');
  }
  assert.equal(intentDate('unknown'),'');
});

test('All new localized details retain their canonical URLs and the first affiliate action precedes the editorial section', () => {
  const origin = 'https://couponcountdown.com';
  const games = catalog.items.map(item => ({...item,...names[item.slug]}));
  for (const slug of Object.keys(articles)) for (const l of localeOrder) {
    const game = games.find(g=>g.slug===slug);
    const html = detail(l,game,games,origin,{css:'/site.css',js:'/site.js'},'');
    const page = JSDOM.fragment(html);
    const key = l+'/games/'+slug+'/';
    assert.equal(page.querySelectorAll('#product-intent').length,1,key);
    assert.equal(page.querySelectorAll('#intent-heading').length,1,key);
    assert.equal(page.querySelector('link[rel=canonical]')?.href,origin+'/'+key,key);
    assert.ok(page.querySelector('title')?.textContent.includes(intentTitle(l,slug)),key);
    assert.equal(page.querySelector('meta[name=description]')?.content,intentDescription(l,slug),key);
    const offer = page.querySelector('[data-outbound]');
    if (offer) {
      assert.ok(offer.compareDocumentPosition(page.querySelector('#product-intent')) & 4,key);
      assert.equal(offer.getAttribute('data-outbound'),'lootbar',key);
    }
  }
});
