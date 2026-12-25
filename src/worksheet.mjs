import text from '../data/game-content.json' with {type:'json'};
import catalog from '../data/catalog.json' with {type:'json'};
import english from '../data/lootbar-english.raw.json' with {type:'json'};
import korean from '../data/lootbar-catalog.raw.json' with {type:'json'};

// Labels are observations, never availability or a region inferred from the URL.
const es=['Cómo distinguir el producto','Nombre en el catálogo','Compara estas fichas','País indicado','Confirma la región de la cuenta y el valor nominal en la misma moneda.','Hay dos países en una ficha. Comprueba la variante exacta antes de canjear.','BRL indica la moneda. El país de activación sigue sin confirmar.','La etiqueta de zona no confirma qué países admite la cuenta.','Sin país indicado. Consulta los territorios de canje del emisor.','Clave digital','Comprueba el lanzador y el contenido de la edición.','Juego base. Verifica qué complementos se incluyen.','Suscripción. Comprueba el plan, la duración y la renovación.','Comprueba la plataforma y la cartera que recibe G-Coin.','La etiqueta no identifica el plan ni su duración.','Tarjeta','Recarga','Compara la aplicación, la edición y el servidor.','La ficha en inglés usa una abreviatura. No confirma la región.','Distingue el saldo, los créditos de uso y la suscripción.','Nombre de la ficha','Revisa la versión móvil y la cuenta vinculada.'];
const labels={
 en:['Identify the product','Catalog label','Compare these listings','Country on the label','Match the account store and the face value in the same currency.','Two countries share this label. Check the exact variant before redeeming.','BRL identifies the currency. The activation country is unspecified.','This region label does not identify eligible account countries.','No country listed. Check the issuer’s redemption territories.','Digital key','Check the launcher and the contents of this edition.','Base game. Verify which add-ons are included.','Subscription. Check the tier, duration and renewal terms.','Check the platform and the wallet receiving G-Coin.','The label gives no plan or duration.','Card','Top-up','Compare the app, edition and server.','The English listing uses an abbreviation and does not confirm the region.','Distinguish wallet balance, usage credits and subscription time.','Page label','Check the mobile edition and linked account.'],
 ko:['상품 구별하기','목록 원문','혼동하기 쉬운 항목 비교','이름에 적힌 국가','계정 스토어와 카드의 통화가 같은지 확인하고 액면가를 비교하세요.','한 이름에 두 국가가 적혀 있습니다. 교환 전 선택한 권종의 국가를 확인하세요.','BRL은 통화 표기입니다. 등록 가능 국가는 확인되지 않았습니다.','권역 표기만으로는 적용 국가를 특정할 수 없습니다.','국가 표기가 없습니다. 발급처에서 사용 지역을 확인하세요.','디지털 키','등록할 런처와 해당 에디션의 구성품을 확인하세요.','기본 게임 표기입니다. 추가 콘텐츠 포함 여부를 확인하세요.','구독 상품은 등급과 기간, 갱신 조건을 확인하세요.','G-Coin을 받을 플랫폼과 지갑을 확인하세요.','이름에는 이용권 종류나 기간이 없습니다.','카드','충전','앱 이름과 버전, 접속 서버를 비교하세요.','영문 목록은 약칭만 제시해 사용 지역을 확인할 수 없습니다.','충전 잔액과 사용량 크레딧, 구독 기간을 구분하세요.','페이지 표기','모바일 버전과 연결된 계정을 확인하세요.'],
 ja:['商品の見分け方','一覧の原文','似た商品を比較','名称にある国','ストアとカードの通貨を照合し、額面を比べてください。','2か国が併記されています。引き換え前に選んだ種類の国を確認してください。','BRL は通貨です。有効化できる国は不明です。','地域表記だけでは対象国を特定できません。','国の表記がありません。発行元で利用地域を確認してください。','デジタルキー','登録先ランチャーと収録内容を確認してください。','本編の表記です。追加コンテンツの有無を確認してください。','定期購入のプラン、期間、更新条件を確認してください。','G-Coin を受け取る機種とウォレットを照合してください。','名称にプランや期間の記載がありません。','カード','チャージ','アプリ名と版、サーバーを照合してください。','英語の一覧は略称のみで、対象地域は不明です。','残高、利用クレジット、購読期間を区別してください。','ページの表記','モバイル版と連携アカウントを確認してください。'],
 'zh-tw':['辨識商品','目錄原文','比較相似項目','名稱標示的國家','確認帳號商店與卡片的幣別相同，再比較面額。','同一名稱列出兩個國家。兌換前請核對所選卡別的地區。','BRL 是幣別，無法確認啟用國家。','僅靠區域標記無法確認帳號適用國家。','未標示國家，請向發行方確認兌換地區。','數位序號','確認啟用平台及此版本包含的內容。','標示為主遊戲，請確認是否包含額外內容。','訂閱前確認方案、期限與續訂條件。','確認接收 G-Coin 的平台與錢包。','名稱未列出方案或期限。','禮物卡','儲值','比對應用程式、版本與伺服器。','英文目錄僅列出縮寫，無法確認地區。','請區分錢包餘額、使用點數與訂閱期間。','頁面名稱','核對行動版本與綁定帳號。'],
 'es-419':es,'es-es':es,
 'pt-br':['Identifique o produto','Nome no catálogo','Compare opções semelhantes','País no nome','Confira a moeda da loja da conta e compare o valor de face na mesma moeda.','Há dois países no nome. Confira a variante escolhida antes de resgatar.','BRL identifica a moeda. O país de ativação não foi informado.','Esta região não define os países elegíveis da conta.','País ausente. Confira os locais de resgate com o emissor.','Chave digital','Confira o aplicativo de ativação e o conteúdo da edição.','Jogo base. Confira os complementos incluídos.','Assinatura. Confira o plano, a duração e a renovação.','Confira a plataforma e a carteira que recebe G-Coin.','O nome não informa o plano ou a duração.','Cartão','Recarga','Compare o aplicativo, a edição e o servidor.','O catálogo em inglês usa uma sigla e não confirma a região.','Diferencie saldo, créditos de uso e período de assinatura.','Nome na página','Confira a versão móvel e a conta vinculada.'],
 ru:['Как различить товары','Название в каталоге','Сравнить похожие позиции','Страна в названии','Сверьте валюту магазина аккаунта и номинал карты в той же валюте.','Указаны две страны. Перед активацией проверьте страну выбранного варианта.','BRL обозначает валюту. Страна активации неизвестна.','Регион в названии не определяет страны активации.','Страна не указана. Уточните у эмитента, где действует карта.','Цифровой ключ','Сверьте программу активации и состав издания.','Базовая игра. Проверьте, входят ли дополнения.','Подписка. Сверьте тариф, срок и условия продления.','Проверьте платформу и кошелёк для получения G-Coin.','Название не указывает тариф и срок.','Карта','Пополнение','Сверьте приложение, издание и сервер.','В английском каталоге указано сокращение без региона.','Различайте баланс кошелька, единицы использования и срок подписки.','На странице','Проверьте мобильную версию и привязанный аккаунт.']
};
const groups=[
 ['xbox-gift-card-us','xbox-game-pass'],
 ['nintendo-eshop-gift-card-us','nintendo-eshop-gift-card-jp','nintendo-eshop-gift-card-de'],
 ['itunes-gift-card-us','itunes-gift-card-uk','itunes-gift-card-tr','itunes-gift-card-fr','itunes-gift-card-jp','itunes-gift-card-de'],
 ['playstation-gift-card','playstation-gift-card-de'],['google-play-gift-card-us','google-play-gift-card-de'],
 ['steam-gift-card-my','steam-wallet-code'],['tiktok-gift-card-de','tiktok-gift-card-uk'],
 ['roblox-gift-card-global','roblox-gift-card-us','roblox-robux'],
 ['soulchill','soulchill-voice-chat-room'],['free-fire-gift-card','free-fire'],['pubgcoins','pubg'],
 ['apex-legends-gift-card','apex-legends'],['valorant-gift-card','valorant'],['likee-gift-card','likee'],
 ['bigo-live-gift-card','bigolive'],['league-of-legends-gift-card','league-of-legends-wild-rift'],
 ['age-of-empires-iii-definitive-edition','age-of-empires-mobile'],['arknights','arknights-endfield'],
 ['pokemon-go','pokemon-champions','pokemon-tcg-pocket'],['blood-strike','blood-strike-max'],
 ['arena-breakout','arena-breakout-infinite'],['neverness-to-everness','nte-neverness-to-everness'],
 ['ragnarok-m-classic','ragnarok-m-eternal-love','ragnarokoriginglobal'],
 ['honkai-nexus-anima','honkai-star-rail'],['girls-frontline-2-exilium','girls-frontline-blue-butterfly-contract'],
 ['marvel-rivals','marvel-contest-of-champions'],['yalla-play-game-voice-chat','yalla-ludo-ludo-jackaroo']
];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const products=new Map(catalog.items.map(item=>[item.slug,item]));
const typeIndex={'game-key':9,'gift-card':15,'top-up':16};
const entry=new Map();
for(const item of catalog.items){
 const {slug,category,name}=item;
 if(!/^[a-z0-9-]+$/.test(slug)||!Object.hasOwn(typeIndex,category))continue;
 if(!korean.items.some(x=>x.slug===slug&&x.category===category&&x.name===name))continue;
 const display=text[slug]?.names?.en?.trim();
 const path=slug==='roblox-gift-card-us'?'roblox-us-gift-card':slug;
 const same=english.filter(x=>x.url.includes('/'+category+'/'));
 const matched=same.find(x=>x.url.endsWith('/'+path))||same.find(x=>x.name.trim()===display);
 if(display&&matched)entry.set(slug,{display,en:matched.name.trim(),ko:name.trim(),category});
}
export function worksheet(l,g){
 if(!Object.hasOwn(labels,l)||!g||!entry.has(g.slug))return '';
 const {slug}=g;
 const {display,en,ko,category}=entry.get(slug);
 if(g.category!==category)return '';
 const t=labels[l],notes=[],siblings=(groups.find(row=>row.includes(slug))||[]).filter(x=>x!==slug&&products.has(x));
 const card=category==='gift-card',key=category==='game-key';
 const suffix=card?en.match(/(?:\s|\()(US|UK|DE|JP|TR|FR)\)?$/)?.[1]:null;
 if(card){
   if(en.includes('MY&US'))notes.push(t[5]);
   else if(/\(BRL\)$/.test(en))notes.push(t[6]);
   else if(/\((?:Global|NA)\)$/.test(en))notes.push(t[7]);
   else if(en==='RBLX')notes.push(t[18]);
   else if(suffix){
     const country=new Intl.DisplayNames([l],{type:'region'}).of(suffix==='UK'?'GB':suffix);
     notes.push(t[3]+' · '+suffix+' / '+country);
     if(slug!=='xbox-game-pass')notes.push(t[4]);
   }else if(slug!=='pubgcoins')notes.push(t[8]);
   if(slug==='pubgcoins')notes.push(t[13]);
   if(slug==='xbox-game-pass')notes.push(t[12]);
   if(slug==='discord-nitro-subscription')notes.push(t[14]);
 }else if(key)notes.push(t[en.includes('(Base Game)')?11:10]);
 else{
   if(/\b(?:ASIA|SEA|MENA|Global|TW\/HK)\b/i.test(en))notes.push(t[7]);
   if(/\bMobile\b/i.test(en))notes.push(t[21]);
   if(['chatgpt','capcut','dramabox','telegram-final','reelshort-stream-drama-tv'].includes(slug))notes.push(t[19]);
   if(siblings.length)notes.push(t[17]);
   if(!notes.length&&display===en&&ko===en)return '';
 }
 const links=siblings.map(s=>{
   const item=products.get(s);
   const title=text[s]?.names?.[l]||text[s]?.names?.en||item.name;
   return '<li><a href="/'+l+'/games/'+s+'/">'+esc(title.trim())+' · '+t[typeIndex[item.category]]+'</a></li>';
 });
 const row=(label,value)=>'<li><strong>'+label+'</strong> · <bdi>'+esc(value)+'</bdi></li>';
 return '<section class="sources-panel worksheet"><h2>'+t[0]+' · '+t[typeIndex[category]]+'</h2><ul>'+
   row(t[1]+' EN',en)+(ko!==en?row(t[1]+' KO',ko):'')+(display!==en?row(t[20],display):'')+'</ul>'+
   notes.map(n=>'<p>'+esc(n)+'</p>').join('')+
   (links.length?'<details><summary>'+t[2]+'</summary><ul>'+links.join('')+'</ul></details>':'')+'</section>';
}
