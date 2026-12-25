// A listed page is not proof of regional fulfillment. Keep product eligibility
// separate from translated site text and never infer an account region from locale.
const unsupported = new Set(['kingshot', 'whiteout-survival']); // Owner confirmed
const review = new Set([
  'neverness-to-everness', 'nte-neverness-to-everness', 'destiny-rising',
  'land-of-jail', 'rainbow-six-mobile', 'wild-water-world', 'octopath-traveler'
]); // 2026-12-24 catalog audit. Re-enable individually after a provider check.

const messages = {
  ko: {
    unsupported: ['충전 불가', '현재 LootBar에서 이 게임을 충전할 수 없습니다. 게임 내 상점이나 공식 고객센터를 확인하세요.'],
    review: ['지원 여부 확인 중', 'LootBar에서 이 상품을 구매할 수 있는지 확인 중입니다. 확인이 끝날 때까지 구매 링크를 제공하지 않습니다.'],
    restricted: ['지원 지역 확인', '이 PUBG 충전 상품은 한국, 일본, 베트남, 대만을 지원하지 않습니다. 그 외 지역도 결제 전에 계정 지역과 서버를 확인하세요.']
  },
  en: {
    unsupported: ['Top-up unavailable', 'LootBar does not currently offer top-ups for this game. Check the in-game store or contact the game’s official support team.'],
    review: ['Under review', 'We are checking whether LootBar still offers this product. The purchase link is disabled until we confirm availability.'],
    restricted: ['Check regions', 'This PUBG top-up excludes South Korea, Japan, Vietnam and Taiwan. For other regions, check your account region and server before paying.']
  },
  ja: {
    unsupported: ['チャージ不可', '現在、LootBarではこのゲームにチャージできません。ゲーム内ショップまたは公式サポートをご確認ください。'],
    review: ['取り扱い確認中', 'LootBarでの取り扱いを確認しています。確認が完了するまで購入リンクを停止しています。'],
    restricted: ['対応地域を確認', 'このPUBGチャージは韓国、日本、ベトナム、台湾では利用できません。その他の地域でも購入前にアカウントの地域とサーバーをご確認ください。']
  },
  'zh-tw': {
    unsupported: ['無法儲值', 'LootBar 目前不提供這款遊戲的儲值服務。請查看遊戲內商店或洽詢官方客服。'],
    review: ['供應狀況確認中', '我們正在確認 LootBar 是否仍提供此商品。確認完成前，暫停提供購買連結。'],
    restricted: ['查看適用地區', '此 PUBG 儲值商品不適用於韓國、日本、越南及台灣。其他地區也請在付款前確認帳號地區及伺服器。']
  },
  'es-419': {
    unsupported: ['Sin recargas', 'LootBar no ofrece recargas para este juego por el momento. Consulta la tienda del juego o el soporte oficial.'],
    review: ['En revisión', 'Estamos verificando si LootBar aún ofrece este producto. El enlace de compra seguirá desactivado hasta que lo confirmemos.'],
    restricted: ['Ver regiones', 'Esta recarga de PUBG no está disponible en Corea del Sur, Japón, Vietnam ni Taiwán. Si estás en otro país, revisa la región de tu cuenta y el servidor antes de pagar.']
  },
  'es-es': {
    unsupported: ['Sin recargas', 'Actualmente LootBar no ofrece recargas para este juego. Consulta la tienda del juego o contacta con el soporte oficial.'],
    review: ['En revisión', 'Estamos comprobando si LootBar sigue ofreciendo este producto. El enlace de compra permanecerá desactivado hasta confirmarlo.'],
    restricted: ['Ver regiones', 'Esta recarga de PUBG excluye Corea del Sur, Japón, Vietnam y Taiwán. Para el resto de regiones, comprueba la región de tu cuenta y el servidor antes de pagar.']
  },
  'pt-br': {
    unsupported: ['Sem recarga', 'A LootBar não oferece recargas para este jogo no momento. Consulte a loja do jogo ou o suporte oficial.'],
    review: ['Em análise', 'Estamos verificando se a LootBar ainda oferece este produto. O link de compra ficará desativado até a confirmação.'],
    restricted: ['Ver regiões', 'Esta recarga de PUBG não está disponível na Coreia do Sul, no Japão, no Vietnã nem em Taiwan. Nas demais regiões, confira a região da conta e o servidor antes de pagar.']
  },
  ru: {
    unsupported: ['Недоступно', 'Сейчас на LootBar нельзя пополнить счёт этой игры. Проверьте внутриигровой магазин или обратитесь в официальную поддержку игры.'],
    review: ['На проверке', 'Мы проверяем, есть ли этот товар на LootBar. Ссылка на покупку отключена до завершения проверки.'],
    restricted: ['Регионы', 'Это пополнение PUBG недоступно в Южной Корее, Японии, Вьетнаме и на Тайване. В остальных случаях до оплаты проверьте регион аккаунта и сервер.']
  }
};

const slugOf = game => typeof game === 'string' ? game : game.slug;

export function underMaintenance(game) {
  const slug = slugOf(game);
  return unsupported.has(slug) || review.has(slug);
}

export function availability(game, locale) {
  const slug = slugOf(game);
  const state = unsupported.has(slug) ? 'unsupported' : review.has(slug) ? 'review' :
    slug === 'pubg' ? 'restricted' : 'listed';
  const [label, note] = messages[locale][state] || ['', ''];
  return {state, label, note};
}

// Preserve editorial ordering within each group.
export function catalogOrder(games) {
  return [
    ...games.filter(g => !underMaintenance(g)),
    ...games.filter(g => review.has(slugOf(g))),
    ...games.filter(g => unsupported.has(slugOf(g)))
  ];
}
