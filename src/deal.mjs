import {offerFor} from './offers.mjs';
import {compareQuotes} from '../scripts/check-quotes.mjs';
import {locales,localeOrder} from './locales.mjs';
import book from '../data/deals.json' with {type:'json'};
import policy from '../data/offers.json' with {type:'json'};

const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const labels={
 ko:['패키지 확인','발급사와 계정 조건','현지 통화는 참고용입니다. 이 지역의 판매 여부와 결제 금액은 확인되지 않았습니다. 판매처에서 결제 수단과 수수료를 포함한 총액을 확인하세요.','이 상품은 선택한 지역에서 제외됩니다.','상품 확인','코드 복사','복사됨','포함 금액','유효 기한','수량','카드','전자지갑','은행','통신사','상품권','일반','신규','복귀','할인액','세금·수수료 포함','참고 통화'],
 en:['Pack details','Issuer and account rules','The currency is a local reference. Availability and prices for this market are unconfirmed. Check the payment method and total with fees at the store.','This market is excluded for this product.','Listing checked','Copy code','Copied','Total','Valid until','Quantity','Card','Wallet','Bank','Carrier','Voucher','Standard','New','Returning','Discount','Tax and fees included','Reference currency'],
 ja:['パックの確認','発行元とアカウントの条件','現地通貨は参考情報です。この地域での販売可否と金額は未確認です。販売元で支払い方法と手数料を含む総額を確認してください。','この商品は選択した地域では対象外です。','商品確認日','コードをコピー','コピー済み','合計','有効期限','数量','カード','電子ウォレット','銀行','キャリア決済','商品券','通常','新規','復帰','割引額','税・手数料込み','参考通貨'],
 'zh-tw':['禮包詳情','發行商與帳號條件','當地貨幣僅供參考。此地區的供應與價格尚未確認，請在商店確認付款方式及含手續費的總額。','此商品不適用於所選地區。','商品查核','複製代碼','已複製','總額','有效期限','數量','卡片','電子錢包','銀行','電信代收','禮券','一般','新用戶','回歸','折扣金額','含稅及手續費','參考貨幣'],
 'es-419':['Detalles del paquete','Emisor y requisitos de la cuenta','La moneda local es orientativa. No se han confirmado el precio ni la disponibilidad en esta región. Revisa los medios de pago y el total con cargos en la tienda.','El producto excluye esta región.','Ficha revisada','Copiar código','Copiado','Total','Válido hasta','Cantidad','Tarjeta','Billetera digital','Banco','Operadora','Cupón','Estándar','Nuevo','De regreso','Descuento','Incluye impuestos y cargos','Moneda de referencia'],
 'es-es':['Detalles del lote','Emisor y requisitos de la cuenta','La divisa local es orientativa. El precio y la disponibilidad en esta región están sin confirmar. Comprueba el método de pago y el importe total con comisiones en la tienda.','La región elegida queda excluida.','Ficha comprobada','Copiar código','Copiado','Importe','Válido hasta','Cantidad','Tarjeta','Monedero','Banco','Operador','Vale','Estándar','Nuevo','Reincorporado','Descuento','Impuestos y comisiones incluidos','Divisa de referencia'],
 'pt-br':['Detalhes do pacote','Emissor e requisitos da conta','A moeda local é uma referência. Preço e disponibilidade na região não foram confirmados. Confira a forma de pagamento e o total com taxas na loja.','Este produto não inclui a região selecionada.','Oferta consultada','Copiar código','Copiado','Total','Válido até','Quantidade','Cartão','Carteira digital','Banco','Operadora','Vale','Padrão','Novo','Retorno','Desconto','Inclui taxas e impostos','Moeda de referência'],
 ru:['Состав набора','Условия эмитента и регион аккаунта','Местная валюта указана для справки. Цена и доступность в этом регионе не подтверждены. Проверьте способ оплаты и сумму с комиссиями в магазине.','Этот товар недоступен в выбранном регионе.','Проверка карточки','Скопировать код','Скопировано','Итого','Действует до','Количество','Карта','Кошелёк','Банк','Оператор','Ваучер','Обычный','Новый','Вернувшийся','Скидка','С учётом налогов и комиссий','Местная валюта']
};
// Separate the issuer's redemption or conduct rule from the seller's fulfillment status.
const notes={
 apple:'Apple 기프트 카드는 구입한 국가나 지역의 스토어에서만 등록하세요.|Redeem an Apple gift card in the storefront of the country or region where it was purchased.|Appleギフトカードは購入した国や地域のストアでのみ利用できます。|Apple 禮品卡只能在購買地區的商店兌換。|Canjea la tarjeta de Apple en la tienda del país o región de compra.|Canjea la tarjeta de Apple en la tienda del país o la región de compra.|Resgate o cartão da Apple na loja do país ou região de compra.|Активируйте карту Apple в магазине страны или региона покупки.',
 google:'Google Play 계정 국가와 카드 구매 국가·통화를 맞추세요.|Match the Google Play country on your account to the country and currency of the card.|Google Playのアカウントの国とカードの購入国・通貨を確認してください。|請核對 Google Play 帳號地區與卡片購買國家及幣別。|Verifica que el país de Google Play coincida con el de la tarjeta y revisa su moneda.|Comprueba el país de Google Play y el país y la divisa de la tarjeta.|Confira o país da conta Google Play, o país de compra e a moeda do cartão.|Сверьте страну аккаунта Google Play со страной и валютой покупки карты.',
 sony:'PlayStation 계정과 바우처 지역이 같아야 합니다. 계정 지역은 바꿀 수 없습니다.|A PlayStation voucher must match your account region. You cannot change that region.|PlayStationのコードはアカウントと同じ地域用が必要です。地域は変更できません。|PlayStation 兌換券須與帳號地區一致，帳號地區無法變更。|El cupón debe ser de la región de tu cuenta de PlayStation. La región no se puede cambiar.|El código debe coincidir con la región de la cuenta de PlayStation, que no se puede cambiar.|O voucher precisa corresponder à região da conta PlayStation. A região não pode ser alterada.|Регион ваучера и аккаунта PlayStation должен совпадать. Регион аккаунта изменить нельзя.',
 switch:'Nintendo eShop의 통화와 카드 표시 통화를 대조하세요. 다른 지역용 카드로 교체할 수 없습니다.|Check the currency on the card against your Nintendo eShop currency. Cards cannot be exchanged for another region.|ニンテンドーeショップとカードの通貨を確認してください。別の地域のカードには交換できません。|核對 Nintendo eShop 與點數卡的幣別，卡片無法換成其他地區版本。|Compara la moneda con la de Nintendo eShop. La tarjeta no se cambia por otra región.|Comprueba la divisa de Nintendo eShop. La tarjeta no se puede cambiar por la de otra región.|Confira a moeda da Nintendo eShop. Não há troca por cartões de outra região.|Сверьте валюту карты и Nintendo eShop. Обменять карту на другую региональную версию нельзя.',
 roblox:'Roblox 기프트 카드는 브라우저에서 등록하세요. 금액은 계정 통화로 자동 환산됩니다.|Use a browser to redeem a Roblox gift card. Its value converts to your account currency.|ブラウザでRobloxギフトカードを引き換えるとアカウントの通貨に換算されます。|請用瀏覽器兌換 Roblox 禮品卡，金額會換算成帳號的當地貨幣。|Canjea la tarjeta de Roblox en el navegador. El saldo se convierte a la moneda de la cuenta.|Canjea la tarjeta de Roblox en el navegador. El importe se convierte a la divisa de la cuenta.|Resgate o cartão do Roblox pelo navegador. O saldo é convertido para a moeda da conta.|Активируйте карту Roblox в браузере. Сумма будет пересчитана в валюту аккаунта.',
 netflix:'Netflix 청구 통화와 카드 통화가 같아야 합니다.|The card currency must match your Netflix billing currency.|Netflixの請求通貨とカードの通貨が一致している必要があります。|卡片幣別須與 Netflix 帳單一致。|La moneda de la tarjeta debe coincidir con la de tu factura de Netflix.|La divisa de la tarjeta debe coincidir con la de tu factura de Netflix.|A moeda do cartão deve ser a mesma da fatura da Netflix.|Валюта карты должна совпадать с валютой счёта Netflix.',
 xbox:'Microsoft 계정 잔액은 지역을 바꿔도 이전되지 않습니다. 기존 지역의 이용권 조건도 확인하세요.|Microsoft account funds do not transfer between regions. Check your subscription terms before moving.|Microsoftの残高は別の地域に移せません。契約条件も確認してください。|Microsoft 帳戶餘額無法跨區轉移，請確認訂閱條件。|El saldo de Microsoft no se transfiere entre regiones. Revisa tu suscripción.|El saldo de Microsoft no se transfiere entre regiones. Revisa tu suscripción.|O saldo da Microsoft não é transferido entre regiões. Confira sua assinatura.|Средства Microsoft не переносятся между регионами. Проверьте условия подписки.',
 steam:'이사 후 Steam 상점 국가를 바꾸려면 새 국가의 결제 수단으로 구매할 때 설정을 확인하세요.|After a move, check your Steam store country when using a local payment method in your new country.|引っ越した場合は新しい国の決済方法を使う際にSteamのストア国を確認してください。|搬家後，使用當地付款方式時請核對 Steam 商店國家。|Si te mudaste, revisa el país de la tienda de Steam al usar un medio de pago local.|Tras una mudanza, comprueba el país de la tienda de Steam al pagar con un método local.|Após uma mudança, confira o país da loja Steam ao usar um pagamento local.|После переезда проверьте страну магазина Steam при оплате местным способом.',
 supercell:'Supercell은 외부 판매자를 통한 보석 구매 시 재화 회수와 계정 제재를 경고합니다. 공식 상점을 이용하세요.|Supercell warns that third-party gem purchases can lead to removal of currency or account penalties. Use the official store.|Supercellは第三者からの購入に対し通貨の回収やアカウント制裁を警告しています。公式ストアをご利用ください。|Supercell 警告，透過第三方購買寶石可能導致回收或帳號處分，請使用官方商店。|Supercell advierte que comprar gemas a terceros puede causar retiros de saldo o sanciones. Usa la tienda oficial.|Supercell advierte del riesgo de perder gemas o recibir sanciones por compras a terceros. Usa la tienda oficial.|A Supercell alerta que compras de terceiros podem resultar em remoção de gemas ou punições. Use a loja oficial.|Supercell предупреждает о списании валюты и санкциях за покупки у посредников. Используйте официальный магазин.',
 freefire:'무료·특가 다이아몬드 광고를 주의하세요. Garena 계정 비밀번호를 공유하지 마세요.|Beware of free or cheap diamond offers. Keep your Garena password private.|無料・格安ダイヤの誘いに注意し、Garenaのパスワードは共有しないでください。|小心免費或低價鑽石廣告，切勿提供 Garena 密碼。|Desconfía de ofertas de diamantes gratis o baratos. No compartas tu contraseña de Garena.|Desconfía de ofertas de diamantes gratis o rebajados. No compartas tu contraseña de Garena.|Desconfie de diamantes grátis ou baratos. Não compartilhe sua senha da Garena.|Остерегайтесь бесплатных и дешёвых алмазов. Никому не сообщайте пароль Garena.',
 pubg:'PUBG MOBILE은 UC 대리 구매를 허용하지 않으며 비공식 구매 시 계정을 제재할 수 있습니다. 공식 경로만 이용하세요.|PUBG MOBILE prohibits intermediary UC purchases. Unofficial purchases may lead to account penalties. Use official channels only.|PUBG MOBILEではUCの代理購入は禁止されています。非公式購入は制裁の対象です。公式ルートのみをご利用ください。|PUBG MOBILE 禁止代購 UC，非官方交易可能導致帳號處分。請只用官方管道。|PUBG MOBILE prohíbe la compra de UC mediante intermediarios. Las compras no oficiales pueden provocar sanciones. Usa solo canales oficiales.|PUBG MOBILE prohíbe comprar UC a través de intermediarios. Puede sancionar las compras no oficiales. Utiliza solo canales oficiales.|O PUBG MOBILE proíbe a compra de UC por intermediários. Compras não oficiais podem gerar punições. Use apenas canais oficiais.|PUBG MOBILE запрещает покупку UC через посредников. За неофициальные покупки возможны санкции. Пользуйтесь только официальными каналами.',
 hoyo:'판매처의 승인 여부가 불분명하면 결제 전에 HoYoverse 고객센터에 판매처 주소를 보내 확인하세요.|If in doubt, ask HoYoverse support to verify the seller’s URL before paying.|決済前に販売元のURLをHoYoverseサポートに伝え、認定先か確認してください。|付款前可向 HoYoverse 客服提供商店網址，確認是否為授權管道。|Si tienes dudas, pide a soporte de HoYoverse que confirme la URL de la tienda antes de pagar.|Si tienes dudas, envía la dirección de la tienda a asistencia de HoYoverse antes de pagar.|Se tiver dúvidas, confirme a URL da loja com o suporte da HoYoverse antes de pagar.|Перед оплатой уточните в поддержке HoYoverse по адресу магазина, авторизован ли продавец.',
 waves:'명조 SEA 서버는 2025년 4월 29일 공지에서 Midasbuy만 승인 대상으로 안내했습니다. 지금도 게임 내 승인 경로를 먼저 확인하세요.|The SEA notice of 29 April 2025 named only Midasbuy. Confirm the current authorized payment route in game.|2025年4月29日のSEA告知ではMidasbuyのみが認定先でした。最新の公式決済方法をゲーム内で確認してください。|2025 年 4 月 29 日東南亞服公告只列出 Midasbuy。請在遊戲內確認現行授權管道。|El aviso para SEA del 29 de abril de 2025 solo mencionó a Midasbuy. Confirma el canal autorizado actual en el juego.|El aviso de SEA del 29 de abril de 2025 solo citaba a Midasbuy. Comprueba los canales autorizados en el juego.|O aviso de SEA de 29 de abril de 2025 citou apenas a Midasbuy. Confira o canal autorizado atual no jogo.|В сообщении для SEA от 29 апреля 2025 года указан только Midasbuy. Проверьте актуальные способы оплаты в игре.',
 lastwar:'공식 상점의 Gold Brick은 게임 내 교환용입니다. 부족하면 일부만 차감되지 않으므로 전체 필요 수량을 확인하세요.|Gold Bricks are exchanged in game. If the balance falls short, no partial amount is deducted. Check the full cost.|Gold Brickはゲーム内交換用です。残高不足では一部だけ引かれないので必要総数を確認してください。|Gold Brick 供遊戲內兌換，餘額不足不會部分扣款，請確認總需求。|Gold Brick se canjea dentro del juego. Si el saldo no alcanza, no se descuenta una parte. Revisa el total.|Gold Brick se canjea en el juego. No se hace un cargo parcial si falta saldo. Comprueba el total.|Gold Brick é usado no jogo. Sem saldo suficiente não há débito parcial. Confira o total.|Gold Brick обменивается в игре. При недостатке средств частичного списания нет. Проверьте полную стоимость.'
};

const packages={
 'genshin-impact':'창세의 결정 수량과 첫 충전 보너스를 따로 확인하세요.|Separate the Genesis Crystal base amount from any first top-up bonus.|創世結晶の基本数と初回ボーナスを分けて確認しましょう。|請分開核對創世結晶數量及首儲加成。|Distingue los Cristales Génesis base de cualquier bono de primera recarga.|Separa los Cristales génesis del posible bono de primera recarga.|Separe os Cristais Gênesis básicos do possível bônus da primeira recarga.|Отделите основное количество Кристаллов Сотворения от бонуса первого пополнения.',
 'honkai-star-rail':'꿈의 파편 즉시 지급량과 일일 보상형 패스의 총량을 구별하세요.|Compare immediate Oneiric Shards separately from pass rewards collected daily.|往日の夢華の即時付与と毎日受け取るパス特典を区別しましょう。|請區分立即取得的古老夢華及通行證每日獎勵。|Distingue los fragmentos oníricos de entrega inmediata de los premios diarios del pase.|Distingue los fragmentos oníricos inmediatos de las recompensas diarias del pase.|Separe os Fragmentos Oníricos imediatos das recompensas diárias do passe.|Не путайте получаемые сразу Сущности древних снов и ежедневные награды пропуска.',
 'zenless-zone-zero':'모노크롬과 월간 이용권을 구분하고 수령 계정을 확인하세요.|Check the receiving account and distinguish Monochromes from a monthly pass.|対象アカウントを確認し、モノクロームと月間パスを区別しましょう。|確認收取帳號並區分單色菲林與月卡。|Verifica la cuenta y distingue los monocromos del pase mensual.|Comprueba la cuenta y distingue los monocromos del pase mensual.|Confira a conta e diferencie Monocromos do passe mensal.|Проверьте аккаунт и отличайте монохромы от ежемесячной подписки.',
 'last-war-survival':'프로필의 서버와 기지 이름이 맞는지 확인하세요.|Match your server and base name to your profile.|プロフィールのサーバーと基地名を照合してください。|核對個人資料中的伺服器和基地名稱。|Revisa el servidor y el nombre de la base de tu perfil.|Comprueba tu servidor y el nombre de la base en el perfil.|Confira o servidor e o nome da base no perfil.|Сверьте сервер и название базы в профиле.',
 pubg:'한국·일본·베트남·대만 서버는 이 상품에서 제외됩니다.|This listing excludes KR, JP, VN and TW servers.|韓国・日本・ベトナム・台湾サーバーは対象外です。|此商品不適用於韓國、日本、越南及台灣伺服器。|Se excluyen los servidores de Corea, Japón, Vietnam y Taiwán.|Quedan excluidos los servidores de Corea, Japón, Vietnam y Taiwán.|Os servidores da Coreia, Japão, Vietnã e Taiwan ficam de fora.|Серверы Кореи, Японии, Вьетнама и Тайваня исключены.',
 nikke:'쥬얼 수량과 월간 패스의 매일 접속 조건을 구별하세요.|Compare the gem count with any daily login requirements on the monthly pass.|ジュエル数と月間パスのログイン条件を確認しましょう。|比較珠寶數量與月票的每日登入條件。|Comprueba la cantidad de gemas y los requisitos diarios del pase mensual.|Revisa la cantidad de gemas y los requisitos de acceso diario del pase mensual.|Confira a quantidade de gemas e as exigências de acesso diário do passe.|Сравните количество самоцветов и требования ежедневного входа для пропуска.',
 'tiles-survive':'영구 효과와 일정 기간만 유지되는 혜택을 구분하고 거점 서버를 확인하세요.|Check your base server and whether the benefit is permanent or time-limited.|拠点のサーバーと特典の有効期間を確認してください。|核對基地伺服器並確認權益是永久還是限時。|Revisa el servidor de tu base y si el beneficio es permanente o temporal.|Comprueba el servidor de la base y si la ventaja es permanente o temporal.|Confira o servidor da base e se o benefício é permanente ou temporário.|Уточните сервер базы и срок действия бонусов.',
 'wuthering-waves':'게임의 서버와 UID가 모두 일치하는지 확인하세요.|Check both the in-game server and UID.|ゲーム内サーバーとUIDを確認してください。|請核對遊戲內伺服器及 UID。|Verifica el servidor y el UID del juego.|Comprueba el servidor y el UID del juego.|Confira o servidor e o UID do jogo.|Сверьте сервер и UID в игре.',
 'gossip-harbor-merge-story':'에너지와 보석은 단위가 다릅니다. 같은 종류와 수량끼리 비교하세요.|Energy and gems use different units. Compare like quantities of the same item.|エネルギーと宝石は異なる単位です。同じ種類と数量で比較しましょう。|能量和寶石單位不同，請比較相同品項及數量。|La energía y las gemas se miden distinto. Compara el mismo artículo y cantidad.|La energía y las gemas tienen unidades distintas. Compara siempre la misma cantidad del mismo artículo.|Energia e gemas têm unidades diferentes. Compare o mesmo item na mesma quantidade.|Энергия и самоцветы различаются. Сравнивайте одинаковые товары в равном количестве.',
 'sword-of-justice':'한정 재화와 일반 재화의 사용 기한·교환 대상을 확인하세요.|Check expiry and eligible items for limited versus regular currency.|期間限定通貨と通常通貨の有効期限と交換対象を確認しましょう。|確認限時貨幣和一般貨幣的效期與兌換項目。|Comprueba la vigencia y los usos de la moneda temporal y la normal.|Revisa la caducidad y los usos de la moneda temporal y la normal.|Confira a validade e os usos das moedas temporária e comum.|Сверьте сроки и доступные товары для временной и обычной валюты.',
 taka:'선물용 코인 수량과 충전할 계정을 확인하세요.|Check the recipient account and the number of gift coins.|ギフト用コインの枚数と受取アカウントを確認してください。|核對收取帳號與送禮用代幣數量。|Verifica la cuenta y la cantidad de monedas para regalos.|Comprueba la cuenta y las monedas para regalos.|Confira a conta e a quantidade de moedas para presentes.|Проверьте аккаунт и количество монет для подарков.'
};
const languages=['ko','en','ja','zh-tw','es-419','es-es','pt-br','ru'];
const local=(s,l)=>s.split('|')[languages.indexOf(l)];
const iso=t=>typeof t==='string'&&/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(t)&&Number.isFinite(Date.parse(t))&&new Date(t).toISOString().slice(0,19)===t.slice(0,19);
function date(l,s,withTime=false){
 /** @type {Intl.DateTimeFormatOptions} */
 const format={dateStyle:'medium',timeZone:'UTC'};
 if(withTime)format.timeStyle='short';
 return esc(new Intl.DateTimeFormat(locales[l].tag,format).format(new Date(s)))+(withTime?' UTC':'');
}
function validQuote(q,now,promo){
 if(!Number.isFinite(now)||!q||!q.pair||q.approvedForDisplay!==true||!iso(q.reviewedAt)||Object.keys(q).length!==4)return false;
 const b=q.pair.lootbar;
 if(!b||typeof b.country!=='string'||book.countryReferences[b.country]!==b.currency||/[0-9]{9,}/.test(b.sku)||
   !['pack','credits'].includes(b.unit)||['pubg','wuthering-waves'].includes(b.slug))return false;
 const current=offerFor(b.slug,b.country,now);
 if(!current.enabled||q.source!==current.source||Date.parse(q.reviewedAt)>now||
   Date.parse(q.reviewedAt)<Math.max(Date.parse(b.capturedAt),Date.parse(q.pair.official?.capturedAt))||
   [current.externalUntil,current.promotionExpiresAt].some(end=>end!=null&&!(Date.parse(b.validUntil)<=Date.parse(end))))return false;
 if(b.code&&!(promo?.show===true&&promo.status==='verified'&&promo.name==='luckup'))return false;
 try{
   const comparison=compareQuotes(q.pair,now);
   const a=q.pair.official;
   // A coupon's nominal value is not a saving when taxes and fees erase it.
   if(b.code&&comparison.differenceMicros<=0)return false;
   if(Date.parse(a.validUntil)<Date.parse(b.validUntil))return false;
   const digits=new Intl.NumberFormat('en',{style:'currency',currency:b.currency}).resolvedOptions().maximumFractionDigits;
   return [a,b].every(row=>['priceMicros','taxMicros','feeMicros','discountMicros','payableMicros']
     .every(k=>row[k]<=1000000000000000&&row[k]%(10**(6-digits))===0));
 }catch{return false}
}
export function checkedQuotes(records=book.verifiedQuotes,now=Date.now(),promo=policy.promoCode){
 if(!Array.isArray(records)||records.some(q=>!validQuote(q,now,promo)))throw Error('invalid-deal-evidence');
 const keys=records.map(q=>JSON.stringify([q.pair.lootbar.slug,q.pair.lootbar.country]));
 if(new Set(keys).size!==keys.length)throw Error('conflicting-deal-evidence');
 return records.map(q=>q.pair.lootbar);
}
const savingsLabels=['총액 기준 절감','Net savings','総額の節約','總額節省','Ahorro neto','Ahorro neto','Economia líquida','Экономия с учётом сборов'];
function parts(l,b){
 const t=labels[l],amount=n=>esc(new Intl.NumberFormat(locales[l].tag,{style:'currency',currency:b.currency,currencyDisplay:'code'}).format(n/1000000));
 const method=t[10+['card','wallet','bank','carrier','voucher'].indexOf(b.payment)];
 const group=t[15+['standard','new','returning'].indexOf(b.audience)];
 const units=local(b.unit==='pack'?'팩|packs|パック|包|paquetes|lotes|pacotes|наб.':'크레딧|credits|クレジット|點|créditos|créditos|créditos|кред.',l);
 return {t,amount,method,group,units};
}
// The home page must match the active account market and enabled CTA before revealing a row.
export function cardBenefits(l,slug,now=Date.now(),records=book.verifiedQuotes,promo=policy.promoCode){
 if(!localeOrder.includes(l)||!records?.length)return '';
 try{
  const quotes=checkedQuotes(records,now,promo);
  return records.map((q,i)=>{
   const b=quotes[i];
   if(b.slug!==slug)return '';
   const saving=q.pair.official.payableMicros-b.payableMicros;
   if(saving<=0)return '';
   const {t,amount,method,group,units}=parts(l,b);
   const label=savingsLabels[languages.indexOf(l)];
   const terms=[b.sku,b.quantity+' '+units,b.server,method,group,b.code].filter(Boolean).map(esc).join(' · ');
   return '<span hidden data-verified-market="'+b.country+'" data-end="'+b.validUntil+'" data-start="'+q.reviewedAt+'">'+
     '<strong>'+b.country+' · '+label+' '+amount(saving)+'</strong> '+terms+' · '+t[8]+' '+date(l,b.validUntil,true)+'</span>';
  }).join('');
 }catch{return '';}
}
function quote(l,b){
 const {t,amount,method,group,units}=parts(l,b);
 const code=b.code?'<p>'+t[18]+' '+amount(b.discountMicros)+' · <code>'+esc(b.code)+'</code> <button type="button" data-deal-copy="'+esc(b.code)+'" data-copied="'+t[6]+'">'+t[5]+'</button></p>':'';
 return '<div hidden data-deal-offer data-country="'+b.country+'" data-until="'+b.validUntil+'"><p>'+esc(b.sku)+' · '+esc(b.server)+' · '+t[9]+' '+b.quantity+' '+units+'</p><p>'+method+' · '+group+'</p><strong>'+t[7]+' '+amount(b.payableMicros)+'</strong> <small>'+t[19]+'</small>'+code+'<p>LootBar · '+date(l,b.capturedAt,true)+' · '+t[8]+' '+date(l,b.validUntil,true)+'</p></div>';
}
export function issuerFor(slug){
 const pair=Object.entries(book.issuerRules).find(([,v])=>v.slugs.includes(slug));
 return pair?{...pair[1],id:pair[0]}:null;
}
export function deal(l,g,now=Date.now(),records=book.verifiedQuotes,promo=policy.promoCode){
 if(!localeOrder.includes(l))return '';
 const slug=typeof g==='string'?g:g?.slug,offer=offerFor(g,'',now),rule=issuerFor(slug),t=labels[l];
 if(!offer.enabled&&!rule)return '';
 const text=rule?'<p'+(['pubg','waves'].includes(rule.id)?' role="note" class="deal-warning"':'')+'>'+esc(local(notes[rule.id],l))+'</p><small>'+esc(rule.name)+' · '+date(l,rule.checkedOn)+'</small>':'';
 if(!offer.enabled)return '<aside class="deal deal-issuer"><strong>'+t[1]+'</strong>'+text+'</aside>';
 const currencies=Object.entries(book.countryReferences).map(([k,v])=>k+':'+v).join(',');
 let prices='';
 try{prices=checkedQuotes(records,now,promo).filter(r=>r.slug===slug).map(q=>quote(l,q)).join('');}catch{ /* Omit the entire quote set on conflict. CLI reports the error. */ }
 const product=Object.hasOwn(packages,slug)?'<p>'+esc(local(packages[slug],l))+'</p>':'';
 return '<section class="deal" data-deal data-excluded="'+offer.excluded.join(',')+'" data-currencies="'+currencies+'"><strong>'+t[0]+'</strong>'+text+product+
  '<p hidden data-deal-blocked>'+t[3]+'</p><p data-deal-note>'+t[2]+'</p><strong role="status" data-deal-country aria-live="polite" aria-label="'+t[20]+'"></strong>'+prices+
  '<small>LootBar · '+t[4]+' '+date(l,offer.checkedAt)+'</small></section>';
}
