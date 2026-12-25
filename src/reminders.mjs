const words={
 en:['Alert me in this tab 24 hours before the end','Cancel reminder','Notifications unavailable. Use the calendar file instead.','Ends within 24 hours','Check region & total','Compare only identical packs, countries, currencies, quantities and fees.'],
 ko:['종료 24시간 전 알림 받기 (이 탭이 열려 있을 때)','알림 취소','알림을 사용할 수 없습니다. 아래 캘린더를 이용해 주세요.','24시간 이내 종료','지역과 최종 비용 확인','상품, 국가, 통화, 수량과 수수료 조건이 같을 때만 비교하세요.'],
 ja:['終了24時間前に通知（このタブを開いている間）','通知を解除','通知を利用できません。カレンダーをご利用ください。','24時間以内に終了','地域と総額を確認','商品・国・通貨・数量・手数料が同じ場合のみ比較してください。'],
 'zh-tw':['結束前 24 小時通知（需開啟此分頁）','取消通知','無法使用通知，請改用行事曆。','將於 24 小時內結束','查看地區和總費用','僅比較商品、國家、幣別、數量和手續費條件相同的方案。'],
 'es-419':['Avisarme 24 h antes del cierre con esta pestaña abierta','Cancelar aviso','Avisos no disponibles. Usa el calendario.','Termina en menos de 24 h','Ver región y costo total','Compara solo paquetes, países, monedas, cantidades y cargos equivalentes.'],
 'es-es':['Avisarme 24 h antes del fin con esta pestaña abierta','Cancelar aviso','Avisos no disponibles. Usa el calendario.','Termina en menos de 24 h','Ver región y coste total','Compara solo paquetes, países, divisas, cantidades y comisiones equivalentes.'],
 'pt-br':['Avisar 24 h antes do fim com esta aba aberta','Cancelar aviso','Notificações indisponíveis. Use o calendário.','Termina em até 24 h','Ver região e custo total','Compare apenas pacotes, países, moedas, quantidades e taxas equivalentes.'],
 ru:['Напомнить за 24 ч до конца, пока вкладка открыта','Отменить','Уведомления недоступны. Воспользуйтесь календарём.','До конца менее 24 ч','Регион и итоговая стоимость','Сравнивайте одинаковые пакеты, страны, валюты, количество и условия комиссий.']
};
export const costCheck=l=>words[l][5];
export const wording=l=>words[l][4];
export function reminder(l,event){
 const [add,cancel,error,title]=words[l];
 return `<div class="event-reminder" hidden><button type="button" data-tab-reminder="${event.end}" data-title="${title}" data-add="${add}" data-cancel="${cancel}" data-error="${error}" aria-pressed="false">${add}</button><span role="status"></span></div>`;
}
