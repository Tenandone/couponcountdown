import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../data/catalog.json' with {type:'json'};
import editorial from '../data/editorial.json' with {type:'json'};
import overrides from '../data/game-content.json' with {type:'json'};
import sources from '../data/guide-sources.json' with {type:'json'};
import {guideSlugs,guide} from '../src/guides.mjs';
import {localeOrder} from '../src/locales.mjs';
import {permittedSource} from '../src/review-queue.mjs';
import {detail} from '../src/render.mjs';
import {reviewText} from '../src/network.mjs';
const targets=['nikke','pubg','wuthering-waves','sword-of-justice'];
const games=catalog.items.map(item=>({...item,...overrides[item.slug]}));
const origin='https://couponcountdown.com';

test('growth guides reuse a single product and have local text, HTTPS evidence and a publisher source',()=>{
  for(const slug of targets){
    assert.equal(games.filter(item=>item.slug===slug).length,1);
    assert.equal(guideSlugs.filter(id=>id===slug).length,1);
    const article=editorial[slug];
    assert.ok(article.sources.some(x=>permittedSource(slug,x.url)));
    for(const {url} of article.sources){
      const link=new URL(url);
      assert.equal(link.protocol,'https:');
      assert.ok(!link.username&&!link.password&&!link.search);
    }
    const texts=new Set();
    for(const l of localeOrder){
      const row=reviewText(l,slug);
      const local=overrides[slug].content[l];
      assert.ok(local.title&&local.h1&&local.faq[0].every(Boolean));
      assert.ok(Object.values(row).every(s=>s.length>=24&&!/[<>]/.test(s)));
      assert.ok(guide(l,slug).includes(row.redeem));
      texts.add(Object.values(row).join('|'));
    }
    assert.equal(texts.size,localeOrder.length);
  }
});

test('real product pages include article text and keep their own canonical in every locale',()=>{
  for(const l of localeOrder){
    const titles=new Set();
    for(const slug of targets){
      const product=games.find(item=>item.slug===slug);
      const html=detail(l,product,games,origin,{js:'/assets/site.js',css:'/assets/site.css'},'');
      assert.ok(html.includes('rel="canonical" href="'+origin+'/'+l+'/games/'+slug+'/"'));
      assert.equal((html.match(/<h1\b/g)||[]).length,1);
      const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
      assert.ok(title&&!titles.has(title));
      titles.add(title);
      for(const field of ['about','tip','payment'])assert.ok(html.includes(editorial[slug].text[l][field]));
    }
  }
});

test('the NIKKE vote deadline is UTC+9 converted to UTC and has an official source',()=>{
  const event=sources.nikke.events.find(x=>x.source.endsWith('/events/4thcreatorcontestvoting/index.html'));
  assert.ok(event&&permittedSource('nikke',event.source));
  assert.equal(Date.parse(event.start),Date.parse('2026-12-23T12:00:00+09:00'));
  assert.equal(Date.parse(event.end),Date.parse('2027-01-03T23:59:00+09:00'));
  for(const l of localeOrder)assert.ok(guide(l,'nikke').includes(event.end));
});
