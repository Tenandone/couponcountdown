// DOM contracts for selectors used by public/site.js. Kept outside the public assets.
interface SiteNodes {
  '[data-keep]': HTMLButtonElement
  '[data-recall]': HTMLButtonElement
  '[data-currency]': HTMLSelectElement
  '[data-offer-search]': HTMLInputElement
  '[data-deal-copy]': HTMLButtonElement
  '[data-difference]': HTMLOutputElement
  '.cost-tools': HTMLDetailsElement
  '[data-compare] input': HTMLInputElement
  '[data-tab-reminder]': HTMLButtonElement
  '[data-region]': HTMLSelectElement
  '[data-topic]': HTMLSelectElement
  '[data-guide-search]': HTMLInputElement
  '[data-favorites]': HTMLInputElement
  '#game-search': HTMLInputElement
  '[data-outbound]': HTMLAnchorElement
  '[data-draft]': HTMLAnchorElement
  '[data-language]': HTMLAnchorElement
  '[data-invite]': HTMLAnchorElement
  'a[data-next-review],a[data-external-until],a[data-market-url]': HTMLAnchorElement
  '#all-grid [data-outbound]': HTMLAnchorElement
  '.language[open]': HTMLDetailsElement
  '[data-copy]': HTMLButtonElement
  '[data-consent]': HTMLButtonElement
  '[data-filter]': HTMLButtonElement
  '[data-query]': HTMLButtonElement
}
type SiteSelector = keyof SiteNodes | `.${string}` | `#${string}` | `[data-${string}` | '[role=status]'
type SiteElement<S extends SiteSelector> = S extends keyof SiteNodes ? SiteNodes[S] : HTMLElement
interface ParentNode {
 querySelector<S extends SiteSelector>(selector:S):SiteElement<S>|null
 querySelectorAll<S extends SiteSelector>(selector:S):NodeListOf<SiteElement<S>>
}
interface Element {
 closest(selector:'.game-card'|'.code'):HTMLElement|null
}
interface Window {dataLayer: unknown[]}
interface Document {modelContext?:{registerTool(tool:{name:string,title:string,description:string,inputSchema:object,execute:(input:{query?:unknown})=>unknown,annotations:object},options:{signal:AbortSignal}):unknown}}
