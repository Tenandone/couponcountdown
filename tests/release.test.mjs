import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {localeOrder} from '../src/locales.mjs';
import catalog from '../data/catalog.json' with {type:'json'};
import community from '../data/community.json' with {type:'json'};
import {articles} from '../src/network.mjs';
const read=p=>fs.readFileSync('dist/'+p,'utf8');
test('Every existing product path stays mapped, indexable and self-canonical',()=>{
 const xml=read('sitemap.xml');
 for(const l of localeOrder)for(const {slug} of catalog.items){
  const path=l+'/games/'+slug+'/',url='https://couponcountdown.com/'+path;
  const html=read(path+'index.html');
  assert.ok(xml.includes('<loc>'+url+'</loc>'),path);
  assert.ok(html.includes('rel="canonical" href="'+url+'"'),path);
  assert.doesNotMatch(html,/<meta[^>]*noindex/);
  assert.equal(html.match(/<link rel="alternate" hreflang=/g).length,localeOrder.length+1);
 }
});
test('Community and new game links are present in all supported languages',()=>{
 for(const l of localeOrder){
  const html=read(l+'/community/index.html');
  assert.ok(html.includes(community.invite)&&html.includes(community.expiresAt));
  const listing=read(l+'/guides/index.html');
  for(const game of articles)assert.ok(listing.includes('/'+l+'/games/'+game+'/'));
  assert.ok(read(l+'/events/index.html').includes('data-tab-reminder='));
 }
});
test('Alerts do not follow arbitrary destinations or trigger unsolicited push',async()=>{
 const events={},sent=[],opened=[];
 const self={location:{origin:'https://couponcountdown.com'},clients:{openWindow:u=>opened.push(u)},addEventListener:(k,v)=>events[k]=v,registration:{showNotification:(name,data)=>sent.push({name,data}),pushManager:{getSubscription:async()=>null}}};
 vm.runInNewContext(read('reminders.js'),{self,URL});
 const data={type:'due',name:'QA fixture',end:new Date(Date.now()+60000).toISOString(),path:'/ko/events/'};
 const waitUntil=()=>{};
 events.message({data,origin:'https://example.com',waitUntil});
 events.message({data:{...data,path:'//example.com/'},origin:self.location.origin,waitUntil});
 events.message({data:{...data,end:'invalid'},origin:self.location.origin,waitUntil});
 let pending;
 events.push({data:{json:()=>data},waitUntil:p=>pending=p});await pending;
 assert.equal(sent.length,0);
 events.message({data,origin:self.location.origin,waitUntil});
 assert.equal(sent.length,1);
 for(const path of ['//example.com/','/ko/games/../',data.path])events.notificationclick({notification:{data:{path},close(){}},waitUntil});
 assert.deepEqual(opened,[self.location.origin+data.path]);
});
