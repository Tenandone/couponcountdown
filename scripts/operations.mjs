import fs from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {classify,messages,routeReport,permittedSource} from '../src/review-queue.mjs';
import {notificationPlan} from '../src/notifications.mjs';
import {localeOrder} from '../src/locales.mjs';
import {validateEditorial,articles} from '../src/network.mjs';
import {offerFor} from '../src/offers.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const load=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export async function retryRead(fn,pause=wait){
 for(let i=0;i<3;i++){
  try{return await fn();}catch(error){
    if(!['EBUSY','EAGAIN','ETIMEDOUT','ECONNRESET'].includes(error.code)||i===2)throw error;
    await pause(250*2**i);
  }
 }
}
export async function run({storage,partnerRoot,feed,decisions,now=Date.now(),subscriptions=[]}){
 const target=path.resolve(storage);
 if(target===root||target.startsWith(root+path.sep))throw Error('USE_PRIVATE_PATH');
 await fs.mkdir(target,{recursive:true});
 const db=new DatabaseSync(path.join(target,'operations.sqlite'));
 db.exec('CREATE TABLE IF NOT EXISTS state(id TEXT PRIMARY KEY, body TEXT);CREATE TABLE IF NOT EXISTS log(at TEXT, level TEXT, code TEXT);CREATE TABLE IF NOT EXISTS queue(id TEXT PRIMARY KEY, payload TEXT);');
 const at=new Date(now).toISOString(),log=(level,code)=>db.prepare('INSERT INTO log VALUES (?,?,?)').run(at,level,code);
 try{
  if(await fs.stat(path.join(target,'STOP')).then(()=>true,()=>false))throw Error('OPERATOR_STOP');
  const data=name=>retryRead(()=>load(path.join(root,'data',name+'.json')));
  const games=await data('guide-sources'),editorial=await data('editorial'),catalog=(await data('catalog')).items,raw=[];
  for(const [slug,g]of Object.entries(games)){
    if(!g.archive)continue;
    for(const row of (await data(g.archive+'-coupons')).coupons)raw.push({slug,code:row.code,expiresAt:row.expiresAt,origin:g.archive+'-coupons'});
  }
  if(partnerRoot)for(const [slug,file] of [['kingshot','kingshot-calculator/data/coupons.json'],['tiles-survive','tilessurvive/data/tilessurvive-coupons.json']]){
    const rows=(await retryRead(()=>load(path.resolve(partnerRoot,file)))).coupons;
    if(!rows?.length)throw Error('EMPTY_SOURCE');
    for(const row of rows)raw.push({slug,code:row.code,expiresAt:row.expiresAt,source:row.officialURL||row.sources?.find(s=>s.official)?.url,checkedAt:row.lastCheckedAt||row.reviewedAt,origin:'partner-export'});
  }else{
    // Frozen, public fields only. Never reach the specialist sites from the monitor.
    const {version,items}=await data('monitor-archive');
    if(version!==1||items?.length!==76||items.filter(x=>x.slug==='kingshot').length!==65||items.filter(x=>x.slug==='tiles-survive').length!==11)throw Error('EMPTY_SOURCE');
    for(const row of items)raw.push({...row,origin:'monitor-archive'});
  }
  if(feed){
    const input=await retryRead(()=>load(feed));
    if(input.permission!=='approved-export'||!Array.isArray(input.items)||!input.items.length)throw Error('FEED_NOT_AUTHORIZED');
    for(const item of input.items)raw.push({slug:item.slug,code:item.code,source:item.source,checkedAt:item.checkedAt,expiresAt:item.expiresAt,origin:'approved-export'});
  }
  const approved=decisions?await load(decisions):await data('approvals');
  const rows=classify(raw,approved,now);
  const calendar=[];
  for(const [slug,game] of Object.entries(games)){
   // Only reviewed decisions can enter the coupon alert queue.
   delete game.verified;
   for(const event of game.events||[]){
    const start=Date.parse(event.start),end=Date.parse(event.end);
    if(!(end>start)||!permittedSource(slug,event.source)||typeof event.name!=='string'||!event.name.trim()||/[@<>\r\n]/.test(event.name))throw Error('INVALID_RECORD');
    calendar.push({slug,name:event.name,source:event.source,start:event.start,end:event.end,status:now>=end?'expired':now<start?'scheduled':'active'});
   }
  }
  const observations=raw.map(({slug,code,origin,source,expiresAt,checkedAt})=>{
   const [item]=classify([{slug,code,source,expiresAt,checkedAt}],[],now);
   const historical=origin==='monitor-archive'&&slug==='tiles-survive'&&/^https:\/\/x\.com\/TilesSurvive\/status\/\d+$/.test(source||'');
   return {...item,origin,historicalSource:historical?source:null,classifiedAt:at};
  });
  for(const row of rows){
   const decision=approved.find(item=>item.slug===row.slug&&item.code.toUpperCase()===row.code.toUpperCase()&&item.decision==='approved');
   row.scope=decision?.scope||'unknown';row.countries=decision?.countries||[];row.servers=decision?.servers||[];
  }
  for(const item of approved.filter(x=>x.decision==='approved'))(games[item.slug]??={}).verified=[...(games[item.slug]?.verified||[]),item];
  validateEditorial();
  const queue=[];
  const {original}=await data('guide-history');
  for(const locale of localeOrder){
   queue.push(...notificationPlan(games,{from:at,until:new Date(now+604800000).toISOString(),locale,subscriptions,catchUp:true}));
   const entries=articles.map(slug=>({slug,kind:!original.includes(slug)?'new_game':'guide',version:editorial[slug].checkedAt.slice(0,10),subscribed:subscriptions.includes(slug)}));
   queue.push(...messages(entries,locale));
  }
  for(const alert of queue){
   if(!alert.kind?.startsWith('coupon_'))continue;
   const slug=alert.key.split('|')[1];
   const row=rows.find(item=>item.key===slug+'|'+alert.subject.toUpperCase());
   if(!row||!['active','scheduled'].includes(row.status))throw Error('REVIEW_EVIDENCE_REQUIRED');
   Object.assign(alert,{scope:row.scope,countries:row.countries,servers:row.servers});
  }
  const counts=Object.fromEntries(['active','unconfirmed','expired','scheduled','rejected'].map(s=>[s,rows.filter(r=>r.status===s).length]));
  const status={at,mode:'review-only',input:raw.length,unique:rows.length,duplicates:raw.length+approved.length-rows.length,counts,guides:articles.length,locales:localeOrder.length,offers:catalog.filter(g=>offerFor(g,'',now).enabled).length,proposed:queue.length,externalSent:0};
  db.exec('BEGIN IMMEDIATE');
  const previous=db.prepare("SELECT body FROM state WHERE id='current'").get();
  if(previous)db.prepare("INSERT OR REPLACE INTO state VALUES('previous',?)").run(previous.body);
  const stmt=db.prepare('INSERT OR IGNORE INTO queue VALUES (?,?)');
  let newItems=0;
  for(const message of queue)newItems+=Number(stmt.run(message.key,JSON.stringify({...message,send:false})).changes);
  status.newItems=newItems;
  db.prepare("INSERT OR REPLACE INTO state VALUES('current',?)").run(JSON.stringify({rows,status}));
  log('ok','REVIEW_READY');db.exec('COMMIT');
  return {status,rows,queue:queue.map(item=>({...item,send:false})),observations,calendar};
 }catch(error){
  if(db.isTransaction)db.exec('ROLLBACK');
  const reason=['OPERATOR_STOP','FEED_NOT_AUTHORIZED','INVALID_RECORD','DUPLICATE_DECISION','REVIEW_EVIDENCE_REQUIRED','EMPTY_SOURCE'].includes(error.message)?error.message:'CHECK_INPUT';
  log('error',reason);
  db.prepare('INSERT OR IGNORE INTO queue VALUES (?,?)').run('error|'+at,JSON.stringify({kind:'operator_alert',reason,at,send:false}));
  throw Error(reason);
 }finally{db.close();}
}
export {routeReport};
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [storage,partnerRoot,topics='',feed,decisions]=process.argv.slice(2);
 if(!storage)throw Error('Specify a private output folder outside the project');
 try{
  const out=await run({storage,partnerRoot,feed,decisions,subscriptions:topics.split(',').filter(Boolean)});
  const name=out.status.at.replaceAll(/[:.]/g,'-');
  await fs.writeFile(path.join(storage,name+'-review.json'),JSON.stringify(out,null,2),{flag:'wx'});
  console.log(JSON.stringify(out.status));
 }catch(e){console.error('Local review stopped. Check the private log.',/^[A-Z_]+$/.test(e.message)?e.message:'CHECK_INPUT');process.exitCode=1;}
}
