import ui from '../data/home-ux.json' with {type:'json'};
import {network} from './network-copy.mjs';
import {calculator} from './network.mjs';
import deals from '../data/deals.json' with {type:'json'};
const es=['Nuevas guías','Diferencia por unidad','Hora local','Moneda de comparación','Cookies y almacenamiento','Las preferencias, los juegos guardados, el historial reciente y el consentimiento se conservan en este navegador hasta que borres sus datos. Si aceptas, Google Analytics utiliza cookies para medir las visitas, las pruebas de diseño y los enlaces que abres. Puedes retirar el permiso aquí y eliminar las cookies en tu navegador. Las tiendas y Discord aplican sus propias políticas. No envíes datos de pago ni contraseñas.'];
const labels={
 en:['New guides','Difference per unit','Local time','Comparison currency','Cookies and storage','This browser keeps your preferences, saved and recent games and consent until you clear site data. With permission, Google Analytics uses cookies to measure visits, layout tests and link activity. You can withdraw here and clear cookies in your browser. Stores and Discord have their own privacy policies. Never send payment details or passwords.'],
 ko:['새 공략','단위당 차액','기기 시간','비교 통화','쿠키와 저장 정보','설정, 저장한 게임, 최근 본 상품과 동의 여부는 사이트 데이터를 지울 때까지 이 브라우저에 남습니다. 동의하면 Google Analytics가 쿠키를 사용해 방문, 화면 구성 실험, 링크 이용을 측정합니다. 아래에서 동의를 철회하고 브라우저에서 쿠키를 삭제할 수 있습니다. 외부 상점과 Discord는 각자의 정책을 적용합니다. 비밀번호나 결제 정보는 보내지 마세요.'],
 ja:['新着ガイド','単価の差','端末の時刻','比較する通貨','Cookieと保存データ','設定、保存したゲーム、閲覧履歴、同意の選択はサイトデータを消去するまでこのブラウザに残ります。同意すると、Google Analytics が Cookie を使用して訪問、表示テスト、リンクの利用を測定します。ここで同意を撤回し、ブラウザで Cookie を削除できます。外部ストアと Discord には各社の規約が適用されます。決済情報やパスワードは送信しないでください。'],
 'zh-tw':['新攻略','單價差額','裝置時間','比較幣別','Cookie 與儲存資料','偏好設定、收藏、最近瀏覽與同意選項會保留在此瀏覽器，直到您清除網站資料。經同意後，Google Analytics 會使用 Cookie 統計瀏覽、版面測試與連結點擊。您可在這裡撤回同意，並在瀏覽器刪除 Cookie。外部商店與 Discord 各有隱私權政策。請勿傳送密碼或付款資料。'],
 'es-es':es,'es-419':['Guías recién publicadas',...es.slice(1)],
 'pt-br':['Novos guias','Diferença por unidade','Hora local','Moeda de comparação','Cookies e armazenamento','As preferências, os jogos salvos e recentes e o consentimento ficam neste navegador até você apagar os dados do site. Com sua permissão, o Google Analytics usa cookies para medir visitas, testes de layout e uso de links. Você pode retirar a permissão aqui e apagar os cookies no navegador. Lojas externas e Discord têm políticas próprias. Não envie senhas ou dados de pagamento.'],
 ru:['Новые руководства','Разница за единицу','Время устройства','Валюта сравнения','Файлы cookie и хранение данных','Настройки, избранные и недавние игры и выбор согласия хранятся в браузере до очистки данных сайта. С вашего согласия Google Analytics использует файлы cookie для учёта посещений, тестов интерфейса и переходов. Здесь можно отозвать согласие, а в браузере удалить файлы cookie. У магазинов и Discord свои правила. Не отправляйте пароли или платёжные данные.']
};
export const deviceTime=l=>labels[l][2];
export const cookies=l=>`<section id="cookies"><h2>${labels[l][4]}</h2><p>${labels[l][5]}</p><p><a href="https://policies.google.com/privacy" rel="noopener">Google Analytics ↗</a> · <a href="/${l}/about/">${network[l].about}</a></p></section>`;
export function compare(l){
 const t=labels[l],currencies=[...new Set(Object.values(deals.countryReferences))].sort();
 return `<div id="compare" data-currencies="${Object.entries(deals.countryReferences).join('|')}">
 ${calculator(l).replace('<fieldset data-compare>',`<label class="currency">${t[3]} <select data-currency><option value="">—</option>${currencies.map(x=>`<option>${x}</option>`).join('')}</select></label><fieldset data-compare>`)}
 <p class="difference">${t[1]} <output data-difference>—</output></p></div>`;
}
export function latest(l,games,display){
 const cards=['nikke','sword-of-justice','pubg','wuthering-waves'].map(slug=>games.find(g=>g.slug===slug)).filter(Boolean);
 return `<section class="shell fresh"><div class="fresh-head"><h2>${ui[l].latest}</h2><a href="/${l}/guides/">${network[l].guides} →</a></div>
 <div data-recommend>${cards.map(g=>`<a data-pick="${g.slug}" href="/${l}/games/${g.slug}/"><img loading="lazy" width="48" height="48" src="${g.smallImage}" alt=""><strong>${display(g,l)}</strong><span aria-hidden="true">↗</span></a>`).join('')}</div></section>`;
}

const costLabels={
 ko:['이 기기에 비교값 저장','저장값 불러오기','저장 완료','저장하지 못했습니다'],
 en:['Save comparison on this device','Load comparison','Saved','Unable to save'],
 ja:['この端末に比較値を保存','比較値を読み込む','保存しました','保存できませんでした'],
 'zh-tw':['在此裝置儲存比較資料','載入比較','已儲存','無法儲存'],
 'es-419':['Guardar comparación en este dispositivo','Cargar comparación','Guardada','No se pudo guardar'],
 'es-es':['Guardar comparativa en este dispositivo','Cargar comparativa','Guardada','No se ha podido guardar'],
 'pt-br':['Salvar comparação neste dispositivo','Carregar comparação','Salvo','Não foi possível salvar'],
 ru:['Сохранить сравнение на устройстве','Загрузить сравнение','Сохранено','Ошибка сохранения']
};
export function desk(l,slug){
 const t=costLabels[l];
 if(!/^[a-z0-9-]+$/.test(slug))throw Error('Invalid comparison scope');
 return compare(l)+'<div class="cost-memory" data-memory="'+slug+'" data-ok="'+t[2]+'" data-fail="'+t[3]+'"><button type="button" data-keep disabled>'+t[0]+'</button><button type="button" data-recall hidden>'+t[1]+'</button><small role="status"></small></div>';
}
