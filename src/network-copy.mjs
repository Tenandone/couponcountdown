const keys='guides events topup about terms saved save unsave region unset excluded check servers checked watch mode compare cost units unit intro pay tip why editorial termsBody price subscribe review search offerEnd remind details'.split(' ');
const localized={
ko:[
'게임 공략','이벤트 일정','충전 안내','사이트 소개','이용약관','내 게임','저장','저장 해제','계정 국가','선택 안 함','선택한 지역에서는 이 상품을 이용할 수 없습니다.','상품과 지역 확인','판매처에 표시된 서버','자료 확인','내 게임만 보기','화면 테마 전환','단가 비교','최종 결제 금액','받는 재화 수량','재화 1개당 비용','게임 소개','결제 전 확인','처음 시작할 때','출처와 사용 기한이 모두 확인된 쿠폰만 표시합니다.',
'쿠폰카운트다운 편집팀이 운영하는 독립 게임 정보 사이트입니다. 공식 공지와 게임 내 교환 절차를 대조하고 만료 시각이 확인되지 않은 코드는 보류합니다. 제휴 여부와 관계없이 오류 제보와 정정 요청을 검토합니다.',
'게임사와 별개로 제공하는 참고 정보입니다. 이벤트와 교환 가능 여부는 계정 및 서버에 따라 달라집니다. 결제·환불은 구매처의 약관에 따릅니다. 게임명과 이미지는 각 권리자에게 귀속됩니다. 권리 관련 문의와 정정 요청은 아래 창구로 보내주세요.',
'같은 통화와 서버의 두 상품을 비교하세요. 세금과 수수료를 포함한 금액과 실제 수령량을 입력합니다. 입력값은 전송하지 않습니다.',
'이 기기에서만 저장합니다.','구매 지원 미확인','게임명으로 공략 검색','확인 기한이 지나 링크를 닫았습니다.','일정 파일 받기','자세히 보기'],
en:[
'Game guides','Event calendar','Top-up guide','About','Terms','My games','Save','Remove','Account country','Not selected','This product excludes the selected region.','Check product & region','Servers listed by the seller','Sources checked','Saved games only','Switch theme','Compare unit prices','Final price','Units received','Cost per unit','About the game','Before paying','Getting started','We list a code only when its source and validity period are confirmed.',
'The Coupon Countdown editorial team runs this independent site. We compare publisher notices with redemption instructions and hold codes with unclear deadlines. Reports and corrections are reviewed regardless of affiliate status.',
'This independent guide is for reference. Events and rewards depend on the account and server. Purchases and refunds follow the seller’s terms. Game names and images belong to their owners. Use the contact link below for corrections or rights inquiries.',
'Compare two offers on the same server in the same currency. Include taxes and fees and enter the amount actually received. Inputs stay on this device.',
'Saved on this device only.','Availability unconfirmed','Search guides by game','Review expired. This link is disabled.','Download calendar file','See details'],
ja:[
'ゲーム攻略','イベント日程','チャージ案内','サイト紹介','利用規約','マイゲーム','保存','解除','アカウントの国','未選択','選択した地域は対象外です。','商品と地域を確認','販売元の対応サーバー','資料確認','保存したゲームのみ','テーマ切替','単価を比較','支払総額','受取数量','1個当たりの費用','ゲーム紹介','購入前の注意','最初の一歩','出典と有効期間を確認できたコードのみ掲載します。',
'Coupon Countdown 編集部が運営する独立した情報サイトです。公式告知と交換手順を照合し、期限不明のコードは掲載を保留します。提携の有無にかかわらず訂正を受け付けます。',
'ゲーム会社とは別に提供する参考情報です。イベントや報酬はアカウントとサーバーごとに異なります。購入と返金には販売元の規約が適用されます。名称と画像の権利は各権利者に帰属します。権利や訂正については下記からご連絡ください。',
'同じサーバーで通貨を揃え、税や手数料を含む総額と受取数量を入力します。入力は送信しません。',
'この端末にのみ保存します。','取扱未確認','ゲーム名で攻略を検索','確認期限を過ぎたためリンクを停止しました。','カレンダーをダウンロード','詳細を見る'],
'zh-tw':[
'遊戲攻略','活動日曆','儲值指南','關於本站','使用條款','我的遊戲','收藏','取消收藏','帳號國家','未選擇','所選地區無法使用此商品。','確認商品與地區','賣家列出的伺服器','資料查核','僅顯示收藏','切換主題','比較單價','付款總額','取得數量','每單位成本','遊戲介紹','付款須知','新手提示','僅顯示已確認來源和有效期限的禮包碼。',
'本站由 Coupon Countdown 編輯團隊獨立營運。我們核對官方公告和兌換流程，暫不刊登期限不明的禮包碼。無論是否合作，都受理資訊更正。',
'本站與遊戲商無關，資料僅供參考。活動與獎勵依帳號和伺服器而定。購買與退款適用賣家條款。遊戲名稱和圖片歸各權利人所有。如需更正或處理權利問題，請透過下方連結聯絡。',
'使用相同的貨幣比較同一伺服器的兩個方案，輸入含稅及手續費的總價和實得數量。資料僅在裝置上處理。',
'僅儲存在此裝置。','尚未確認供應','搜尋遊戲攻略','查核已過期，連結已停用。','下載行事曆檔案','查看詳情'],
'es-419':[
'Guías de juegos','Calendario de eventos','Guía de recarga','Quiénes somos','Términos de uso','Mis juegos','Guardar','Quitar','País de la cuenta','Sin elegir','Este producto excluye la región elegida.','Ver producto y región','Servidores indicados por el vendedor','Fuentes revisadas','Solo guardados','Cambiar tema','Comparar precios','Total a pagar','Cantidad recibida','Costo por unidad','Sobre el juego','Antes de pagar','Primeros pasos','Solo mostramos códigos con fuente y vigencia confirmadas.',
'El equipo editorial de Coupon Countdown opera este sitio independiente. Comparamos avisos oficiales e instrucciones de canje. Si el plazo es incierto, no publicamos el código. Revisamos las correcciones sin importar la afiliación.',
'La información es orientativa y ajena al editor del juego. Los eventos y premios dependen de tu servidor y cuenta. Se aplican las condiciones del vendedor para compras y reembolsos. Los nombres e imágenes pertenecen a sus titulares. Contáctanos abajo por derechos o correcciones.',
'Compara dos opciones del mismo servidor y moneda. Ingresa el total con impuestos y cargos, y las unidades que recibirás. Los datos se quedan en tu dispositivo.',
'Se guarda solo en este dispositivo.','Disponibilidad sin confirmar','Buscar guías por juego','La verificación venció. Enlace desactivado.','Descargar calendario','Ver detalles'],
'pt-br':[
'Guias de jogos','Calendário de eventos','Guia de recarga','Sobre nós','Termos de uso','Meus jogos','Salvar','Remover','País da conta','Não selecionado','Este produto exclui a região selecionada.','Ver produto e região','Servidores indicados pelo vendedor','Fontes verificadas','Apenas jogos salvos','Alternar tema','Comparar preços','Valor final','Quantidade recebida','Custo por unidade','Sobre o jogo','Antes de pagar','Primeiros passos','Mostramos apenas códigos com fonte e validade confirmadas.',
'A equipe editorial do Coupon Countdown administra este site independente. Conferimos os anúncios oficiais e as instruções de resgate. Códigos sem prazo claro ficam pendentes. Analisamos correções independentemente de afiliação.',
'Este guia independente é informativo. Eventos e prêmios variam por conta e servidor. Compras e reembolsos seguem as regras do vendedor. Nomes e imagens pertencem aos respectivos titulares. Para correções ou questões de direitos, use o contato abaixo.',
'Compare duas ofertas no mesmo servidor e moeda. Informe o total com impostos e taxas e as unidades recebidas. Os dados ficam no dispositivo.',
'Salvo apenas neste dispositivo.','Oferta não confirmada','Buscar guias por jogo','A verificação venceu. Link desativado.','Baixar calendário','Ver detalhes'],
ru:[
'Руководства','Календарь событий','Пополнение','О сайте','Условия','Мои игры','Сохранить','Убрать','Страна аккаунта','Не выбрана','Товар недоступен в выбранном регионе.','Проверить товар и регион','Серверы на сайте продавца','Источники проверены','Только сохранённые','Сменить тему','Сравнение цен','Итоговая цена','Количество','Цена за единицу','Об игре','Перед оплатой','С чего начать','Публикуем только коды с подтверждёнными источником и сроком действия.',
'Независимый сайт ведёт редакция Coupon Countdown. Мы сверяем официальные объявления и инструкции по активации. Коды без точного срока ждут проверки. Исправления рассматриваем независимо от партнёрства.',
'Материалы носят справочный характер. События и награды зависят от сервера и аккаунта. Покупки и возвраты регулирует продавец. Права на названия и изображения принадлежат их владельцам. По вопросам прав и исправлений обращайтесь по ссылке ниже.',
'Сравните два предложения на одном сервере в одной валюте. Укажите итоговую цену с налогами и сборами и получаемое количество. Данные остаются на устройстве.',
'Хранится только на этом устройстве.','Доступность не подтверждена','Поиск руководств по игре','Срок проверки истёк. Ссылка отключена.','Скачать календарь','Подробнее']
};
localized['es-es']=localized['es-419'].map(s=>s.replace('Ingresa','Introduce').replace('Costo por','Coste por').replace('La verificación venció','La verificación ha caducado').replace('Quiénes somos','Sobre el sitio').replace('plazo es incierto','plazo no está claro'));
export const network=Object.fromEntries(Object.entries(localized).map(([l,row])=>{
 if(row.length!==keys.length)throw Error('Missing UI strings '+l);
 return [l,Object.fromEntries(keys.map((k,i)=>[k,row[i]]))];
}));
