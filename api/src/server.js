import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import fs from 'node:fs';
import { SERVICES, ZONES, validateRequest, validateOffer, validateContact, matchServices, zoneCount, isAdminEmail } from '@campushub/shared';
import { verifyUser, saveDoc, listDocs, listByField, getDocById, updateDoc } from './firebase.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.WEB_ORIGIN || true }));
app.use(express.json({ limit: '10kb' })); 
app.use('/api', rateLimit({ windowMs: 60_000, limit: 120 }));
const writeLimit = rateLimit({ windowMs: 60_000, limit: 8, message: { error: 'Too many submissions, slow down.' } });

const clean = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v.trim().replace(/[<>]/g, '') : v]));

async function requireUser(q, r) {
  const user = await verifyUser(q.headers.authorization);
  if (!user) r.status(401).json({ error: 'Please log in first' });
  return user;
}


async function requireAdmin(q, r) {
  const user = await requireUser(q, r);
  if (!user) return null;
  if (!isAdminEmail(user.email)) {
    r.status(403).json({ error: 'This page is for admins only' });
    return null;
  }
  return user;
}

app.get('/api/health', (_q, r) => r.json({ ok: true }));
app.get('/api/zones', (_q, r) => r.json(ZONES.map((z) => ({ ...z, count: zoneCount(z.id) }))));
app.get('/api/services', (q, r) => {
  const { zone, q: text = '', max } = q.query;
  r.json(SERVICES.filter((s) => (!zone || s.zone === zone) && (!max || s.price <= Number(max)) &&
    (s.title + s.blurb).toLowerCase().includes(String(text).toLowerCase())));
});
app.post('/api/match', (q, r) => {
  const { need, budget, when } = q.body || {};
  if (!ZONES.some((z) => z.id === need) || !(Number(budget) > 0)) return r.status(400).json({ error: 'Invalid answers' });
  r.json(matchServices({ need, budget: Number(budget), when }));
});

app.get('/api/requests', async (q, r) => {
  const user = await requireUser(q, r);
  if (!user) return;
  const rows = await listDocs('requests', user.uid);
  r.json(rows.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))));
});


app.get('/api/incoming', async (q, r) => {
  const user = await requireAdmin(q, r);
  if (!user) return;
  const offers = await listDocs('offers', user.uid);
  if (!offers.length) return r.json([]);
  const rows = await listByField('requests', 'serviceId', offers.map((o) => o.id));
  r.json(rows.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))));
});


app.post('/api/requests', writeLimit, async (q, r) => {
  const user = await requireUser(q, r);
  if (!user) return;
  const body = clean(q.body || {});
  const errors = validateRequest(body);
  if (Object.keys(errors).length) return r.status(400).json({ errors });
  const doc = { ...body, serviceId: Number(body.serviceId), uid: user.uid, status: 'new', createdAt: new Date().toISOString() };
  const id = await saveDoc('requests', doc);
  r.status(201).json({ id, ...doc });
});

app.post('/api/offers', writeLimit, async (q, r) => {
  const user = await requireUser(q, r);
  if (!user) return;
  const body = clean(q.body || {});
  const errors = validateOffer(body);
  if (Object.keys(errors).length) return r.status(400).json({ errors });
  const id = await saveDoc('offers', { ...body, uid: user.uid, createdAt: new Date().toISOString() });
  r.status(201).json({ id });
});


app.post('/api/requests/:id/status', writeLimit, async (q, r) => {
  const user = await requireAdmin(q, r);
  if (!user) return;
  const status = String((q.body || {}).status || '');
  if (!['new', 'accepted', 'declined'].includes(status)) return r.status(400).json({ error: 'Unknown status' });
  const row = await getDocById('requests', q.params.id);
  if (!row) return r.status(404).json({ error: 'Request not found' });
  const mine = (await listDocs('offers', user.uid)).some((o) => String(o.id) === String(row.serviceId));
  if (!mine) return r.status(403).json({ error: 'That request is not for one of your offers' });
  await updateDoc('requests', q.params.id, { status });
  r.json({ id: q.params.id, status });
});


app.post('/api/contact', writeLimit, async (q, r) => {
  const body = clean(q.body || {});
  const errors = validateContact(body);
  if (Object.keys(errors).length) return r.status(400).json({ errors });
  const id = await saveDoc('messages', { ...body, createdAt: new Date().toISOString() });
  r.status(201).json({ id });
});

const dist = new URL('../../web/dist/', import.meta.url).pathname;
if (fs.existsSync(dist)) { // serve the built React app too: one server runs everything
  app.use(express.static(dist));
  app.get('*', (_q, r) => r.sendFile(dist + 'index.html'));
}
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`CampusHub API on :${port}`));
