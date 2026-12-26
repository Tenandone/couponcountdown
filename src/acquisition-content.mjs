import {localeOrder,locales} from './locales.mjs';
import {intentTitle} from './product-intent.mjs';
const principles={
 en:['How we check listings','TEN runs Coupon Countdown independently of game publishers. A shop listing identifies a product. It does not establish publisher approval or availability for your account.','We compare publisher rules with shop listings, date our source checks and revise or withdraw claims when conditions change. To flag an error, send the page and region without account IDs or receipts.','Unauthorized top-ups can lead to permanent suspension. Check the seller with Evony before paying.'],
 ko:['상품을 확인하는 방법','TEN이 운영하는 쿠폰카운트다운은 게임사와 독립된 정보 사이트입니다. 상품이 등록돼 있어도 게임사 승인이나 내 계정의 구매 가능 여부는 별도로 확인해야 합니다.','게임사 정책과 판매처 안내를 대조하고 출처 확인일을 표시합니다. 조건 변경을 확인하면 안내를 고치거나 내립니다. 오류 신고에는 계정 번호와 영수증을 제외하고 페이지와 지역만 알려 주세요.','미승인 충전은 영구 정지 사유가 될 수 있습니다. 결제 전 에보니에 판매처 승인을 확인하세요.'],
 ja:['掲載内容の確認方法','TEN が運営する Coupon Countdown はゲーム会社から独立した情報サイトです。商品が掲載されていても、運営元の承認やお客様のアカウントでの購入可否は別途ご確認ください。','公式規約と販売ページを照合し、出典の確認日を記載します。条件の変更を確認次第、訂正または掲載を取り下げます。誤りの報告にはページと地域だけをお知らせください。ID や領収書は不要です。','無許可のチャージは永久停止の対象になり得ます。購入前に Evony に販売店の承認状況を確認してください。'],
 'zh-tw':['我們如何查核商品','TEN 獨立營運 Coupon Countdown，與遊戲發行商無隸屬關係。商品上架不代表原廠授權或您的帳號一定可以購買。','我們比對遊戲官方規範與商店說明，標記查核日期。確認條件異動後便更正或撤下相關資訊。回報錯誤時只需提供頁面和地區，請勿附上帳號或收據。','未經授權的儲值可能導致永久停權。付款前請先向 Evony 確認商家是否獲授權。'],
 'es-419':['Cómo verificamos los productos','TEN gestiona Coupon Countdown de forma independiente de los editores. Que una tienda publique una oferta no garantiza su autorización ni que esté disponible para tu cuenta.','Contrastamos las reglas del juego con la tienda y fechamos las consultas. Si cambian las condiciones, corregimos o retiramos la información. Para reportar errores, comparte la página y la región, sin identificadores ni recibos.','Una recarga sin autorización puede causar una suspensión permanente. Consulta a Evony antes de pagar.'],
 'es-es':['Cómo revisamos las ofertas','TEN gestiona Coupon Countdown con independencia de los editores. Que un producto figure en la tienda no garantiza que esté autorizado ni que sea compatible con tu cuenta.','Contrastamos las normas del juego con las condiciones de la tienda. Indicamos la fecha de consulta y corregimos o retiramos los datos obsoletos. Para avisar de un error, envía la página y la región. Omite identificadores y justificantes.','Una recarga no autorizada puede provocar un bloqueo permanente. Confirma con Evony si admite al vendedor.'],
 'pt-br':['Como conferimos as ofertas','O site Coupon Countdown é administrado por TEN de forma independente das publicadoras. Um anúncio não garante autorização nem disponibilidade para sua conta.','Comparamos as regras oficiais com as condições da loja e indicamos a data da consulta. Corrigimos ou retiramos informações desatualizadas. Para informar erros, envie apenas página e região, sem IDs ou recibos.','Recargas sem autorização podem causar banimento permanente. Consulte a Evony sobre a loja antes de pagar.'],
 ru:['Как мы проверяем товары','TEN ведёт Coupon Countdown независимо от издателей игр. Наличие товара в магазине не гарантирует одобрения издателем или доступности для вашей учётной записи.','Сверяем правила игры с условиями продавца и указываем дату проверки. При изменениях исправляем или снимаем сведения. Чтобы сообщить об ошибке, укажите страницу и регион без данных аккаунта и чеков.','За пополнение без разрешения возможна бессрочная блокировка. До оплаты уточните у Evony статус продавца.']
};
export function standards(l){
 const [heading,who,how]=principles[l];
 return `<h2>${heading}</h2><p>${who.replace('Coupon Countdown','<a lang="en" href="/">Coupon Countdown</a>').replace('쿠폰카운트다운','<a href="/">쿠폰카운트다운</a>')}</p><p>${how}</p><p><a href="/${l}/privacy/">${locales[l].privacy}</a></p>`;
}
export function sellerWarning(l,g){
 if(g.slug!=='evony-the-kings-return')return '';
 return `<aside class="sources-panel"><p>${principles[l][3]} <a href="https://liveops.evony.com/knowledge/top-games-fighting-cheating-in-evony/" rel="noopener noreferrer">Evony ↗</a></p></aside>`;
}
export function readingList(l,games,heading,esc){
 const links=games.filter(g=>intentTitle(l,g)).map(g=>`<a href="/${l}/games/${g.slug}/#product-intent">${esc(intentTitle(l,g))}</a>`);
 return `<section class="buyer-index shell"><h2>${esc(heading)}</h2><div>${links.join('')}</div></section>`;
}
export function globalRoutes(){
 const routes=localeOrder.map(l=>`<a href="/${l}/top-up/" lang="${locales[l].tag}">${locales[l].label} · ${locales[l].topups}</a>`);
 return `<section class="buyer-index shell"><h2>Top-up guides by language</h2><p>Your game server and billing region can differ from your display language. Check the country on the account first. A US gift card and a Japan gift card for the same platform can have different redemption rules.</p><div>${routes.join('')}</div></section>`;
}
export function englishRoutes(){
 return '<section class="buyer-index shell"><h2>Which purchase fits your account?</h2><div><a href="/en/games/genshin-impact/#buyer-notes">Genesis Crystals and the Welkin daily login</a><a href="/en/games/kingshot/#buyer-notes">Kingshot packs and event credit</a><a href="/en/games/nikke/#buyer-notes">NIKKE server and player ID</a><a href="/en/games/wuthering-waves/#buyer-notes">Lunites and the Lunite Subscription</a></div></section>';
}
