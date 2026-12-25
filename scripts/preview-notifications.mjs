import {notificationPlan} from '../src/notifications.mjs';
import {localeOrder} from '../src/locales.mjs';
import sources from '../data/guide-sources.json' with {type:'json'};

import approvedRecords from '../data/approvals.json' with {type:'json'};
import {approved,classify} from '../src/review-queue.mjs';
classify([],approvedRecords);
for(const c of approvedRecords.filter(c=>approved(c))){
 const group=sources[c.slug]??={};
 (group.verified??=[]).push(c);
}

const [locale='ko',slugs='',at=new Date().toISOString()]=process.argv.slice(2);
if(!localeOrder.includes(locale)||!Number.isFinite(Date.parse(at)))throw Error('Use a supported language and an ISO date');
const subscriptions=slugs.split(',').filter(Boolean);
if(subscriptions.some(s=>!Object.hasOwn(sources,s)))throw Error('Unknown game');
const until=new Date(Date.parse(at)+7*86400000).toISOString();
const candidates=notificationPlan(sources,{from:at,until,locale,subscriptions});
console.log(JSON.stringify({previewOnly:true,from:at,until,locale,subscriptions,candidates},null,2));
