import { useState, useEffect, useCallback } from 'react';
import { usePairing } from '../hooks/usePairing.js';
import { toast } from './Toast.jsx';
import './PairingScreen.css';

const APP_URL = typeof window !== 'undefined' && window.location.origin ? window.location.origin : 'https://synclip.sayanmandal.in';

export function PairingScreen({ onPaired }) {
  const { createRoom, joinRoom, cacheRoom } = usePairing();

  const [roomCode, setRoomCode]   = useState('');   // auto-generated code
  const [joinInput, setJoinInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joining, setJoining]     = useState(false);

  // On mount: auto-generate a code to display immediately
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const code = await createRoom();
        if (!cancelled) setRoomCode(code);
      } catch (err) {
        console.error('Failed to create room code:', err);
      }
    })();
    return () => { cancelled = true; };
  }, [createRoom]);

  const handleJoin = useCallback(async (code) => {
    const c = (code || joinInput).trim();
    if (!/^\d{4}$/.test(c)) { setJoinError('Enter exactly 4 digits.'); return; }
    setJoining(true); setJoinError('');
    try {
      await joinRoom(c);
      cacheRoom(c);
      onPaired(c);
    } catch (e) {
      setJoinError(e.message || 'Room not found.');
    } finally {
      setJoining(false);
    }
  }, [joinInput, joinRoom, cacheRoom, onPaired]);

  const connectOwn = useCallback(() => {
    if (!roomCode) return;
    cacheRoom(roomCode);
    onPaired(roomCode);
  }, [roomCode, cacheRoom, onPaired]);


  const shareUrl = roomCode ? `${APP_URL}/?room=${roomCode}` : APP_URL;
  const qrSrc    = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&color=e2e8f0&bgcolor=161b27&qzone=1&data=${encodeURIComponent(shareUrl)}`;

  return (
    <div className="pair-root">
      <div className="pair-wrap">

        {/* Logo */}
        <div className="pair-logo">
          <div className="pair-logo-mark">SC</div>
          <div>
            <div className="pair-logo-name">SynClip</div>
            <div className="pair-logo-sub">Clipboard sync</div>
          </div>
        </div>

        <div className="pair-cols">

          {/* LEFT — Your code */}
          <div className="pair-card">
            <div className="pair-card-label">Your room code</div>
            <div className="pair-code-row">
              {roomCode
                ? roomCode.split('').map((d, i) => <span key={i} className="pair-digit">{d}</span>)
                : [0,1,2,3].map(i => <span key={i} className="pair-digit loading">–</span>)
              }
            </div>
            <p className="pair-card-hint">
              Show this code to the other device, or scan the QR.
            </p>

            {roomCode && (
              <>
                <div className="pair-qr">
                  <img src={qrSrc} alt="QR" width={140} height={140} />
                </div>
                <div className="pair-share-row">
                  <button className="btn btn-ghost" onClick={() => { navigator.clipboard?.writeText(roomCode); toast('Code copied'); }}>
                    Copy code
                  </button>
                  <button className="btn btn-ghost" onClick={() => { navigator.clipboard?.writeText(shareUrl); toast('Link copied'); }}>
                    Copy link
                  </button>
                </div>
                <button className="btn btn-primary" style={{width:'100%', marginTop:10}} onClick={connectOwn}>
                  Open on this device
                </button>
              </>
            )}
          </div>

          <div className="pair-or">or</div>

          {/* RIGHT — Enter code */}
          <div className="pair-card">
            <div className="pair-card-label">Enter code</div>
            <p className="pair-card-hint">Type the 4-digit code shown on the other device.</p>
            <input
              className="input pair-code-input"
              type="text"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              placeholder="0000"
              value={joinInput}
              onChange={e => { setJoinInput(e.target.value.replace(/\D/g,'')); setJoinError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
              autoComplete="off"
            />
            {joinError && <p className="pair-error">{joinError}</p>}
            <button
              className="btn btn-primary"
              style={{width:'100%', marginTop:10}}
              onClick={() => handleJoin()}
              disabled={joining || joinInput.length !== 4}
            >
              {joining ? <span className="spinner" style={{width:14,height:14,borderWidth:2}} /> : null}
              Join
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
