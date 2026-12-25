// Offline, permission-gated normalization. A successful check never publishes a deal.
import {lstat,readFile,realpath,writeFile} from 'node:fs/promises';
import {dirname,resolve,relative,isAbsolute,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {TextDecoder} from 'node:util';
import {checkedQuotes} from '../src/deal.mjs';
import policy from '../data/offers.json' with {type:'json'};
import deals from '../data/deals.json' with {type:'json'};

const assert=ok=>{if(!ok)throw Error('review required');};
const exact=(row,keys)=>assert(row&&typeof row==='object'&&!Array.isArray(row)&&
  Object.keys(row).length===keys.length&&keys.every(k=>Object.hasOwn(row,k)));

// The operator must normalize an authorized statement without personal data and
// separately attest both the right to display it and the exact promotion terms.
export function prepareReview(input,now=Date.now()){
  exact(input,['schemaVersion','provider','publicationPermission','promoCode','verifiedQuotes']);
  assert(input.schemaVersion===1&&input.provider==='lootbar'&&input.publicationPermission==='approved');
  const {promoCode:p,verifiedQuotes:records}=input;
  exact(p,['name','status','show']);
  assert(Array.isArray(records)&&records.length>0&&records.length<=1000);
  const hasCode=records.some(q=>Boolean(q?.pair?.lootbar?.code));
  assert(p.name==='luckup'&&p.show===hasCode&&p.status===(hasCode?'verified':'unverified'));
  checkedQuotes(records,now,p);
  // Retain the exact site schema, original public evidence and issuer restrictions.
  // An imported file cannot replace those snapshots or unlock another product.
  return {schemaVersion:1,offers:{...policy,promoCode:{...p}},
    deals:{...deals,verifiedQuotes:structuredClone(records)}};
}

function local(file){
  return typeof file==='string'&&/\.json$/i.test(file)&&!/^([\\/]{2}|[a-z][a-z0-9+.-]*:\/\/)/i.test(file);
}
export async function importReview(input,output,now=Date.now()){
  assert(local(input)&&local(output)&&/\.review\.json$/i.test(output));
  const target=resolve(output);
  const parent=await realpath(dirname(target));
  const repo=await realpath(fileURLToPath(new URL('../',import.meta.url)));
  const path=relative(repo,parent);
  assert(isAbsolute(path)||path==='..'||path.startsWith('..'+sep));
  const info=await lstat(input);
  assert(info.isFile()&&info.size>0&&info.size<=2_000_000);
  const raw=new TextDecoder('utf-8',{fatal:true}).decode(await readFile(input));
  const bundle=prepareReview(JSON.parse(raw),now);
  const json=JSON.stringify(bundle);
  assert(Buffer.byteLength(json)<4_000_000);
  await writeFile(target,json,{encoding:'utf8',flag:'wx',mode:0o600});
  return {mode:'local-operator-review',published:false,sourceAuthenticated:false,
    provider:'lootbar',rows:bundle.deals.verifiedQuotes.length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const [input,output,...extra]=process.argv.slice(2);
    assert(extra.length===0);
    console.log(JSON.stringify(await importReview(input,output)));
  }catch{
    console.error('Import withheld. Supply an authorized local JSON export and a new .review.json file outside the repository. Verify eligibility, totals, permissions and dates.');
    process.exitCode=1;
  }
}
