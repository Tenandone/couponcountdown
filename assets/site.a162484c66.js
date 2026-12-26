// Compiled into the first-party site bundle. No requests, storage or navigation.
const ccSearch=(()=>{
  const lexicon=/** @type {{aliases:Record<string,string[]>,currencies:Record<string,string[]>,intents:Record<string,Record<string,string[]>>}} */ ({"aliases":{"genshin-impact":["genshin","겐신","原神","げんしん","Геншин","Геншин Импакт"],"kingshot":["King Shot","킹샷","킹숏","キングショット","Кингшот","Кинг шот"],"tiles-survive":["Tiles Survive","Tile Survive","Tiles Survival","Tile Survival","타일 서바이벌","타일즈 서바이벌","타일 서바이브","타일즈 서바이브","タイルズサバイブ","Тайлс Сурвайв"],"pubg":["PUBG Mobile","PUBGM","배그","배그 모바일","모배","배틀그라운드 모바일","PUBGモバイル","絶地求生M","絕地求生M","Пабг","Пабг мобайл","Пубг","Пубг мобайл"],"pubgcoins":["PUBG G-Coin","PUBG Gcoin"],"brawl-stars":["Brawl Stars","Supercell Brawl Stars","브롤스타즈","브롤","ブロスタ","ブロールスターズ","荒野亂鬥","Бравл Старс","Бравл"],"nikke":["Nikke","Goddess of Victory","니케","ニケ","妮姬","Никке"],"wuthering-waves":["WuWa","워더링 웨이브","명조","鳴潮","めいちょう","Вува","Вузеринг Вейвс"],"whiteout-survival":["WOS","White Out Survival","화서","화이트아웃","화아웃","寒霜啟示錄","ホワサバ"],"honkai-star-rail":["HSR","Star Rail","스타레일","붕스","星穹鐵道","星鐵","スターレイル","スタレ","ХСР","Хонкай Стар Рейл"],"zenless-zone-zero":["ZZZ","젠존제","絕區零","ゼンゼロ","ЗЗЗ"],"dark-war-survival":["Dark War","Dark War Survival","DW Survival","다크워","다크워 서바이벌","ダークウォー","ダークウォーサバイバル"],"afk-journey":["AFK Journey","AFK 여정","AFKジャーニー","劍與遠征啟程"],"rise-of-kingdoms":["ROK","라이즈 오브 킹덤즈","라오킹","萬國覺醒","ライキン"],"last-war-survival":["last war","lastwar","라스트 워","라스트워 서바이벌","ラストウォー","Last War Survival Game"],"gossip-harbor-merge-story":["Gossip Harbor","가십하버","고십 하버","ゴシップハーバー"],"sword-of-justice":["역수한","逆水寒","Sword of Justice"],"taka":["Taka Live","타카"],"pokemon-go":["PoGo","포켓몬 고","ポケモン GO","寶可夢GO"],"pokemon-tcg-pocket":["PTCGP","포켓몬 카드 포켓","ポケポケ"],"mobile-legends-bang-bang":["MLBB","ML","Mobile Legends","모바일 레전드"],"clash-of-clans":["CoC","클래시 오브 클랜","클오클","クラッシュオブクラン","部落衝突"],"clash-royale":["클래시 로얄","클로","クラロワ","皇室戰爭"],"roblox-robux":["Roblox","로블록스","로벅스","ロブロックス","Роблокс"],"free-fire":["Garena Free Fire","프리파이어","フリーファイア","Фри Фаер"],"valorant":["발로란트","ヴァロラント","特戰英豪","Валорант"],"arknights":["명일방주","明日方舟","アークナイツ"],"arknights-endfield":["엔드필드","エンドフィールド","終末地"],"love-and-deepspace":["러브앤딥스페이스","恋と深空","戀與深空"],"league-of-legends-wild-rift":["Wild Rift","와일드 리프트","와리","激鬥峽谷"],"marvel-rivals":["마블 라이벌즈","マーベルライバルズ","漫威爭鋒"],"honor-of-kings":["HOK","王者榮耀","아너 오브 킹즈"],"fortnite":["포트나이트","フォートナイト","Фортнайт"],"tft-teamfight-tactics":["TFT","전략적 팀 전투","롤토체스","戰棋"],"ea-sports-fc-mobile-soccer-26":["FC Mobile","FC모바일"],"seven-knights-re-birth":["세나 리버스","세븐나이츠 리버스"],"last-z-survival-shooter":["last z","라스트 제트","라스트 Z"],"mabinogi-mobile":["마비노기 모바일","마비 모바일"],"maplestory-idle-rpg":["메이플 키우기","메이플스토리 아이들 RPG"]},"currencies":{"genshin-impact":["Genesis Crystals","Genesis Crystal","crystals","창세의 결정","創世結晶","创世结晶","Cristales Génesis","Cristais Gênesis","Кристаллы Сотворения","Кристаллов Сотворения","crystal"],"kingshot":["Any Pack","Pack","Packs","패키지","パック","禮包","paquetes","pacotes","наборы"],"tiles-survive":["Waypoints","Waypoint","웨이포인트"],"pubg":["UC","Unknown Cash","유씨","點數"],"pubgcoins":["G-Coin","G-Coins"],"nikke":["Gems","Jewel","Jewels","쥬얼","주얼","ジュエル","珠寶","Gemas","Самоцветы"],"brawl-stars":["Gems","보석","エメラルド","寶石","Gemas","Гемы"],"wuthering-waves":["Lunite","Lunita","月相","월상","루나이트","달빛 관측 카드","Astrite"],"honkai-star-rail":["Oneiric Shard","Oneiric Shards","꿈의 결정","夢華","往日の夢華"],"zenless-zone-zero":["Monochrome","Monochromes","모노크롬","菲林底片","モノクローム"],"dark-war-survival":["Dawn Badges","Dawn Badge"],"afk-journey":["Dragon Crystals","Dragon Crystal","드래곤 크리스탈"],"rise-of-kingdoms":["Flux Scrips","Flux Scrip"],"gossip-harbor-merge-story":["Gems","Energy","에너지","보석"],"taka":["coins","코인"],"pokemon-go":["PokéCoins","포켓코인","ポケコイン"],"mobile-legends-bang-bang":["Diamonds","다이아몬드"],"roblox-robux":["Robux","로벅스"],"fortnite":["V-Bucks","브이벅스"],"valorant":["Valorant Points","VP","발로란트 포인트"],"free-fire":["Diamonds","Diamantes"],"league-of-legends-wild-rift":["Wild Cores","와일드 코어"],"clash-of-clans":["Gems","보석"],"clash-royale":["Gems","보석"]},"intents":{"ko":{"topup":["충전하기","충전","과금","결제","구매","구입","가격","요금","현질"],"discount":["할인","할인율","특가","최저가","저렴한","싸게","혜택","프로모션","할인코드"],"coupon":["쿠폰 코드","리딤 코드","무료 코드","쿠폰","교환코드"]},"en":{"topup":["top up","topup","topups","top ups","recharge","recharges","recharging","buy","purchase","price","prices","cost","payment"],"discount":["discount","discounts","discounted","cheap","cheapest","deal","deals","promo code","promotion","offer","offers","best price"],"coupon":["redeem codes","redeem code","gift code","gift codes","coupons","coupon","free codes","codes","code"]},"ja":{"topup":["チャージ","課金","購入","値段","価格","支払い"],"discount":["割引","セール","格安","最安値","安い","お得","割引コード"],"coupon":["交換コード","引換コード","クーポン"]},"zh-tw":{"topup":["儲值","充值","購買","買","價格","課金","代儲","點數儲值"],"discount":["折扣","優惠","便宜","特價","折扣碼"],"coupon":["兌換碼","禮包碼","序號"]},"es-419":{"topup":["recarga","recargas","recargar","comprar","compra","compras","precio","precios","pago","cargar"],"discount":["descuento","descuentos","barato","barata","baratas","promoción","promociones","oferta","ofertas","código promocional"],"coupon":["código de canje","códigos de canje","cupón","cupones","códigos"]},"es-es":{"topup":["recarga","recargas","recargar","comprar","compra","precio","precios","coste"],"discount":["descuento","descuentos","baratos","baratas","oferta","ofertas","código de descuento"],"coupon":["código de canje","códigos de canje","cupón","cupones","códigos"]},"pt-br":{"topup":["recarga","recargas","recarregar","comprar","compra","preço","preços","pagamento"],"discount":["desconto","descontos","promoção","promoções","barato","barata","oferta","ofertas","cupom de desconto"],"coupon":["cupom","cupons","código de resgate","códigos de resgate","códigos"]},"ru":{"topup":["пополнить","пополнение","пополнения","покупка","купить","цена","цены","донат","задонатить","оплата"],"discount":["скидка","скидки","дёшево","дешево","выгодно","акция","акции"],"coupon":["промокод","промокоды","коды","код обмена"]}}});
  const {intents={},aliases={},currencies={}}=lexicon;
  const koLead='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  /** @param {string} value */
  function normalize(value){
    // Fold accents on Latin letters only. Japanese voicing and Korean syllables must survive.
    return String(value||'').normalize('NFKC').toLowerCase().normalize('NFD')
      .replace(/(\p{Script=Latin})\p{M}+/gu,'$1').normalize('NFC')
      .replace(/[\u1100-\u1112]/gu,c=>koLead[c.charCodeAt(0)-0x1100])
      .replace(/ё/g,'е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  }
  const compact=s=>normalize(s).replaceAll(' ','');
  const initials=s=>s.replace(/[가-힣]/gu,c=>koLead[Math.floor((c.charCodeAt(0)-0xac00)/588)]);
  const mixed=/[\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
  const connectors=new Set('de do da dos das del en no na em com con para por на в со с for'.split(' '));
  const unique=list=>[...new Set(list.filter(Boolean))];

  // Only one substitution, transposition, insertion or deletion for an unambiguous long term.
  function close(a,b){
    if(Math.abs(a.length-b.length)>1||a.length>44||Math.min(a.length,b.length)<(mixed.test(a)?3:4))return false;
    if(a.length>b.length)[a,b]=[b,a];
    let i=0;
    while(i<a.length&&a[i]===b[i])i++;
    if(a.length!==b.length)return a.slice(i)===b.slice(i+1);
    return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
  }

  function parser(locale){
    const dictionary=new Map();
    // Terms are literal strings. Local spellings take priority over cross-language synonyms.
    for(const lang of new Set([locale,...Object.keys(intents)])){
      for(const [intent,terms] of Object.entries(intents[lang]||{})){
        for(const src of terms){
          const term=normalize(src);
          if(term&&!dictionary.has(term))dictionary.set(term,intent);
        }
      }
    }
    const terms=[...dictionary.keys()].sort((a,b)=>b.length-a.length);
    const glued=terms.filter(t=>mixed.test(t)&&!t.includes(' '));
    const suffixes=['recharge','topup','discount'];
    return raw=>{
      let text=' '+raw+' ',intent='game';
      const set=key=>{if(intent==='game'||(intent==='topup'&&key!=='topup'))intent=key;};
      for(const t of terms){
        if(text.includes(' '+t+' ')){
          text=text.replaceAll(' '+t+' ',' ');
          set(dictionary.get(t));
        }
      }
      for(const t of glued){
        if(text.includes(t)){
          text=text.replaceAll(t,' ');
          set(dictionary.get(t));
        }
      }
      text=text.trim();
      for(const s of suffixes)if(text.length>s.length+2&&text.endsWith(s)){
        text=text.slice(0,-s.length);
        set(dictionary.get(s));
      }
      const parts=text.split(/\s+/).filter(Boolean);
      const kept=parts.filter(t=>!connectors.has(t));
      return {intent,words:kept.length?kept:parts};
    };
  }

  /**
   * Rank existing cards, never construct destinations or change market eligibility.
   * @template {HTMLElement} T
   * @param {Iterable<T>} cards
   * @param {string} [locale]
   */
  function create(cards,locale='en'){
    const parse=parser(locale);
    const entries=Array.from(cards,el=>{
      const d=el.dataset,slug=d.slug||d.entry||d.game||'';
      const labels=d.search||d.lookup||d.alias||'';
      const primary=unique([slug,el.querySelector('h3,h2')?.textContent].map(compact));
      const names=unique([...primary,...labels.split('|').map(compact),...(aliases[slug]||[]).map(compact)]);
      const units=unique((currencies[slug]||[]).map(compact));
      const leads=unique(names.filter(n=>/[가-힣]/u.test(n)).map(initials));
      return {el,primary,names,units,leads};
    });
    /** @param {string} query */
    return query=>{
      const raw=normalize(String(query??'').slice(0,256));
      if(!raw)return String(query??'').trim()?{hits:[],intent:'game',mode:'none'}:{hits:entries.map(r=>r.el),intent:'game',mode:'empty'};
      const {intent,words}=parse(raw);
      const full=raw.replaceAll(' ',''),key=words.join('');
      if(!key){
        const hits=entries.filter(({el})=>intent==='coupon'?el.querySelector('[data-intent="coupon"]'):el.querySelector('[data-outbound][href]')).map(r=>r.el);
        return {hits,intent,mode:'intent'};
      }
      const isLead=/^[ㄱ-ㅎ]+$/u.test(key);
      const partial=key.length>2||mixed.test(key);
      const groups=[[],[],[],[],[],[]];
      for(const row of entries){
        const {primary,names,leads,units,el}=row;
        if(isLead){
          if(leads.some(n=>n.startsWith(key)))groups[0].push(el);
          else if(leads.some(n=>n.includes(key)))groups[1].push(el);
        }else if(primary.includes(full)||primary.includes(key))groups[0].push(el);
        else if(names.includes(full)||names.includes(key))groups[1].push(el);
        else if(units.includes(key)||units.some(u=>
          (key.endsWith(u)&&names.includes(key.slice(0,-u.length)))||
          (key.startsWith(u)&&names.includes(key.slice(u.length)))))groups[2].push(el);
        else if(names.some(n=>n.startsWith(key)))groups[3].push(el);
        else if(partial&&names.some(n=>n.includes(key)))groups[4].push(el);
        else if((partial&&units.some(u=>u.startsWith(key)))||
          (words.length>1&&words.some(w=>w.length>1)&&words.every(w=>names.some(n=>n.includes(w))||units.includes(w))))groups[5].push(el);
      }
      const best=groups.findIndex(g=>g.length);
      if(best!==-1){
        const mode=isLead?'initial':best===0?'exact':best<3?'alias':'partial';
        return {hits:groups.flat(),intent,mode};
      }
      if(!isLead&&key.length>=3&&key.length<=44){
        const near=entries.filter(({names})=>names.some(n=>close(key,n)));
        if(near.length===1)return {hits:[near[0].el],intent,mode:'typo'};
      }
      return {hits:[],intent,mode:'none'};
    };
  }
  return {create,normalize};
})();
;globalThis.ccLookup=ccSearch;
const body=document.body;
// A local, same-ratio fallback covers both SSR failures and lazy catalog rows.
function replaceMissingArt(img){
  if(!(img instanceof HTMLImageElement)||img.dataset.fallback)return;
  img.dataset.fallback='true';
  img.removeAttribute('srcset');
  img.src='/favicon.svg';
}
document.addEventListener('error',e=>{
  if(e.target instanceof HTMLImageElement)replaceMissingArt(e.target);
},true);
for(const img of document.images||[])if(img.complete&&img.src&&!img.naturalWidth)replaceMissingArt(img);
function maintainAnchor(){
  for(const a of document.querySelectorAll('a[data-language]')){
    if(!(a instanceof HTMLAnchorElement))continue;
    const u=new URL(a.href);
    u.hash=/^#[a-z0-9_-]{1,96}$/i.test(location.hash)?location.hash:'';
    a.href=u.href;
  }
}
if(location.hash)maintainAnchor();
window.addEventListener('hashchange',maintainAnchor);
const locale=body.dataset.locale||'en';
const safeStore={get(key,fallback=null){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}},set(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}};
const recentSlugs=()=>{const value=safeStore.get('cc-recent',[]);return Array.isArray(value)?value.filter(x=>typeof x==='string'):[];};
const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();

// Saved choices are local. Never infer the account's market from its UI language.
const regionOptions=[...document.querySelectorAll('[data-region]')];
const knownMarkets='KR JP TW VN US GB DE FR IT ES IN ID BR MX PH TR CA TH AU SG MY HK MO RU PL SA AE NL AR CL PT NZ UA'.split(' ');
let region=safeStore.get('cc-region','');
if(!knownMarkets.includes(region))region='';
let experiment='',variant='',campaignChecked=false;
const keyedLinks=new WeakMap();
const statusText=new WeakMap();
function refreshLabel(link,now){
  const due=Date.parse(link.dataset.nextReview);
  if(!Number.isFinite(due))return Infinity;
  if(!['manual_review','verification_failed'].includes(link.dataset.reviewStatus))
    link.dataset.reviewStatus=now<due?'current':now<due+86400000?'due':'overdue';
  if(now>=due&&link.dataset.infoLabel&&link.hasAttribute('href')&&link.dataset.position!=='related'){
    const face=link.querySelector('.cta-face')||link;
    if(face.textContent!==link.dataset.infoLabel)face.textContent=link.dataset.infoLabel;
    if(link.hasAttribute('aria-label'))link.setAttribute('aria-label',link.dataset.infoLabel+' · '+link.dataset.name);
  }
  return now<due?due-now:now<due+86400000?due+86400000-now:Infinity;
}
function refreshEligibility(){
  const market=document.querySelector('[data-market-label]');
  if(market)market.querySelector('span').textContent=region||market.dataset.marketLabel;
  let wait=Infinity;
  const now=Date.now();
  for(const link of document.querySelectorAll('a[data-next-review],a[data-external-until],a[data-market-url]')){
    if(!link.hasAttribute('data-external-until')&&!link.hasAttribute('data-market-url')){
      wait=Math.min(wait,refreshLabel(link,now));continue;
    }
    if(!keyedLinks.has(link))keyedLinks.set(link,[link.dataset.marketUrl||link.getAttribute('href'),link.innerHTML]);
    const [href,html]=keyedLinks.get(link);
    link.removeAttribute('inert');
    const remaining=link.hasAttribute('data-external-until')?Date.parse(link.dataset.externalUntil)-now:Infinity;
    const excluded=region&&link.dataset.excluded?.split(',').includes(region);
    const requireRegion=link.hasAttribute('data-market-url')&&!region;
    const disabled=!(remaining>0)||excluded||requireRegion;
    const prompt=link.closest('.store-card, .product, .charge-strip')?.querySelector('.market-prompt');
    if(prompt)prompt.hidden=!requireRegion||!(remaining>0);
    if(remaining>0)wait=Math.min(wait,remaining);
    if(disabled){
      link.removeAttribute('href');
      link.setAttribute('aria-disabled','true');link.setAttribute('role','button');
      if(link.dataset.affinity)continue;
      if(!statusText.has(link))statusText.set(link,link.textContent);
      if(link.closest('.store-actions')){const face=link.querySelector('.cta-face');if(face)face.textContent=requireRegion&&remaining>0?link.closest('.store-card').querySelector('[data-pick-market]')?.textContent.replace(' ↓',''):excluded?body.dataset.excludedLabel:body.dataset.expiredLabel;}
      else if(requireRegion&&remaining>0)link.innerHTML=html;
      else link.textContent=excluded?body.dataset.excludedLabel:body.dataset.expiredLabel;
    }else if(!link.hasAttribute('href')){
      link.removeAttribute('aria-disabled');link.removeAttribute('role');
      link.setAttribute('href',href);
      link.innerHTML=html;
    }
    wait=Math.min(wait,refreshLabel(link,now));
  }
  for(const block of document.querySelectorAll('.deal-line')){
    const active=!!block.closest('.store-card')?.querySelector('.topup-action[href]');
    block.hidden=!active;
    let shown=false;
    for(const benefit of block.querySelectorAll('[data-verified-market]')){
      const left=Date.parse(benefit.dataset.end)-Date.now();
      benefit.hidden=!active||!region||benefit.dataset.verifiedMarket!==region||!(left>0)||!(Date.parse(benefit.dataset.start)<=Date.now());
      if(!benefit.hidden){shown=true;wait=Math.min(wait,left);}
    }
    block.querySelector('[data-check]').hidden=shown;
  }
  for(const box of document.querySelectorAll('[data-deal]')){
    const excluded=!!region&&box.dataset.excluded?.split(',').includes(region);
    const market=box.querySelector('[data-deal-country]');
    const currency=box.dataset.currencies?.split(',').find(x=>x.startsWith(region+':'))?.slice(3);
    if(market)market.textContent=region?new Intl.DisplayNames([document.documentElement.lang||'en'],{type:'region'}).of(region)+(currency?' · '+currency:''):'';
    const blocked=box.querySelector('[data-deal-blocked]');
    if(blocked)blocked.hidden=!excluded;
    let shown=false;
    for(const row of box.querySelectorAll('[data-deal-offer]')){
      const left=Date.parse(row.dataset.until)-Date.now();
      row.hidden=!region||row.dataset.country!==region||excluded||!(left>0)||!document.querySelector('.product [data-outbound][href]');
      if(!row.hidden){shown=true;wait=Math.min(wait,left);}
    }
    const note=box.querySelector('[data-deal-note]');
    if(note)note.hidden=shown;
  }
  return wait;
}
let reviewTimer;
function scheduleReview(){
  clearTimeout(reviewTimer);
  const next=refreshEligibility();
  if(Number.isFinite(next))reviewTimer=setTimeout(scheduleReview,Math.min(next,2147483647));
}
for(const picker of regionOptions){
  picker.value=region;
  picker.addEventListener('change',()=>{
    if(picker.value&&!knownMarkets.includes(picker.value))return;
    region=picker.value;safeStore.set('cc-region',region);
    for(const el of regionOptions)el.value=region;
    scheduleReview();
    if(search)filter();
    changeCurrency();
    updateClocks();
    refreshImpressions();
    track('country_change',dimensions());
    if(granted())contentViews();
  });
}
scheduleReview();
window.addEventListener('pageshow',scheduleReview);
window.addEventListener('focus',scheduleReview);
document.addEventListener('contextmenu',scheduleReview,true);
document.addEventListener('visibilitychange',scheduleReview);

const savedSet=()=>{const slugs=safeStore.get('cc-games',[]);return new Set(Array.isArray(slugs)?slugs.filter(x=>typeof x==='string'&&/^[a-z0-9-]+$/.test(x)).slice(0,80):[]);};
const favorites=savedSet(),guideSearch=document.querySelector('[data-guide-search]'),savedOnly=document.querySelector('[data-favorites]');
if(savedOnly&&location.hash==='#saved')savedOnly.checked=true;
const guideLookup=guideSearch&&globalThis.ccLookup?.create([...document.querySelectorAll('[data-entry]')],locale);
function drawDirectory(){
  const matches=guideLookup&&new Set(guideLookup(guideSearch.value.slice(0,180)).hits);
  const query=normalize(guideSearch?.value||'');
  let count=0;
  for(const b of document.querySelectorAll('[data-save]')){
    const yes=favorites.has(b.dataset.save);
    b.setAttribute('aria-pressed',String(yes));
    b.textContent=yes?b.dataset.on:b.dataset.off;
  }
  for(const entry of document.querySelectorAll('[data-entry]')){
    entry.hidden=(savedOnly?.checked&&!favorites.has(entry.dataset.entry))||(matches?!matches.has(entry):!normalize(entry.dataset.lookup).includes(query));
    if(!entry.hidden)count++;
  }
  const empty=document.querySelector('[data-empty-guides]');
  if(empty)empty.hidden=count>0;
}
guideSearch?.addEventListener('input',drawDirectory);
savedOnly?.addEventListener('change',drawDirectory);
window.addEventListener('hashchange',()=>{if(savedOnly){savedOnly.checked=location.hash==='#saved';drawDirectory();}});
for(const b of document.querySelectorAll('[data-save]'))b.addEventListener('click',()=>{
  const slug=b.dataset.save;
  if(favorites.has(slug))favorites.delete(slug);else favorites.add(slug);
  safeStore.set('cc-games',[...favorites]);drawDirectory();
  track('game_saved',{...dimensions(),game:slug,saved:favorites.has(slug)?1:0});
});
drawDirectory();
const compareUnits=document.querySelector('[data-currency]');
function changeCurrency(){
  const data=document.querySelector('#compare')?.dataset.currencies;
  if(!compareUnits||!data)return;
  const next=data.split('|').find(x=>x.startsWith(region+','))?.slice(3)||'';
  if(![...document.querySelectorAll('[data-compare] input')].some(el=>el.value))compareUnits.value=next;
}
changeCurrency();
const offerSearch=document.querySelector('[data-offer-search]');
if(offerSearch){
 const entries=[...document.querySelectorAll('[data-offer-list]')];
 let find;
 offerSearch.addEventListener('input',()=>{
   find??=makeSearch(entries);
   result=find(offerSearch.value.slice(0,180));
   for(const link of entries)link.hidden=!result.hits.includes(link);
   document.querySelector('[data-offer-empty]').hidden=!!result.hits.length;
   queueSearch();
 });
}
function openComparison(){
  const panel=document.querySelector('.cost-tools');
  if(panel&&location.hash==='#compare'){panel.open=true;document.querySelector('#compare')?.scrollIntoView?.();}
}
window.addEventListener('hashchange',openComparison);
openComparison();
for(const btn of document.querySelectorAll('[data-deal-copy]')){
  btn.addEventListener('click',async()=>{
    refreshEligibility();
    if(!btn.closest('[data-deal-offer]')||btn.closest('[hidden]')||!btn.dataset.dealCopy)return;
    try{
      await navigator.clipboard.writeText(btn.dataset.dealCopy);
      const before=btn.textContent;
      btn.disabled=true;btn.textContent=btn.dataset.copied;
      setTimeout(()=>{btn.textContent=before;btn.disabled=false;},2000);
      track('discount_copy',dimensions());
    }catch{btn.focus();}
  });
}
const memory=document.querySelector('[data-memory]');
const amounts=()=>[...document.querySelectorAll('[data-compare] input')];
if(memory&&compareUnits){
  const key='cc-units-v1:'+memory.dataset.memory;
  const save=memory.querySelector('[data-keep]'),load=memory.querySelector('[data-recall]'),note=memory.querySelector('[role=status]');
  const getSaved=()=>{
    const v=safeStore.get(key);
    if(!v||!Array.isArray(v.n)||v.n.length!==4||!v.n.every((n,i)=>Number.isFinite(n)&&n>=((i%2)?0.000001:0)&&n<=1e9))return;
    if(![...compareUnits.options].some(o=>o.value&&o.value===v.currency)||!Number.isFinite(v.at)||v.at>Date.now())return;
    return v;
  };
  const update=()=>{
    const state=getSaved();
    load.hidden=!state;
    save.disabled=!compareUnits.value||amounts().some(el=>!el.validity.valid);
    note.textContent=state?state.currency+' · '+new Date(state.at).toLocaleString(document.documentElement.lang||'en'):'';
  };
  update();
  for(const el of [...amounts(),compareUnits])el.addEventListener('input',update);
  compareUnits.addEventListener('change',update);
  save.addEventListener('click',()=>{
    update();if(save.disabled)return;
    const at=Date.now();
    safeStore.set(key,{at,currency:compareUnits.value,n:amounts().map(el=>el.valueAsNumber)});
    update();
    note.textContent=getSaved()?.at===at?memory.dataset.ok+' · '+note.textContent:memory.dataset.fail;
  });
  load.addEventListener('click',()=>{
    const v=getSaved();if(!v)return;
    compareUnits.value=v.currency;
    amounts().forEach((el,i)=>{el.value=String(v.n[i]);el.dispatchEvent(new Event('input',{bubbles:true}));});
    update();
  });
}
function calculateDifference(){
  const vals=[...document.querySelectorAll('[data-compare]')].map(group=>{
    const [a,b]=group.querySelectorAll('input');
    return a.validity.valid&&b.validity.valid?a.valueAsNumber/b.valueAsNumber:NaN;
  });
  const diff=document.querySelector('[data-difference]'),v=vals[0]-vals[1];
  const currency=compareUnits?.value;
  if(diff)diff.value=Number.isFinite(v)?(v===0?'A = B':(v<0?'A < B':'B < A')+' · '+new Intl.NumberFormat(document.documentElement.lang||'en',{maximumSignificantDigits:7,...(currency?{style:'currency',currency,currencyDisplay:'code'}:{})}).format(Math.abs(v))):'—';
}
compareUnits?.addEventListener('change',calculateDifference);
for(const group of document.querySelectorAll('[data-compare]')){
  const [cost,units]=group.querySelectorAll('input');
  group.addEventListener('input',()=>{
    const result=cost.valueAsNumber/units.valueAsNumber;
    const ok=cost.validity.valid&&units.validity.valid&&Number.isFinite(result);
    group.querySelector('output').value=ok?new Intl.NumberFormat(document.documentElement.lang||'en',{maximumSignificantDigits:7}).format(result):'—';
    calculateDifference();
    if(ok&&!group.dataset.calculated){
      group.dataset.calculated='1';track('calculator_used',{...dimensions(),calculator:'unit_cost'});
    }
  });
}
const theme=document.querySelector('[data-theme-toggle]');
function setTheme(value){
  document.documentElement.dataset.theme=value;
  theme?.setAttribute('aria-pressed',String(value==='dark'));
}
setTheme(safeStore.get('cc-theme')==='dark'?'dark':'light');
theme?.addEventListener('click',()=>{
  const value=document.documentElement.dataset.theme==='dark'?'light':'dark';
  safeStore.set('cc-theme',value);setTheme(value);
});
function runExperiment(){
  if(experiment||!granted())return;
  const id=body.dataset.experiment;
  const local=['127.0.0.1','localhost'].includes(location.hostname);
  const request=local?new URLSearchParams(location.search).get('test'):'';
  const [test,choice]=/^(E01|E02|E03|E22|E37|E38|E39|E40|E41)_[AB]$/.test(request||'')?request.split('_'):[id,null];
  if(!choice&&body.dataset.testStart&&!(Date.parse(body.dataset.testStart)<=Date.now()&&Date.now()<Date.parse(body.dataset.testUntil)))return;
  const selectors={E01:'.dispatch',E02:'.detail-main .product',E03:'.dispatch',E22:'.save-game',E37:'.detail-main .product',E38:'.fresh',E39:'#choose-game',E40:'.product .region-picker',E41:'[data-deal-note]'};
  if(!Object.hasOwn(selectors,test))return;
  const target=document.querySelector(selectors[test]);
  if(!target||['E02','E37','E40','E41'].includes(test)&&!document.querySelector('.product [data-outbound][href]'))return;
  if(test==='E02'&&!document.querySelector('.faq'))return;
  if(test==='E39'&&!document.querySelector('[data-offer-list] [data-outbound][href]'))return;
  experiment=test;
  const key='cc-'+test;
  variant=choice||safeStore.get(key);
  if(!['A','B'].includes(variant)){variant=Math.random()<0.5?'A':'B';safeStore.set(key,variant);}
  if(variant==='B'){
    if(test==='E01'){
      const catalog=document.querySelector('.catalog'),primary=document.querySelector('.search-zone');
      if(catalog&&primary)target.before(primary);
    }
    if(test==='E02'){
      const faq=document.querySelector('.faq');
      if(faq){target.classList.add('shell');faq.after(target);}
    }
    if(test==='E37'){
      const link=target.querySelector('[data-outbound]');
      if(link?.dataset.alternative&&link.hasAttribute('href')&&link.dataset.reviewStatus==='current'){
        link.textContent=link.dataset.alternative+' ↗';
        keyedLinks.set(link,[link.getAttribute('href'),link.innerHTML]);
      }
    }
    if(test==='E22'||test==='E40'||test==='E41')target.classList.add('focus-choice');
    if(test==='E38'){
      const row=target.querySelector('[data-recommend]');
      if(row?.children.length>1)row.prepend(row.children[1]);
    }
    if(test==='E39')document.querySelector('#compare')?.before(target);
    if(test==='E03')target.querySelector('.utility a[href$="/events/"]')?.classList.add('featured');
  }
  track('experiment_view',dimensions());
}

const search=document.querySelector('#game-search');
if(search&&window.matchMedia){
 const compactWidth=window.matchMedia('(max-width:479px)');
 const placeholder=search.placeholder;
 const adapt=()=>{search.placeholder=compactWidth.matches?search.dataset.compact||placeholder:placeholder;};
 adapt();compactWidth.addEventListener?.('change',adapt);
}
document.addEventListener('toggle',e=>{
 const menu=e.target;
 if(!(menu instanceof HTMLDetailsElement)||!menu.matches('.card-more'))return;
 menu.removeAttribute('data-up');
 const panel=menu.querySelector('div');
 if(!menu.open||!panel)return;
 const r=menu.getBoundingClientRect(),available=window.visualViewport?.height||innerHeight;
 if(available-r.bottom<panel.offsetHeight&&r.top>available-r.bottom)menu.dataset.up='true';
},true);
const cards=[...document.querySelectorAll('#all-grid .game-card')];
const typePicker=/** @type {HTMLSelectElement} */(document.querySelector('[data-kind]'));
const catalog=document.querySelector('#all-grid'),suggest=document.querySelector('[data-suggestions]');
const makeSearch=rows=>globalThis.ccLookup?.create(rows,locale)||((v)=>{
  const key=normalize(v).replaceAll(' ','');
  return {hits:rows.filter(el=>normalize(el.dataset.search).replaceAll(' ','').includes(key)),mode:key?'partial':'empty',intent:'game'};
});
const lookup=search?makeSearch(cards):null,bySlug=new Map(cards.map(el=>[el.dataset.slug,el]));
const compact=/** @type {HTMLTemplateElement} */(document.querySelector('#catalog-row'));
const tenAliases=(()=>{
 try{return JSON.parse(compact?.dataset.tenAliases||'{}')||{}}catch{return {}}
})();
function expandRow(el){
 if(!compact||!['catalog','information'].includes(el.dataset.availability)||el.querySelector('.store-actions'))return;
 const detail=el.querySelector('h3 a'),slug=el.dataset.slug;
 if(!detail||!/^[a-z0-9-]+$/.test(slug))return;
 const frag=/** @type {DocumentFragment} */(compact.content.cloneNode(true)),main=frag.querySelector('[data-product-template]');
 const {destination,type,category:kind,risk,review,affiliate,next,stop}=el.dataset;
 const product=type==='info',productSlug=Object.hasOwn(tenAliases,slug)?tenAliases[slug]:slug;
 if(!/^[a-z0-9-]+$/.test(productSlug))return;
 // Validate the existing destination only. Never assign a URL derived from card fields.
 const verified=product?(destination==='https://www.lootbar.com/ko/shop/ten/'+kind+'/'+slug||
   locale!=='ko'&&destination==='https://www.lootbar.com/shop/ten/'+kind+'/'+productSlug):
   type==='catalog'&&destination==='https://www.lootbar.com/ko/shop/ten';
 if(!verified||!['top-up','game-key','gift-card'].includes(kind)||product!==(el.dataset.availability==='information'))return;
 Object.assign(main.dataset,{linkType:type,category:kind,reviewStatus:review,affiliateStatus:affiliate,nextReview:next});
 if(stop)main.dataset.externalUntil=stop;
 main.dataset[product?'outbound':'discovery']='lootbar';
 main.setAttribute('href',destination);
 if(product)main.querySelector('.cta-face').textContent=main.dataset.productTemplate;
 frag.querySelector('.card-risk').textContent=risk;
 main.dataset.game=slug;main.dataset.name=detail.textContent;
 frag.querySelector('h3').textContent=detail.textContent;
 frag.querySelector('img').src='/games/'+slug+'-160.webp';
 frag.querySelector('.code-action').setAttribute('href',detail.getAttribute('href'));
 const summary=frag.querySelector('summary');summary.setAttribute('aria-label',summary.getAttribute('aria-label')+' · '+detail.textContent);
 el.replaceChildren(frag);
 if(stop)scheduleReview();else refreshLabel(main,Date.now());
}
let category='all',visibleLimit=12,searchTimer,lastSearch='',pendingSearch=false;
let result={hits:cards,mode:'empty',intent:'game'};
const gameTitle=el=>el.querySelector('h3').textContent;
function historyIds(){
 const ids=safeStore.get('cc-find',[]);
 return Array.isArray(ids)?ids.filter(v=>bySlug.has(v)).slice(0,5):[];
}
function forgetSelection(){
 if(history.state?.ccSelection)try{const next={...history.state};delete next.ccSelection;history.replaceState(next,'');}catch{/* private browsing */}
}
function rememberGame(el){
 // Only curated slugs. No raw search terms, user identifiers, or payment data.
 if(!el||!bySlug.has(el.dataset.slug))return;
 const id=el.dataset.slug;
 safeStore.set('cc-find',[id,...historyIds().filter(k=>k!==id)].slice(0,5));
 try{history.replaceState({...history.state,ccSelection:id},'');}catch{/* private browsing */}
}
function chips(target,rows){
 if(!target)return;
 for(const el of rows){
  const b=document.createElement('button');
  b.type='button';b.dataset.complete=el.dataset.slug;b.textContent=gameTitle(el);
  b.addEventListener('click',()=>{
    search.value=gameTitle(el);category='all';visibleLimit=12;filter();rememberGame(el);recordSearch();
    suggest.hidden=true;search.blur();
    el.querySelector('.store-actions a[href], .market-prompt')?.focus({preventScroll:true});
  });
  target.append(b);
 }
}
function recommendations(){
 if(!suggest)return;
 suggest.hidden=true;suggest.replaceChildren();
 const query=!!search.value.trim(),ids=historyIds(),saved=!query&&ids.length;
 const rows=query?result.hits.slice(0,4):saved?ids.map(id=>bySlug.get(id)):cards.slice(0,4);
 if(!rows.length||document.activeElement!==search||query&&rows.length===1&&result.mode!=='typo')return;
 const label=document.createElement('strong');
 label.textContent=saved?suggest.dataset.historyLabel:suggest.dataset.try;suggest.append(label);
 if(saved){
  const remove=document.createElement('button');remove.type='button';remove.textContent=suggest.dataset.clearHistory;
  remove.addEventListener('click',()=>{forgetSelection();safeStore.set('cc-find',[]);search.focus();recommendations();});
  suggest.append(remove);
 }
 chips(suggest,rows);suggest.hidden=false;
}
function filter(){
 const query=!!search.value.trim();
 const found=lookup(search.value.slice(0,180));
 const hits=found.hits.filter(el=>category==='all'||el.dataset.category===category||
   (category==='coupon'&&el.querySelector('[data-intent=coupon]'))||
   (category==='available'&&el.querySelector('.topup-action[href]')));
 result={...found,hits};
 const count=hits.length,visible=hits.slice(0,visibleLimit);
 const selected=new Set(visible);
 for(const el of cards){const hidden=!selected.has(el);if(el.hidden!==hidden)el.hidden=hidden;}
 {
  let next=catalog.firstElementChild;
  for(const el of visible){if(next!==el)catalog.insertBefore(el,next);next=el.nextElementSibling;}
 }
 for(const el of visible){
  expandRow(el);
  const a=el.querySelector('[data-outbound],[data-discovery]');
  if(a)a.dataset.position=query?'search':'catalog';
 }
 const more=document.querySelector('[data-show-more]');if(more)more.hidden=count<=visibleLimit;
 document.querySelector('#result-count').textContent=body.dataset.results.replace('{count}',String(count));
 document.querySelector('#all-heading').textContent=query?body.dataset.filteredTitle:body.dataset.allTitle;
 if(typePicker)typePicker.value=['top-up','game-key','gift-card'].includes(category)?category:'';
 for(const row of document.querySelectorAll('.shop-home .home-news,.shop-home .tiktok,[data-picks]'))row.hidden=query||category!=='all';
 const recent=document.querySelector('.recent-section');if(recent)recent.hidden=query||category!=='all'||!recent.querySelector('.recent-list').children.length;
 document.querySelector('.empty').hidden=count!==0;
 const alt=document.querySelector('[data-alternatives]');if(alt){alt.replaceChildren();if(!count)chips(alt,cards.slice(0,3));}
 document.querySelector('.clear-search').hidden=!search.value;
 document.querySelector('.search-key').hidden=!!search.value;
 for(const b of document.querySelectorAll('[data-filter]'))b.setAttribute('aria-pressed',String(b.dataset.filter===category));
 recommendations();
 if(document.querySelector('.inline-consent:not([hidden])'))placeConsent();
 if(window.IntersectionObserver)queueMicrotask(refreshImpressions);
}
function recordSearch(position='search'){
 clearTimeout(searchTimer);
 const field=search||offerSearch;
 const query=field.value.trim();
 if(!query){lastSearch='';pendingSearch=false;return;}
 const key=category+':'+query;
 if(key===lastSearch)return;
 lastSearch=key;pendingSearch=granted();
 const match=result.hits.length===1?result.hits[0]:null;
 const params={...dimensions(),game:match?.dataset.slug||'',game_slug:match?.dataset.slug||'unknown',provider:match?.querySelector('[data-outbound][href]')?.dataset.outbound||'unknown',cta_position:position,result_count:result.hits.length,query_length:Math.min(180,query.length),category,search_intent:result.intent,match_mode:result.mode};
 track('game_search',params);
 if(!result.hits.length)track('search_no_result',params);
}
function queueSearch(){clearTimeout(searchTimer);searchTimer=setTimeout(()=>recordSearch(),350);}
function fitSearch(){
 if(!search||document.activeElement!==search||!search.value.trim()||innerWidth>720)return;
 const height=window.visualViewport?.height||innerHeight;
 if(height>460)return;
 const y=search.getBoundingClientRect().top;
 if(y>10||y<0)window.scrollBy({top:y-5,behavior:'instant'});
}
if(search)window.visualViewport?.addEventListener('resize',fitSearch);
search?.addEventListener('input',()=>{
 forgetSelection();visibleLimit=12;filter();queueSearch();fitSearch();
 if(!search.value.trim())lastSearch='';
});
search?.addEventListener('focus',recommendations);
search?.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'){suggest.hidden=true;search.blur();}
 if(e.key==='ArrowDown'&&!suggest.hidden){e.preventDefault();/** @type {HTMLButtonElement} */(suggest.querySelector('button[data-complete]'))?.focus();}
 if(e.key==='Enter'){e.preventDefault();recordSearch();if(result.hits.length===1)rememberGame(result.hits[0]);suggest.hidden=true;search.blur();}
});
document.addEventListener('click',e=>{
 if(!(e.target instanceof Element))return;
 if(suggest&&e.target!==search&&!e.target.closest('[data-suggestions],.clear-search'))suggest.hidden=true;
 const btn=e.target.closest('[data-pick-market]');
 if(btn){const el=document.querySelector('[data-region]');el?.focus();try{el?.showPicker?.();}catch{/* native picker may need a touch */}}
 for(const menu of document.querySelectorAll('.card-more[open],.language[open]'))if(!menu.contains(e.target))menu.removeAttribute('open');
});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;visibleLimit=12;filter();}));
typePicker?.addEventListener('change',()=>{category=typePicker.value||'all';visibleLimit=12;filter();});
document.querySelector('[data-show-more]')?.addEventListener('click',()=>{visibleLimit+=24;filter();});
if(search){
 const back=typeof performance.getEntriesByType==='function'&&/** @type {PerformanceNavigationTiming} */(performance.getEntriesByType('navigation')[0])?.type==='back_forward';
 if(back&&bySlug.has(history.state?.ccSelection)&&!search.value)search.value=gameTitle(bySlug.get(history.state.ccSelection));
 filter();
 window.addEventListener('pageshow',e=>{if(e.persisted||search.value)filter();});
}
function clear(){if(!search)return;forgetSelection();clearTimeout(searchTimer);lastSearch='';pendingSearch=false;visibleLimit=12;search.value='';category='all';filter();search.focus();}
document.querySelector('.clear-search')?.addEventListener('click',clear);document.querySelector('[data-reset]')?.addEventListener('click',clear);
document.addEventListener('keydown',e=>{if(e.key==='/'&&search&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!(document.activeElement instanceof HTMLElement&&document.activeElement.isContentEditable)){e.preventDefault();search.focus();}if(e.key==='Escape'){document.querySelectorAll('.language[open],.card-more[open]').forEach(x=>{if(x.contains(document.activeElement))x.querySelector('summary')?.focus();x.removeAttribute('open');});}});
document.querySelectorAll('[data-language]').forEach(a=>a.addEventListener('click',()=>{safeStore.set('cc-locale',a.dataset.language);track('language_change',{...dimensions(),game:location.pathname.match(/\/games\/([^/]+)/)?.[1]||'',target_locale:a.dataset.language,cta_position:'language_menu',destination:a.origin+a.pathname});}));
// The language selector is a stable x-default page. Pass inbound campaign data to the chosen path only.
if(body.dataset.root==='true'){
  const saved=safeStore.get('cc-locale');
  const preferred=String(saved||navigator.language||'en').toLowerCase();
  const localeHint=preferred.startsWith('es')?(preferred==='es-es'?'es-es':'es-419'):preferred.startsWith('zh')?'zh-tw':preferred.startsWith('pt')?'pt-br':preferred.split('-')[0];
  const suggestion=document.querySelector('[data-browser-lang]');
  const chosen=[...document.querySelectorAll('[data-language]')].find(el=>el.dataset.language===localeHint);
  for(const a of document.querySelectorAll('[data-language]')){
    const next=new URL(a.href);
    // A locale hint must never copy an ID or search term to another page.
    const hint=new URLSearchParams(location.search).get('utm_source');
    if(hint&&/^[a-z_]{1,18}$/.test(hint))next.searchParams.set('utm_source',hint);
    if(/^#[a-z-]{1,32}$/i.test(location.hash))next.hash=location.hash;
    a.href=next.href;
    if(a.dataset.language===saved)a.classList.add('preferred');
  }
  if(chosen&&localeHint!=='en'&&suggestion){suggestion.textContent=chosen.textContent+' →';suggestion.setAttribute('href',chosen.getAttribute('href'));suggestion.dataset.language=localeHint;suggestion.hidden=false;suggestion.addEventListener('click',()=>{safeStore.set('cc-locale',localeHint);track('language_change',{...dimensions(),target_locale:localeHint,cta_position:'locale_hint'});});}
}

const params=new URLSearchParams(location.search);
const selected=params.get('game')||'';
const contextGame=body.dataset.gameSlugs?.split(' ').includes(selected)?selected:(selected==='kingshot'?'kingshot':'');
const helpGame=document.querySelector('.help-game');
if(helpGame&&contextGame){
  helpGame.textContent=contextGame;
  helpGame.hidden=false;
  for(const a of document.querySelectorAll('[data-language]'))a.search='?game='+contextGame;
}

const topic=document.querySelector('[data-topic]'),draft=document.querySelector('[data-draft]');
if(topic&&draft){
 const choose=()=>{
  const category=topic.value;
  draft.hidden=!['code','bug','correction','request'].includes(category);
  if(draft.hidden){draft.removeAttribute('href');return;}
  const subject=['Coupon Countdown',locale,category,contextGame].filter(Boolean).join(' · ');
  const page='https://couponcountdown.com/'+locale+'/'+(contextGame?'games/'+contextGame+'/':'');
  draft.href='mailto:nomadten@nomadeten.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(page+'\r\n');
 };
 choose();
 topic.addEventListener('change',choose);
 draft.addEventListener('click',()=>{if(!draft.hidden)track('support_draft',{...dimensions(),game:contextGame,category:topic.value});});
}

function expireInvite(){
  const link=document.querySelector('[data-invite]');
  if(!link)return;
  const remaining=Date.parse(link.dataset.expires)-Date.now();
  if(!(remaining>0)){
    link.removeAttribute('href');
    link.removeAttribute('data-invite');
    link.hidden=true;
    document.querySelector('[data-invite-off]').hidden=false;
  }else{
    link.href=link.dataset.invite;
    link.hidden=false;
    document.querySelector('[data-invite-off]').hidden=true;
    setTimeout(expireInvite,Math.min(remaining,2147483647));
  }
}
expireInvite();

for(const event of document.querySelectorAll('[data-timer]')){
  if(event.classList.contains('code')||!body.dataset.localLabel)continue;
  const fmt=new Intl.DateTimeFormat(document.documentElement.lang||'en',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'});
  const localTime=document.createElement('small');
  localTime.className='local-time';
  localTime.textContent=body.dataset.localLabel+' · '+[event.dataset.start,event.dataset.end].map(x=>fmt.format(new Date(x))).join(' → ');
  event.append(localTime);
}
const timed=[...document.querySelectorAll('[data-timer]')];
function updateClocks(){
  const now=Date.now();
  let pending=false;
  for(const item of timed){
    const start=Date.parse(item.dataset.start),end=Date.parse(item.dataset.end);
    const finished=!(now<end),early=now<start;
    const sec=Math.max(0,Math.ceil(((early?start:end)-now)/1000));
    const hhmmss=[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':');
    item.querySelector('.timer').textContent=finished?body.dataset.ended:(early?body.dataset.starts+' ':'')+hhmmss;
    if(item.classList.contains('code')){
      const outside=region&&item.dataset.countries&&!item.dataset.countries.split(',').includes(region);
      item.hidden=!!(finished||early||outside);
    }
    item.classList.toggle('ended',finished);
    if(!finished)pending=true;
  }
  const empty=document.querySelector('[data-no-code]');
  if(empty)empty.hidden=!!document.querySelector('.code:not([hidden])');
  const box=document.querySelector('.spotlight');
  if(box)box.hidden=!box.querySelector('[data-timer]:not(.ended)');
  return pending;
}
let tick;
function resume(){
  clearInterval(tick);
  if(!document.hidden&&updateClocks())tick=setInterval(()=>{if(!updateClocks())clearInterval(tick);},1000);
}
resume();
document.addEventListener('visibilitychange',resume);
window.addEventListener('pageshow',resume);
window.addEventListener('pagehide',()=>clearInterval(tick));
document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{
  const item=button.closest('.code');
  updateClocks();
  if(item.hidden)return;
  const status=item.querySelector('[role=status]');
  try{
    await navigator.clipboard.writeText(button.dataset.copy);
    status.textContent=body.dataset.copied;
    track('coupon_copy',{...dimensions(),game:location.pathname.split('/')[3]});
  }catch{
    const range=document.createRange();
    range.selectNodeContents(item.querySelector('code'));
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent=body.dataset.manual;
  }
}));

function showRecent(){
 const section=document.querySelector('.recent-section'),list=document.querySelector('.recent-list');
 if(!section||!list)return;
 list.replaceChildren();
 for(const slug of recentSlugs().slice(0,5)){
   const card=cards.find(x=>x.dataset.slug===slug);
   const original=card?.querySelector('.card-more a, .code-action');
   if(!original)continue;
   const a=/** @type {HTMLAnchorElement} */(original.cloneNode(true));
   a.textContent=card.querySelector('h3').textContent;a.className='';a.setAttribute('href',a.pathname);a.removeAttribute('data-intent');a.dataset.game=slug;
   list.append(a);
 }
 section.hidden=!!search?.value||category!=='all'||!list.children.length;
}
const visited=document.querySelector('[data-game-page]')?.dataset.gamePage;
if(visited)safeStore.set('cc-recent',[visited,...recentSlugs().filter(x=>x!==visited)].slice(0,5));
showRecent();
window.addEventListener('pageshow',showRecent);
const primaryCTA=document.querySelector('[data-game-page] .quick-charge [data-outbound]');
const stickyCTA=document.querySelector('.mobile-sticky');
if(primaryCTA&&stickyCTA&&'IntersectionObserver' in window){
  let passed=false,productVisible=false,atEnd=false;
  const footer=document.querySelector('footer');
  const visibility=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.target===primaryCTA)passed=!entry.isIntersecting&&entry.boundingClientRect?.bottom<0;
      else if(entry.target===footer)atEnd=entry.isIntersecting;
      else productVisible=entry.isIntersecting;
    }
    stickyCTA.hidden=!passed||productVisible||atEnd;
  },{threshold:0});
  visibility.observe(primaryCTA);
  if(footer)visibility.observe(footer);
  const sizeSticky=()=>{
    stickyCTA.removeAttribute('data-oversize');
    if(stickyCTA.offsetHeight>innerHeight*.4)stickyCTA.dataset.oversize='true';
    if(stickyCTA.offsetHeight)document.documentElement.style.setProperty('--sticky-clearance',(stickyCTA.offsetHeight+16)+'px');
  };
  window.addEventListener('resize',sizeSticky);
  new MutationObserver(sizeSticky).observe(stickyCTA,{attributes:true,attributeFilter:['hidden']});
  const product=document.querySelector('.product .button[data-outbound]');
  if(product)visibility.observe(product);
}
// The adapter works without a GA account: all events are observable through
// `cc:analytics`. GA4 forwarding is enabled only with a real ID and consent.
window.dataLayer=window.dataLayer||[];
/** @param {...unknown} args */
function gtag(...args){if(args.length)window.dataLayer.push(arguments);}
let analyticsReady=false,view=null,viewSent=false;
const granted=()=>safeStore.get('cc-consent')==='yes';
// Count navigation activations, not keystrokes, scrolling, analytics choices or sales.
// A same-tab handoff contains public routes only, never search terms or identifiers.
const handoff='cc-home-route';
let journey;
function beginJourney(){
  let pending;
  try{pending=sessionStorage.getItem(handoff);sessionStorage.removeItem(handoff);}catch{/* storage is optional */}
  if(!granted())return;
  if(search)return {steps:0,via:false,arm:'none'};
  if(!pending||!document.referrer)return;
  try{
    const row=JSON.parse(pending),ref=new URL(document.referrer),age=Date.now()-row.at;
    if(ref.origin!==location.origin||ref.pathname!==row.from||location.pathname!==row.to||
       !(age>=0&&age<60000)||!Number.isInteger(row.steps)||row.steps<1||row.steps>25||
       !/^(?:none|E(?:01|03|38)_[AB])$/.test(row.arm))return;
    return {steps:row.steps,via:true,arm:row.arm};
  }catch{return;}
}
function homeArm(){
  return search&&experiment?experiment+'_'+variant:journey.arm;
}
function countNavigation(event,a){
  if(!journey||!granted()||event.type!=='click'||event.ctrlKey||event.shiftKey||event.metaKey||event.altKey)return;
  if(!a){
    if(event.target.closest('#game-search,[data-kind],[data-region],[data-filter],[data-show-more],[data-reset],.clear-search'))journey.steps++;
    return;
  }
  if(!a.hasAttribute('href')||a.origin!==location.origin||a.dataset.outbound||a.hasAttribute('download')||a.target&&a.target!=='_self')return;
  if(a.pathname===location.pathname){
    if(['#games','#all-games','#codes','#offers','#compare','#events'].includes(a.hash))journey.steps++;
    return;
  }
  if(!a.pathname.startsWith('/'+locale+'/')||!/^\/[a-z0-9-]+\/(?:games\/[a-z0-9-]+|guides|events|top-up)\/$/.test(a.pathname))return;
  const row={from:location.pathname,to:a.pathname,at:Date.now(),steps:Math.min(journey.steps+1,25),arm:homeArm()};
  try{sessionStorage.setItem(handoff,JSON.stringify(row));}catch{/* no inferred route without the handoff */}
}
function homeRoute(){
  if(!journey||!granted())return {};
  const path=journey.via?'via_page':search?.value.trim()?'search':journey.steps?'browse':'direct';
  return {home_path:path,home_steps:journey.steps>=24?'25+':String(journey.steps+1)};
}
// Approved first-party campaign tags only. Never forward a visitor's arbitrary URL or identifiers.
// The build replaces this data slot with a validated list of publication IDs.
const slots={"brief_01":"instagram/US/en/genshin-impact","brief_02":"facebook/US/en/kingshot","brief_03":"instagram/JP/ja/nikke","brief_04":"youtube/JP/ja/genshin-impact","brief_05":"instagram/BR/pt-br/kingshot","brief_06":"facebook/BR/pt-br/nikke","brief_07":"youtube/US/en/wuthering-waves","brief_08":"instagram/US/en/honkai-star-rail","brief_09":"facebook/US/en/zenless-zone-zero","brief_10":"instagram/JP/ja/last-war-survival","brief_11":"youtube/BR/pt-br/tiles-survive","brief_12":"naver_cafe/KR/ko/kingshot","brief_13":"instagram/KR/ko/nikke","brief_14":"facebook/TW/zh-tw/genshin-impact","brief_15":"instagram/MX/es-419/wuthering-waves","brief_16":"youtube/ES/es-es/honkai-star-rail","brief_17":"facebook/JP/ja/tiles-survive","brief_18":"facebook/BR/pt-br/last-war-survival","brief_19":"youtube/US/en/nikke","brief_20":"instagram/JP/ja/zenless-zone-zero","brief_21":"facebook/PH/en/kingshot","brief_22":"instagram/TW/zh-tw/tiles-survive","brief_23":"youtube/KR/ko/wuthering-waves","brief_24":"facebook/MX/es-419/zenless-zone-zero","brief_25":"youtube/GB/en/last-war-survival","brief_26":"instagram/JP/ja/honkai-star-rail","brief_27":"instagram/BR/pt-br/genshin-impact","brief_28":"youtube/CA/en/tiles-survive","brief_29":"facebook/KR/ko/honkai-star-rail","brief_30":"youtube/TW/zh-tw/last-war-survival","community_01":"naver_cafe/KR/ko/kingshot","community_02":"discord/KR/ko/tiles-survive","community_03":"reddit/US/en/kingshot","community_04":"facebook/PH/en/last-war-survival","community_05":"discord/US/en/genshin-impact","community_06":"discord/JP/ja/nikke","community_07":"facebook/BR/pt-br/honkai-star-rail","community_08":"gaming_forum/GB/en/wuthering-waves","community_09":"facebook/MX/es-419/genshin-impact","community_10":"discord/JP/ja/zenless-zone-zero","community_11":"facebook/US/en/tiles-survive","community_12":"gaming_forum/TW/zh-tw/kingshot","community_13":"discord/KR/ko/last-war-survival","community_14":"reddit/US/en/nikke","community_15":"discord/BR/pt-br/wuthering-waves","community_16":"gaming_forum/ES/es-es/genshin-impact","community_17":"gaming_forum/JP/ja/kingshot","community_18":"gaming_forum/US/en/zenless-zone-zero","community_19":"discord/SG/en/honkai-star-rail","community_20":"naver_cafe/KR/ko/genshin-impact","short_01":"youtube/US/en/genshin-impact","short_02":"tiktok/US/en/kingshot","short_03":"youtube/JP/ja/nikke","short_04":"tiktok/BR/pt-br/genshin-impact","short_05":"youtube/JP/ja/honkai-star-rail","short_06":"tiktok/MX/es-419/kingshot","short_07":"youtube/KR/ko/tiles-survive","short_08":"tiktok/BR/pt-br/last-war-survival","short_09":"youtube/US/en/wuthering-waves","short_10":"tiktok/TW/zh-tw/zenless-zone-zero","short_11":"youtube/JP/ja/genshin-impact","short_12":"tiktok/PH/en/nikke","short_13":"youtube/BR/pt-br/kingshot","short_14":"tiktok/KR/ko/last-war-survival","short_15":"youtube/US/en/zenless-zone-zero","short_16":"tiktok/MX/es-419/wuthering-waves","short_17":"youtube/TW/zh-tw/tiles-survive","short_18":"tiktok/KR/ko/honkai-star-rail","short_19":"youtube/US/en/last-war-survival","short_20":"tiktok/JP/ja/wuthering-waves","card_01":"instagram/US/en/genshin-impact","card_02":"instagram/US/en/kingshot","card_03":"instagram/JP/ja/nikke","card_04":"instagram/BR/pt-br/wuthering-waves","card_05":"instagram/KR/ko/tiles-survive","card_06":"instagram/US/en/honkai-star-rail","card_07":"facebook/TW/zh-tw/genshin-impact","card_08":"instagram/JP/ja/kingshot","card_09":"instagram/US/en/zenless-zone-zero","card_10":"instagram/MX/es-419/last-war-survival","card_11":"instagram/BR/pt-br/nikke","card_12":"instagram/JP/ja/genshin-impact","card_13":"naver_cafe/KR/ko/kingshot","card_14":"instagram/US/en/tiles-survive","card_15":"instagram/BR/pt-br/last-war-survival","card_16":"instagram/JP/ja/zenless-zone-zero","card_17":"instagram/TW/zh-tw/honkai-star-rail","card_18":"instagram/MX/es-419/wuthering-waves","card_19":"instagram/KR/ko/nikke","card_20":"instagram/US/en/last-war-survival","social_01":"youtube/US/en/genshin-impact","social_02":"instagram/JP/ja/honkai-star-rail","social_03":"facebook/BR/pt-br/kingshot","social_04":"instagram/PH/en/nikke","social_05":"facebook/KR/ko/tiles-survive","social_06":"instagram/TW/zh-tw/zenless-zone-zero","social_07":"instagram/MX/es-419/wuthering-waves","social_08":"facebook/ES/es-es/last-war-survival","social_09":"youtube/CA/en/nikke","social_10":"instagram/SG/en/genshin-impact","social_11":"youtube/JP/ja/last-war-survival","social_12":"facebook/BR/pt-br/tiles-survive","social_13":"instagram/US/en/kingshot","social_14":"facebook/TW/zh-tw/wuthering-waves","social_15":"instagram/KR/ko/genshin-impact","social_16":"youtube/JP/ja/nikke","social_17":"instagram/BR/pt-br/zenless-zone-zero","social_18":"facebook/MX/es-419/honkai-star-rail","social_19":"instagram/US/en/tiles-survive","social_20":"youtube/GB/en/genshin-impact","social_21":"instagram/KR/ko/wuthering-waves","social_22":"instagram/ES/es-es/kingshot","social_23":"youtube/US/en/honkai-star-rail","social_24":"instagram/TW/zh-tw/last-war-survival","social_25":"instagram/JP/ja/tiles-survive","social_26":"instagram/BR/pt-br/nikke","social_27":"youtube/MX/es-419/genshin-impact","social_28":"facebook/US/en/zenless-zone-zero","social_29":"youtube/KR/ko/last-war-survival","social_30":"facebook/PH/en/kingshot","x_01":"x/US/en/kingshot","x_02":"x/JP/ja/genshin-impact","x_03":"x/BR/pt-br/nikke","x_04":"x/US/en/wuthering-waves","x_05":"x/TW/zh-tw/tiles-survive","x_06":"x/KR/ko/genshin-impact","x_07":"x/PH/en/honkai-star-rail","x_08":"x/JP/ja/zenless-zone-zero","x_09":"x/US/en/last-war-survival","x_10":"x/BR/pt-br/kingshot","x_11":"x/MX/es-419/genshin-impact","x_12":"x/KR/ko/nikke","x_13":"x/US/en/tiles-survive","x_14":"x/TW/zh-tw/kingshot","x_15":"x/JP/ja/last-war-survival","x_16":"x/BR/pt-br/honkai-star-rail","x_17":"x/ES/es-es/zenless-zone-zero","x_18":"x/KR/ko/wuthering-waves","x_19":"x/US/en/genshin-impact","x_20":"x/JP/ja/nikke","faq_01":"organic_share/US/en/honkai-star-rail","faq_02":"organic_share/US/en/genshin-impact","faq_03":"organic_share/JP/ja/tiles-survive","faq_04":"organic_share/BR/pt-br/genshin-impact","faq_05":"organic_share/KR/ko/kingshot","faq_06":"organic_share/MX/es-419/nikke","faq_07":"organic_share/US/en/last-war-survival","faq_08":"organic_share/JP/ja/zenless-zone-zero","faq_09":"organic_share/TW/zh-tw/wuthering-waves","faq_10":"organic_share/MX/es-419/honkai-star-rail","faq_11":"organic_share/BR/pt-br/kingshot","faq_12":"organic_share/KR/ko/tiles-survive","faq_13":"organic_share/US/en/nikke","faq_14":"organic_share/TW/zh-tw/genshin-impact","faq_15":"organic_share/KR/ko/wuthering-waves","faq_16":"organic_share/JP/ja/kingshot","faq_17":"organic_share/US/en/tiles-survive","faq_18":"organic_share/CA/en/genshin-impact","faq_19":"organic_share/BR/pt-br/honkai-star-rail","faq_20":"organic_share/JP/ja/nikke","faq_21":"organic_share/PH/en/last-war-survival","faq_22":"organic_share/KR/ko/zenless-zone-zero","faq_23":"organic_share/BR/pt-br/wuthering-waves","faq_24":"organic_share/TW/zh-tw/kingshot","faq_25":"organic_share/JP/ja/genshin-impact","faq_26":"organic_share/MX/es-419/tiles-survive","faq_27":"organic_share/US/en/zenless-zone-zero","faq_28":"organic_share/KR/ko/nikke","faq_29":"organic_share/TW/zh-tw/last-war-survival","faq_30":"organic_share/JP/ja/honkai-star-rail","pitch_01":"creator/US/en/genshin-impact","pitch_02":"creator/JP/ja/nikke","pitch_03":"creator/BR/pt-br/kingshot","pitch_04":"creator/KR/ko/tiles-survive","pitch_05":"creator/MX/es-419/last-war-survival"};
const attributionKey='cc-acquisition';
let attribution=null;
function approvedTags(source,medium,campaign,id,path){
  if(source==='share'&&campaign==='cc_share'&&medium==='organic_social'&&['copy','native',''].includes(id)&&/^\/(?:ko|en|ja|zh-tw|pt-br|es-419|es-es|ru)\/(?:games\/[a-z0-9-]+|top-up)\/$/.test(path)){
    return {campaign,cc_source:source,cc_medium:medium,cc_content:id||'share',landing_path:path};
  }
  if(Object.hasOwn(slots,id)){
    const [registered,country,lang,slug]=slots[id].split('/');
    if(registered!==source||medium!==(['google','bing','naver'].includes(source)?'organic':'organic_social')||
       campaign!=='cc_'+country.toLowerCase()+'_'+slug||path!=='/'+lang+'/games/'+slug+'/')return null;
    return {campaign,cc_source:source,cc_medium:medium,cc_content:id,campaign_market:country,landing_path:path};
  }
  // Preserve the original six publication URLs without accepting arbitrary text.
  const legacy=/^cc_(us_(genshin|kingshot)|jp_(nikke|genshin)|br_(kingshot|nikke))$/.exec(campaign);
  if(legacy&&['x','youtube'].includes(source)&&medium==='organic_social'&&['','post','short','video','thread','guide'].includes(id)){
    const [,country,game]=campaign.split('_');
    const lang={us:'en',jp:'ja',br:'pt-br'}[country];
    if(path==='/'+lang+'/games/'+(game==='genshin'?'genshin-impact':game)+'/'){
      return {campaign,cc_source:source,cc_medium:medium,cc_content:id||'legacy',campaign_market:country.toUpperCase(),landing_path:path};
    }
  }
  return null;
}
function aiFamily(){
  try{
    const host=new URL(document.referrer).hostname;
    for(const [name,domains] of Object.entries({chatgpt:['chatgpt.com','chat.openai.com'],copilot:['copilot.microsoft.com'],gemini:['gemini.google.com'],perplexity:['perplexity.ai'],claude:['claude.ai']})){
      if(domains.some(d=>host===d||host.endsWith('.'+d)))return name;
    }
  }catch{/* A missing referrer does not identify an AI visit. */}
  return '';
}
function inboundCampaign(){
  if(!granted())return '';
  const now=Date.now();
  if(!campaignChecked){
    campaignChecked=true;
    const qs=new URLSearchParams(location.search);
    const fields=['utm_source','utm_medium','utm_campaign','utm_content'];
    const tagged=[...qs.keys()].some(k=>/^utm_/i.test(k));
    const family=aiFamily();
    let entry;
    if(tagged){
      const values=fields.map(k=>qs.get(k)||'');
      if(fields.every(k=>qs.getAll(k).length<=1)&&approvedTags(values[0],values[1],values[2],values[3],location.pathname)){
        entry=[now,...values,location.pathname];
      }
    }
    if(!entry&&family)entry=[now,'ai',family];
    try{
      if(entry)sessionStorage.setItem(attributionKey,JSON.stringify(entry));
      else if(tagged||document.referrer&&new URL(document.referrer).origin!==location.origin)sessionStorage.removeItem(attributionKey);
      else entry=JSON.parse(sessionStorage.getItem(attributionKey)||'null');
    }catch{/* In-memory attribution still works for the landing page. */}
    if(Array.isArray(entry)&&Number.isSafeInteger(entry[0])&&entry.slice(1).every(v=>typeof v==='string')){
      const [at,source,medium,tag,id,path]=entry;
      const tags=source==='ai'&&['chatgpt','copilot','gemini','perplexity','claude'].includes(medium)
        ?{ai_referral:medium}:path&&approvedTags(source,medium,tag,id,path);
      if(tags)attribution={at,tags};
    }
  }
  if(attribution&&(now<attribution.at||now-attribution.at>=1800000)){
    attribution=null;
    try{sessionStorage.removeItem(attributionKey);}catch{/* optional */}
  }
  return attribution?.tags.campaign||'';
}
function forward(name,params){
  // Keep the diagnostic event intact. Bound the GA4 payload and prefer stable fields.
  inboundCampaign();
  const data={...params,...attribution?.tags};
  const payload={};
  const primary=['outbound_recharge_click','catalog_click'].includes(name);
  const priority=[...(primary?[]:['destination','locale','game','page','link_url']), 'provider','link_type','cta_position','game_slug','destination_type','country','language','device_type','page_type',
    'campaign','cc_content','cc_source','cc_medium','campaign_market','landing_path','ai_referral',
    'experiment_id','variant_id','click_context','category','review_status','affiliate_status',
    'home_path','home_steps','home_experiment','entry_surface','interaction','variant',...(primary?['link_url']:[])];
  for(const k of [...priority,...Object.keys(data)]){
    if(Object.keys(payload).length>=24)break;
    if(data[k]!==undefined&&!Object.hasOwn(payload,k))payload[k]=data[k];
  }
  gtag('event',name,{...payload,transport_type:'beacon'});
}
function enableAnalytics(){
  if(analyticsReady||!granted()||!/^G-[A-Z0-9]+$/.test(body.dataset.ga||''))return;
  analyticsReady=true;
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
  gtag('js',new Date());
  const campaign=inboundCampaign();
  const inbound=attribution?.tags;
  const tags=campaign&&inbound?.landing_path===location.pathname&&new URLSearchParams(location.search).get('utm_campaign')===campaign
    ?{campaign_name:campaign,campaign_source:inbound.cc_source,campaign_medium:inbound.cc_medium,campaign_content:inbound.cc_content}:{};
  gtag('config',body.dataset.ga,{...tags,page_location:location.origin+location.pathname,page_referrer:(()=>{try{return new URL(document.referrer).origin}catch{return ''}})(),send_page_view:true,allow_google_signals:false,allow_ad_personalization_signals:false});
  const script=document.createElement('script');
  script.async=true;
  script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(body.dataset.ga);
  if(location.hostname==='couponcountdown.com'&&!navigator.webdriver)document.head.append(script);
  else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('qa')==='1'){
    script.type='application/x-cc-test';document.head.append(script);
  }

}
function routeMetrics(a){
 const d=a?.dataset;
 if(!d?.linkType)return {};
 return {link_type:a.hasAttribute('href')?d.linkType:'blocked',category:d.category,review_status:d.reviewStatus,affiliate_status:d.affiliateStatus};
}
function track(name,params){
  const pageType=body.dataset.marketPage?'markets':search?'home':offerSearch?'top_up':document.querySelector('[data-game-page]')?'game':location.pathname.split('/')[2]||'other';
  const outboundType=params.provider==='buffhub'||params.provider==='lootbar';
  params={provider:'unknown',cta_position:'page',game_slug:params.game||'unknown',...params,
    country:region||'unspecified',language:locale,device_type:params.device||dimensions().device,page_type:pageType,
    destination_type:params.destination_type||(name==='catalog_click'?'catalog':outboundType?'product':'internal'),
    experiment_id:experiment||'none',variant_id:variant||'none',campaign:inboundCampaign()||'none'};
  const isView=name==='hub_view'||name==='market_page_view';
  if(isView)view={name,params};
  const detail={event:name,...params};
  document.dispatchEvent(new CustomEvent('cc:analytics',{detail}));
  if(!granted())return;
  if(analyticsReady){
    if(!isView||!viewSent)forward(name,params);
    if(isView)viewSent=true;
  }else window.dataLayer.push(detail);
}

// Count a placement once per page, after a full second at 50% visibility with analytics consent.
const impressed=new Set(),timers=new Map();
let impressionObserver;
function stopImpressions(){
  impressionObserver?.disconnect();
  for(const id of timers.values())clearTimeout(id);
  timers.clear();
}
function observeImpressions(){
  if(!granted()||document.hidden||!('IntersectionObserver' in window))return;
  impressionObserver??=new IntersectionObserver(entries=>{
    for(const {target:a,isIntersecting,intersectionRatio} of entries){
      if(a instanceof HTMLElement&&a.classList.contains('store-card')){
        clearTimeout(timers.get(a));timers.delete(a);
        if(!isIntersecting||intersectionRatio<0.5||!granted()||document.hidden)continue;
        const game=a.dataset.slug,pos=a.querySelector('.store-actions [data-position]')?.dataset.position||'catalog';
        const key=['card',pos,game].join('|');
        if(impressed.has(key))continue;
        timers.set(a,setTimeout(()=>{
          timers.delete(a);
          if(impressed.has(key)||!a.isConnected||a.closest('[hidden]')||document.hidden||!granted())return;
          impressed.add(key);
          const browsing=a.querySelector('[data-discovery][href]');
          const commercial=a.querySelector('a[data-link-type]');
          const provider=a.querySelector('[data-outbound][href]')?.dataset.outbound||browsing?.dataset.discovery||'unknown';
          track('game_card_view',{...dimensions(),category:a.dataset.category,link_type:'blocked',...routeMetrics(commercial),game,game_slug:game,provider,cta_position:pos,destination_type:browsing?'catalog':provider==='unknown'?'internal':'product'});
        },1000));
        continue;
      }
      if(!(a instanceof HTMLAnchorElement))continue;
      clearTimeout(timers.get(a));
      timers.delete(a);
      if(!a.hasAttribute('href')||!isIntersecting||intersectionRatio<0.5||!granted()||document.hidden)continue;
      const pos=a.dataset.position,game=a.dataset.game||'tiktok-coins';
      const key=[a.dataset.discovery?'catalog':a.dataset.outbound,pos,game].join('|');
      if(impressed.has(key))continue;
      timers.set(a,setTimeout(()=>{
        timers.delete(a);
        if(!a.hasAttribute('href')||impressed.has(key)||!a.isConnected||a.closest('[hidden]')||a.dataset.position!==pos||document.hidden||!granted())return;
        impressed.add(key);
        if(a.dataset.discovery)track('catalog_view',{...dimensions(),...routeMetrics(a),provider:a.dataset.discovery,game,game_slug:game,cta_position:pos,destination_type:'catalog'});
        else if(a.dataset.outbound!=='tiktok')track('topup_cta_view',{...dimensions(),...routeMetrics(a),provider:a.dataset.outbound,game,game_slug:game,cta_position:pos});
      },1000));
    }
  },{threshold:0.5});
  for(const a of document.querySelectorAll('.store-card,[data-outbound]:not([data-affinity]),[data-discovery][href]'))impressionObserver.observe(a);
}
function refreshImpressions(){
  stopImpressions();
  observeImpressions();
}
const observedViews=new Set();
let contentObserver;
function contentViews(){
  const once=(event,params={})=>{
    if(granted()&&!observedViews.has(event)){
      observedViews.add(event);
      track(event,{...dimensions(),...params});
    }
  };
  if(document.querySelector('[data-game-page]'))once('game_detail_view');
  if(document.querySelector('[data-offer-search]'))once('topup_guide_view');
  if(!('IntersectionObserver' in window)||document.hidden)return;
  contentObserver??=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting||!granted()||document.hidden)continue;
      if(target.matches('[data-events]'))once('event_view');
      if(target.matches('[data-deal], [data-partner-panel]')){
        const link=target.closest('.product')?.querySelector('a[data-outbound][href]');
        if(link instanceof HTMLAnchorElement)once('topup_product_view',{provider:link.dataset.outbound,game:link.dataset.game,game_slug:link.dataset.game,cta_position:link.dataset.position});
      }
    }
  });
  for(const elem of document.querySelectorAll('[data-events], [data-deal], [data-partner-panel]'))contentObserver.observe(elem);
}
document.addEventListener('visibilitychange',()=>{if(granted()&&!document.hidden)contentViews();});
function syncConsent(){
  if(!granted()||!journey)journey=beginJourney();
  if(granted()){
    window['ga-disable-'+body.dataset.ga]=false;
    if(analyticsReady)gtag('consent','update',{analytics_storage:'granted'});
    enableAnalytics();
    runExperiment();
    if(analyticsReady&&view&&!viewSent){forward(view.name,{...view.params,...dimensions(),campaign:inboundCampaign()||'none'});viewSent=true;}
    contentViews();
    observeImpressions();
  }else{
    attribution=null;campaignChecked=analyticsReady;
    try{sessionStorage.removeItem(attributionKey);}catch{/* optional */}
    stopImpressions();
    pendingSearch=false;lastSearch='';clearTimeout(searchTimer);
    contentObserver?.disconnect();
    if(analyticsReady){
      window['ga-disable-'+body.dataset.ga]=true;
      gtag('consent','update',{analytics_storage:'denied'});
      for(const part of document.cookie.split(';')){
        const name=part.trim().split('=')[0];
        if(/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)){
          document.cookie=name+'=; Max-Age=0; Path=/';
          if(location.hostname==='couponcountdown.com')document.cookie=name+'=; Max-Age=0; Path=/; Domain=couponcountdown.com';
        }
      }
    }
  }
}
const consent=document.querySelector('.consent');
function placeConsent(){
 if(!consent)return;
 consent.classList.add('inline-consent');
 if(!catalog){
   const placement=document.querySelector('.detail-main .quick-charge, .detail-main .product, .hub-section .offer-list, .hub-section .charge-strip, main > .hero')||document.querySelector('main');
   placement?.after(consent);
   return;
 }
 const firstRow=[...catalog.querySelectorAll('.store-card:not([hidden])')];
 const columns=Number(window.getComputedStyle?.(catalog).getPropertyValue('--cols'))||1;
 if(firstRow.length){
   const prev=firstRow[Math.min(firstRow.length,columns===1?3:columns)-1];
   if(prev.nextElementSibling!==consent)prev.after(consent);
 }
 else document.querySelector('#all-games').after(consent);
}
if(catalog&&consent&&window.ResizeObserver){
 let previous=0;
 new ResizeObserver(([entry])=>{
   if(entry.contentRect.width===previous)return;
   previous=entry.contentRect.width;
   if(!consent.hidden)requestAnimationFrame(()=>{if(!consent.hidden)placeConsent();});
 }).observe(catalog);
}
if(consent&&body.dataset.ga&&!safeStore.get('cc-consent')){placeConsent();consent.hidden=false;}
document.querySelectorAll('[data-analytics-settings]').forEach(b=>b.addEventListener('click',()=>{if(consent){placeConsent();consent.hidden=false;if(getComputedStyle(consent).position==='static')consent.scrollIntoView?.({block:'nearest'});}}));
document.querySelectorAll('[data-consent]').forEach(b=>b.addEventListener('click',()=>{
  safeStore.set('cc-consent',b.dataset.consent);
  if(consent)consent.hidden=true;
  syncConsent();
}));
window.addEventListener('storage',e=>{if(!e.key||e.key==='cc-consent')syncConsent();});
document.addEventListener('visibilitychange',refreshImpressions);
window.addEventListener('pagehide',stopImpressions);
window.addEventListener('pageshow',refreshImpressions);
syncConsent();
function dimensions(){return{locale,game:document.querySelector('[data-game-page]')?.dataset.gamePage||'',account_market:region||'unspecified',experiment_id:experiment||'none',variant:variant||'none',...(journey&&granted()?{home_experiment:homeArm()}:{}),device:typeof matchMedia!=='function'?'unknown':matchMedia('(max-width: 650px)').matches?'mobile':matchMedia('(max-width: 1100px)').matches?'tablet':'desktop',page:location.pathname};}
function click(event){
  if(event.type==='auxclick'&&event.button!==1)return;
  const a=event.target.closest('a');
  if(!a){countNavigation(event,a);return;}
  if(a.hasAttribute('data-link-type')){
    if(a.hasAttribute('data-external-until')||a.hasAttribute('data-market-url'))refreshEligibility();else refreshLabel(a,Date.now());
    if(!a.hasAttribute('href')){event.preventDefault();return;}
  }
  const record=a.closest('.store-card'),surface=event.target.closest('[data-affinity]')?.dataset.affinity||'button';
  if(record&&(search||offerSearch)?.value.trim()&&a.hasAttribute('href')){
    recordSearch();
    rememberGame(record);
    track('search_result_click',{...dimensions(),...routeMetrics(a),game_slug:record.dataset.slug,game:record.dataset.slug,
      provider:a.dataset.outbound||a.dataset.discovery||'internal',cta_position:'search',match_mode:result.mode,search_intent:result.intent,
      destination_type:a.dataset.discovery?'catalog':a.dataset.outbound?'product':'internal'});
  }
  // The card names the starting point only. The destination is a generic catalogue.
  if(a.hasAttribute('data-discovery')){
    if(granted()&&a.dataset.discovery==='lootbar'&&a.hasAttribute('href')&&a.protocol==='https:'&&a.dataset.game){
      track('catalog_click',{...dimensions(),...routeMetrics(a),...homeRoute(),provider:'lootbar',game:a.dataset.game,
        game_slug:a.dataset.game,cta_position:a.dataset.position||'catalog',interaction:'catalog_search',click_context:(search||offerSearch)?.value.trim()?'search':record?'card':'detail'});
    }
    return;
  }
  countNavigation(event,a);
  if(a.dataset.pick)track('recommendation_click',{...dimensions(),game:a.dataset.pick});
  if(a.closest('[data-offer-list]')&&a.dataset.outbound&&a.hasAttribute('href'))track('product_select',{...dimensions(),provider:a.dataset.outbound,game:a.dataset.game});
  if(a.hash==='#offers')track('product_intent',{...dimensions(),game:a.pathname.split('/')[3],provider:a.dataset.partner||a.closest('.store-card')?.querySelector('[data-outbound]')?.dataset.outbound||'lootbar',cta_position:a.dataset.position||'internal'});
  if(a.hasAttribute('data-event-link')||a.pathname?.endsWith('/events/'))track('event_open',{...dimensions(),cta_position:a.hasAttribute('data-event-link')?'calendar':'navigation'});
  if(a.dataset.resource==='partner'||['kingshotdata.kr','tilessurvive.net'].includes(a.hostname)){
    track('guide_site_click',{...dimensions(),target_host:a.hostname,cta_position:a.dataset.resource||'contact'});
    if(!a.dataset.communityPosition)return;
  }
  if(a.hasAttribute('data-invite')){
    if(!(Date.parse(a.dataset.expires)>Date.now())){event.preventDefault();expireInvite();return;}
    track('discord_click',{...dimensions(),game:contextGame,cta_position:'community',community:'slg_nexus'});
    return;
  }
  if(a.dataset.communityPosition){
    track('community_open',{...dimensions(),game:location.pathname.match(/\/games\/([^/]+)/)?.[1]||'',cta_position:a.dataset.communityPosition});
    return;
  }
  const marketEvent=a.dataset.marketEvent;
  if(['market_asset_click','markets_to_games_click','markets_to_tiktok_click'].includes(marketEvent)){
    track(marketEvent,{...dimensions(),asset:a.dataset.asset||body.dataset.marketPage||'overview',source_section:a.dataset.sourceSection||'market_list'});
  }
  const card=a.closest('.game-card'),game=a.dataset.game||card?.dataset.slug||'';
  const params={...dimensions(),...routeMetrics(a),game:game||'tiktok-coins',cta_position:a.dataset.position||card?.querySelector('[data-outbound]')?.dataset.position||'card',destination:a.href};
  if(card){
    const intent=['coupon','guide'].includes(a.dataset.intent)?a.dataset.intent:'details';
    if(!a.dataset.outbound&&intent==='coupon')track('coupon_intent',{...dimensions(),game,game_slug:game,cta_position:params.cta_position});
    track('game_card_click',{...params,game_slug:game,provider:a.dataset.outbound||'internal',interaction:a.dataset.linkType==='info'?'product_info':a.dataset.outbound?'recharge':intent});
  }
  if(!a.dataset.outbound||!a.hasAttribute('href'))return;
  if(game){safeStore.set('cc-recent',[game,...recentSlugs().filter(x=>x!==game)].slice(0,5));showRecent();observeImpressions();}
  const outbound={...params,...homeRoute(),click_context:record&&(search||offerSearch)?.value.trim()?'search':record?'card':a.dataset.position?.includes('sticky')?'sticky':'detail',provider:a.dataset.outbound,entry_surface:surface,game_name:a.dataset.name||'TikTok Coins',game_slug:game||'tiktok-coins',link_url:a.href};
  const clickNames={tiktok:'tiktok_cta_click',lootbar:'lootbar_click',buffhub:'buffhub_click'};
  if(!Object.hasOwn(clickNames,a.dataset.outbound))return;
  track(clickNames[a.dataset.outbound],outbound);
  // A provider click can open product information or a purchase link. These
  // mutually exclusive detail events are not extra clicks, orders or revenue.
  if(a.dataset.outbound!=='tiktok'){
    if(outbound.link_type==='info')track('affiliate_product_info',outbound);
    else if(['purchase','regional','buffhub'].includes(outbound.link_type))track('affiliate_purchase_intent',outbound);
  }
  if(a.dataset.outbound!=='tiktok'&&outbound.entry_surface==='button')track('topup_cta_click',outbound);
  if(surface==='discount')track('offer_click',outbound);
  if(a.dataset.position?.includes('sticky'))track('sticky_cta_click',outbound);
  // Common outbound intent only. Provider clicks are a breakdown, never a completed order.
  track('outbound_recharge_click',outbound);
  if((search||offerSearch)?.value.trim()&&card&&granted()){
    recordSearch();
    if(pendingSearch){
      pendingSearch=false;
      track('search_recharge_outbound',outbound);
    }
  }
}
document.addEventListener('click',click);document.addEventListener('auxclick',click);
if(body.dataset.marketPage)track('market_page_view',{...dimensions(),asset:body.dataset.marketPage,source_section:'markets'});
else track('hub_view',dimensions());
if(search&&document.modelContext?.registerTool){
  const lifecycle=new AbortController();
  try{Promise.resolve(document.modelContext.registerTool({
    name:'search_recharge_catalog',title:'Find a recharge product',
    description:'Filter the visible catalog by name or alias and return up to 20 direct product links. Does not navigate or purchase.',
    inputSchema:{type:'object',properties:{query:{type:'string',maxLength:256}},required:['query'],additionalProperties:false},
    annotations:{readOnlyHint:false,untrustedContentHint:false},
    execute(input){if(!input||typeof input.query!=='string'||input.query.length>256||Object.keys(input).some(k=>k!=='query'))throw new Error('Expected query string, at most 256 characters.');search.value=input.query;category='all';filter();recordSearch('assistant_search');const matches=result.hits;return{count:matches.length,locale,results:matches.slice(0,20).map(x=>{expandRow(x);const a=x.querySelector('.store-actions [data-outbound], [data-maintenance], [data-discovery]');return{slug:x.dataset.slug,name:a.dataset.name,status:x.dataset.availability,provider:a.dataset.outbound||null,conditions:x.querySelector('.card-risk')?.textContent||null,linkType:a.dataset.linkType||'blocked',productUrl:a.dataset.linkType==='info'&&a.hasAttribute('href')?a.getAttribute('href'):null,rechargeUrl:a.dataset.linkType!=='info'&&a.dataset.outbound&&a.hasAttribute('href')?a.getAttribute('href'):null};})};}
  },{signal:lifecycle.signal})).catch(()=>{});}catch{}
  addEventListener('pagehide',()=>lifecycle.abort(),{once:true});
}

// Local opt-in, scoped to the open event tab. Calendar export is always available.
for(const button of document.querySelectorAll('[data-tab-reminder]')){
  const box=button.parentElement;
  const due=Date.parse(button.dataset.tabReminder)-86400000;
  if(!(due>Date.now())||!window.isSecureContext||!('serviceWorker' in navigator)||!('Notification' in window))continue;
  box.hidden=false;
  let timer,enabled=false;
  const toggle=on=>{
    enabled=on;
    button.setAttribute('aria-pressed',String(on));
    button.textContent=on?button.dataset.cancel:button.dataset.add;
  };
  const unavailable=()=>{toggle(false);box.querySelector('[role=status]').textContent=button.dataset.error;};
  button.addEventListener('click',async()=>{
    if(enabled){clearTimeout(timer);toggle(false);return;}
    button.disabled=true;
    try{
      if(Date.now()>=due||await Notification.requestPermission()!=='granted')return unavailable();
      await navigator.serviceWorker.register('/reminders.js',{scope:'/'});
      const worker=await navigator.serviceWorker.ready;
      if(!worker.active)return unavailable();
      box.querySelector('[role=status]').textContent='';
      toggle(true);
      function check(){
        if(!enabled)return;
        if(Date.now()<due){timer=setTimeout(check,Math.min(due-Date.now(),2147483647));return;}
        toggle(false);box.hidden=true;
        if(Notification.permission==='granted'&&Date.now()<due+86400000){
          worker.active.postMessage({type:'due',path:location.pathname,end:button.dataset.tabReminder,title:button.dataset.title,name:button.closest('article').querySelector('strong').textContent});
        }
      }
      check();
    }catch{unavailable();}finally{button.disabled=false;}
  });
}

const sharing=/** @type {HTMLElement} */ (document.querySelector('[data-sharing]'));
if(sharing){
  const native=sharing.querySelector('button[data-share="native"]');
  if(typeof navigator.share==='function')native.removeAttribute('hidden');
  sharing.hidden=false;
  for(const button of sharing.querySelectorAll('button')){
    button.addEventListener('click',async()=>{
      const mode=button.dataset.share;
      const url=new URL(location.pathname,location.origin);
      url.search='?utm_source=share&utm_medium=organic_social&utm_campaign=cc_share&utm_content='+mode;
      const feedback=sharing.querySelector('span');
      const manual=sharing.querySelector('input');
      manual.hidden=true;
      feedback.textContent='';
      track('share_click',{...dimensions(),provider:'internal',destination_type:'share',cta_position:'detail_share',method:mode});
      try{
        if(mode==='native')await navigator.share({title:document.title,url:url.href});
        else{await navigator.clipboard.writeText(url.href);feedback.textContent=feedback.dataset.copied;}
      }catch(e){
        if(e?.name==='AbortError')return;
        manual.hidden=false;manual.value=url.href;manual.select();
      }
    });
  }
}
