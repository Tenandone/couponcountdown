// Offline by design. Reads only local catalog and authorized snapshots, never follows affiliate links.
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import catalog from '../data/catalog.json' with {type:'json'};
import policy from '../data/offers.json' with {type:'json'};
import {destinationFor,matchesReferral,offerFor,referralStatus} from '../src/offers.mjs';

import {checkedQuotes,issuerFor} from '../src/deal.mjs';

const byUrl=new Map(catalog.items.map(g=>[g.url,g]));
const slugSet=new Set(catalog.items.map(g=>g.slug));

export function inspectInventory(snapshot,now=Date.now()){
  const age=now-Date.parse(snapshot?.checkedAt);
  if(snapshot?.schemaVersion!==1||snapshot.provider!=='lootbar'||!Array.isArray(snapshot.products)||
     !/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(snapshot.checkedAt)||
     !new Date(Date.parse(snapshot.checkedAt)).toISOString().startsWith(snapshot.checkedAt.slice(0,19))||
     !(age>=0&&age<14*86400000))throw Error('invalid-or-stale-inventory');
  const result=new Map();
  for(const v of snapshot.products){
    if(!slugSet.has(v?.slug)||result.has(v.slug))throw Error('unknown-or-duplicate-product');
    const item=byUrl.get(v.url);
    const state=!item||item.slug!==v.slug?'url-mismatch':
      v.httpStatus!==200?'http-failure':
      !matchesReferral(item,v.finalUrl)?'destination-or-campaign-mismatch':
      v.status!=='available'?'seller-hold':'matched';
    result.set(v.slug,state);
  }
  return result;
}

export function assess({snapshot=null,now=Date.now()}={}){
  const inventory=snapshot===null?null:inspectInventory(snapshot,now);
  const quotes=checkedQuotes(undefined,now);
  const promo=policy.promoCode;
  const hasDiscount=quotes.some(q=>q.code==='luckup');
  if(promo?.name!=='luckup'||promo.show!==hasDiscount||promo.status!==(hasDiscount?'verified':'unverified'))
    throw Error('promotion-needs-reviewed-evidence');
  if(byUrl.size!==catalog.items.length||slugSet.size!==catalog.items.length||
    Object.keys(policy.products).some(slug=>!slugSet.has(slug)))throw Error('catalog-policy-mismatch');
  const errors=[],rows=catalog.items.map(g=>{
    const current=offerFor(g,'',now),proof=referralStatus(g),route=destinationFor(g,'',now);
    const feed=inventory?(inventory.get(g.slug)||'not-in-inventory'):'not-connected';
    if(proof!=='archived-match'||!Object.hasOwn(policy.products,g.slug)||
        ['unverified-product','invalid-region-data','missing-exclusions'].includes(current.reason)||
        (route.grade==='C'&&policy.products[g.slug].grade==='B'&&route.reason!=='weak-evidence')||
        (current.enabled&&inventory&&feed!=='matched'))errors.push(g.slug);
    const conditions=issuerFor(g.slug),prices=quotes.filter(q=>q.slug===g.slug);
    return {slug:g.slug,category:g.category,originalUrl:proof==='archived-match'?g.url:'REDACTED',
      proof,renderedCampaign:g.renderedVerification?.finalUrl===g.url?'shop-ten':'utm-ten',
      status:current.state,reason:current.reason,exposeLink:current.enabled,inventory:feed,
      source:current.source||'',productChecked:current.checkedAt||'',nextReviewAt:route.nextReviewAt||'',externalUntil:route.externalUntil||'',
      grade:route.grade,linkType:route.linkType,destination:route.url||'',reviewStatus:route.reviewStatus,
      linkStatus:route.linkStatus,productStatus:route.productStatus,affiliateStatus:route.affiliateStatus,
      discoveryOnly:policy.products[g.slug]?.indexLanguages||'absent',indexChecked:policy.publicDiscovery.checkedAt,
      servers:current.servers.join('|'),excludedServers:current.excluded.join('|'),countryFulfillment:'unknown',
      issuer:conditions?.name||'',issuerPolicy:conditions?.source||'',issuerReview:conditions?.checkedOn||'',
      reviewedPrices:prices.length,commission:'unverified',luckup:prices.some(q=>q.code==='luckup')?'scoped-terms':'unverified'};
  });
  return {rows,errors,counts:{catalog:rows.length,info:rows.filter(r=>r.linkType==='info').length,shopOnly:rows.filter(r=>r.linkType==='catalog').length,reviewOnly:rows.filter(r=>r.status==='review').length,
    unsupported:rows.filter(r=>r.status==='unsupported').length,
    eligible:rows.filter(r=>r.exposeLink).length,restricted:rows.filter(r=>r.status==='restricted').length,
    referralMatches:rows.filter(r=>r.proof==='archived-match').length,
    archivedUtm:rows.filter(r=>r.renderedCampaign==='utm-ten').length}};
}

export function scanHTML(html,now=Date.now(),strict=false){
  const found=[];let unsafe=0;
  const language=html.match(/<body[^>]* data-locale="([a-z0-9-]+)"/)?.[1]||'ko';
  for(const match of html.matchAll(/<(?:a\s|article\s(?=[^>]*data-destination=))[^>]*>/gi)){
    const tag=match[0],pairs=[...tag.matchAll(/\s([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+))/g)]
      .map(m=>/** @type {[string,string]} */([m[1].toLowerCase(),m[2]??m[3]??m[4]]));
    const attrs=new Map(pairs);
    const href=attrs.get('href')||'';
    const rel=(attrs.get('rel')||'').split(/\s+/);
    const compact=tag.startsWith('<article ');
    if(!compact&&!/lootbar\.|buffhub\./i.test(tag)&&!attrs.has('data-discovery')&&!['lootbar','buffhub'].includes(attrs.get('data-outbound')))continue;
    const slug=attrs.get(compact?'data-slug':'data-game'),d=destinationFor(slug,'',now,language);
    const deferred=attrs.get('data-market-url'),url=compact?attrs.get('data-destination'):deferred||href;
    if(!d.url||!slug||attrs.size!==pairs.length||url!==d.url||attrs.has('data-review-until')){unsafe++;continue;}
    if(compact){
      if(!['info','catalog'].includes(d.linkType)||attrs.get('data-type')!==d.linkType||attrs.get('data-category')!==d.category||
        attrs.get('data-availability')!==(d.grade==='B'?'information':'catalog')||attrs.get('data-affiliate')!==d.affiliateStatus||
        attrs.get('data-next')!==(d.nextReviewAt||'')||(attrs.get('data-stop')||null)!==d.externalUntil){unsafe++;continue;}
    }else{
      const discovery=d.linkType==='catalog',regional=d.linkType==='regional';
      if(discovery!==attrs.has('data-discovery')||discovery===attrs.has('data-outbound')||
        attrs.get(discovery?'data-discovery':'data-outbound')!==d.provider||
        !rel.includes('sponsored')||!rel.includes('noopener')||
        regional!==attrs.has('data-market-url')||regional&&(!deferred||attrs.has('href')||attrs.get('aria-disabled')!=='true')||
        !d.enabled&&attrs.get('data-link-type')!==d.linkType||
        (strict&&(attrs.get('data-link-type')!==d.linkType||attrs.get('data-category')!==d.category||
           (attrs.get('data-next-review')||null)!==d.nextReviewAt||(attrs.get('data-external-until')||null)!==d.externalUntil||
           attrs.get('data-affiliate-status')!==d.affiliateStatus||d.enabled&&attrs.get('data-excluded')!==d.excluded.join(',')||
           !attrs.get('data-position')||attrs.get('target')!=='_blank'))){unsafe++;continue;}
    }
    if(d.provider==='lootbar'&&d.linkType!=='catalog')found.push(slug);
  }
  return {unsafe,found};
}

export async function checkHTML(folder,now=Date.now()){
  const files=(await fs.readdir(folder,{recursive:true})).filter(f=>f.endsWith('.html'));
  let unsafe=0,count=0;const active=new Set();
  for(const file of files){
    const s=scanHTML(await fs.readFile(path.join(folder,file),'utf8'),now,true);
    unsafe+=s.unsafe;count+=s.found.length;
    for(const slug of s.found)active.add(slug);
  }
  return {htmlFiles:files.length,linkInstances:count,linkedProducts:active.size,unsafe};
}
const csvCell=v=>'"'+String(v).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"';
export function exportCSV(rows){
  const keys=Object.keys(rows[0]);
  return '\ufeff'+[keys,...rows.map(row=>keys.map(k=>row[k]))].map(a=>a.map(csvCell).join(',')).join('\r\n')+'\r\n';
}

async function main(){
  const args=process.argv.slice(2);
  let scan=false,out=null,snapshot;
  for(let i=0;i<args.length;i++){
    if(args[i]==='--dist')scan=true;
    else if(args[i]==='--csv')out=args[++i];
    else if(args[i]==='--inventory')snapshot=JSON.parse(await fs.readFile(args[++i],'utf8'));
    else throw Error('bad-flags');
  }
  const {rows,errors,counts}=assess({snapshot});
  if(out){
    if(!out.endsWith('.csv'))throw Error('bad-export-extension');
    await fs.writeFile(out,exportCSV(rows),{flag:'wx'});
  }
  const rendered=scan?await checkHTML('dist'):null;
  console.log(JSON.stringify({counts,rendered,flaggedCount:errors.length,inventory:snapshot?'supplied':'not-connected'}));
  if(errors.length||rendered?.unsafe||(scan&&!rendered?.htmlFiles))process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  main().catch(()=>{console.error('Offer review failed. Check the input schema, snapshot freshness and output path.');process.exitCode=2;});
}
