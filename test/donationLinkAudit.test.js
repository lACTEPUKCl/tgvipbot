import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareDonationLink } from '../utils/donationLinkAudit.js';
test('concurrent links preserve recipients, use the same public payment page, and persist delivery state', async()=>{
 const rows=[];const db={collection:name=>{assert.equal(name,'donationLinkAudit');return {insertOne:async row=>rows.push(row),updateOne:async(q,u)=>Object.assign(rows.find(x=>x._id===q._id),u.$set)};}};
 const ids=['76561199038292321','76561199244823805'];
 const links=await Promise.all(ids.map((steamId,i)=>prepareDonationLink(db,{platform:'test',actorId:String(i),steamId})));
 assert.deepEqual(rows.map(r=>r.steamId),ids);assert.equal(new Set(rows.map(r=>r._id)).size,2);
 for (const link of links) assert.equal(link.url,'https://new.donatepay.ru/donate/RNSquad');
 for (const row of rows) assert.equal(row.autofill,false);
 await links[1].delivered();assert.equal(rows[0].status,'prepared');assert.equal(rows[1].status,'delivered');
});
test('audit write failure never issues an untracked link',async()=>{
 await assert.rejects(prepareDonationLink({collection:()=>({insertOne:async()=>{throw Error('db unavailable')}})},{platform:'test',actorId:'1',steamId:'76561199244823805'}),/db unavailable/);
});

test('never displays an imprecise Steam ID as a payment reference',async () => {
 const db={collection:()=>{throw Error('unexpected audit write')}};
 for (const steamId of [76561199038292321,'76561197960265728','76561202255233024']) {
   await assert.rejects(prepareDonationLink(db,{platform:'telegram',actorId:'1',steamId}),/Invalid donation Steam ID/);
 }
});
