import notes from '../data/buyer-notes.json' with {type:'json'};

// The shop button and live offer status are resolved separately by the storefront.
// No language fallback: a missing article must not replace localized metadata.
const reviewed = {
  ko:'자료 확인일', en:'Sources checked', ja:'出典確認日', 'pt-br':'Fontes consultadas em',
  'zh-tw':'資料查核日期', 'es-es':'Fuentes consultadas el', 'es-419':'Fuentes consultadas el', ru:'Источники проверены'
};
const key = g => typeof g === 'string' ? g : g?.slug;
const entry = (l,g) => Object.hasOwn(notes,key(g)) && Object.hasOwn(reviewed,l) ? notes[key(g)][l] : undefined;
const esc = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export const buyerTitle = (l,g) => entry(l,g)?.title ?? '';
export const buyerDescription = (l,g) => entry(l,g)?.description ?? '';

export function buyerNotes(l,g) {
  const article = entry(l,g);
  if (!article) return '';
  const {checked,sources,sourceLabel} = notes[key(g)];
  const answers = article.questions.map(([q,a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('');
  const credits = (article.sources ?? sources).map(([name,url]) => `<a href="${esc(url)}" rel="noreferrer">${esc(name)}</a>`);
  // Name sources that would otherwise send readers to a second checkout or promotion.
  if (sourceLabel) credits.push(esc(sourceLabel));
  const links = credits.join(' · ');
  return `<section class="buyer-notes" id="buyer-notes" aria-labelledby="buyer-heading"><h2 id="buyer-heading">${esc(article.heading)}</h2><p>${esc(article.intro)}</p><dl>${answers}</dl><p class="buyer-sources">${reviewed[l]} <time datetime="${checked}">${checked}</time> · ${links}</p></section>`;
}
