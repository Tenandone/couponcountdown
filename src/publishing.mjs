import editorial from '../data/editorial.json' with {type:'json'};
import config from '../data/publishing.json' with {type:'json'};
import plan from '../data/experiment.json' with {type:'json'};
import {network} from './network-copy.mjs';
const options=['E01','E02','E03','E22','E37','E38','E39','E40','E41'];
export function validateSettings(p=plan,c=config){
 if(!Array.isArray(p.live)||p.live.some(x=>!options.includes(x))||new Set(p.live).size!==p.live.length||!['',...options].includes(p.active)||
   ![p.start,p.until].every(d=>/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(d))||!(Date.parse(p.until)>Date.parse(p.start)))throw Error('Invalid experiment plan');
 if(!['standard','inline'].includes(c.placement)||c.publisher&&!/^ca-pub-\d{16}$/.test(c.publisher))throw Error('Invalid publisher configuration');
 for(const [path,row] of Object.entries(c.seo)){
   if(!Object.keys(network).includes(path.split('/')[0])||!/^[-a-z0-9]+\/(?:[-a-z0-9]+\/)*$/.test(path)||
    ![row.title,row.description].every(v=>typeof v==='string'&&v.trim()&&!/[<>\x00-\x1f]/.test(v))||row.title.length>100||row.description.length>320)throw Error('Invalid SEO entry');
 }
}
validateSettings();
export const publishing=config;
export function bucket(l,path){
 if(!path)return plan.live.length===1&&plan.live[0]==='E01'?'E01':['ko','pt-br'].includes(l)?'E01':['ja','ru','zh-tw'].includes(l)?'E03':'E38';
 if(path==='top-up/')return 'E39';
 if(!path.startsWith('games/'))return '';
 const slug=path.split('/')[1];
 if(['genshin-impact','honkai-star-rail'].includes(slug)&&['en','ko'].includes(l))return 'E02';
 if(['pubg','nikke','wuthering-waves'].includes(slug))return 'E40';
 if(['last-war-survival','sword-of-justice'].includes(slug))return 'E41';
 if(['zenless-zone-zero','honkai-star-rail','genshin-impact','gossip-harbor-merge-story','tiles-survive','taka'].includes(slug))return 'E37';
 return Object.hasOwn(editorial,slug)?'E22':'';
}
export function campaign(l,path){
 const id=plan.active||bucket(l,path);
 return (plan.active||plan.live.includes(id))?`data-experiment="${id}" data-test-start="${plan.start}" data-test-until="${plan.until}"`:'data-experiment=""';
}
