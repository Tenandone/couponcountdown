import {test} from 'node:test';
import assert from 'node:assert/strict';
import {worksheet} from '../src/worksheet.mjs';
import products from '../data/catalog.json' with {type:'json'};
import {localeOrder} from '../src/locales.mjs';

const product=slug=>products.items.find(x=>x.slug===slug);
const show=(slug,locale='ko')=>worksheet(locale,product(slug));
test('observed country suffixes never turn currency, combined, regional or editorial-only labels into eligibility',()=>{
 assert.match(show('itunes-gift-card-uk'),/UK \/ 영국/);
 assert.match(show('nintendo-eshop-gift-card-jp'),/JP \/ 일본/);
 assert.match(show('steam-gift-card-my'),/MY&amp;US/);
 assert.match(show('steam-wallet-code','en'),/BRL identifies the currency/);
 for(const slug of ['steam-gift-card-my','steam-wallet-code','riot-game-giftcard-na','roblox-gift-card-global','roblox-gift-card-us']){
  assert.doesNotMatch(show(slug,'en'),/Country on the label/);
 }
 assert.match(show('roblox-gift-card-us','en'),/RBLX/);
 assert.match(show('riot-game-giftcard-na','en'),/region label/);
});
test('compare like names, identify a base game, keep editions and balances separate',()=>{
 assert.match(show('xbox-game-pass','en'),/Subscription/);
 assert.match(show('xbox-game-pass','en'),/\/en\/games\/xbox-gift-card-us\//);
 assert.match(show('age-of-empires-iii-definitive-edition','en'),/Base game/);
 assert.match(show('pubgcoins','en'),/wallet receiving G-Coin/);
 assert.match(show('blood-strike','ja'),/\/ja\/games\/blood-strike-max\//);
 assert.match(show('soulchill','zh-tw'),/\/zh-tw\/games\/soulchill-voice-chat-room\//);
 assert.doesNotMatch(show('discord-nitro-subscription','en'),/Nitro/);
 assert.equal(show('heartopia'), '');
});
test('all localized worksheets use escaped source data, allowlisted routes and no external actions',()=>{
 for(const l of localeOrder){
  for(const item of products.items){
   const html=worksheet(l,item);
   if(['gift-card','game-key'].includes(item.category))assert.ok(html,item.slug);
   assert.doesNotMatch(html,/https?:|<script|<form|\bonclick|data-outbound|utm_|undefined|javascript:|target=|<iframe/i);
   for(const [,href] of html.matchAll(/href="([^"]+)"/g)){
    assert.ok(href.startsWith('/'+l+'/games/'));
    const slug=href.split('/')[3];assert.ok(product(slug));assert.notEqual(slug,item.slug);
   }
  }
 }
 assert.equal(show('pubgcoins','../ko'),'');
 assert.equal(worksheet('en',{category:'gift-card',slug:'<img>'}),'');
 assert.equal(worksheet('en',{category:'top-up',slug:'pubgcoins'}),'');
});
