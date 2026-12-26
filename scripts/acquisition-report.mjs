// Aggregate data only, using the existing read-only Analytics property.
// Only a compact JWE leaves memory. No user, session, transaction or free-text fields.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {randomBytes,createCipheriv,publicEncrypt,constants} from 'node:crypto';
import {authorize,requestJSON,kstDate,PROPERTY} from './ga4-stats.mjs';
const recipient=readFileSync(new URL('./analytics-recipient.pem',import.meta.url));
const encode=x=>Buffer.from(x).toString('base64url');
export function seal(data,key=recipient){
 const header=encode(JSON.stringify({alg:'RSA-OAEP-256',enc:'A256GCM'}));
 const cek=randomBytes(32),iv=randomBytes(12);
 const wrapped=publicEncrypt({key,oaepHash:'sha256',padding:constants.RSA_PKCS1_OAEP_PADDING},cek);
 const enc=createCipheriv('aes-256-gcm',cek,iv);
 enc.setAAD(Buffer.from(header));
 const body=Buffer.concat([enc.update(JSON.stringify(data),'utf8'),enc.final()]);
 return [header,encode(wrapped),encode(iv),encode(body),encode(enc.getAuthTag())].join('.');
}
const exact=(fieldName,values)=>({filter:{fieldName,inListFilter:{values,caseSensitive:true}}});
const approved=['couponcountdown.com','www.couponcountdown.com'];
const partners=['lootbar_click','buffhub_click'];
const allowed=['outbound_recharge_click','catalog_click','catalog_view','coupon_intent',...partners,'game_card_click','recharge_button_click','topup_cta_click','search_result_click','game_detail_view','game_card_view','topup_cta_view','topup_product_view','search_no_result','markets_to_games_click','search_recharge_outbound','share_click'];
const campaignFields=['sessionManualSource','sessionManualMedium','sessionManualCampaignName','sessionManualAdContent'];
export function periods(now=Date.now()){
 const day=i=>kstDate(new Date(+now-86400000*i));
 const ranges=Object.fromEntries([7,28,90].map(n=>[n,{startDate:day(n),endDate:day(1)}]));
 ranges.previous7={startDate:day(14),endDate:day(8)};
 return ranges;
}
export function requests(now=Date.now()){
 const out={},period=periods(now);
 const users=['totalUsers','activeUsers','newUsers'],events=['eventCount','totalUsers'];
 function add(key,dims,metrics,filters=[],days=90){
  out[key]={dateRanges:[period[days]],dimensions:dims.map(name=>({name})),metrics:metrics.map(name=>({name})),
    dimensionFilter:{andGroup:{expressions:[exact('hostName',approved),...filters]}},limit:'5000'};
 }
 for(const days of [7,28,90,'previous7']){
  const suffix=days==='previous7'?'Previous7':days;
  add('total'+suffix,[],[...users,'sessions','screenPageViews'],[],days);
  add('foreign'+suffix,[],users,[{notExpression:exact('countryId',['KR','(not set)','ZZ'])}],days);
  if(days!=='previous7')add('events'+days,['eventName'],events,[exact('eventName',allowed)],days);
  add('partners'+suffix,[],events,[exact('eventName',partners)],days);
  // Count unique clickers whose first session was in this window, not first orders.
  // Filtering firstSessionDate keeps individual first-session dates out of the result.
  const {startDate,endDate}=period[days];
  const dates=[];
  for(let stamp=Date.parse(startDate);stamp<=Date.parse(endDate);stamp+=86400000)
   dates.push(new Date(stamp).toISOString().slice(0,10).replaceAll('-',''));
  add('newPartners'+suffix,[],['totalUsers'],[exact('eventName',partners),exact('firstSessionDate',dates)],days);
 }
 for(const dim of ['deviceCategory','countryId','languageCode','firstUserDefaultChannelGroup'])add(dim,[dim],users);
 add('channels',['sessionDefaultChannelGroup'],['totalUsers','sessions','newUsers']);
 add('pages',['pagePath'],['screenPageViews','totalUsers']);
 add('daily',['date'],[...users,'sessions']);
 add('affiliateCountry',['eventName','countryId','deviceCategory'],events,[exact('eventName',['lootbar_click','buffhub_click','catalog_click'])]);
 add('affiliatePage',['eventName','pagePath'],events,[exact('eventName',['lootbar_click','buffhub_click','catalog_click'])]);
 const campaignFilters=[
    exact('eventName',['page_view',...partners,'catalog_click']),
    {filter:{fieldName:'sessionManualCampaignName',stringFilter:{matchType:'BEGINS_WITH',value:'cc_',caseSensitive:true}}}
 ];
 add('campaigns',[...campaignFields,'eventName'],events,campaignFilters);
 // Keep the original deduplicated campaign totals independent of country splits.
 add('campaignCountries',[...campaignFields,'countryId','eventName'],events,campaignFilters);
 return out;
}
export async function report(token,now=Date.now(),get=requestJSON){
 const output={checked:new Date(now).toISOString(),periods:periods(now),rows:{},limited:[],missing:[]};
 for(const [id,body] of Object.entries(requests(now))){
   try{
    const res=await get('https://analyticsdata.googleapis.com/v1beta/properties/'+PROPERTY+':runReport',
      {method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(res.metadata?.subjectToThresholding||res.metadata?.dataLossFromOtherRow||res.metadata?.samplingMetadatas?.length||res.rowCount>5000)output.limited.push(id);
    output.rows[id]=(res.rows||[]).map(row=>Object.fromEntries([
       ...body.dimensions.map(({name},i)=>[name,row.dimensionValues[i].value]),
       ...body.metrics.map(({name},i)=>[name,Number(row.metricValues[i].value)])
    ])).filter(row=>(!row.pagePath||/^\/(?:[a-z0-9-]+\/)*$/.test(row.pagePath))&&
      (!Object.hasOwn(row,'countryId')||/^(?:[A-Z]{2}|\(not set\))$/.test(row.countryId))&&
      (!Object.hasOwn(row,'sessionManualCampaignName')||campaignFields.every(k=>/^(?:[a-z_-][a-z0-9_-]{0,65}|\(not set\))$/.test(row[k]))));
   }catch{output.missing.push(id);}
 }
 return output;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 try{
  if(process.env.GITHUB_ACTIONS!=='true'||!process.env.RUNNER_TEMP)throw Error();
  const summary=await report(await authorize(process.env.GA4_SERVICE_ACCOUNT_JSON));
  if(!summary.rows.total90)throw Error();
  writeFileSync(join(process.env.RUNNER_TEMP,'acquisition.jwe'),seal(summary),{flag:'wx',mode:0o600});
  if(summary.missing.length)console.warn('::warning::Some optional aggregate dimensions were unavailable.');
 }catch{console.error('::error::Aggregate reporting unavailable. Check property access.');process.exitCode=1;}
}
