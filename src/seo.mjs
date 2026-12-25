import {locales,localeOrder} from './locales.mjs';

// Keep the BCP 47 document language and public path. Google accepts country codes, not UN M49 regions.
export const hreflang = locale => locale === 'es-419' ? 'es' : locales[locale].tag;

export function alternates(origin, path, xml = false) {
  const links = localeOrder.map(locale => [hreflang(locale), origin + '/' + locale + '/' + path]);
  links.push(['x-default', path ? origin + '/en/' + path : origin + '/']);
  return links.map(([lang,url]) => (xml ? '<xhtml:link' : '<link') +
    ' rel="alternate" hreflang="' + lang + '" href="' + url + '"' + (xml ? '/>' : '>')).join('');
}
