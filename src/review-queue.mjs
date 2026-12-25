// Only the operator's own records and explicitly permitted JSON feeds are inputs.
const hosts={
  'kingshot':['www.centurygames.com','ks-giftcode.centurygame.com'],
  'whiteout-survival':['www.centurygames.com','wos-giftcode.centurygame.com'],
  'tiles-survive':['tilessurvive.com'],'last-war-survival':['wiki.lastwar.com','www.lastwar.com'],
  'genshin-impact':['genshin.hoyoverse.com'],'honkai-star-rail':['hsr.hoyoverse.com'],
  'zenless-zone-zero':['zenless.hoyoverse.com'],'pokemon-go':['pokemongo.com','www.pokemongo.com'],
  'fortnite':['www.fortnite.com'],'free-fire':['ff.garena.com'],'roblox-robux':['www.roblox.com'],
  'war-robots-multiplayer-battles':['warrobots.com'],'magic-the-gathering-arena':['magic.wizards.com'],
  'crimson-desert':['crimsondesert.pearlabyss.com'],
  'summoners-war':['www.withhive.com','m.withhive.com'],
  'dead-by-daylight':['deadbydaylight.com','support.deadbydaylight.com'],
  'arc-raiders':['arcraiders.com'],
  'nikke':['nikke-en.com'],
  'wuthering-waves':['wutheringwaves.kurogames.com'],
  'pubg':['www.pubgmobile.com'],
  'sword-of-justice':['www.swordofjustice.com']
};
const timestamp=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?(?:Z|[+-]\d\d:\d\d)$/.test(s)&&Number.isFinite(Date.parse(s));
export const permittedSource=(slug,url)=>{
 try{const u=new URL(url);return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&!u.search&&hosts[slug]?.includes(u.hostname)&&!/[<>"'\s]/.test(url);}
 catch{return false;}
};
const scopeOK=(scopes,pattern)=>Array.isArray(scopes)&&scopes.length<=50&&scopes.every(x=>typeof x==='string'&&pattern.test(x));
export function approved(record,now=Date.now()){
 return !!(record&&record.decision==='approved'&&record.evidence==='official-announcement'&&
    permittedSource(record.slug,record.source)&&/^[A-Za-z0-9_-]{2,64}$/.test(record.code)&&typeof record.code==='string'&&
    ['checked','global'].includes(record.scope)&&scopeOK(record.countries,/^[A-Z]{2}$/)&&scopeOK(record.servers,/^[a-zA-Z0-9 _/-]{1,36}$/)&&
    (record.scope==='global'?(!record.countries.length&&!record.servers.length):(record.countries.length||record.servers.length))&&
    [record.checkedAt,record.start,record.end].every(timestamp)&&Date.parse(record.checkedAt)<=now&&Date.parse(record.start)<Date.parse(record.end));
}
export function classify(current,decisions,now=Date.now()){
 const records=new Map();
 const push=(item,review)=>{
   if(!item||typeof item.slug!=='string'||!Object.hasOwn(hosts,item.slug)||typeof item.code!=='string'||!/^[a-z0-9_-]{2,64}$/i.test(item.code))throw Error('INVALID_RECORD');
   const key=item.slug+'|'+item.code.toUpperCase(),before=records.get(key);
   const rawEnd=item.expiresAt||item.end,valid=approved(item,now);
   if(review&&item.decision==='approved'&&!valid)throw Error('REVIEW_EVIDENCE_REQUIRED');
   if(review&&!['approved','rejected','hold'].includes(item.decision))throw Error('INVALID_DECISION');
   if(before&&review&&before.review)throw Error('DUPLICATE_DECISION');
   const status=item.decision==='rejected'&&review?'rejected':timestamp(rawEnd)&&Date.parse(rawEnd)<=now?'expired':
     review&&valid?(now<Date.parse(item.start)?'scheduled':'active'):'unconfirmed';
   const row={key,slug:item.slug,code:item.code,status,review,observations:(before?.observations||0)+1,
     end:timestamp(rawEnd)?rawEnd:null,lastCheck:timestamp(item.checkedAt)?item.checkedAt:null,
     source:permittedSource(item.slug,item.source)?item.source:null};
   if(before&&!review&&before.status!==row.status){row.status='unconfirmed';row.end=null;}
   records.set(key,row);
 };
 for(const r of current)push(r,false);
 for(const r of decisions)push(r,true);
 return [...records.values()];
}

export function routeReport({category,locale}){
 const queue=({code:'coupon_review',bug:'site_team',correction:'editorial',request:'editorial',order:'merchant_support'})[category];
 if(typeof queue!=='string'||!['ko','en','ja','zh-tw','es-419','es-es','pt-br','ru'].includes(locale))throw Error('BAD_REPORT');
 return {queue,locale,send:false};
}
export function messages(items,locale,seen=[]){
 const labels={ko:['새 게임','공략 발행','이벤트 변경'],en:['New game','Guide published','Event update'],ja:['新作','攻略公開','イベント更新'],'zh-tw':['新遊戲','攻略發布','活動更新'],'es-419':['Juego nuevo','Guía nueva','Cambio de evento'],'es-es':['Nuevo juego','Nueva guía','Evento actualizado'],'pt-br':['Novo jogo','Novo guia','Evento atualizado'],ru:['Новая игра','Новый гайд','Изменения события']};
 const ids=new Set(seen),out=[];
 for(const item of items){
   if(!item.subscribed)continue;
   const i=['new_game','guide','event_update'].indexOf(item.kind);
   if(i<0||!Object.hasOwn(labels,locale)||!/^[a-z0-9-]+$/.test(item.slug)||!/^[0-9-]{10}$/.test(item.version))throw Error('BAD_ALERT');
   const key=[locale,item.kind,item.slug,item.version].join('|');
   if(ids.has(key))continue;
   ids.add(key);
   out.push({key,locale,message:labels[locale][i]+' · '+item.slug,send:false,url:'https://couponcountdown.com/'+locale+'/games/'+item.slug+'/?utm_source=discord&utm_medium=community&utm_campaign='+item.kind});
 }
 return out;
}
