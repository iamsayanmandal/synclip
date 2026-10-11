import { useState } from 'react';
import { toast } from './Toast.jsx';

const APP_URL = typeof window !== 'undefined' && window.location.origin ? window.location.origin : 'https://synclip.sayanmandal.in';

export function MobileBottomBar({ roomCode, clipPermission, clipSyncEnabled, onClipRequest, onClipToggle, onLeave }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="mobile-dock">
        <div className="dock-room">
          <span className="dock-label">Room</span>
          <div className="dock-code">
            {roomCode.split('').map((d, i) => <span key={i}>{d}</span>)}
          </div>
        </div>
        <button className="btn btn-ghost" style={{padding:'6px 14px'}} onClick={() => setOpen(true)}>
          Options
        </button>
      </div>

      {open && (
        <div className="mobile-sheet-overlay" onClick={() => setOpen(false)}>
          <div className="mobile-sheet scale-in" onClick={e => e.stopPropagation()}>
            <div className="sheet-handle" />
            <h3 className="sheet-title">Room {roomCode}</h3>

            <div className="sheet-section">
              <div className="sheet-row">
                <div>
                  <p className="sheet-row-label">Auto clipboard sync</p>
                  <p className="sheet-row-sub">Syncs clipboard changes automatically</p>
                </div>
                {clipPermission === 'granted' ? (
                  <label className="toggle">
                    <input type="checkbox" checked={clipSyncEnabled} onChange={onClipToggle} />
                    <span className="toggle-track" />
                  </label>
                ) : (
                  <button className="btn btn-secondary" style={{fontSize:11,padding:'6px 12px'}} onClick={onClipRequest}>
                    Allow
                  </button>
                )}
              </div>
            </div>

            <div className="sheet-section">
              <p className="sheet-section-label">Share</p>
              <div style={{display:'flex', gap:6}}>
                <button className="btn btn-ghost" style={{flex:1}} onClick={() => { navigator.clipboard?.writeText(roomCode); toast('Code copied'); }}>
                  Copy code
                </button>
                <button className="btn btn-ghost" style={{flex:1}} onClick={() => { navigator.clipboard?.writeText(`${APP_URL}/?room=${roomCode}`); toast('Link copied'); }}>
                  Copy link
                </button>
              </div>
            </div>

            <button className="btn btn-danger" style={{width:'100%', marginTop:4}} onClick={onLeave}>Leave room</button>
            <button className="btn btn-ghost" style={{width:'100%', marginTop:6}} onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}
