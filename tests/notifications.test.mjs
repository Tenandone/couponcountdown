import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {notificationPlan} from '../src/notifications.mjs';
import sources from '../data/guide-sources.json' with {type:'json'};

const settings={from:'2026-12-24T00:00:00Z',until:'2026-12-31T00:00:00Z',locale:'ko',subscriptions:['kingshot']};
test('no opt-in means no proposed alerts, two published deadlines are distinct and never duplicated',()=>{
  assert.deepEqual(notificationPlan(sources,{...settings,subscriptions:[]}),[]);
  const list=notificationPlan(sources,settings);
  assert.deepEqual(list.map(x=>x.at),['2026-12-28T23:59:59.000Z','2026-12-29T23:59:59.000Z']);
  assert.ok(list.every(x=>x.kind==='event_end'&&x.url.startsWith('https://couponcountdown.com/ko/games/kingshot/?utm_source=discord')));
  assert.deepEqual(notificationPlan(sources,{...settings,seen:list.map(x=>x.key)}),[]);
});
test('review planner filters unsafe alerts, unverified codes, stale codes and near-simultaneous reminders',()=>{
  const code={code:'EXAMPLE',evidence:'official-announcement',start:settings.from,end:settings.until,checkedAt:settings.from,source:'https://example.org/'};
  const candidates=notificationPlan({kingshot:{verified:[code,code,{...code,code:'@everyone'},{...code,code:'OLD',end:settings.from},
    {...code,code:'NEW',evidence:'rumor'},{...code,code:'SHORT',end:'2026-12-24T18:00:00Z'}]}},settings);
  assert.deepEqual(candidates.map(x=>[x.kind,x.subject]),[['coupon_new','EXAMPLE'],['coupon_new','SHORT'],['coupon_expiring','EXAMPLE']]);
  assert.throws(()=>notificationPlan(sources,{...settings,from:'bad date'}));
});
