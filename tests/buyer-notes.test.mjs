import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import notes from '../data/buyer-notes.json' with {type:'json'};
import catalog from '../data/catalog.json' with {type:'json'};
import overrides from '../data/game-content.json' with {type:'json'};
import {detail} from '../src/render.mjs';
import {localeOrder} from '../src/locales.mjs';
import {buyerDescription, buyerNotes, buyerTitle} from '../src/buyer-notes.mjs';

const games = [
  'genshin-impact', 'kingshot', 'nikke', 'tiles-survive', 'wuthering-waves',
  'honkai-star-rail', 'zenless-zone-zero', 'last-war-survival'
];
const languages = ['en', 'ja', 'pt-br', 'ko', 'es-419', 'es-es', 'zh-tw', 'ru'];
const sourceHosts = new Set([
  'support.hoyoverse.com', 'zenless.hoyoverse.com', 'store.playstation.com',
  'centurygames.helpshift.com', 'nikke-en.com', 'nikke-kr.com',
  'tilessurvive.com', 'store.lastwar.com', 'store.epicgames.com', 'nikke.hotcool.tw'
]);

test('Buyer content has distinct localized metadata, questions and source dates', () => {
  const unique = new Set();
  for (const slug of games) for (const l of languages) {
    const game = {slug};
    const html = buyerNotes(l,game);
    const article = notes[slug][l];
    const frag = JSDOM.fragment(html);
    const heading = frag.querySelector('h2#buyer-heading')?.textContent;
    assert.equal(frag.querySelector('#buyer-notes')?.getAttribute('aria-labelledby'), 'buyer-heading');
    assert.equal(heading, article.heading);
    const date = frag.querySelector('time')?.dateTime;
    assert.equal(date, notes[slug].checked);
    assert.equal(new Date(date).toISOString().slice(0,10), date);
    assert.equal(html, buyerNotes(l,slug));
    assert.equal(buyerTitle(l,slug), article.title);
    assert.equal(buyerDescription(l,game), article.description);
    assert.ok(frag.querySelectorAll('dt').length >= 2);
    assert.equal(frag.querySelectorAll('dt').length, frag.querySelectorAll('dd').length);
    for (const copy of [article.title,article.description,heading,article.intro,...article.questions.flat()]) {
      assert.ok(copy.trim() && !unique.has(copy), slug+'/'+l+' repeated or empty text: '+copy);
      assert.doesNotMatch(copy, /luckup|%|https?:\/\/|<[^>]*>/i);
      unique.add(copy);
    }
  }
});

test('Editorial sources never generate another purchase action or a tracked referral', () => {
  for (const slug of games) for (const l of languages) {
    const frag = JSDOM.fragment(buyerNotes(l,slug));
    assert.equal(frag.querySelector('[data-outbound],[data-game],button,form,input,script,h1'), null);
    const links = frag.querySelectorAll('a');
    assert.ok(links.length > 0);
    for (const link of links) {
      const url = new URL(link.href);
      assert.ok(link.closest('.buyer-sources'));
      assert.equal(link.rel,'noreferrer');
      assert.equal(url.protocol,'https:');
      assert.ok(sourceHosts.has(url.host));
      assert.equal(url.username + url.password + url.hash,'');
      assert.ok([...url.searchParams.keys()].every(k => k === 'id' || k === 'lang'));
    }
  }
});

test('No fallback article for other locales, unknown games or a held WOS listing', () => {
  for (const fn of [buyerNotes,buyerDescription,buyerTitle]) {
    for (const slug of ['whiteout-survival','unknown','constructor','__proto__',null]) {
      assert.equal(fn('en',slug),'');
    }
    assert.equal(fn('fr','nikke'),'');
    assert.equal(fn('constructor','nikke'),'');
  }
});

test('Existing game routes render one buying guide after the main offer, without changing canonical URLs', () => {
  assert.deepEqual(new Set(languages),new Set(localeOrder));
  const products = catalog.items.map(item => ({...item,...overrides[item.slug]}));
  const origin = 'https://couponcountdown.com';
  const assets = {js:'/assets/site.js',css:'/assets/site.css'};
  for (const slug of games) for (const language of languages) {
    const game = products.find(item => item.slug === slug);
    const html = detail(language,game,products,origin,assets,'');
    const page = JSDOM.fragment(html);
    const notesSection = page.querySelector('#buyer-notes');
    assert.equal(page.querySelectorAll('#buyer-notes').length,1);
    assert.equal(page.querySelectorAll('#buyer-heading').length,1);
    assert.equal(page.querySelector('link[rel="canonical"]').getAttribute('href'),origin+'/'+language+'/games/'+slug+'/');
    assert.ok(page.querySelector('title').textContent.includes(buyerTitle(language,slug)));
    assert.equal(page.querySelector('meta[name="description"]').getAttribute('content'),buyerDescription(language,slug));

    // A disabled offer must never be re-enabled to make an editorial test pass.
    const firstOffer = page.querySelector('[data-outbound]');
    if (firstOffer) {
      assert.ok(firstOffer.compareDocumentPosition(notesSection) & 4);
      assert.equal(firstOffer.getAttribute('data-outbound'), slug === 'kingshot' ? 'buffhub' : 'lootbar');
    }
  }
});
