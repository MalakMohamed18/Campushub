
import { initializeApp } from 'firebase/app';
import {
  getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, onAuthStateChanged, updateProfile,
} from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseReady = Boolean(config.apiKey && config.projectId);
const auth = firebaseReady ? getAuth(initializeApp(config)) : null;

const DEMO_USER = 'campushub.demo.user';
const DEMO_NAMES = 'campushub.demo.names';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
  }
};

const demoUser = () => read(DEMO_USER, null);
const setDemo = (u) => write(DEMO_USER, u);
const demoName = (email) => read(DEMO_NAMES, {})[email];
const rememberName = (email, name) => write(DEMO_NAMES, { ...read(DEMO_NAMES, {}), [email]: name });

const toUser = (u) => ({
  uid: u.uid,
  email: u.email,
  name: u.displayName || (u.email || '').split('@')[0],
});


const fail = (code) => Object.assign(new Error(code), { code });


export function authErrorKey(err) {
  const code = err?.code || '';
  if (code === 'auth/email-already-in-use') return 'auth.errEmailInUse';
  if (code === 'auth/invalid-email' || code === 'demo/badEmail') return 'auth.errInvalidEmail';
  if (code === 'auth/weak-password' || code === 'demo/shortPassword') return 'auth.errWeakPassword';
  if (['auth/wrong-password', 'auth/user-not-found', 'auth/invalid-credential', 'auth/invalid-login-credentials'].includes(code)) return 'auth.errWrong';
  if (code === 'auth/too-many-requests') return 'auth.errTooMany';
  if (['auth/operation-not-allowed', 'auth/configuration-not-found'].includes(code)) return 'auth.errNotEnabled';
  if (code === 'auth/network-request-failed') return 'auth.errNetwork';
  return 'auth.errGeneric';
}

export function watchUser(cb) {
  if (!firebaseReady) {
    cb(demoUser());
    return () => {};
  }
  return onAuthStateChanged(auth, (u) => cb(u ? toUser(u) : null));
}

export async function logIn(email, password) {
  if (!firebaseReady) {
    if (!EMAIL.test(email)) throw fail('demo/badEmail');
    if (password.length < 6) throw fail('demo/shortPassword');
    const user = { uid: 'demo-' + btoa(email).slice(0, 10), email, name: demoName(email) || email.split('@')[0] };
    setDemo(user);
    return user;
  }
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return toUser(cred.user);
}

export async function signUp(email, password, name) {
  if (!firebaseReady) {
    if (!EMAIL.test(email)) throw fail('demo/badEmail');
    if (password.length < 6) throw fail('demo/shortPassword');
    rememberName(email, name);
    const user = { uid: 'demo-' + btoa(email).slice(0, 10), email, name };
    setDemo(user);
    return user;
  }
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (name) await updateProfile(cred.user, { displayName: name });
  return { uid: cred.user.uid, email: cred.user.email, name: name || (email || '').split('@')[0] };
}

export async function logOut() {
  if (!firebaseReady) {
    setDemo(null);
    return;
  }
  await signOut(auth);
}

export async function idToken() {
  if (!firebaseReady) {
    const user = demoUser();
    if (!user) return '';
    const json = JSON.stringify({ uid: user.uid, email: user.email, name: user.name });
    let binary = '';
    new TextEncoder().encode(json).forEach((b) => { binary += String.fromCharCode(b); });
    return 'demo-' + btoa(binary);
  }
  return auth.currentUser ? auth.currentUser.getIdToken() : '';
}
