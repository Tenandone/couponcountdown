// Game hub, coupon, and community UI. The two Spanish locales have separate entries.
const fields = ['headline','summary','codes','redeem','official','guide','none','history','ended','upcoming','copy','copied','manual','source','community','help','report','safety','join','fallback','request','alternative','current','archiveNote','next'];
const rows = {
  en: [
    'Game codes & events','Find redemption links, check event deadlines and look up past codes.',
    'Gift codes','Official redemption center','Official game site','Game guide','No current code has been confirmed here.','Expired codes','Ended','Starts','Copy','Copied','Select the code to copy it.','Source',
    'Community','Help & corrections','Report an invalid code','Do not post account details or receipts. For purchases, contact the seller’s official support.','Join SLG NEXUS','Invite unavailable. Use the contact page below.','Request a game, report a site issue or suggest a correction. Include the game, language and page address.','Contact via KingshotData','Events','Past codes are for reference only.','More guides'
  ],
  ko: [
    '게임 쿠폰과 이벤트','공식 쿠폰 입력처와 이벤트 마감 시간을 확인하고 지난 코드도 찾아보세요.',
    '쿠폰 코드','공식 쿠폰 입력처','게임 공식 사이트','게임 공략','현재 사용 가능하다고 확인한 코드가 없습니다.','만료된 코드','종료','시작까지','복사','복사 완료','코드를 선택해 직접 복사하세요.','출처',
    '커뮤니티','문의 및 정보 정정','쿠폰 오류 신고','계정 정보나 영수증을 올리지 마세요. 주문 문의는 구매처 공식 고객센터를 이용하세요.','SLG NEXUS 참여','초대를 이용할 수 없습니다. 아래 문의 페이지를 이용해 주세요.','게임 추가 요청, 사이트 오류, 정보 정정은 게임명과 언어, 페이지 주소를 함께 알려주세요.','킹샷데이터 문의 페이지','이벤트 일정','지난 코드는 기록용이며 사용할 수 없습니다.','다른 게임 공략'
  ],
  ja: [
    'ゲームのコードとイベント','公式の交換ページ、イベントの終了日時、過去のコードを確認できます。',
    'ギフトコード','公式コード交換ページ','ゲーム公式サイト','攻略ガイド','現在、利用可能と確認できたコードはありません。','期限切れのコード','終了','開始まで','コピー','コピーしました','コードを選択してコピーしてください。','出典',
    'コミュニティ','お問い合わせ・訂正','コードの不具合を報告','アカウント情報や領収書は投稿しないでください。注文は購入先の公式窓口にお問い合わせください。','SLG NEXUS に参加','招待を利用できません。下記の窓口をご利用ください。','ゲームの追加やサイトの不具合、情報の訂正にはゲーム名、言語、URLを添えてください。','KingshotData の窓口','イベント日程','過去のコードは記録用です。','他の攻略ガイド'
  ],
  'zh-tw': [
    '遊戲禮包碼與活動','查看官方兌換頁面、活動截止時間和歷史禮包碼。',
    '禮包碼','官方兌換中心','遊戲官網','遊戲攻略','目前尚未確認有可用的禮包碼。','已過期禮包碼','已結束','距開始','複製','已複製','請選取禮包碼並手動複製。','來源',
    '社群','聯絡與更正','回報禮包碼問題','請勿公開帳號資料或收據。訂單問題請洽賣家官方客服。','加入 SLG NEXUS','邀請已失效，請使用下方聯絡頁面。','如需新增遊戲、回報網站錯誤或更正資訊，請附上遊戲名稱、語言和頁面網址。','透過 KingshotData 聯絡','活動時程','歷史禮包碼僅供參考。','其他遊戲攻略'
  ],
  'es-419': [
    'Códigos y eventos de juegos','Encuentra enlaces de canje, fechas de eventos y códigos anteriores.',
    'Códigos de regalo','Centro de canje oficial','Sitio oficial','Guía del juego','Por ahora no hay códigos vigentes confirmados aquí.','Códigos vencidos','Finalizado','Empieza en','Copiar','Copiado','Selecciona el código y cópialo.','Fuente',
    'Comunidad','Ayuda y correcciones','Reportar código inválido','No publiques datos de tu cuenta ni recibos. Para compras, habla con el soporte oficial del vendedor.','Únete a SLG NEXUS','Invitación no disponible. Usa el contacto de abajo.','Solicita un juego, reporta un error o pide una corrección. Incluye juego, idioma y URL.','Contacto de KingshotData','Eventos','Estos códigos son solo de referencia.','Más guías'
  ],
  'es-es': [
    'Códigos y eventos de videojuegos','Consulta las páginas de canje, las fechas de los eventos y el historial de códigos.',
    'Códigos de regalo','Canje oficial','Web oficial','Guía del juego','Aún no se han confirmado códigos vigentes.','Códigos caducados','Finalizado','Empieza en','Copiar','Copiado','Selecciona el código y cópialo.','Fuente',
    'Comunidad','Ayuda y correcciones','Avisar de un código incorrecto','No publiques datos de tu cuenta ni recibos. Para pedidos, acude al soporte oficial del vendedor.','Únete a SLG NEXUS','Invitación no disponible. Utiliza el contacto de abajo.','Solicita un juego, comunica un fallo o sugiere un cambio. Indica el juego, el idioma y la URL.','Contacto de KingshotData','Calendario de eventos','Los códigos anteriores son solo de consulta.','Otras guías'
  ],
  'pt-br': [
    'Códigos e eventos de jogos','Encontre links de resgate, prazos de eventos e códigos antigos.',
    'Códigos de presente','Resgate oficial','Site oficial','Guia do jogo','Nenhum código ativo foi confirmado aqui no momento.','Códigos expirados','Encerrado','Começa em','Copiar','Copiado','Selecione o código e copie manualmente.','Fonte',
    'Comunidade','Ajuda e correções','Informar código inválido','Não publique dados da conta nem recibos. Para pedidos, procure o suporte oficial do vendedor.','Participe do SLG NEXUS','Convite indisponível. Use o contato abaixo.','Peça um jogo, informe um erro ou sugira uma correção. Inclua jogo, idioma e URL.','Contato do KingshotData','Eventos','Códigos antigos servem apenas para consulta.','Mais guias'
  ],
  ru: [
    'Промокоды и события','Найдите страницу активации, сроки событий и архив кодов.',
    'Промокоды','Активация на официальном сайте','Официальный сайт','Руководство','Здесь пока нет подтверждённых действующих кодов.','Истёкшие коды','Завершено','До начала','Копировать','Скопировано','Выделите и скопируйте код.','Источник',
    'Сообщество','Помощь и исправления','Сообщить об ошибке в коде','Не публикуйте данные учётной записи и чеки. По заказам обращайтесь в официальную поддержку продавца.','Войти в SLG NEXUS','Приглашение недоступно. Используйте ссылку ниже.','Чтобы предложить игру или сообщить об ошибке, укажите игру, язык и адрес страницы.','Связаться через KingshotData','События','Старые коды приводятся для справки.','Другие руководства'
  ]
};

export const copy = Object.fromEntries(Object.entries(rows).map(([key,row])=>{
  if(row.length !== fields.length) throw new Error('Missing guide text for ' + key);
  return [key,Object.fromEntries(fields.map((field,i)=>[field,row[i]]))];
}));
