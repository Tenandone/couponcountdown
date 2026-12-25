import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const js=readFileSync('dist'+readFileSync('dist/index.html','utf8').match(/src="(\/assets\/site\.[0-9a-f]+\.js)"/)[1],'utf8');
const origin='https://couponcountdown.com',handoff='cc-home-route',now=Date.parse('2026-12-26T03:00:00Z');
const game='#all-grid [data-slug=kingshot] ',out=game+'.topup-action[data-outbound=buffhub]';
// No script, image or other resource loading. All link navigation is cancelled.
function fixture(t,route='ko/',opts={}){
  const {window:w}=new JSDOM(readFileSync('dist/'+route+'index.html','utf8'),{
    url:origin+'/'+route+'?qa=untracked-test-value',referrer:opts.referrer,runScripts:'outside-only'
  });
  t.after(()=>w.close());
  const d=w.document;
  w.Date.now=()=>opts.time??now;
  w.matchMedia=()=>({matches:false});
  w.localStorage.setItem('cc-consent',JSON.stringify(opts.consent??'yes'));
  // Exercise the queued variant in isolation. No live assignment is running.
  if(d.querySelector('#game-search'))d.body.dataset.experiment='E01';
  w.localStorage.setItem('cc-'+d.body.dataset.experiment,JSON.stringify(opts.arm??'B'));
  if(opts.pending)w.sessionStorage.setItem(handoff,opts.pending);
  if(opts.unavailable)Object.defineProperty(w,'sessionStorage',{get(){throw Error('disabled');}});
  d.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault();});
  w.eval(js);
  return {d,w,click:s=>d.querySelector(s).click(),events:name=>Array.from(w.dataLayer)
    .filter(e=>e[0]==='event'&&e[1]===name).map(e=>e[2])};
}

test('one activated affiliate button is one step and one common outbound, with the assigned home experiment',t=>{
  for(const [route,arm,id] of [['ko/','A','E01'],['ja/','B','E01'],['en/','B','E01']]){
    const f=fixture(t,route,{arm});
    assert.equal(f.events('experiment_view')[0].home_experiment,id+'_'+arm);
    f.click(out);
    for(const name of ['buffhub_click','outbound_recharge_click']){
      const events=f.events(name);
      assert.equal(events.length,1);
      const p=events[0];
      assert.equal(p.home_steps,'1');assert.equal(p.home_path,'direct');
      assert.equal(p.home_experiment,id+'_'+arm);assert.equal(p.provider,'buffhub');assert.equal(p.game_slug,'kingshot');
    }
    assert.equal(f.events('game_card_click')[0].interaction,'recharge');
    assert.equal(f.events('topup_cta_click').length,1);
    assert.equal(f.events('purchase').length,0);
  }
});

test('filter, search and CTA count activations, not characters or private text',t=>{
  const f=fixture(t);
  const input=f.d.querySelector('#game-search');
  assert.ok(input.closest('.search-zone').compareDocumentPosition(f.d.querySelector('#all-grid'))&f.w.Node.DOCUMENT_POSITION_FOLLOWING);
  f.click('[data-filter=all]');f.click('#game-search');
  for(const text of ['untracked-entry','k','king','kingshot']){
    input.value=text;input.dispatchEvent(new f.w.Event('input',{bubbles:true}));
  }
  f.click(out);
  assert.equal(f.events('search_recharge_outbound').length,1);
  const [p]=f.events('outbound_recharge_click');
  assert.equal(p.home_steps,'3');assert.equal(p.home_path,'search');assert.equal(p.cta_position,'search');
  assert.ok(!JSON.stringify(f.w.dataLayer).includes('untracked-entry'));
  assert.ok(!f.w.sessionStorage.getItem(handoff));
});

test('same-tab product handoff preserves home assignment separately from the game-page experiment',t=>{
  const f=fixture(t);
  const link=f.d.querySelector(game+'.code-action');
  link.dataset.intent='coupon';link.hash='codes';link.click();
  const pending=f.w.sessionStorage.getItem(handoff);
  assert.ok(pending&&!pending.includes('untracked-test-value'));
  assert.equal(f.events('game_card_click')[0].interaction,'coupon');
  assert.equal(f.events('coupon_intent')[0].game_slug,'kingshot');
  assert.equal(f.events('topup_cta_click').length,0);
  assert.equal(f.events('outbound_recharge_click').length,0);
  const detail=fixture(t,'ko/games/kingshot/',{arm:'A',pending,referrer:f.w.location.href});
  assert.equal(detail.w.sessionStorage.getItem(handoff),null);
  detail.click('[data-outbound=buffhub]');
  const [p]=detail.events('outbound_recharge_click');
  assert.equal(p.home_steps,'2');assert.equal(p.home_path,'via_page');
  assert.equal(p.home_experiment,'E01_B');assert.equal(p.experiment_id,'none');assert.equal(p.variant,'none');
  link.dataset.intent='guide';link.click();
  assert.equal(f.events('game_card_click').at(-1).interaction,'guide');
});

test('consent is required, invalid referrals are ignored, optional storage does not block direct links',t=>{
  const f=fixture(t,'ko/',{consent:'no'});
  f.click('#game-search');f.click(game+'.code-action');f.click(out);
  assert.equal(f.w.sessionStorage.getItem(handoff),null);assert.equal(f.w.dataLayer.length,0);
  f.click('[data-consent=yes]');f.click(out);
  assert.equal(f.events('outbound_recharge_click')[0].home_steps,'1');
  f.click(game+'.code-action');
  const pending=f.w.sessionStorage.getItem(handoff);
  assert.ok(pending);
  f.click('[data-consent=no]');f.click(out);
  assert.equal(f.w.sessionStorage.getItem(handoff),null);assert.equal(f.events('outbound_recharge_click').length,1);
  for(const opts of [{referrer:'https://example.test/ko/'},{time:now+60000},{pending:'bad'}, {referrer:origin+'/en/'}]){
    const g=fixture(t,'ko/games/kingshot/',{pending,referrer:origin+'/ko/',...opts});
    g.click('[data-outbound=buffhub]');
    const [click]=g.events('outbound_recharge_click');
    assert.ok(!('home_steps' in click)&&!('home_experiment' in click));
    assert.equal(g.w.sessionStorage.getItem(handoff),null);
  }
  const h=fixture(t,'en/',{unavailable:true});
  h.click(out);assert.equal(h.events('buffhub_click')[0].home_steps,'1');
});

test('catalogue-only links never enter recharge, recent-game or transaction metrics',t=>{
  const f=fixture(t,'ko/',{consent:'no'});
  const a=f.d.createElement('a');
  Object.assign(a.dataset,{discovery:'lootbar',game:'unconfirmed-game',position:'search'});
  a.href='https://www.lootbar.com/';f.d.querySelector(game.trim()).append(a);
  a.click();assert.equal(f.w.dataLayer.length,0);
  f.click('[data-consent=yes]');a.click();
  const observed=f.events('catalog_click');assert.equal(observed.length,1);
  assert.equal(observed[0].game_slug,'unconfirmed-game');assert.equal(observed[0].interaction,'catalog_search');
  assert.equal(observed[0].cta_position,'search');
  assert.equal(f.w.localStorage.getItem('cc-recent'),null);
  for(const name of ['lootbar_click','game_card_click','outbound_recharge_click','purchase'])assert.equal(f.events(name).length,0);
  a.removeAttribute('href');a.click();
  assert.equal(f.events('catalog_click').length,1);
});
