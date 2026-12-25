// Local review of explicitly authorized, normalized quotes, never a feed importer or publisher.
// No URLs, user identifiers, order rows or payment credentials belong in the quote format.
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {offerFor} from '../src/offers.mjs';

const dimensions='slug sku server country currency quantity unit payment audience'.split(' ');
const quoteKeys=[...dimensions,'capturedAt','validUntil','sourceDigest','priceMicros','taxMicros','feeMicros','discountMicros','payableMicros','code'];
function validate(ok){if(!ok)throw Error('invalid or expired price evidence');}
const strict=(row,keys)=>validate(row&&typeof row==='object'&&Object.keys(row).length===keys.length&&keys.every(k=>Object.hasOwn(row,k)));
const micros=n=>Number.isSafeInteger(n)&&n>=0;
function stamp(raw){
  validate(typeof raw==='string'&&/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(raw));
  const t=Date.parse(raw);
  validate(Number.isFinite(t)&&new Date(t).toISOString().slice(0,19)===raw.slice(0,19));
  return t;
}
function validateQuote(q,now,merchant){
  strict(q,quoteKeys);
  validate(dimensions.filter(k=>k!=='quantity').every(k=>typeof q[k]==='string'));
  validate(/^[a-z0-9-]{1,75}$/.test(q.slug)&&/^[a-zA-Z0-9_-]{1,48}$/.test(q.sku));
  validate(/^[A-Z]{2}$/.test(q.country)&&/^[A-Z]{3}$/.test(q.currency));
  validate(/^[A-Za-z][A-Za-z0-9 /-]{0,32}$/.test(q.server)&&/^[a-z][a-z0-9_-]{0,20}$/.test(q.unit));
  validate(['standard','new','returning'].includes(q.audience)&&['card','wallet','bank','carrier','voucher'].includes(q.payment));
  validate(Number.isSafeInteger(q.quantity)&&q.quantity>0&&q.quantity<=1e9&&
    typeof q.sourceDigest==='string'&&/^[a-f0-9]{64}$/.test(q.sourceDigest));
  const start=stamp(q.capturedAt),end=stamp(q.validUntil);
  validate(start<=now&&now<end&&end-start<=86400000);
  const money=[q.priceMicros,q.taxMicros,q.feeMicros,q.discountMicros,q.payableMicros];
  const gross=q.priceMicros+q.taxMicros+q.feeMicros;
  validate(money.every(micros)&&Number.isSafeInteger(gross)&&q.payableMicros>0&&q.priceMicros>0&&
    q.discountMicros<=q.priceMicros&&gross-q.discountMicros===q.payableMicros);
  validate((q.code===''&&q.discountMicros===0)||(merchant&&q.code==='luckup'&&q.discountMicros>0));
  const listing=offerFor(q.slug,q.country,now);
  validate(listing.enabled&&!listing.excluded.includes(q.server.toUpperCase()));
  // An undocumented server mapping must be reviewed, including restricted products.
  validate(listing.servers.includes(q.server));
  return start;
}
export function compareQuotes(input,now=Date.now()){
  strict(input,['schemaVersion','source','official','lootbar','promotion']);
  validate(input.schemaVersion===1&&input.source==='authorized-export');
  const a=input.official,b=input.lootbar;
  const ta=validateQuote(a,now,false),tb=validateQuote(b,now,true);
  validate(Math.abs(ta-tb)<=3600000&&a.sourceDigest!==b.sourceDigest&&dimensions.every(k=>a[k]===b[k]));
  if(b.code){
    const p=input.promotion;
    strict(p,[...dimensions,'code','startsAt','endsAt','termsDigest','discountMicros']);
    validate(dimensions.every(k=>p[k]===b[k])&&p.code===b.code&&p.discountMicros===b.discountMicros);
    validate(typeof p.termsDigest==='string'&&/^[a-f0-9]{64}$/.test(p.termsDigest)&&![a.sourceDigest,b.sourceDigest].includes(p.termsDigest));
    validate(stamp(p.startsAt)<=tb&&stamp(p.endsAt)>=stamp(b.validUntil));
  }else validate(input.promotion===null);
  return {mode:'local-review-only',publish:false,sourceAuthenticated:false,
    currency:a.currency,officialMicros:a.payableMicros,merchantMicros:b.payableMicros,
    differenceMicros:a.payableMicros-b.payableMicros,conditionalPromo:b.code!==''};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const [file,...extra]=process.argv.slice(2);
    validate(!extra.length&&file?.endsWith('.json')&&!/^(?:[\\/]{2}|[a-z]+:\/\/)/i.test(file));
    const raw=await readFile(resolve(file),'utf8');
    validate(raw.length<=65536);
    console.log(JSON.stringify(compareQuotes(JSON.parse(raw.replace(/^\ufeff/,'')))));
  }catch{
    console.error('Price comparison withheld. Review normalized local evidence, matching terms and timestamps.');
    process.exitCode=1;
  }
}
