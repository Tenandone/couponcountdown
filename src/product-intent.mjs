import articles from '../data/product-intent.json' with {type:'json'};

// Editorial questions and answers only. Neither prices nor merchant eligibility
// should be inferred from these descriptions of the original publisher's rules.
const checkedLabel = {
  en: 'Source checked', ko: '출처 확인일', ja: '出典確認日', 'zh-tw': '資料查核日期',
  'pt-br': 'Fonte consultada em', 'es-419': 'Fuente consultada el',
  'es-es': 'Fuente consultada el', ru: 'Источник проверен'
};
const key = game => typeof game === 'string' ? game : game?.slug;
const article = g => Object.hasOwn(articles,key(g)) ? articles[key(g)] : null;
const copy = (l,g) => Object.hasOwn(checkedLabel,l) ? article(g)?.[l] : null;
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export const intentTitle = (l,g) => copy(l,g)?.title ?? '';
export const intentDescription = (l,g) => copy(l,g)?.answer ?? '';
export const intentDate = g => article(g)?.checked ?? '';

export function productIntent(l,g) {
  const entry = copy(l,g);
  if (!entry) return '';
  const {source, checked} = article(g);
  return `<section class="buyer-notes" id="product-intent" aria-labelledby="intent-heading"><h2 id="intent-heading">${esc(entry.question)}</h2><p>${esc(entry.answer)}</p><p class="buyer-sources">${checkedLabel[l]} <time datetime="${checked}">${checked}</time> · <a href="${esc(source.url)}" rel="noopener noreferrer">${esc(source.name)}</a></p></section>`;
}
