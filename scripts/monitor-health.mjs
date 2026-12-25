import {servedTargets} from './ten-review.mjs';
import {digest} from './growth-review.mjs';
// Fixed network perimeter. No account, session, template scripts, page resources or redirects.
import config from '../data/community.json' with {type:'json'};
import {indexes} from './monitor-sources.mjs';

const origin='https://couponcountdown.com',route='/ko/community/';
const inviteBase='https://discord.com/api/v10/invites/';
const day=86_400_000;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
class Fault extends Error {}
const requireValid=(ok,code)=>{if(!ok)throw new Fault(code);};
function permitted(url){
 const u=new URL(url);
 if(u.username||u.password||u.port||u.hash)return false;
 if(u.hostname==='couponcountdown.com')return !u.search&&(u.protocol==='https:'?['/',route,'/robots.txt','/sitemap.xml'].includes(u.pathname):u.protocol==='http:'&&u.pathname==='/');
 if(u.protocol!=='https:')return false;
 if(url.startsWith(inviteBase))return /^[A-Za-z0-9-]{2,60}$/.test(url.slice(inviteBase.length));
 if(u.hostname==='www.centurygames.com')return u.pathname==='/wp-json/wp/v2/posts'&&u.search==='?per_page=20&_fields=id,date_gmt,link,title,content';
 return !u.search&&indexes.some(([,base,pattern])=>url===base||u.origin===new URL(base).origin&&pattern.test(u.pathname));
}
async function bounded(response,max){
 const decoder=new TextDecoder();
 let size=0,text='';
 for await(const bytes of response.body||[]){
   size+=bytes.byteLength;
   requireValid(size<=max,'TOO_LARGE');
   text+=decoder.decode(bytes,{stream:true});
 }
 return text+decoder.decode();
}
export function makeChecker({checks,fetcher=fetch,stop=()=>false,sleep=pause}){
 return async function check(key,url,validate){
   const redirect=url==='http://couponcountdown.com/';
   for(let attempt=1;attempt<=3;attempt++){
     if(await stop())throw Error('OPERATOR_STOP');
     let wait=0,retry=false;
     try{
       requireValid(permitted(url),'TARGET_BLOCKED');
       const response=await fetcher(url,{method:'GET',credentials:'omit',redirect:'manual',cache:'no-store',
         signal:AbortSignal.timeout(12_000),headers:{'User-Agent':'CouponCountdownMonitor/1.0 (+https://couponcountdown.com/en/about/)'}});
       const {status,headers}=response;
       retry=[408,425,429,500,502,503,504].includes(status);
       const after=headers.get('retry-after');
       if(after)wait=/^\d+$/.test(after)?Number(after)*1000:Math.max(0,Date.parse(after)-Date.now())||0;
       if(status!==200||redirect)await response.body?.cancel();
       requireValid(redirect||status===200,'HTTP_'+status);
       const body=redirect?'':await bounded(response,key==='site.sitemap'?8_000_000:2_000_000);
       const value=validate({body,status,headers});
       const code=value?.warning||'OK';
       checks.push({key,state:code==='OK'?'ok':'warning',code,attempts:attempt});
       return value;
     }catch(error){
       const code=error instanceof Fault?error.message: error instanceof SyntaxError?'MALFORMED':
        error.message==='NOTICE_FORMAT'?'NOTICE_FORMAT':error.name==='TimeoutError'?'TIMEOUT':'READ_ERROR';
       if(attempt===3||wait>20_000||!(retry||['TIMEOUT','READ_ERROR'].includes(code))){
         checks.push({key,state:'failed',code,attempts:attempt});return;
       }
       if(await stop())throw Error('OPERATOR_STOP');
       await sleep(Math.max(wait,1000*2**(attempt-1)));
     }
   }
 };
}
function attr(tag,key){return tag?.match(new RegExp('\\s'+key+'=["\\x27]([^"\\x27]*)["\\x27]','i'))?.[1];}
export function verifyInvite(data,cfg,now){
 const token=cfg.invite.match(/^https:\/\/discord\.gg\/([a-zA-Z0-9-]{2,60})$/)?.[1];
 requireValid(token&&data?.code===token&&data.guild?.id==='1482491421155000524'&&data.guild.name==='SLG NEXUS'&&
   data.channel?.id==='1585876786212773918'&&data.channel.name==='welcome','INVITE_DESTINATION');
 const end=Date.parse(cfg.expiresAt);
 requireValid(Number.isFinite(end)&&Date.parse(data.expires_at)===end,'INVITE_EXPIRY_MISMATCH');
 const remaining=end-now;
 requireValid(remaining>0,'INVITE_EXPIRED');
 return {channel:'#welcome',expiresAt:new Date(end).toISOString(),
   warning:remaining<=7*day?'INVITE_RENEW_7D':remaining<=8*day?'INVITE_RENEW_8D':null};
}
export async function health(check,now,cfg=config){
 const token=cfg.invite?.match(/^https:\/\/discord\.gg\/([a-zA-Z0-9-]{2,60})$/)?.[1];
 requireValid(token&&Number.isFinite(Date.parse(cfg.expiresAt)),'BAD_CONFIG');
 await check('site.https','http://couponcountdown.com/',({status,headers})=>{
   requireValid([301,308].includes(status)&&headers.get('location')===origin+'/','HTTPS_REDIRECT');
 });
 for(const path of ['/',route]){
   await check(path==='/'?'site.root':'site.community',origin+path,({body,headers})=>{
     requireValid(/<html\b/i.test(body)&&/<title\b[^>]*>[^<]+<\/title>/i.test(body),'HTML_INVALID');
     if(path==='/'){
       requireValid(servedTargets(body,now,'en',true).issues.length===0,'SITE_REFERRAL_MISMATCH');
       return;
     }
     const canonical=body.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i)?.[0];
     requireValid(attr(canonical,'href')===origin+path&&/<h1\b/i.test(body),'CANONICAL');
     requireValid(!/noindex/i.test(headers.get('x-robots-tag')||'')&&!/<meta\b[^>]*robots[^>]*noindex/i.test(body),'NOINDEX');
     const tag=body.match(/<a\b[^>]*\sdata-invite=[^>]*>/i)?.[0];
     requireValid(body.includes('href="'+cfg.fallback+'"'),'FALLBACK_MISSING');
     requireValid(Date.parse(cfg.expiresAt)>now,'INVITE_EXPIRED');
     requireValid(attr(tag,'data-invite')===cfg.invite&&Date.parse(attr(tag,'data-expires'))===Date.parse(cfg.expiresAt),'INVITE_SITE_MISMATCH');
   });
 }
 await check('site.robots',origin+'/robots.txt',({body})=>{
   const rules=body.replace(/\r/g,'').replace(/#[^\n]*/g,'');
   requireValid(/^user-agent:\s*\*\s*$/im.test(rules)&&!/^disallow:\s*\/\s*$/im.test(rules),'ROBOTS_BLOCKED');
   requireValid(rules.split('\n').some(line=>/^sitemap:/i.test(line)&&line.replace(/^sitemap:/i,'').trim()===origin+'/sitemap.xml'),'ROBOTS_SITEMAP');
 });
 let mappedDigest='';
 const mapped=await check('site.sitemap',origin+'/sitemap.xml',({body})=>{
   const urls=[...body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map(m=>m[1]);
   requireValid(/<urlset\b/i.test(body)&&/<\/urlset>/i.test(body)&&urls.includes(origin+route)&&
     urls.every(url=>url.startsWith(origin+'/'))&&new Set(urls).size===urls.length,'SITEMAP');
   mappedDigest=digest(body);
   return urls.length;
 });
 const discord=await check('discord.welcome',inviteBase+token,({body})=>verifyInvite(JSON.parse(body),cfg,now));
 return {mapped:mapped??null,mappedDigest,discord:discord??null};
}
