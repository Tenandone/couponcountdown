// Pure review planner. Deliberately has no Discord client, credentials, persistence or network calls.
export function notificationPlan(sources,{from,until,locale,subscriptions,seen=[],catchUp=false}) {
  const start=Date.parse(from),end=Date.parse(until);
  if(!Number.isFinite(start)||!(start<end)||end-start>7*86400000)throw Error('Choose a review interval of up to 7 days');
  const subscribed=new Set(subscriptions),dedupe=new Set(seen),out=[];
  for(const [slug,game] of Object.entries(sources)){
    if(!subscribed.has(slug)||!/^[a-z0-9-]+$/.test(slug))continue;
    function enqueue(kind,at,subject,source,identity) {
      if(!(start<=at&&at<end)||!/^https:\/\/[^\s<>"]+$/.test(source)||/[@<>\r\n]/.test(subject))return;
      const key=[locale,slug,kind,identity].join('|');
      if(dedupe.has(key))return;
      dedupe.add(key);
      const url=new URL('/'+locale+'/games/'+slug+'/','https://couponcountdown.com');
      url.search=new URLSearchParams({utm_source:'discord',utm_medium:'community',utm_campaign:kind}).toString();
      out.push({key,kind,subject,at:new Date(at).toISOString(),source,url:url.href});
    }
    for(const event of game.events||[]){
      const open=Date.parse(event.start),close=Date.parse(event.end);
      if(!(close>open))continue;
      const id=event.name+'|'+event.start;
      enqueue('event_start',open,event.name,event.source,id);
      enqueue('event_end',close,event.name,event.source,id+'|'+event.end);
    }
    for(const c of game.verified||[]){
      if(c.evidence!=='official-announcement'||!/^[a-zA-Z0-9_-]{2,64}$/.test(c.code))continue;
      const open=Math.max(Date.parse(c.start),Date.parse(c.checkedAt)),close=Date.parse(c.end);
      if(!(close>open))continue;
      const id=c.code.toUpperCase()+'|'+c.start;
      // A newly approved, still valid code may have been checked between daily runs.
      if(open>=start||catchUp&&close>start)enqueue('coupon_new',Math.max(open,start),c.code,c.source,id);
      if(close-open>24*3600000)enqueue('coupon_expiring',close-24*3600000,c.code,c.source,id+'|'+c.end);
    }
  }
  return out.sort((a,b)=>a.at.localeCompare(b.at));
}
