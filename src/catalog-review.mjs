import policy from '../data/offers.json' with {type:'json'};
const es=['Idiomas del catálogo, sin confirmar ventas','Sin coincidencia en el catálogo consultado','Verifica en el juego el servidor, la cuenta y si se incluye el bono de primera recarga.','Comprueba la moneda y el país de la tienda de la cuenta. Una tarjeta no es una recarga directa.','Comprueba la plataforma, la edición y las regiones de activación. Una expansión puede requerir el juego base.'];
const notes={
 en:['Catalog languages, sales unconfirmed','No match in the catalog checked','Check the server and account in the game. Count a first-purchase bonus only if your account still qualifies.','Match the card currency and country to your account store. A gift card is not a direct top-up.','Match the activation platform, edition and region. Expansions may require the base game.'],
 ko:['상품 목록에 표시된 언어 · 판매 여부 미확인','확인한 상품 목록에 일치 항목 없음','게임에서 서버와 계정을 먼저 확인하세요. 첫 충전 보너스는 해당 계정이 받을 수 있는 경우에만 수량에 포함하세요.','계정 스토어의 국가와 통화가 카드의 사용 지역 및 통화와 일치하는지 확인하세요. 기프트 카드는 게임 계정에 직접 충전되지 않습니다.','등록 플랫폼, 에디션과 활성화 가능 지역을 확인하세요. 확장팩은 기본 게임을 보유해야 사용할 수 있습니다.'],
 ja:['一覧の掲載言語・販売可否は未確認','確認した一覧に一致する項目なし','ゲーム内のサーバーとアカウントを確認してください。初回特典はそのアカウントが対象の場合のみ加算します。','カードとストアの国・通貨を照合してください。ギフトカードはゲームへの直接チャージではありません。','登録先のプラットフォーム・エディション・有効化地域を確認してください。追加コンテンツには本編が必要な場合があります。'],
 'zh-tw':['目錄所列語言，尚未確認能否購買','查閱的目錄中找不到相符項目','請在遊戲內核對伺服器與帳號。僅在帳號仍符合首儲資格時才計入首儲獎勵。','請核對帳號商店的國家與幣別是否符合禮物卡使用地區和幣別。禮物卡並非直接儲值到遊戲帳號。','請確認啟用平台、版本及啟用地區。部分擴充內容需先擁有主遊戲。'],
 'es-es':es,'es-419':es,
 'pt-br':['Idiomas do catálogo, venda não confirmada','Sem correspondência no catálogo consultado','Confira a conta e o servidor no jogo. Só inclua o bônus da primeira recarga se a conta ainda for elegível.','Confira o país e a moeda da loja da conta. O cartão-presente não é uma recarga direta.','Confira a plataforma, a edição e as regiões de ativação. Uma expansão pode exigir o jogo base.'],
 ru:['Языки каталога, продажа не подтверждена','Совпадений в проверенном каталоге нет','Сверьте сервер и аккаунт в игре. Учитывайте бонус первого пополнения только при наличии права на него.','Проверьте страну и валюту магазина аккаунта. Подарочная карта не пополняет игру напрямую.','Проверьте платформу, издание и регион активации. Для дополнения может понадобиться основная игра.']
};
export function reviewDetails(l,g){
 const row=policy.products[g.slug],t=notes[l];
 if(row?.state!=='review')return '';
 const tags=(row.indexLanguages||'').split('|').filter(k=>policy.publicDiscovery.languages.includes(k));
 const lang=new Intl.DisplayNames([l],{type:'language'});
 const list=tags.length?t[0]+' · '+tags.map(k=>lang.of(k)).join(' / '):t[1];
 return `<p>${t[g.category==='top-up'?2:g.category==='game-key'?4:3]}</p><p class="byline">LootBar · ${policy.publicDiscovery.checkedAt} · ${list}</p>`;
}
