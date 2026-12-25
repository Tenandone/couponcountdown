const topics={
 ko:['쿠폰 오류','사이트 오류','정보 정정','게임·공략 요청','구매 문의','메일 초안 열기','종료 24시간 전 알림 포함','미션에서 받은 소원 상자로 빙고 한 줄을 완성하세요. 이벤트가 끝난 뒤에도 하루 더 상점에서 보상을 교환할 수 있어요.'],
 en:['Code issue','Site error','Correction','Request a game or guide','Order support','Open email draft','Include a reminder 24 hours before closing','Open Wish Boxes from missions to complete a row or column. The shop stays open one more day after the event ends.'],
 ja:['コードの問題','サイトの不具合','情報の訂正','ゲーム・攻略のリクエスト','購入の問い合わせ','メールの下書きを開く','終了24時間前の通知付き','ミッションで獲得した箱を開けて縦か横の列を完成させましょう。イベント終了後もショップでさらに1日交換できます。'],
 'zh-tw':['兌換碼問題','網站錯誤','資料更正','推薦遊戲或攻略','訂單協助','開啟電子郵件草稿','包含結束前 24 小時提醒','打開任務獎勵的許願箱，連成一行或一列。活動結束後仍可在商店兌換一天。'],
 'es-419':['Problema con un código','Error del sitio','Corrección','Pedir un juego o guía','Ayuda con compras','Abrir borrador de correo','Incluir aviso 24 horas antes del cierre','Abre las cajas de las misiones para completar una fila o columna. La tienda permite canjear premios un día más.'],
 'es-es':['Problema con un código','Error de la web','Corrección','Solicitar un juego o guía','Ayuda con pedidos','Abrir borrador de correo','Incluir aviso 24 horas antes del cierre','Abre las cajas de las misiones para completar una fila o columna. Podrás canjear los premios en la tienda un día más.'],
 'pt-br':['Problema com código','Erro no site','Correção','Sugerir jogo ou guia','Ajuda com pedidos','Abrir rascunho de e-mail','Incluir lembrete 24 h antes do fim','Abra as caixas das missões para completar uma linha ou coluna. Você tem mais um dia para trocar as recompensas na loja.'],
 ru:['Проблема с кодом','Ошибка сайта','Исправление','Запрос игры или гайда','Помощь с заказом','Открыть черновик письма','Напомнить за 24 часа до конца','Открывайте коробки за задания и соберите ряд или столбец. Магазин будет открыт ещё сутки после конца события.']
};
export function form(l,label){
 const t=topics[l];
 return `<div class="support-topic"><label>${label}<select data-topic>${['code','bug','correction','request','order'].map((v,i)=>`<option value="${v}">${t[i]}</option>`).join('')}</select></label>
 <a data-draft hidden>${t[5]} ↗</a></div>`;
}
export function remindLink(l,slug){
 return `<a download data-reminder href="/events/${slug}-alarm.ics">${topics[l][6]} ↓</a>`;
}
export function winter(l,events){
 return events.some(e=>e.name==='Winter Wishes'&&e.end==='2026-12-28T23:59:59Z')&&events.some(e=>e.name==='Winter Gift Shop'&&e.end==='2026-12-29T23:59:59Z')?`<p class="event-tip">${topics[l][7]}</p>`:'';
}
export const tilesSchedule={
 ko:'서버마다 이벤트 순서가 다를 수 있습니다. 아래 달력에서 일정을 찾아 게임 내 이벤트 화면의 남은 시간과 비교하세요.',
 en:'Event order can vary by server. Use the calendar below, then compare the countdown in your game before spending items.',
 ja:'イベントの順番はサーバーによって異なる場合があります。下のカレンダーとゲーム内の残り時間を照らし合わせてください。',
 'zh-tw':'不同伺服器的活動順序可能不同。請參考下方日曆，並以遊戲內的活動倒數為準。',
 'es-419':'El orden de los eventos puede variar por servidor. Consulta el calendario y compara las fechas con el contador del juego.',
 'es-es':'El orden de los eventos puede cambiar según el servidor. Comprueba las fechas del calendario con la cuenta atrás del juego.',
 'pt-br':'A ordem dos eventos pode variar de um servidor para outro. Confira o calendário e compare com a contagem regressiva no jogo.',
 ru:'Порядок событий зависит от сервера. Сверьте даты в календаре с таймером события в игре.'
};
