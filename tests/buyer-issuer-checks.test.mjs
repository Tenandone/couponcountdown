import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import entries from '../data/buyer-issuer-checks.json' with {type:'json'};
import notes from '../data/buyer-notes.json' with {type:'json'};
import intent from '../data/product-intent.json' with {type:'json'};
import {issuerChecks, issuerDate} from '../src/issuer-checks.mjs';
import {localeOrder} from '../src/locales.mjs';
import {destinationFor} from '../src/offers.mjs';

test('Every additional publisher claim has a source, a date and separate translations', () => {
  const seen = new Set();
  for (const [slug, item] of Object.entries(entries)) {
    assert.ok(!Object.hasOwn(notes,slug) && !Object.hasOwn(intent,slug),slug);
    const source = new URL(item.url);
    assert.equal(source.protocol,'https:');
    assert.equal(source.search + source.hash + source.username + source.password,'');
    assert.equal(new Date(item.checked).toISOString().slice(0,10),item.checked);
    assert.deepEqual(new Set(Object.keys(item.words)),new Set(localeOrder));
    for (const l of localeOrder) {
      const copy = item.words[l];
      assert.ok(copy.trim() && !seen.has(copy),slug+'/'+l);
      assert.doesNotMatch(copy,/https?:|<[^>]*>|%|luckup/i);
      seen.add(copy);
      const d = destinationFor(slug,'',Date.now(),l);
      const html = issuerChecks(l,{slug});
      const receiptOnly = d.grade === 'C' && d.linkType === 'catalog' && slug === 'wild-water-world';
      if (receiptOnly) {
        assert.equal(item.topic,'receipt');
        assert.equal(source.host,'apps.apple.com');
        assert.doesNotMatch(html,/lootbar|buffhub|data-discovery/i);
      }
      if (!['A','B'].includes(d.grade) && !receiptOnly) {
        assert.equal(html,'');
        continue;
      }
      const frag = JSDOM.fragment(html);
      assert.equal(issuerDate(slug,l),item.checked);
      assert.equal(frag.querySelector('time')?.dateTime,item.checked);
      assert.ok(frag.querySelector('#issuer-heading')?.textContent.trim());
      assert.equal(frag.querySelector('#issuer-checks > p')?.textContent,copy);
      assert.equal(frag.querySelector('form,button,script,[data-outbound],[data-game]'),null);
      assert.equal(frag.querySelectorAll('a').length,item.storefront ? 0 : 1);
      if (!item.storefront) assert.equal(frag.querySelector('.buyer-sources a')?.href,item.url);
    }
  }
});

test('Publisher checks never provide a fallback, including on dedicated or blocked games', () => {
  for (const slug of ['whiteout-survival','fortnite','kingshot','afk-journey','unknown',null,'__proto__','constructor']) {
    assert.equal(issuerChecks('en',slug),'');
    assert.equal(issuerDate(slug),'');
  }
  assert.equal(issuerChecks('fr','valorant'),'');
  assert.equal(issuerChecks('constructor','valorant'),'');
  const escaped = issuerChecks('en',{slug:'valorant',names:{en:'<em>X</em>'}});
  assert.equal(JSDOM.fragment(escaped).querySelector('em'),null);
});
