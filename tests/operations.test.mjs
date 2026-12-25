import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {DatabaseSync} from 'node:sqlite';
import {run,retryRead,routeReport} from '../scripts/operations.mjs';
import {approved,classify,messages} from '../src/review-queue.mjs';
import {localeOrder} from '../src/locales.mjs';
const now=Date.parse('2026-12-25T01:00:00Z');
const example={slug:'kingshot',decision:'approved',source:'https://www.centurygames.com/',checkedAt:'2026-12-25T00:01:00Z',start:'2026-12-25T00:00:00Z',end:'2026-12-27T00:00:00Z',evidence:'official-announcement',code:'SAMPLE',scope:'checked',countries:['KR'],servers:['Asia']};

test('editorial approval binds source to title and rejects missing restrictions or uncertain dates',()=>{
 assert.ok(approved(example,now));
 for(const edited of [{countries:[] ,servers:[]},{scope:'global'},{source:'https://example.com/'},{source:'https://www.centurygames.com/?secret=x'},{source:'http://www.centurygames.com/'},{end:'unknown'},{checkedAt:'2030-12-25T01:00:00Z'},{code:'<html>'}]){
   assert.equal(approved({...example,...edited},now),false);
   assert.throws(()=>classify([],[{...example,...edited}],now));
 }
 assert.throws(()=>classify([],[example,example],now));
 assert.equal(classify([{...example,code:'sample'}],[example],now)[0].observations,2);
 assert.equal(classify([],[example],now)[0].status,'active');
 assert.equal(classify([],[example],Date.parse(example.end))[0].status,'expired');
 assert.equal(classify([example],[],now)[0].status,'unconfirmed');
});
test('local import, duplicate suppression, failure alert, stop and recovery use an isolated SQLite database',async()=>{
 const storage=await mkdtemp(path.join(os.tmpdir(),'cc-ops-'));
 const opts={storage,subscriptions:['kingshot'],now},file=path.join(storage,'snapshot.json');
 const first=await run(opts);
 assert.ok(first.status.newItems>0);
 assert.equal((await run(opts)).status.newItems,0);
 await writeFile(file,JSON.stringify({items:[example],permission:'approved-export'}));
 const loaded=await run({...opts,feed:file});
 assert.equal(loaded.status.input,first.status.input+1);
 await writeFile(file,'{bad input with accidental-me@example.org');
 await assert.rejects(run({...opts,feed:file}),/CHECK_INPUT/);
 const db=new DatabaseSync(path.join(storage,'operations.sqlite'));
 const current=JSON.parse(db.prepare("SELECT body FROM state WHERE id='current'").get().body);
 assert.equal(current.status.input,loaded.status.input);
 assert.ok(db.prepare("SELECT code FROM log WHERE level='error'").get());
 assert.doesNotMatch(JSON.stringify(db.prepare('SELECT * FROM log').all()),/example.org/);
 assert.ok(db.prepare('SELECT * FROM queue').all().every(r=>JSON.parse(r.payload).send===false));
 db.close();
 assert.equal((await run(opts)).status.newItems,0);
 await writeFile(path.join(storage,'STOP'),'');
 await assert.rejects(run(opts),/OPERATOR_STOP/);
});
test('transient source failures retry twice without retrying malformed records',async()=>{
 let calls=0;
 const task=()=>{calls++;throw Object.assign(Error('busy'),{code:'EBUSY'});};
 await assert.rejects(retryRead(task,()=>{}));assert.equal(calls,3);
 calls=0;await assert.rejects(retryRead(()=>{calls++;throw Error('bad')},()=>{}));assert.equal(calls,1);
});
test('local alerts require simulated opt-in and emit no personal data in support routing',()=>{
 for(const locale of localeOrder){
  const events=['guide','new_game','event_update'].map(kind=>({kind,version:'2026-12-25',slug:'kingshot',subscribed:true}));
  const list=messages([...events,...events],locale);assert.equal(list.length,3);
  assert.equal(messages(events,locale,list.map(x=>x.key)).length,0);
  assert.equal(messages(events.map(x=>({...x,subscribed:false})),locale).length,0);
  for(const category of ['code','bug','correction','request','order']){
    const r=routeReport({category,locale,pii:'hidden'});assert.equal(r.send,false);assert.ok(!JSON.stringify(r).includes('hidden'));
  }
 }
});
