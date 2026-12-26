import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {destinationFor} from '../src/offers.mjs';
import {availability, catalogOrder, underMaintenance} from '../src/availability.mjs';
import {storefrontOrder,browseUrl} from '../src/storefront.mjs';
import {locales, localeOrder} from '../src/locales.mjs';
import ui from '../data/home-ux.json' with {type:'json'};
import {detail, gameName, home} from '../src/render.mjs';

const catalog = JSON.parse(await fs.readFile('data/catalog.json', 'utf8')).items;
const overrides = JSON.parse(await fs.readFile('data/game-content.json', 'utf8'));
const games = catalog.map(g => ({...g, ...overrides[g.slug]}));
const unsupported = ['kingshot', 'whiteout-survival'];
const review = [
  'neverness-to-everness', 'nte-neverness-to-everness',
  'land-of-jail', 'wild-water-world', 'pubgcoins'
];
const blocked = [...unsupported, ...review];
const origin = 'https://couponcountdown.com';
const assets = {css:'/site.css', js:'/site.js'};
const game = slug => games.find(g => g.slug === slug);
const wrap = (html, check) => {
  const dom = new JSDOM(html);
  try { check(dom.window.document); } finally { dom.window.close(); }
};

test('eligibility distinguishes unsupported products, links under review and region restrictions', () => {
  assert.deepEqual(games.filter(underMaintenance).map(g => g.slug).sort(), [...blocked].sort());
  assert.deepEqual(catalogOrder(games).slice(-2).map(g => g.slug), unsupported);
  for (const locale of localeOrder) {
    for (const slug of blocked) {
      const offer = availability(game(slug), locale);
      assert.equal(offer.state, unsupported.includes(slug) ? 'unsupported' : 'review');
      assert.deepEqual(offer, availability(slug, locale));
      assert.ok(offer.note && offer.label);
    }
    assert.notEqual(availability('kingshot', locale).label, availability('octopath-traveler', locale).label);
    assert.equal(availability('pubgcoins', locale).state, 'review');
    assert.equal(availability('pubg', locale).state, 'restricted');
    assert.equal(availability('genshin-impact', locale).state, 'listed');
  }
});

test('all locales disclose commissions and avoid unsupported savings or referral rewards', () => {
  for (const locale of localeOrder) {
    const copy = locales[locale];
    assert.ok(copy.adLabel && copy.affiliate && copy.privacyText.includes('Discord'));
    assert.doesNotMatch(JSON.stringify(copy), /25\s*[%％]|\bTen\b|luckup/i);
    assert.ok(copy.gameDescription.includes('{game}'));
    assert.ok(copy.gameFaq.length && copy.faqItems.length);
  }
});

test('product variants in each category are distinguishable in every locale', () => {
  for (const locale of localeOrder) {
    const seen = new Map();
    for (const item of games) {
      const key = item.category + '/' + gameName(item, locale).normalize('NFKC').toLowerCase().trim();
      assert.equal(seen.has(key), false, `${locale}: ${item.slug} duplicates ${seen.get(key)}`);
      seen.set(key, item.slug);
    }
    const variants = ['roblox-gift-card-global', 'roblox-gift-card-us'].map(slug => {
      const product = game(slug);
      assert.ok(product.names[locale] && product.aliases.includes('RBLX'));
      const html = detail(locale, product, games, origin, assets, '');
      return new JSDOM(html).window.document;
    });
    try {
      for (const selector of ['title', 'h1', 'meta[name="description"]']) {
        const [globalCard, usCard] = variants.map(doc => {
          const element = doc.querySelector(selector);
          return element.content || element.textContent;
        });
        assert.notEqual(globalCard, usCard, locale + ' ' + selector);
      }
    } finally {
      for (const doc of variants) doc.defaultView.close();
    }
  }
});

test('blocked products remain searchable without purchase links or contradictory instructions', () => {
  for (const locale of localeOrder) {
    const listing = home(locale, games, origin, assets, '');
    wrap(listing, doc => {
      const slugs = [...doc.querySelectorAll('#all-grid .game-card')].map(x => x.dataset.slug);
      assert.deepEqual(slugs, storefrontOrder(games).map(g => g.slug), locale);
      for (const slug of blocked.filter(x=>x!=='kingshot')) {
        const card = doc.querySelector(`#all-grid [data-slug="${slug}"]`);
        assert.equal(doc.querySelector(`#popular [data-slug="${slug}"]`), null);
        if(review.includes(slug)){
          const target=card.querySelector('[data-discovery]');
          assert.equal(doc.querySelector('#catalog-row').content.querySelector('a[data-product-template]').hasAttribute('href'),false);
          assert.ok(browseUrl(slug));
          assert.equal(target?.href||card.dataset.destination,browseUrl(slug));
          if(!card.querySelector('[data-discovery]'))assert.equal(card.querySelector('h3 a').getAttribute('href'),'/'+locale+'/games/'+slug+'/');
        }
        else assert.equal(card.querySelector('[data-maintenance]').getAttribute('href'),'/'+locale+'/games/'+slug+'/');
        assert.equal(card.querySelector('[data-outbound], [data-destination]'), null);
        assert.ok(!listing.includes(game(slug).url));
      }
      const pubg = doc.querySelector('#all-grid [data-slug="pubg"]');
      assert.equal(pubg.querySelector('[data-outbound][href]'), null);
      assert.equal(pubg.querySelector('[data-market-url]').dataset.marketUrl,destinationFor('pubg','',Date.now(),locale).url);
      assert.equal(pubg.querySelector('[data-discovery]'),null);
    });
    for (const slug of blocked.filter(x=>x!=='kingshot')) {
      const product = game(slug);
      const offer = availability(product, locale);
      const html = detail(locale, product, games, origin, assets, '');
      assert.ok(!html.includes(product.url), slug);
      for (const [question] of locales[locale].gameFaq) {
        const text = question.replaceAll('{game}', gameName(product, locale));
        assert.ok(!html.includes(text), `${locale} ${slug} retained a purchase FAQ`);
      }
      wrap(html, doc => {
        assert.ok(doc.querySelector('link[rel="canonical"]'));
        assert.equal(!!doc.querySelector('meta[name="robots"][content*="noindex"]'), false);
        if(review.includes(slug)){
          assert.equal(doc.querySelector('.product [data-discovery]').href,browseUrl(slug));
          assert.ok(!doc.querySelector('.product').textContent.includes(offer.note));
        }else{
          assert.ok(doc.querySelector('.product').textContent.includes(offer.note));
          assert.equal(doc.querySelector('.product [data-maintenance]').tagName,'P');
          assert.equal(doc.querySelector('.product button[disabled]'),null);
          assert.equal(doc.querySelector('.product [data-discovery]'),null);
        }
        assert.equal(doc.querySelector('.mobile-sticky, .steps, .product [data-outbound]'), null);
        for (const other of blocked) assert.equal(doc.querySelector(`.related [data-slug="${other}"]`), null);
      });
    }
  }
});

test('PUBG displays the regional warning before its locale-specific affiliate link, without a sticky bypass', () => {
  const pubg = game('pubg');
  for (const locale of localeOrder) {
    const html = detail(locale, pubg, games, origin, assets, '');
    const note = availability(pubg, locale).note;
    const marketUrl=destinationFor(pubg,'',Date.now(),locale).url;
    assert.ok(note && html.includes(note) && html.indexOf(ui[locale].risks.pubg)>=0 && html.indexOf(ui[locale].risks.pubg) < html.indexOf(marketUrl), locale);
    wrap(html, doc => {
      assert.ok(doc.querySelector('.mobile-sticky [data-market-url]'));
      assert.equal(doc.querySelectorAll('[data-market-url]').length,3);
      assert.equal(doc.querySelector('[data-outbound][href]'),null);
      const cta = doc.querySelector('.product [data-outbound="lootbar"]');
      assert.equal(cta.dataset.marketUrl,marketUrl);
      assert.ok(!cta.hasAttribute('href'));
      assert.ok(cta.relList.contains('sponsored'));
      assert.ok(cta.relList.contains('noopener'));
      assert.ok(doc.querySelector('.product').textContent.includes(note));
      assert.ok(doc.querySelector('.product').textContent.includes(locales[locale].affiliate));
      assert.ok(doc.querySelector('.product').textContent.includes(locales[locale].adLabel));
    });
  }
});

test('saved recent items and assistant search cannot bypass product eligibility', async () => {
  const source = await fs.readFile('public/site.js', 'utf8');
  const html = home('en', games, origin, assets, '');
  // No resource loader or navigation. A stale selection can predate the eligibility change.
  const dom = new JSDOM(html, {url: origin + '/en/', runScripts: 'outside-only'});
  const w = dom.window;
  const doc = w.document;
  try {
    let tool;
    Object.defineProperty(doc, 'modelContext', {value: {registerTool: spec => { tool = spec; }}});
    w.matchMedia = () => ({matches:false});
    w.localStorage.setItem('cc-consent', JSON.stringify('no'));
    w.localStorage.setItem('cc-recent', JSON.stringify(['pubg', 'kingshot', 'octopath-traveler', 'genshin-impact']));
    w.eval(source);
    assert.ok(doc.querySelector('.recent-list a[data-game="genshin-impact"]'));
    for (const slug of [...blocked, 'pubg']) {
      assert.equal(doc.querySelector(`.recent-list a[href="${game(slug).url}"]`), null);
      const {results} = await tool.execute({query:slug});
      const result = results.find(x => x.slug === slug);
      assert.ok(result, slug);
      assert.equal(result.rechargeUrl,slug==='kingshot'?'https://buffhub.com/top-up/kingshot.html?aff_short=kingshot':null,slug);
      if(slug==='kingshot'){assert.equal(result.provider,'buffhub');assert.match(result.conditions,/Apple ID/);}
    }
    const {results} = await tool.execute({query:'genshin-impact'});
    const globalUrl='https://www.lootbar.com/shop/ten/top-up/genshin-impact-top-up';
    assert.equal(results.find(x => x.slug === 'genshin-impact').rechargeUrl,globalUrl);
    assert.equal(doc.querySelector('.recent-list a[data-game="genshin-impact"]').pathname,'/en/games/genshin-impact/');
  } finally {
    dom.window.close();
  }
});

test('a foreign search expands only the merchant alias for that game and keeps its original analytics key',async()=>{
  const source=await fs.readFile('public/site.js','utf8');
  const dom=new JSDOM(home('ja',games,origin,assets,''),{url:origin+'/ja/',runScripts:'outside-only'});
  const w=dom.window,doc=w.document;
  try{
    w.matchMedia=()=>({matches:false});
    w.localStorage.setItem('cc-consent',JSON.stringify('no'));
    const card=slug=>doc.querySelector('#all-grid [data-slug="'+slug+'"]');
    const query=slug=>{
      const field=doc.querySelector('#game-search');
      field.value=slug;
      field.dispatchEvent(new w.Event('input'));
      return card(slug).querySelector('[data-outbound]');
    };
    assert.ok(card('epic-seven').dataset.destination);
    assert.ok(card('apex-legends').dataset.destination);
    card('apex-legends').dataset.destination=card('epic-seven').dataset.destination;
    w.eval(source);
    const valid=query('epic-seven');
    assert.equal(valid.href,'https://www.lootbar.com/shop/ten/top-up/epic-7-skystones');
    assert.equal(valid.dataset.linkType,'info');
    assert.equal(valid.dataset.game,'epic-seven');
    assert.equal(query('apex-legends'),null);
    assert.equal(query('nikke').href,'https://www.lootbar.com/shop/ten/top-up/nikke');
    assert.equal(query('whiteout-survival'),null);
  }finally{dom.window.close()}
});
