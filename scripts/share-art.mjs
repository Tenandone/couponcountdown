import {buyerTitle} from '../src/buyer-notes.mjs';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import {gameName} from '../src/render.mjs';
const safe=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
// Original typographic cards. No merchant badge, price or third-party artwork.
export async function shareArt(games){
 await fs.mkdir('dist/icons/share',{recursive:true});
 for(const g of games){
   const words=gameName(g,'en').split(/\s+/);
   const lines=[''];
   for(const word of words){
     if(lines.at(-1).length&&lines.at(-1).length+word.length>=20)lines.push('');
     lines[lines.length-1]=(lines.at(-1)+' '+word).trim();
   }
   const size=Math.min(78,Math.floor(1080/Math.max(...lines.map(x=>x.length))),Math.floor(292/lines.length));
   const accent=g.category==='game-key'?'#ffd069':g.category==='gift-card'?'#98d6ff':'#64f5cd';
   const subject=buyerTitle('en',g)?'TOP-UP GUIDE':{'game-key':'GAME KEYS','gift-card':'GIFT CARDS','top-up':'GAME GUIDE'}[g.category];
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="Arial, sans-serif">
   <rect width="1200" height="630" fill="#101939"/><circle cx="1190" cy="200" r="433" fill="#223689"/><circle cx="1180" cy="220" r="349" fill="#354ee1"/>
   <path fill="${accent}" d="M1056 67 824 344h125l-41 199 228-292h-119Z"/>
   <text x="70" y="97" font-weight="bold" fill="${accent}" font-size="35">Coupon Countdown</text>
   ${lines.map((s,i)=>`<text x="66" y="${327+(i-(lines.length-1)/2)*size*1.12}" font-size="${size}" font-weight="bold" fill="white">${safe(s)}</text>`).join('')}
   <path d="M70 492h600" stroke="#586188"/><text x="70" y="557" font-size="25" letter-spacing="3" fill="${accent}">${subject}</text><text x="890" y="580" fill="#fff" font-size="22">couponcountdown.com</text>
   </svg>`;
   await sharp(Buffer.from(svg)).jpeg({quality:86}).toFile('dist/icons/share/'+g.slug+'.jpg');
 }
}
