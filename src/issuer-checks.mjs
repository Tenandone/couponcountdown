import facts from '../data/buyer-issuer-checks.json' with {type:'json'};
import notes from '../data/buyer-notes.json' with {type:'json'};
import intent from '../data/product-intent.json' with {type:'json'};
import holds from '../data/merchant-holds.json' with {type:'json'};
import {destinationFor} from './offers.mjs';

// These are publisher rules for a particular game. They do not certify a seller.
const labels = {
  en: {platform:'Platform limits', account:'Account check', currency:'Currency choice', receipt:'Missing purchases', checked:'Source checked'},
  ja: {platform:'対応機種と制限', account:'アカウントの確認', currency:'通貨の選び方', receipt:'購入履歴の確認', checked:'出典確認日'},
  'pt-br': {platform:'Limites por plataforma', account:'Confira a conta', currency:'Escolha da moeda', receipt:'Conferência da compra', checked:'Fonte consultada em'},
  ko: {platform:'기기별 이용 조건', account:'계정 확인', currency:'재화 선택', receipt:'결제 내역 확인', checked:'자료 확인일'},
  'es-419': {platform:'Límites por plataforma', account:'Revisa tu cuenta', currency:'Elige la moneda', receipt:'Revisa tu compra', checked:'Fuente consultada el'},
  'es-es': {platform:'Restricciones de plataforma', account:'Comprueba la cuenta', currency:'Moneda de compra', receipt:'Comprueba el pedido', checked:'Fuente revisada el'},
  'zh-tw': {platform:'平台使用限制', account:'帳號核對', currency:'儲值貨幣選擇', receipt:'查詢購買紀錄', checked:'資料查核日期'},
  ru: {platform:'Ограничения платформы', account:'Проверка аккаунта', currency:'Выбор валюты', receipt:'Проверка покупки', checked:'Источник проверен'}
};
const key = g => typeof g === 'string' ? g : g?.slug;
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function entry(g,l) {
  const slug = key(g);
  if (!Object.hasOwn(facts,slug) || Object.hasOwn(holds,slug) ||
      Object.hasOwn(notes,slug) || Object.hasOwn(intent,slug)) return;
  const d = destinationFor(slug,'',Date.now(),l);
  if (d.category !== 'top-up') return;
  if (d.grade === 'A' || d.grade === 'B') return facts[slug];
  // A catalog link does not establish stock. A reviewed, non-commercial receipt
  // reference can still help someone identify an item they bought in the app.
  const item = facts[slug];
  if (d.grade === 'C' && d.linkType === 'catalog' && item.catalogReference === true &&
      item.topic === 'receipt' && !item.storefront && item.url.startsWith('https://apps.apple.com/')) return item;
}

export const issuerDate = (g,l='en') => entry(g,l)?.checked ?? '';

export function issuerChecks(l,g) {
  if (!Object.hasOwn(labels,l)) return '';
  const item = entry(g,l);
  if (!item?.words[l]) return '';
  const copy = labels[l];
  const name = typeof g === 'object' ? g.names?.[l] || g.names?.en : null;
  const title = (name ? esc(name) + ' · ' : '') + copy[item.topic];
  // Commercial storefronts are cited by name only. Help articles can be opened for details.
  const credit = item.storefront ? esc(item.publisher)
    : `<a href="${esc(item.url)}" rel="noopener noreferrer">${esc(item.publisher)}</a>`;
  return `<section class="buyer-notes" id="issuer-checks" aria-labelledby="issuer-heading"><h2 id="issuer-heading">${title}</h2><p>${esc(item.words[l])}</p><p class="buyer-sources">${copy.checked} <time datetime="${item.checked}">${item.checked}</time> · ${credit}</p></section>`;
}
