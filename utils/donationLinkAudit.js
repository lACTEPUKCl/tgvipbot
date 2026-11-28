import { randomUUID } from 'node:crypto';

const DONATEPAY_URL = 'https://new.donatepay.ru/donate/RNSquad';

export async function prepareDonationLink(db, { platform, actorId, steamId }) {
  if (typeof steamId !== 'string' || !/^\d{17}$/.test(steamId) ||
      steamId <= '76561197960265728' || steamId > '76561202255233023') {
    throw new Error('Invalid donation Steam ID');
  }
  const record = { _id: randomUUID(), createdAt: new Date(), platform, actorId: String(actorId), steamId, url: DONATEPAY_URL, autofill: false, status: 'prepared' };
  await db.collection('donationLinkAudit').insertOne(record);
  return { url: record.url, delivered: () => db.collection('donationLinkAudit').updateOne({ _id: record._id }, { $set: { status: 'delivered', deliveredAt: new Date() } }) };
}
