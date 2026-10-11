import { useState, useCallback, useRef, useEffect } from 'react';
import { PairingScreen } from './components/PairingScreen.jsx';
import { Editor }        from './components/Editor.jsx';
import { History }       from './components/History.jsx';
import { SidePanel }     from './components/SidePanel.jsx';
import { MobileBottomBar } from './components/MobileBottomBar.jsx';
import { Toast, toast }  from './components/Toast.jsx';
import { useRoom }       from './hooks/useRoom.js';
import { useSystemClipboard } from './hooks/useSystemClipboard.js';
import { ROOM_TTL_MS }   from './hooks/usePairing.js';
import './App.css';

function useDebounce(fn, ms) {
  const timer = useRef(null);
  return useCallback((...args) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => fn(...args), ms);
  }, [fn, ms]);
}

function getStoredRoomCode() {
  // 1. URL param ?room=XXXX -> auto-join immediately
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const urlRoom = urlParams.get('room');
    if (urlRoom && /^\d{4}$/.test(urlRoom)) {
      localStorage.setItem('sc_room', urlRoom);
      localStorage.setItem('sc_room_ts', String(Date.now()));
      // Clean query parameter from URL without page reload
      const cleanUrl = window.location.pathname + window.location.hash;
      window.history.replaceState({}, '', cleanUrl);
      return urlRoom;
    }
  } catch {}

  // 2. Cached room from previous session
  try {
    const cached = localStorage.getItem('sc_room');
    const cachedTs = localStorage.getItem('sc_room_ts');
    if (cached && /^\d{4}$/.test(cached)) {
      if (cachedTs && Date.now() - Number(cachedTs) > ROOM_TTL_MS) {
        localStorage.removeItem('sc_room');
        localStorage.removeItem('sc_room_ts');
        return null;
      }
      return cached;
    }
  } catch {}

  return null;
}

function MainApp({ roomCode, onLeave }) {
  const {
    text, setText,
    history,
    status,
    roomError,
    lastEvt,
    incoming,
    pushText,
    clearHistory,
    deviceId,
  } = useRoom(roomCode);

  const [syncing, setSyncing] = useState(false);
  const [clipSyncEnabled, setClipSyncEnabled] = useState(false);

  const writeToClipboardRef = useRef(null);
  const clipPermissionRef   = useRef('prompt');

  // Core sync function
  const syncToFirebase = useCallback(async (value) => {
    setSyncing(true);
    try {
      await pushText(value);
      if (clipPermissionRef.current === 'granted' && writeToClipboardRef.current) {
        writeToClipboardRef.current(value);
      }
    } catch (e) {
      toast('Sync failed: ' + e.message, true);
    }
    setSyncing(false);
  }, [pushText]);

  // When system clipboard changes, sync to room
  const handleClipboardChange = useCallback((newText) => {
    setText(newText);
    syncToFirebase(newText);
    toast('Clipboard synced');
  }, [setText, syncToFirebase]);

  const { permission: clipPermission, requestPermission, writeToClipboard } = useSystemClipboard({
    enabled: clipSyncEnabled,
    onNewText: handleClipboardChange,
  });

  useEffect(() => {
    clipPermissionRef.current = clipPermission;
    writeToClipboardRef.current = writeToClipboard;
  }, [clipPermission, writeToClipboard]);

  const debouncedSync = useDebounce(syncToFirebase, 800);

  const handleTextChange = useCallback((value) => {
    setText(value);
    setSyncing(true);
    debouncedSync(value);
  }, [debouncedSync, setText]);

  const handleForcSync = useCallback(() => {
    syncToFirebase(text);
    toast('Synced');
  }, [text, syncToFirebase]);

  const handleLoadHistory = useCallback((t) => {
    setText(t);
    syncToFirebase(t);
    toast('Loaded & syncing');
  }, [syncToFirebase, setText]);

  const handleClipRequest = useCallback(async () => {
    await requestPermission();
    setClipSyncEnabled(true);
    toast('Clipboard access granted');
  }, [requestPermission]);

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="brand-row">
          <div className="brand-icon">SC</div>
          <h1 className="brand-name">Syn<span>Clip</span></h1>
        </div>
        <div className={`pill ${status === 'live' ? 'live' : status === 'error' ? 'err' : 'connecting'}`}>
          <span className="pill-dot" />
          <span>{status === 'live' ? 'Live' : status === 'error' ? 'Error' : 'Connecting'}</span>
        </div>
      </header>

      {roomError && (
        <div className="room-error-banner">
          <span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:'inline-block', verticalAlign:'-2px', marginRight:6}}>
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {roomError}
          </span>
          <button className="btn btn-secondary" style={{padding:'4px 12px', fontSize:12}} onClick={onLeave}>
            Switch or Create Room
          </button>
        </div>
      )}

      <div className="app-info-bar">
        <span className="accent">Auto-sync on</span> — type or paste. Changes sync to all devices in room <strong>{roomCode}</strong>.
        &nbsp;<kbd>Cmd + Enter</kbd> to force-sync.
      </div>

      {/* Main layout */}
      <div className="main-layout">
        <main className="main-col">
          <Editor
            text={text}
            onChange={handleTextChange}
            syncing={syncing}
            lastEvt={lastEvt}
            incoming={incoming}
            onForcSync={handleForcSync}
          />
          <History
            items={history}
            deviceId={deviceId}
            onLoad={handleLoadHistory}
            onClear={clearHistory}
          />
        </main>

        <SidePanel
          roomCode={roomCode}
          clipPermission={clipPermission}
          clipSyncEnabled={clipSyncEnabled}
          onClipRequest={handleClipRequest}
          onClipToggle={() => setClipSyncEnabled(v => !v)}
          onLeave={onLeave}
        />
      </div>

      <MobileBottomBar
        roomCode={roomCode}
        clipPermission={clipPermission}
        clipSyncEnabled={clipSyncEnabled}
        onClipRequest={handleClipRequest}
        onClipToggle={() => setClipSyncEnabled(v => !v)}
        onLeave={onLeave}
      />
    </div>
  );
}

export default function App() {
  const [roomCode, setRoomCode] = useState(() => getStoredRoomCode());

  const handlePaired = useCallback((code) => {
    try {
      localStorage.setItem('sc_room', code);
      localStorage.setItem('sc_room_ts', String(Date.now()));
    } catch {}
    setRoomCode(code);
  }, []);

  const handleLeave = useCallback(() => {
    try {
      localStorage.removeItem('sc_room');
      localStorage.removeItem('sc_room_ts');
    } catch {}
    setRoomCode(null);
  }, []);

  return (
    <>
      {roomCode ? (
        <MainApp roomCode={roomCode} onLeave={handleLeave} />
      ) : (
        <PairingScreen onPaired={handlePaired} />
      )}
      <Toast />
    </>
  );
}

