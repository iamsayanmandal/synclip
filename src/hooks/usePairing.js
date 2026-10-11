import { useCallback } from 'react';
import { db, ref, set, get } from '../firebase.js';

export const ROOM_TTL_MS = 24 * 60 * 60 * 1000; // rooms expire after 24 hours

export function generateRoomCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function withTimeout(promise, ms = 4000, errorMsg = 'Network request timed out') {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(errorMsg)), ms)),
  ]);
}

export function usePairing() {

  const createRoom = useCallback(async () => {
    let code = generateRoomCode();
    // Quick check to avoid colliding with an active room
    for (let i = 0; i < 3; i++) {
      try {
        const snap = await withTimeout(get(ref(db, `rooms/${code}/meta`)), 2000);
        if (!snap.exists()) break;
        const meta = snap.val();
        const expired = !meta?.createdAt || (Date.now() - meta.createdAt > ROOM_TTL_MS);
        if (expired) break; // can reuse expired slot
        code = generateRoomCode();
      } catch {
        // If check timed out or network hesitates, proceed with current code
        break;
      }
    }
    await withTimeout(
      set(ref(db, `rooms/${code}/meta`), {
        active: true,
        createdAt: Date.now(),
      }),
      4000,
      'Could not connect to database. Please check your internet connection.'
    );
    return code;
  }, []);

  // Strict join: room must exist AND be active AND not expired
  const joinRoom = useCallback(async (code) => {
    const snap = await withTimeout(
      get(ref(db, `rooms/${code}/meta`)),
      5000,
      'Connection timed out. Please check your network and try again.'
    );
    if (!snap.exists()) {
      throw new Error('Room not found. The code may be wrong or expired.');
    }
    const meta = snap.val();
    if (!meta.active) {
      throw new Error('This room is no longer active.');
    }
    if (Date.now() - meta.createdAt > ROOM_TTL_MS) {
      throw new Error('This room has expired. Please create a new one.');
    }
    return code;
  }, []);

  const getCachedRoom = useCallback(() => {
    try {
      const code = localStorage.getItem('sc_room');
      const ts = localStorage.getItem('sc_room_ts');
      if (code && /^\d{4}$/.test(code)) {
        if (ts && Date.now() - Number(ts) > ROOM_TTL_MS) {
          localStorage.removeItem('sc_room');
          localStorage.removeItem('sc_room_ts');
          return null;
        }
        return code;
      }
    } catch {}
    return null;
  }, []);

  const cacheRoom = useCallback((code) => {
    try {
      localStorage.setItem('sc_room', code);
      localStorage.setItem('sc_room_ts', String(Date.now()));
    } catch {}
  }, []);

  const clearCachedRoom = useCallback(() => {
    try {
      localStorage.removeItem('sc_room');
      localStorage.removeItem('sc_room_ts');
    } catch {}
  }, []);

  // Verify cached room: must still exist, be active, and not expired
  const verifyCachedRoom = useCallback(async (code) => {
    try {
      const snap = await withTimeout(get(ref(db, `rooms/${code}/meta`)), 3000);
      if (!snap.exists()) return false;
      const meta = snap.val();
      if (!meta.active) return false;
      if (Date.now() - meta.createdAt > ROOM_TTL_MS) return false;
      return true;
    } catch {
      return false;
    }
  }, []);

  return { createRoom, joinRoom, getCachedRoom, cacheRoom, clearCachedRoom, verifyCachedRoom };
}

