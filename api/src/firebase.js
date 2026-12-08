// Firebase Admin lives ONLY here, on the server. The service-account key never
// reaches the browser, and the browser never talks to Firestore: every read and
// write goes through this API, so the client-side Firestore rules can stay deny-all.
//
// Set FIREBASE_SERVICE_ACCOUNT (path to the JSON file). Without it the API runs
// in demo mode: a demo token is accepted and data is saved to api/data.json.
//
// The .env in the project root is read here, on the first line of code, because
// this module is the first thing that runs, so nothing has read process.env yet.
// A key that is already set in the terminal wins, so the shell can still override
// the file. A missing .env is not an error: the API just runs in demo mode.
import fs from 'node:fs';
import admin from 'firebase-admin';

try {
  // fs accepts a file URL, so this path works the same on Windows and on Mac.
  const envFile = new URL('../../.env', import.meta.url);
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const text = line.trim();
    if (!text || text.startsWith('#')) continue;
    const eq = text.indexOf('=');
    if (eq < 1) continue;
    const key = text.slice(0, eq).trim();
    const value = text.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!(key in process.env)) process.env[key] = value;
  }
} catch {
  // no .env file: keep going with whatever the terminal gave us
}

const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT;
const live = Boolean(keyPath && fs.existsSync(keyPath));
if (live) admin.initializeApp({ credential: admin.credential.cert(JSON.parse(fs.readFileSync(keyPath, 'utf8'))) });
export const mode = live ? 'firebase' : 'demo';

export async function verifyUser(header = '') {
  const token = String(header).replace('Bearer ', '').trim();
  if (!token) return null;
  if (!live) {
    if (!token.startsWith('demo-')) return null;
    const rest = token.slice(5);
    try {
      const data = JSON.parse(Buffer.from(rest, 'base64').toString('utf8'));
      if (data && data.uid) return { uid: String(data.uid), email: data.email || null, name: data.name || '' };
    } catch {
    }
    return { uid: rest, email: null, name: '' };
  }
  try {
    return await admin.auth().verifyIdToken(token);
  } catch {
    return null;
  }
}

// ---------- storage ----------
const file = new URL('../data.json', import.meta.url).pathname;
const readDb = () => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {});
const writeDb = (db) => fs.writeFileSync(file, JSON.stringify(db, null, 2));

export async function saveDoc(col, doc) {
  if (live) return (await admin.firestore().collection(col).add(doc)).id;
  const db = readDb();
  const id = `${col}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  (db[col] ||= []).push({ id, ...doc });
  writeDb(db);
  return id;
}

export async function listDocs(col, uid) {
  if (live) {
    const snap = await admin.firestore().collection(col).where('uid', '==', uid).get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return (readDb()[col] || []).filter((d) => d.uid === uid);
}

export async function listByField(col, field, values) {
  if (!values.length) return [];
  if (live) {
    const snap = await admin.firestore().collection(col).where(field, 'in', values.slice(0, 10)).get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  const wanted = values.map(String);
  return (readDb()[col] || []).filter((d) => wanted.includes(String(d[field])));
}

export async function getDocById(col, id) {
  if (live) {
    const doc = await admin.firestore().collection(col).doc(String(id)).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  }
  return (readDb()[col] || []).find((d) => String(d.id) === String(id)) || null;
}

export async function updateDoc(col, id, patch) {
  if (live) return admin.firestore().collection(col).doc(String(id)).set(patch, { merge: true });
  const db = readDb();
  db[col] = (db[col] || []).map((d) => (String(d.id) === String(id) ? { ...d, ...patch } : d));
  writeDb(db);
  return true;
}
