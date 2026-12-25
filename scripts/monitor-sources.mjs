// Public first-party notice indexes. Only an exact, same-origin article path may be fetched.
// Never submit a redemption, parse user comments, or load an image, script, ad or login page.
import {permittedSource} from '../src/review-queue.mjs';

const century='https://www.centurygames.com/wp-json/wp/v2/posts?per_page=20&_fields=id,date_gmt,link,title,content';
const launch='https://www.swordofjustice.com/sea/news/update/20251106/42179_1269463.html';
export const indexes=[
 ['sword-of-justice','https://www.swordofjustice.com/sea/news/',/^\/sea\/news\/(?:update|official)\/\d{8}\/\d+_\d+\.html$/,'SEA'],
 ['sword-of-justice','https://www.swordofjustice.com/na/news/',/^\/na\/news\/(?:update|official)\/\d{8}\/\d+_\d+\.html$/,'NA'],
 ['pokemon-go','https://www.pokemongo.com/en/news',/^\/news\/[a-z0-9_-]{3,150}$/],
 ['magic-the-gathering-arena','https://magic.wizards.com/en/news/mtg-arena',/^\/en\/news\/mtg-arena\/[a-z0-9-]{3,150}$/],
 ['free-fire','https://ff.garena.com/en/news/',/^\/en\/article\/\d{2,10}\/$/],
 ['arc-raiders','https://arcraiders.com/news',/^\/news\/[a-z0-9-]{3,150}$/],
 ['war-robots-multiplayer-battles','https://warrobots.com/',/^\/news\/\d+-[a-z0-9-]{3,150}$/]
];
const visible=html=>html.replace(/<!--[\s\S]*?-->/g,' ').replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
 .replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|#160);/gi,' ').replace(/&(?:quot|#34|ldquo|rdquo);/gi,'"')
 .replace(/&(?:ndash|#8211);/gi,'–').replace(/https?:\/\/[^\s]+/gi,' ').replace(/\s+/g,' ').trim();
function must(ok){if(!ok)throw Error('NOTICE_FORMAT');}
function dateUTC(date,time){
 const [m,d,y]=date.split('/');
 const iso=y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0')+'T'+time+'Z';
 return Number.isFinite(Date.parse(iso))&&new Date(iso).toISOString().replace('.000Z','Z')===iso?iso:null;
}
export function extract(slug,source,html,edition=null,publishedAt=null){
 must(permittedSource(slug,source)&&typeof html==='string'&&html.length<=2_000_000);
 const text=visible(html),out=[];
 const base={slug,source,edition,publishedAt,scope:'unknown',countries:[],servers:[],status:'unconfirmed',start:null,end:null,send:false};
 // A store referral parameter (?code=...) is never a gift code. Require an explicit publisher label.
 for(const m of text.matchAll(/\b(?:gift|promo|redemption|redeem|offer|coupon|voucher)\s+code\s*(?:[:：=]\s*["“'‘]?|["“'‘])([A-Za-z0-9_-]{4,64})(?=$|[\s.,!?"”'’)\]])/gi)){
   const code=m[1];
   if(/^(?:here|none|code|your|example|https?|enter|redeem|please|click|available|unknown)$/i.test(code))continue;
   out.push({...base,kind:'coupon',code,key:slug+'|coupon|'+code.toUpperCase()});
   if(out.length===20)break;
 }
 // Only an explicit UTC range with both dates and seconds is a scheduling hint.
 // A nearby event range must never become the coupon's validity interval.
 for(const m of text.matchAll(/\bUTC\s+(\d{1,2}\/\d{1,2}\/20\d\d)\s+(\d\d:\d\d:\d\d)\s*(?:[-–—]|to)\s*(?:UTC\s+)?(\d{1,2}\/\d{1,2}\/20\d\d)\s+(\d\d:\d\d:\d\d)\b/gi)){
   const start=dateUTC(m[1],m[2]),end=dateUTC(m[3],m[4]);
   if(!(Date.parse(start)<Date.parse(end)))continue;
   out.push({...base,kind:'event',start,end,key:[slug,'event',source,start,end].join('|')});
   if(out.length>=40)break;
 }
 if(!out.some(x=>x.kind==='event')&&/\b(?:events?|festival|cup|season|tournament|giveaway|community day|collaboration|competition|celebration)\b/i.test(text)){
   out.push({...base,kind:'event',key:[slug,'event',source].join('|')});
 }
 return out;
}
export function centuryPosts(body){
 const rows=JSON.parse(body);
 must(Array.isArray(rows)&&rows.length&&rows.length<=20);
 const out=[];
 for(const row of rows){
   must(typeof row?.link==='string'&&typeof row.content?.rendered==='string');
   const slug=row.link.match(/^https:\/\/www\.centurygames\.com\/(kingshot|whiteout-survival)(?:-[a-z0-9-]+)?\/$/)?.[1];
   if(!slug)continue;
   const publishedAt=/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(row.date_gmt)&&Number.isFinite(Date.parse(row.date_gmt+'Z'))?row.date_gmt+'Z':null;
   out.push(...extract(slug,row.link,row.content.rendered,null,publishedAt));
 }
 return out;
}
export function latest(body,[slug,base,pattern]){
 for(const m of body.matchAll(/<a\b[^>]{0,1800}?\shref\s*=\s*["']([^"']{1,240})["']/gi)){
   const href=m[1];
   if(!/^[a-z0-9:.\/_-]+$/i.test(href)||href.includes('..'))continue;
   const u=new URL(href,base);
   if(u.origin===new URL(base).origin&&pattern.test(u.pathname)&&permittedSource(slug,u.href))return u.href;
 }
 throw Error('NOTICE_FORMAT');
}
export async function collect(check,{includeArchive=false}={}){
 const data=new Map();
 function keep(items){
   for(const item of items||[])if(!data.has(item.key))data.set(item.key,item);
 }
 const detail=async(key,slug,source,edition)=>keep(await check(key,source,({body})=>{
   must(/<title\b[^>]*>[^<]+<\/title>/i.test(body)&&visible(body).length>=120);
   return extract(slug,source,body,edition);
 }));
 keep(await check('feed.century',century,({body})=>centuryPosts(body)));
 for(const target of indexes){
   const [slug,base,,edition]=target;
   const key='feed.'+slug+(edition?'.'+edition:'');
   const article=await check(key,base,({body})=>latest(body,target));
   if(article)await detail(key+'.article',slug,article,edition);
 }
 if(includeArchive)await detail('feed.sword-of-justice.launch','sword-of-justice',launch,'SEA');
 return [...data.values()];
}
