// Local monthly report. The two CSV inputs contain anonymous aggregates and pseudonymous
// transaction keys only. No network, cookies, customer identifiers or exchange-rate assumptions.
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';

const dimensions=['period','site','country','language','game','placement','experiment','currency'];
export const audienceColumns=[...dimensions,'visitors','new_users','affiliate_clicks','adsense_micros',
  'operating_cost_micros','acquisition_cost_micros','partner_complete'];
// The legacy traffic file has no provider. Never infer it from the game, campaign or ledger.
export const providerAudienceColumns=[...audienceColumns,'provider','affiliate_impressions'];
export const orderColumns=[...dimensions,'provider','transaction_key','status','commission_micros'];
// Device appears in both files. Repeat classification comes only from the seller.
export const performanceColumns=[...providerAudienceColumns,'device','game_card_impressions','searches','search_outbounds','provider_unique_visitors'];
export const surfaceColumns=[...performanceColumns,'button_clicks'];
export const settlementColumns=[...orderColumns,'device','purchase_kind'];
// Optional seller statement. Buyer counts are provider-level monthly distinct counts,
// not per-transaction flags. Payouts are actual amounts attributed to each order.
export const payoutColumns=[...settlementColumns,'payout_micros','payout_period','provider_new_buyers','provider_repeat_buyers'];
const providers=['buffhub','lootbar','unknown'];
const lootbarGames=new Set(['genshin-impact','honkai-star-rail','zenless-zone-zero','last-war-survival',
  'pubg','nikke','tiles-survive','wuthering-waves','gossip-harbor-merge-story','sword-of-justice','taka']);
function currentScope({site,game,provider}){
  if(provider==='unknown')return 'unknown';
  if(site!=='couponcountdown.com')return 'other-site';
  if((provider==='buffhub'&&game==='kingshot')||(provider==='lootbar'&&lootbarGames.has(game)))return 'current';
  return 'outside';
}
const sites=['couponcountdown.com','kingshotdata.kr','tilessurvive.net','unknown'];
function requireValue(ok,field='schema'){if(!ok)throw Error('Invalid input: '+field);}
function table(source,...schemas){
  requireValue(typeof source==='string'&&source.length<=16*1024*1024);
  const lines=source.replace(/^\ufeff/,'').replace(/\r?\n$/,'').split(/\r?\n/);
  // Restrict imports to a narrow format, never echo the row or a customer-provided header.
  const fields=line=>line.split(',').map(x=>{
    const cell=x.startsWith('"')&&x.endsWith('"')?x.slice(1,-1):x;
    requireValue(!/["\r\n\t]/.test(cell));return cell;
  });
  const header=fields(lines.shift());
  const matches=c=>header.length===c.length&&c.every(k=>header.includes(k));
  requireValue(schemas.some(matches),'columns');
  return lines.map(line=>{
    const values=fields(line);
    requireValue(values.length===header.length,'field count');
    const row=Object.fromEntries(header.map((k,i)=>[k,values[i]]));
    requireValue(/^20\d\d-(?:0[1-9]|1[0-2])$/.test(row.period),'period');
    requireValue(sites.includes(row.site),'site');
    requireValue(/^(?:[A-Z]{2}|unknown)$/.test(row.country),'country');
    requireValue(/^(?:[a-z]{2,3}(?:-[A-Za-z0-9]{2,4})?|unknown)$/.test(row.language),'language');
    requireValue(/^[A-Z]{3}$/.test(row.currency),'currency');
    for(const k of ['game','placement'])requireValue(/^[a-z0-9][a-z0-9_-]{0,70}$/.test(row[k]),k);
    requireValue(/^(?:E\d{2,3}(?:[-_][AB])?|unknown|control)$/.test(row.experiment),'experiment');
    if(Object.hasOwn(row,'device'))requireValue(['mobile','tablet','desktop','unknown'].includes(row.device),'device');
    if(Object.hasOwn(row,'purchase_kind'))requireValue(['first','repeat','unknown'].includes(row.purchase_kind),'purchase kind');
    return row;
  });
}
const readInt=value=>{
  if(value==='')return null;
  requireValue(/^(?:0|[1-9]\d*)$/.test(value)&&Number.isSafeInteger(Number(value)),'integer');
  return Number(value);
};
const sum=(...a)=>{
  if(a.includes(null))return null;
  const result=a.reduce((n,v)=>n+v,0);
  requireValue(Number.isSafeInteger(result),'range');
  return result;
};
const ratio=(a,b,scale=1)=>a===null||!b?null:Number((a/b*scale).toFixed(6));
const key=row=>dimensions.map(k=>row[k]).join('|');
const labels=row=>Object.fromEntries(dimensions.map(k=>[k,row[k]]));

// Count provider totals independently of the legacy, all-partner financial cells.
// An order-only record contributes its observed commission but no traffic denominator.
function summarizeProviders(rows,group=''){
  const groups=new Map();
  for(const row of rows){
    // Keep historical or inconsistent assignments out of today's provider totals.
    const id=[row.period,row.site,row.currency,row.provider,row.scope,group?row[group]:''].join('|');
    if(!groups.has(id))groups.set(id,{period:row.period,site:row.site,currency:row.currency,
      provider:row.provider,...(group?{[group]:row[group]}:{}),scope:row.scope,coverage:true,
      segments:0,unmatched:0,affiliateImpressions:0,affiliateClicks:0,approved:0,approvedMicros:0,
      cardImpressions:0,searches:0,searchOutbounds:0,repeatOrders:0,repeatMicros:0,uniqueVisitors:null,largestSegment:0,
      buttonClicks:0,firstBuyers:null,repeatBuyers:null,payoutMicros:0,payoutPeriods:new Set()});
    const m=groups.get(id);
    m.segments++;
    if(row.unmatched)m.unmatched++;
    m.coverage=m.coverage&&row.coverage;
    // Supplier-level visitors are non-additive. A single monthly count may be repeated
    // on multiple rows of the same scope but it must agree exactly throughout.
    if(!group&&row.providerUniqueVisitors!=null){
      requireValue(m.uniqueVisitors===null||m.uniqueVisitors===row.providerUniqueVisitors,'unique visitors');
      m.uniqueVisitors=row.providerUniqueVisitors;
    }
    m.largestSegment=Math.max(m.largestSegment,row.visitors||0);
    if(!group)for(const k of ['firstBuyers','repeatBuyers']){
      if(row[k]==null)continue;
      requireValue(m[k]===null||m[k]===row[k],'monthly buyers');
      m[k]=row[k];
    }
    for(const month of row.payoutPeriods||[])m.payoutPeriods.add(month);
    for(const field of ['affiliateImpressions','affiliateClicks','approved','approvedMicros',
      'cardImpressions','searches','searchOutbounds','repeatOrders','repeatMicros','payoutMicros','buttonClicks'])
      m[field]=sum(m[field],row[field]??null);
  }
  return [...groups.values()].map(({largestSegment,...m})=>{
    requireValue(m.uniqueVisitors===null||m.uniqueVisitors>=largestSegment,'unique visitors');
    const matched=m.coverage&&m.scope==='current'&&(!group||!m[group].split(' / ').includes('unknown'));
    const observed=m.coverage||m.approved>0;
    const firstOrders=matched&&m.repeatOrders!==null?m.approved-m.repeatOrders:null;
    if(matched){
      requireValue(m.firstBuyers===null||m.firstBuyers<=(firstOrders??m.approved),'new buyers');
      requireValue(m.repeatBuyers===null||m.repeatBuyers<=(m.repeatOrders??m.approved),'repeat buyers');
    }
    return {...m,approved:observed?m.approved:null,approvedMicros:observed?m.approvedMicros:null,
      firstOrders,firstMicros:matched&&m.repeatMicros!==null&&m.approvedMicros!==null?m.approvedMicros-m.repeatMicros:null,
      firstBuyers:matched?m.firstBuyers:null,repeatBuyers:matched?m.repeatBuyers:null,
      payoutMicros:matched?m.payoutMicros:null,
      payoutPeriods:matched&&m.payoutMicros!==null?[...m.payoutPeriods].sort():null,
      matchedApproved:matched?m.approved:null,matchedApprovedMicros:matched?m.approvedMicros:null,
      clicksPerImpression:ratio(m.affiliateClicks,m.affiliateImpressions),
      buttonClicksPerImpression:ratio(m.buttonClicks,m.affiliateImpressions),
      searchOutboundRate:ratio(m.searchOutbounds,m.searches),
      approvedOrdersPerClick:matched?ratio(m.approved,m.affiliateClicks):null,
      epcMicros:matched?ratio(m.approvedMicros,m.affiliateClicks):null,
      affiliatePer1000VisitorsMicros:matched?ratio(m.approvedMicros,m.uniqueVisitors,1000):null,
      repeatOrders:matched?m.repeatOrders:null,repeatMicros:matched?m.repeatMicros:null,
      repeatOrderShare:matched?ratio(m.repeatOrders,m.approved):null};
  });
}

// Local integrity checks do not authenticate the owner or the reporting system.
// Never mix QA rows with a production export. Legacy CSV-only runs stay unverified.
export function buildReport(audienceCSV,ordersCSV=null,manifest=null){
  const audience=table(audienceCSV,audienceColumns,providerAudienceColumns,performanceColumns,surfaceColumns);
  requireValue(audience.length>0,'empty aggregate');
  const providerTraffic=Object.hasOwn(audience[0],'provider');
  const hasDevice=Object.hasOwn(audience[0],'device');
  const segmentKey=row=>key(row)+(providerTraffic?'|'+row.provider:'')+'|'+(row.device||'unknown');
  const supplied=ordersCSV!==null;
  const sha256=value=>createHash('sha256').update(value).digest('hex');
  if(manifest!==null){
    const keys=['schemaVersion','environment','traffic','ads','partner','audienceDigest','ordersDigest'];
    requireValue(manifest&&Object.keys(manifest).length===keys.length&&keys.every(k=>Object.hasOwn(manifest,k)),'sources');
    requireValue(manifest.schemaVersion===1&&['production','qa'].includes(manifest.environment),'environment');
    requireValue(manifest.traffic==='ga4-export'&&['adsense-final','unavailable'].includes(manifest.ads),'source');
    requireValue(manifest.audienceDigest===sha256(audienceCSV),'aggregate integrity');
    requireValue(manifest.ordersDigest===(supplied?sha256(ordersCSV):null)&&
      manifest.partner===(supplied?'partner-export':'unavailable'),'ledger integrity');
    if(manifest.ads==='unavailable')requireValue(audience.every(r=>r.adsense_micros===''),'ad source');
    if(!supplied)requireValue(audience.every(r=>r.partner_complete==='no'),'ledger coverage');
  }
  const orders=supplied?table(ordersCSV,orderColumns,settlementColumns,payoutColumns):[];
  const classified=Boolean(orders.length&&Object.hasOwn(orders[0],'purchase_kind'));
  const paidLedger=Boolean(orders.length&&Object.hasOwn(orders[0],'payout_micros'));
  const repeats=()=>({repeatOrders:classified?0:null,repeatMicros:classified?0:null,
    firstBuyers:null,repeatBuyers:null,payoutMicros:paidLedger?0:null,payoutPeriods:new Set()});
  const cells=new Map(),unique=new Map(),legacyLedger=new Map();
  let duplicates=0;
  for(const row of audience){
    if(providerTraffic)requireValue(providers.includes(row.provider),'provider');
    const k=segmentKey(row);
    requireValue(!cells.has(k),'duplicate aggregate');
    const visitors=readInt(row.visitors),newUsers=readInt(row.new_users);
    requireValue(visitors===null||newUsers===null||newUsers<=visitors,'new_users');
    requireValue(['yes','no'].includes(row.partner_complete),'partner_complete');
    const searches=hasDevice?readInt(row.searches):null,searchOutbounds=hasDevice?readInt(row.search_outbounds):null;
    const buttonClicks=Object.hasOwn(row,'button_clicks')?readInt(row.button_clicks):null;
    const affiliateClicks=readInt(row.affiliate_clicks);
    requireValue(buttonClicks===null||affiliateClicks===null||buttonClicks<=affiliateClicks,'button clicks');
    requireValue(searchOutbounds===null||searches===null||searchOutbounds<=searches,'search outbounds');
    cells.set(k,{...labels(row),provider:row.provider??'unknown',device:row.device||'unknown',
      ...repeats(),searches,searchOutbounds,cardImpressions:hasDevice?readInt(row.game_card_impressions):null,
      providerUniqueVisitors:hasDevice?readInt(row.provider_unique_visitors):null,
      affiliateImpressions:providerTraffic?readInt(row.affiliate_impressions):null,
      visitors,newUsers,affiliateClicks,buttonClicks,
      adsenseMicros:readInt(row.adsense_micros),operationMicros:readInt(row.operating_cost_micros),
      acquisitionMicros:readInt(row.acquisition_cost_micros),coverage:supplied&&row.partner_complete==='yes',
      approved:0,approvedMicros:0,pending:0,declined:0,refunded:0,unmatched:false});
  }
  for(const row of orders){
    const k=segmentKey(row);
    requireValue(/^[a-z][a-z0-9_-]{1,32}$/.test(row.provider),'provider');
    if(providerTraffic)requireValue(providers.includes(row.provider),'provider');
    requireValue(/^[a-f0-9]{32,64}$/.test(row.transaction_key),'transaction_key');
    requireValue(['approved','pending','declined','refunded'].includes(row.status),'status');
    const commission=readInt(row.commission_micros);
    requireValue(paidLedger||row.status!=='approved'||commission!==null,'approved commission');
    const payout=paidLedger?readInt(row.payout_micros):null;
    if(paidLedger){
      requireValue(row.status==='approved'||payout===null,'non-approved payment');
      requireValue(payout===null||commission===null||payout<=commission,'payment exceeds commission');
      requireValue(payout>0?/^20\d\d-(?:0[1-9]|1[0-2])$/.test(row.payout_period)&&row.payout_period>=row.period:
        row.payout_period==='','payment period');
    }
    const id=row.provider+'|'+row.transaction_key;
    const signature=[k,row.status,commission,row.purchase_kind,payout,row.payout_period,
      row.provider_new_buyers,row.provider_repeat_buyers].join('|');
    if(unique.has(id)){
      requireValue(unique.get(id)===signature,'conflicting transaction');
      duplicates++;continue;
    }
    unique.set(id,signature);
    if(!cells.has(k)){
      cells.set(k,{...labels(row),provider:providerTraffic?row.provider:'unknown',device:row.device||'unknown',
        ...repeats(),searches:null,searchOutbounds:null,cardImpressions:null,providerUniqueVisitors:null,
        affiliateImpressions:null,visitors:null,newUsers:null,affiliateClicks:null,buttonClicks:null,adsenseMicros:null,
        operationMicros:null,acquisitionMicros:null,coverage:false,approved:0,approvedMicros:0,
        pending:0,declined:0,refunded:0,unmatched:true});
    }
    const cell=cells.get(k);
    cell[row.status]++;
    if(paidLedger){
      for(const [field,column]of [['firstBuyers','provider_new_buyers'],['repeatBuyers','provider_repeat_buyers']]){
        const count=readInt(row[column]);
        if(count===null)continue;
        requireValue(cell[field]===null||cell[field]===count,'inconsistent monthly buyers');
        cell[field]=count;
      }
    }
    if(row.status==='approved'){
      cell.approvedMicros=sum(cell.approvedMicros,commission);
      cell.payoutMicros=sum(cell.payoutMicros,payout);
      if(payout>0)cell.payoutPeriods.add(row.payout_period);
      if(row.purchase_kind==='repeat'){
        cell.repeatOrders=sum(cell.repeatOrders,1);cell.repeatMicros=sum(cell.repeatMicros,commission);
      }else if(row.purchase_kind!=='first'){
        cell.repeatOrders=null;cell.repeatMicros=null;
      }
    }
    if(!providerTraffic){
      const ledgerKey=k+'|'+row.provider;
      if(!legacyLedger.has(ledgerKey))legacyLedger.set(ledgerKey,{...labels(row),provider:row.provider,device:row.device||'unknown',
        scope:currentScope(row),affiliateClicks:null,affiliateImpressions:null,coverage:false,
        approved:0,approvedMicros:0,unmatched:true});
      if(row.status==='approved'){
        const seen=legacyLedger.get(ledgerKey);
        seen.approved++;
        seen.approvedMicros=sum(seen.approvedMicros,commission);
      }
    }
  }
  // A seller row without a matching device/placement must not turn matching GA4
  // rows in that same reporting scope into a spurious zero-conversion result.
  const cohort=c=>[c.period,c.site,c.currency,c.provider,currentScope(c)].join('|');
  const incomplete=new Set([...cells.values()].filter(c=>c.unmatched).map(cohort));
  const sourceCells=[...cells.values()];
  const segments=sourceCells.map(c=>{
    if(providerTraffic&&incomplete.has(cohort(c)))c.coverage=false;
    const gross=c.coverage?sum(c.adsenseMicros,c.approvedMicros):null;
    const cost=sum(c.operationMicros,c.acquisitionMicros);
    const scope=currentScope(c);
    const matched=c.coverage&&scope==='current';
    return {...c,scope,clicksPerImpression:ratio(c.affiliateClicks,c.affiliateImpressions),
      buttonClicksPerImpression:ratio(c.buttonClicks,c.affiliateImpressions),
      firstBuyers:null,repeatBuyers:null,payoutMicros:matched?c.payoutMicros:null,
      payoutPeriods:matched&&c.payoutMicros!==null?[...c.payoutPeriods].sort():null,
      searchOutboundRate:ratio(c.searchOutbounds,c.searches),
      epcMicros:matched?ratio(c.approvedMicros,c.affiliateClicks):null,
      affiliatePer1000VisitorsMicros:matched?ratio(c.approvedMicros,c.visitors,1000):null,
      repeatOrders:matched?c.repeatOrders:null,repeatMicros:matched?c.repeatMicros:null,
      repeatOrderShare:matched?ratio(c.repeatOrders,c.approved):null,
      approved:supplied?c.approved:null,approvedMicros:supplied?c.approvedMicros:null,
      declined:supplied?c.declined:null,refunded:supplied?c.refunded:null,pending:supplied?c.pending:null,
      revenueMicros:gross,costMicros:cost,netMicros:cost===null||gross===null?null:sum(gross,-cost),
      revenuePer1000VisitorsMicros:ratio(gross,c.visitors,1000),
      acquisitionPerNewUserMicros:ratio(c.acquisitionMicros,c.newUsers),
      approvedOrdersPerClick:c.coverage&&(!providerTraffic||scope==='current')?ratio(c.approved,c.affiliateClicks):null};
  });
  const providerRows=providerTraffic?segments.map((s,i)=>({...s,
    firstBuyers:sourceCells[i].firstBuyers,repeatBuyers:sourceCells[i].repeatBuyers})):[
    ...segments.filter(r=>!r.unmatched).map(r=>({...r,coverage:false,approved:null,approvedMicros:null})),
    ...legacyLedger.values()
  ];
  const providerMonthly=summarizeProviders(providerRows);
  const providerGames=summarizeProviders(providerRows,'game');
  const providerDevices=summarizeProviders(providerRows,'device');
  const providerCountries=summarizeProviders(providerRows,'country');
  const providerCountryGames=summarizeProviders(providerRows.map(c=>({...c,countryGame:c.country+' / '+c.game})),'countryGame');
  const monthly=new Map();
  for(const row of segments){
    const id=row.period+'|'+row.currency;
    if(!monthly.has(id))monthly.set(id,{period:row.period,currency:row.currency,segments:0,
      approved:0,approvedMicros:0,adsenseMicros:0,revenueMicros:0,costMicros:0,netMicros:0});
    const m=monthly.get(id);
    m.segments++;
    for(const field of ['approved','approvedMicros','adsenseMicros','revenueMicros','costMicros','netMicros'])
      m[field]=sum(m[field],row[field]);
  }
  const environment=manifest?.environment??'unverified';
  const affiliateReady=environment==='production'&&providerTraffic&&supplied&&
    segments.every(row=>row.coverage&&!row.unmatched&&row.scope==='current'&&row.approvedMicros!==null);
  const reconciliation=environment==='production'&&manifest.ads==='adsense-final'&&
    segments.every(row=>row.coverage&&!row.unmatched&&row.netMicros!==null&&(!providerTraffic||row.scope==='current'));
  return {units:'millionths of segment currency',ordersSupplied:supplied,duplicates,
    environment,localDigestChecked:manifest!==null,sourceAuthenticated:false,
    eligibleForManualReconciliation:reconciliation,providerTraffic,providerMonthly,providerGames,
    providerDevices,providerCountries,providerCountryGames,eligibleForAffiliateReconciliation:affiliateReady,
    eligibleForProviderReconciliation:reconciliation&&providerTraffic,
    unmatched:segments.filter(r=>r.unmatched).length,segments,monthly:[...monthly.values()]};
}

async function localCSV(name){
  requireValue(typeof name==='string'&&name.endsWith('.csv')&&!/^(?:[\\/]{2}|[a-z]+:\/\/)/i.test(name),'local file');
  return readFile(path.resolve(name),'utf8');
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try {
    const args=process.argv.slice(2);
    let manifest=null;
    if(args[0]==='--sources'){
      const file=args[1];
      requireValue(typeof file==='string'&&file.endsWith('.json')&&!/^(?:[\\/]{2}|[a-z]+:\/\/)/i.test(file));
      manifest=JSON.parse((await readFile(path.resolve(file),'utf8')).replace(/^\ufeff/,''));
      requireValue(manifest!==null);
      args.splice(0,2);
    }
    requireValue(args.length===1||args.length===2);
    const report=buildReport(await localCSV(args[0]),args[1]?await localCSV(args[1]):null,manifest);
    process.stdout.write(JSON.stringify(report,null,2)+'\n');
  }catch{
    console.error('Revenue import rejected. Check headers, currency, units, coverage and transaction conflicts. No data printed.');
    process.exitCode=1;
  }
}
