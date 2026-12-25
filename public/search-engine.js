// Compiled into the first-party site bundle. No requests, storage or navigation.
const ccSearch=(()=>{
  const lexicon=/** @type {{aliases:Record<string,string[]>,currencies:Record<string,string[]>,intents:Record<string,Record<string,string[]>>}} */ (/*CC_SEARCH_LEXICON*/{});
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
