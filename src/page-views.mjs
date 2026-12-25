export const viewCopy={
 ko:['누적 조회 {n}회','오늘 조회 {n}회','GA4 페이지 조회수','집계 시각'],
 en:['Total views: {n}','Today: {n} views','GA4 page views','As of'],
 ja:['累計閲覧数：{n}','今日の閲覧数：{n}','GA4 ページビュー','集計日時'],
 'zh-tw':['累計瀏覽次數：{n}','今日瀏覽次數：{n}','GA4 頁面瀏覽次數','截至'],
 'es-419':['Vistas totales: {n}','Vistas de hoy: {n}','Vistas de página de GA4','Datos al'],
 'es-es':['Vistas totales: {n}','Vistas de hoy: {n}','Vistas de página de GA4','Datos al'],
 'pt-br':['Total de visualizações: {n}','Visualizações hoje: {n}','Visualizações de página do GA4','Dados de'],
 ru:['Всего просмотров: {n}','Сегодня: {n}','Просмотры страниц в GA4','Данные на']
};
export function viewCounter(l){const c=viewCopy[l];return `<section class="page-views" data-page-views data-total-label="${c[0]}" data-today-label="${c[1]}" data-updated-label="${c[3]}" aria-label="${c[2]}" aria-hidden="true"><div><span data-total-views></span><span data-today-views></span></div><small>${c[2]} · <span data-stats-time></span></small></section>`;}
