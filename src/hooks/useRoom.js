import { useEffect, useRef, useState, useCallback } from 'react';
import {
  db, ref, set, onValue, push, query,
  limitToLast, remove,
} from '../firebase.js';

const ROOM_TTL_MS = 24 * 60 * 60 * 1000;

function getDeviceId() {
  let id = localStorage.getItem('sc_dev');
  if (!id) {
    id = 'D' + Math.random().toString(36).slice(2, 9);
    localStorage.setItem('sc_dev', id);
  }
  return id;
}

function fmtTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function useRoom(roomCode) {
  const [text, setText]           = useState('');
  const [history, setHistory]     = useState([]);
  const [devices, setDevices]     = useState([]);
  const [status, setStatus]       = useState('connecting');
  const [roomError, setRoomError] = useState(null);
  const [lastEvt, setLastEvt]     = useState('');
  const [incoming, setIncoming]   = useState(false);
  const [deviceId]                = useState(() => getDeviceId());

  const lastLocalRef = useRef('');

  // Register this device in the room
  const registerDevice = useCallback(async () => {
    if (!roomCode) return;
    const platform = /Mobi|Android/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop';
    try {
      await set(ref(db, `rooms/${roomCode}/devices/${deviceId}`), {
        id: deviceId,
        platform,
        lastSeen: Date.now(),
      });
    } catch {
      // Non-critical background heartbeat
    }
  }, [roomCode, deviceId]);

  // Heartbeat – update lastSeen every 30s
  useEffect(() => {
    if (!roomCode) return;
    registerDevice();
    const iv = setInterval(() => {
      set(ref(db, `rooms/${roomCode}/devices/${deviceId}/lastSeen`), Date.now()).catch(() => {});
    }, 30000);
    return () => clearInterval(iv);
  }, [roomCode, registerDevice, deviceId]);

  // Listeners
  useEffect(() => {
    if (!roomCode) return;

    // Reset status to connecting on room change
    setStatus('connecting');
    setRoomError(null);

    // 1. Meta check listener (verifies active status & TTL non-blockingly)
    const metaRef = ref(db, `rooms/${roomCode}/meta`);
    const unsubMeta = onValue(metaRef, (snap) => {
      if (!snap.exists()) {
        setStatus('error');
        setRoomError('This room no longer exists.');
        return;
      }
      const meta = snap.val();
      if (!meta?.active || (meta.createdAt && Date.now() - meta.createdAt > ROOM_TTL_MS)) {
        setStatus('error');
        setRoomError('This room has expired.');
        return;
      }
      setRoomError(null);
    }, (err) => {
      console.warn('Meta check:', err);
    });

    // 2. Latest text listener
    const latestRef = ref(db, `rooms/${roomCode}/latest`);
    const unsubLatest = onValue(latestRef, (snap) => {
      setStatus('live');
      const d = snap.val();
      if (!d) return;
      if (d.dev === deviceId) return; // ignore own echo
      lastLocalRef.current = d.text;
      setText(d.text);
      setLastEvt('received · ' + fmtTime());
      setIncoming(true);
      setTimeout(() => setIncoming(false), 700);
    }, (err) => {
      console.error('Room sync error:', err);
      setStatus('error');
      if (err?.code === 'PERMISSION_DENIED' || String(err?.message).includes('permission_denied')) {
        setRoomError('Room not found or access expired.');
      }
    });

    // 3. History listener (last 30)
    const histRef  = query(ref(db, `rooms/${roomCode}/history`), limitToLast(30));
    const unsubHist = onValue(histRef, (snap) => {
      const items = [];
      snap.forEach(c => items.unshift({ key: c.key, ...c.val() }));
      setHistory(items);
    }, (err) => {
      console.warn('History sync error:', err);
    });

    // 4. Devices listener
    const devRef = ref(db, `rooms/${roomCode}/devices`);
    const unsubDev = onValue(devRef, (snap) => {
      const devs = [];
      snap.forEach(c => devs.push(c.val()));
      setDevices(devs);
    }, (err) => {
      console.warn('Devices sync error:', err);
    });

    return () => {
      unsubMeta();
      unsubLatest();
      unsubHist();
      unsubDev();
    };
  }, [roomCode, deviceId]);

  // Push text to Firebase (debounced externally)
  const pushText = useCallback(async (newText) => {
    if (!roomCode) return;
    if (newText === lastLocalRef.current) return;
    lastLocalRef.current = newText;
    const payload = { text: newText, dev: deviceId, ts: Date.now() };
    try {
      await set(ref(db, `rooms/${roomCode}/latest`), payload);
      if (newText.trim()) {
        await push(ref(db, `rooms/${roomCode}/history`), payload);
      }
      setLastEvt('synced · ' + fmtTime());
    } catch (e) {
      setStatus('error');
      throw e;
    }
  }, [roomCode, deviceId]);

  const clearHistory = useCallback(async () => {
    if (!roomCode) return;
    await remove(ref(db, `rooms/${roomCode}/history`));
  }, [roomCode]);

  return {
    text, setText,
    history,
    devices,
    status,
    roomError,
    lastEvt,
    incoming,
    pushText,
    clearHistory,
    deviceId,
  };
}

