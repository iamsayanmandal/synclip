import { initializeApp } from 'firebase/app';
import {
  getDatabase, ref, set, onValue, push,
  query, limitToLast, remove, get, off, serverTimestamp,
} from 'firebase/database';

// All values come from .env at build time — never hardcoded
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL:       import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

// Fail fast if env vars are missing (catches misconfigured deployments early)
const required = ['apiKey','authDomain','databaseURL','projectId','appId'];
for (const key of required) {
  if (!firebaseConfig[key]) {
    throw new Error(`Missing Firebase env var: VITE_FIREBASE_${key.toUpperCase()}`);
  }
}

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export { ref, set, onValue, push, query, limitToLast, remove, get, off, serverTimestamp };
