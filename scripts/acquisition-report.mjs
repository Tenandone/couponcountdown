// Aggregate data only, using the existing read-only Analytics property.
// Only a compact JWE leaves memory. No user, session, transaction or free-text fields.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {randomBytes,createCipheriv,publicEncrypt,constants} from 'node:crypto';
import {authorize,requestJSON,kstDate,PROPERTY} from './ga4-stats.mjs';
import slots from '../data/acquisition.json' with {type:'json'};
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
const intent=['affiliate_purchase_intent','affiliate_product_info'];
const allowed=['outbound_recharge_click','catalog_click','catalog_view','coupon_intent',...partners,...intent,'game_card_click','recharge_button_click','topup_cta_click','search_result_click','game_detail_view','game_card_view','topup_cta_view','topup_product_view','search_no_result','markets_to_games_click','search_recharge_outbound','share_click'];
const campaignFields=['sessionManualSource','sessionManualMedium','sessionManualCampaignName','sessionManualAdContent'];
const windows=[1,7,30];
const cta='customEvent:cta_position',game='customEvent:game_slug';
const dataAPI='https://analyticsdata.googleapis.com/v1beta/properties/'+PROPERTY;
function knownCampaign(row){
 const [source,medium,campaign,id]=campaignFields.map(k=>row[k]);
 if(Object.hasOwn(slots.entries,id)){
   const [channel,country,,slug]=slots.entries[id];
   return source===channel&&medium===(['google','bing','naver'].includes(channel)?'organic':'organic_social')&&
     campaign==='cc_'+country.toLowerCase()+'_'+slug;
 }
 // Preserve previously supported sharing links. Never export arbitrary UTM input.
 if(medium!=='organic_social')return false;
 if(source==='share')return campaign==='cc_share'&&['copy','native','share','(not set)'].includes(id);
 return ['x','youtube'].includes(source)&&/^cc_(us_(genshin|kingshot)|jp_(nikke|genshin)|br_(kingshot|nikke))$/.test(campaign)
   &&['(not set)','legacy','post','short','video','thread','guide'].includes(id);
}
export function periods(now=Date.now()){
 const day=i=>kstDate(new Date(+now-86400000*i));
 const ranges=Object.fromEntries([...windows,28,90].map(n=>[n,{startDate:day(n),endDate:day(1)}]));
 ranges.previous7={startDate:day(14),endDate:day(8)};
 return ranges;
}
export function requests(now=Date.now(),customDimensions=[cta,game]){
 const out={},period=periods(now);
 const users=['totalUsers','activeUsers','newUsers'],events=['eventCount','totalUsers'];
 function add(key,dims,metrics,filters=[],days=90){
  out[key]={dateRanges:[period[days]],dimensions:dims.map(name=>({name})),metrics:metrics.map(name=>({name})),
    dimensionFilter:{andGroup:{expressions:[exact('hostName',approved),...filters]}},limit:'5000'};
 }
 for(const days of [...windows,28,90,'previous7']){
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
 const campaignPrefix={filter:{fieldName:'sessionManualCampaignName',stringFilter:{matchType:'BEGINS_WITH',value:'cc_',caseSensitive:true}}};
 const campaignFilters=[exact('eventName',['page_view',...partners,'catalog_click']),campaignPrefix];
 add('campaigns',[...campaignFields,'eventName'],events,campaignFilters);
 // Keep the original deduplicated campaign totals independent of country splits.
 add('campaignCountries',[...campaignFields,'countryId','eventName'],events,campaignFilters);
 const traffic=['totalUsers','sessions','newUsers'];
 const funnel=[...partners,...intent,'catalog_click','outbound_recharge_click','game_detail_view','topup_product_view','topup_cta_view','topup_cta_click'];
 const tagged=[exact('eventName',['page_view',...funnel]),campaignPrefix];
 for(const n of windows){
   add('countries'+n,['countryId'],users,[],n);
   add('channels'+n,['sessionDefaultChannelGroup'],traffic,[],n);
   add('googleOrganic'+n,[],traffic,[exact('sessionSource',['google']),exact('sessionMedium',['organic'])],n);
   add('social'+n,[],traffic,[{orGroup:{expressions:[
     exact('sessionDefaultChannelGroup',['Organic Social']),exact('sessionManualMedium',['organic_social'])
   ]}}],n);
   add('affiliateCountry'+n,['eventName','countryId','deviceCategory'],events,[exact('eventName',funnel)],n);
   add('affiliatePage'+n,['eventName','pagePath'],events,[exact('eventName',funnel)],n);
   add('campaignTraffic'+n,campaignFields,traffic,[campaignPrefix],n);
   add('campaigns'+n,[...campaignFields,'eventName'],events,tagged,n);
   add('campaignCountries'+n,[...campaignFields,'countryId','eventName'],events,tagged,n);
   add('campaignDevices'+n,[...campaignFields,'deviceCategory','eventName'],events,tagged,n);
   // Reserve one dimension for hostName (filter only). Device totals already
   // have their own report and must not be reconstructed from country splits.
   if(customDimensions.includes(cta)){
     const positions=[cta,...(customDimensions.includes(game)?[game]:[])];
     add('campaignCta'+n,[...campaignFields,'countryId','eventName',...positions],events,tagged,n);
   }
 }
 return out;
}
export async function report(token,now=Date.now(),get=requestJSON){
 const output={checked:new Date(now).toISOString(),periods:periods(now),rows:{},limited:[],missing:[],unavailable:[],customDimensions:[]};
 const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
 const post=(method,body)=>get(dataAPI+':'+method,{method:'POST',headers,body:JSON.stringify(body)});
 let ctaShape;
 // Test a narrower shape only on a schema rejection. Never retry a quota,
 // transport or credential failure here. Never drop attribution or site filters.
 async function narrower(body){
   const dimensions=body.dimensions.filter(d=>d.name!=='countryId'&&d.name!==game);
   const metrics=body.metrics.filter(m=>m.name==='eventCount');
   const options=await post('checkCompatibility',{dimensions,metrics,dimensionFilter:body.dimensionFilter,compatibilityFilter:'COMPATIBLE'});
   if(options.dimensionCompatibilities?.some(d=>d.compatibility==='COMPATIBLE'&&d.dimensionMetadata?.apiName===game)
     &&output.customDimensions.includes(game))dimensions.push({name:game});
   else if(options.metricCompatibilities?.some(m=>m.compatibility==='COMPATIBLE'&&m.metricMetadata?.apiName==='totalUsers'))metrics.push({name:'totalUsers'});
   return {dimensions,metrics};
 }
 try{
   const metadata=await get(dataAPI+'/metadata',{method:'GET',headers});
   output.customDimensions=[cta,game].filter(key=>metadata.dimensions?.some(d=>d.apiName===key));
 }catch{output.missing.push('metadata');}
 if(!output.customDimensions.includes(cta))output.unavailable.push(...windows.map(n=>'campaignCta'+n));
 for(const [id,original] of Object.entries(requests(now,output.customDimensions))){
   const isCta=id.startsWith('campaignCta');
   let body=isCta&&ctaShape?{...original,...ctaShape}:original;
   try{
    let res;
    try{res=await post('runReport',body);}
    catch(error){
      if(!isCta||error?.code!=='HTTP_400'||ctaShape)throw error;
      ctaShape=await narrower(body);
      body={...body,...ctaShape};
      res=await post('runReport',body);
    }
    if(isCta)output.ctaShape={dimensions:body.dimensions.map(d=>d.name),metrics:body.metrics.map(m=>m.name)};
    if(res.metadata?.timeZone&&res.metadata.timeZone!=='Asia/Seoul')throw Error('Property date mismatch');
    if(res.metadata?.subjectToThresholding||res.metadata?.dataLossFromOtherRow||res.metadata?.samplingMetadatas?.length||res.rowCount>5000)output.limited.push(id);
    output.rows[id]=(res.rows||[]).map(row=>Object.fromEntries([
       ...body.dimensions.map(({name},i)=>[name,row.dimensionValues[i].value]),
       ...body.metrics.map(({name},i)=>{
         const raw=row.metricValues[i].value;
         if(!/^\d+$/.test(raw)||!Number.isSafeInteger(Number(raw)))throw Error('Missing count');
         return [name,Number(raw)];
       })
    ])).filter(row=>(!row.pagePath||/^\/(?:[a-z0-9-]+\/)*$/.test(row.pagePath))&&
      (!Object.hasOwn(row,'countryId')||/^(?:[A-Z]{2}|\(not set\))$/.test(row.countryId))&&
      (!Object.hasOwn(row,'sessionManualCampaignName')||knownCampaign(row))&&
      (!Object.hasOwn(row,'deviceCategory')||/^(desktop|mobile|tablet|smart tv|\(not set\))$/.test(row.deviceCategory))&&
      [cta,game].every(k=>!Object.hasOwn(row,k)||/^(?:[a-z0-9_-]{1,64}|\(not set\))$/.test(row[k])));
   }catch(error){
     if(isCta)output.ctaFailure=['HTTP_400','HTTP_403','HTTP_429','TIMEOUT'].includes(error?.code)?error.code:'UNAVAILABLE';
     output.missing.push(id);
   }
 }
 return output;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 try{
  if(process.env.GITHUB_ACTIONS!=='true'||!process.env.RUNNER_TEMP)throw Error();
  const summary=await report(await authorize(process.env.GA4_SERVICE_ACCOUNT_JSON));
  if(!summary.rows.total90||!summary.rows.total1)throw Error();
  writeFileSync(join(process.env.RUNNER_TEMP,'acquisition.jwe'),seal(summary),{flag:'wx',mode:0o600});
  if(summary.missing.length)console.warn('::warning::Some optional aggregate dimensions were unavailable.');
 }catch{console.error('::error::Aggregate reporting unavailable. Check property access.');process.exitCode=1;}
}
