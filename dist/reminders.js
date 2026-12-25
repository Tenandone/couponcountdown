// A notification-only worker. No request interception, caching, tokens or subscription export.
const allowed=/^\/(?:ko|en|ja|zh-tw|es-419|es-es|pt-br|ru)\/(?:games\/[a-z0-9-]+|events)\/$/;
function show(data){
  if(!data||!allowed.test(data.path)||typeof data.name!=='string'||!/^[-a-zA-Z0-9 ]{1,100}$/.test(data.name))return;
  const ms=Date.parse(data.end)-Date.now();
  if(!(ms>0&&ms<=86400000))return;
  return self.registration.showNotification(data.name,{body:String(data.title||'').slice(0,64),tag:'cc-'+data.end+data.name,data:{path:data.path},icon:'/icons/apple-touch-icon.png'});
}
self.addEventListener('message',event=>{
  if(event.origin===self.location.origin&&event.data?.type==='due')event.waitUntil(Promise.resolve(show(event.data)));
});
self.addEventListener('push',event=>{
  // No production subscription service. Require a matching, explicit subscription before accepting remote alerts.
  event.waitUntil((async()=>{
    const sub=await self.registration.pushManager.getSubscription();
    if(!sub||!event.data)return;
    try{await show(event.data.json());}catch{/* Drop malformed payloads. */}
  })());
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const path=event.notification.data?.path;
  if(allowed.test(path))event.waitUntil(self.clients.openWindow(new URL(path,self.location.origin).href));
});
