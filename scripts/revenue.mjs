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
function table(source,columns,extended=null){
  requireValue(typeof source==='string'&&source.length<=16*1024*1024);
  const lines=source.replace(/^\ufeff/,'').replace(/\r?\n$/,'').split(/\r?\n/);
  // Restrict imports to a narrow format, never echo the row or a customer-provided header.
  const fields=line=>line.split(',').map(x=>{
    const cell=x.startsWith('"')&&x.endsWith('"')?x.slice(1,-1):x;
    requireValue(!/["\r\n\t]/.test(cell));return cell;
  });
  const header=fields(lines.shift());
  const matches=c=>header.length===c.length&&c.every(k=>header.includes(k));
  requireValue(matches(columns)||(extended&&matches(extended)),'columns');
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
function summarizeProviders(rows,includeGame){
  const groups=new Map();
  for(const row of rows){
    // Keep historical or inconsistent assignments out of today's provider totals.
    const id=[row.period,row.site,row.currency,row.provider,row.scope,includeGame?row.game:''].join('|');
    if(!groups.has(id))groups.set(id,{period:row.period,site:row.site,currency:row.currency,
      provider:row.provider,...(includeGame?{game:row.game}:{}),scope:row.scope,coverage:true,
      segments:0,unmatched:0,affiliateImpressions:0,affiliateClicks:0,approved:0,approvedMicros:0});
    const m=groups.get(id);
    m.segments++;
    if(row.unmatched)m.unmatched++;
    m.coverage=m.coverage&&row.coverage;
    for(const field of ['affiliateImpressions','affiliateClicks','approved','approvedMicros'])
      m[field]=sum(m[field],row[field]);
  }
  return [...groups.values()].map(m=>{
    const matched=m.coverage&&m.scope==='current';
    const observed=m.coverage||m.approved>0;
    return {...m,approved:observed?m.approved:null,approvedMicros:observed?m.approvedMicros:null,
      matchedApproved:matched?m.approved:null,matchedApprovedMicros:matched?m.approvedMicros:null,
      clicksPerImpression:ratio(m.affiliateClicks,m.affiliateImpressions),
      approvedOrdersPerClick:matched?ratio(m.approved,m.affiliateClicks):null};
  });
}

// Local integrity checks do not authenticate the owner or the reporting system.
// Never mix QA rows with a production export. Legacy CSV-only runs stay unverified.
export function buildReport(audienceCSV,ordersCSV=null,manifest=null){
  const audience=table(audienceCSV,audienceColumns,providerAudienceColumns);
  requireValue(audience.length>0,'empty aggregate');
  const providerTraffic=Object.hasOwn(audience[0],'provider');
  const segmentKey=row=>key(row)+(providerTraffic?'|'+row.provider:'');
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
  const orders=supplied?table(ordersCSV,orderColumns):[];
  const cells=new Map(),unique=new Map(),legacyLedger=new Map();
  let duplicates=0;
  for(const row of audience){
    if(providerTraffic)requireValue(providers.includes(row.provider),'provider');
    const k=segmentKey(row);
    requireValue(!cells.has(k),'duplicate aggregate');
    const visitors=readInt(row.visitors),newUsers=readInt(row.new_users);
    requireValue(visitors===null||newUsers===null||newUsers<=visitors,'new_users');
    requireValue(['yes','no'].includes(row.partner_complete),'partner_complete');
    cells.set(k,{...labels(row),provider:row.provider??'unknown',
      affiliateImpressions:providerTraffic?readInt(row.affiliate_impressions):null,
      visitors,newUsers,affiliateClicks:readInt(row.affiliate_clicks),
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
    requireValue(row.status!=='approved'||commission!==null,'approved commission');
    const id=row.provider+'|'+row.transaction_key;
    const signature=[k,row.status,commission].join('|');
    if(unique.has(id)){
      requireValue(unique.get(id)===signature,'conflicting transaction');
      duplicates++;continue;
    }
    unique.set(id,signature);
    if(!cells.has(k)){
      cells.set(k,{...labels(row),provider:providerTraffic?row.provider:'unknown',
        affiliateImpressions:null,visitors:null,newUsers:null,affiliateClicks:null,adsenseMicros:null,
        operationMicros:null,acquisitionMicros:null,coverage:false,approved:0,approvedMicros:0,
        pending:0,declined:0,refunded:0,unmatched:true});
    }
    const cell=cells.get(k);
    cell[row.status]++;
    if(row.status==='approved')cell.approvedMicros=sum(cell.approvedMicros,commission);
    if(!providerTraffic){
      const ledgerKey=k+'|'+row.provider;
      if(!legacyLedger.has(ledgerKey))legacyLedger.set(ledgerKey,{...labels(row),provider:row.provider,
        scope:currentScope(row),affiliateClicks:null,affiliateImpressions:null,coverage:false,
        approved:0,approvedMicros:0,unmatched:true});
      if(row.status==='approved'){
        const seen=legacyLedger.get(ledgerKey);
        seen.approved++;
        seen.approvedMicros=sum(seen.approvedMicros,commission);
      }
    }
  }
  const segments=[...cells.values()].map(c=>{
    const gross=c.coverage?sum(c.adsenseMicros,c.approvedMicros):null;
    const cost=sum(c.operationMicros,c.acquisitionMicros);
    const scope=currentScope(c);
    return {...c,scope,clicksPerImpression:ratio(c.affiliateClicks,c.affiliateImpressions),
      approved:supplied?c.approved:null,approvedMicros:supplied?c.approvedMicros:null,
      declined:supplied?c.declined:null,refunded:supplied?c.refunded:null,pending:supplied?c.pending:null,
      revenueMicros:gross,costMicros:cost,netMicros:cost===null||gross===null?null:sum(gross,-cost),
      revenuePer1000VisitorsMicros:ratio(gross,c.visitors,1000),
      acquisitionPerNewUserMicros:ratio(c.acquisitionMicros,c.newUsers),
      approvedOrdersPerClick:c.coverage&&(!providerTraffic||scope==='current')?ratio(c.approved,c.affiliateClicks):null};
  });
  const providerRows=providerTraffic?segments:[
    ...segments.filter(r=>!r.unmatched).map(r=>({...r,coverage:false,approved:null,approvedMicros:null})),
    ...legacyLedger.values()
  ];
  const providerMonthly=summarizeProviders(providerRows,false);
  const providerGames=summarizeProviders(providerRows,true);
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
  const reconciliation=environment==='production'&&manifest.ads==='adsense-final'&&
    segments.every(row=>row.coverage&&!row.unmatched&&row.netMicros!==null&&(!providerTraffic||row.scope==='current'));
  return {units:'millionths of segment currency',ordersSupplied:supplied,duplicates,
    environment,localDigestChecked:manifest!==null,sourceAuthenticated:false,
    eligibleForManualReconciliation:reconciliation,providerTraffic,providerMonthly,providerGames,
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
