import {buyerTitle} from './buyer-notes.mjs';
const strings={
 en:['Share','Copy link','Copied','Top-up questions by game'],
 ko:['공유','링크 복사','복사됨','게임별 충전 전 확인할 점'],
 ja:['共有','リンクをコピー','コピーしました','ゲーム別の課金ガイド'],
 'zh-tw':['分享','複製連結','已複製','各遊戲儲值前須知'],
 'pt-br':['Compartilhar','Copiar link','Link copiado','Dúvidas sobre recargas por jogo'],
 'es-419':['Compartir','Copiar enlace','Enlace copiado','Preguntas sobre recargas por juego'],
 'es-es':['Compartir','Copiar enlace','Enlace copiado','Guías de recarga por juego'],
 ru:['Поделиться','Копировать ссылку','Скопировано','Вопросы о пополнении по играм']
};
export function shareBar(l){
 const [share,link,done]=strings[l];
 return `<div class="share-bar" data-sharing hidden><button type="button" data-share="native" hidden><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 16V3m-5 5 5-5 5 5M4 13v8h16v-8"/></svg>${share}</button><button type="button" data-share="copy"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M4 16V3h11"/></svg>${link}</button><span role="status" data-copied="${done}"></span><input readonly hidden aria-label="${link}"></div>`;
}
export function buyerIndex(l,games,escape){
 const contents=games.filter(g=>buyerTitle(l,g)).map(g=>`<a href="/${l}/games/${g.slug}/#buyer-notes">${escape(buyerTitle(l,g))}</a>`).join('');
 return contents?`<section class="buyer-index shell"><h2>${strings[l][3]}</h2><div>${contents}</div></section>`:'';
}
