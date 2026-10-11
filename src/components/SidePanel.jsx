import { toast } from './Toast.jsx';

const APP_URL = typeof window !== 'undefined' && window.location.origin ? window.location.origin : 'https://synclip.sayanmandal.in';

function RoomInfo({ roomCode, onLeave }) {
  const url   = `${APP_URL}/?room=${roomCode}`;
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=e2e8f0&bgcolor=1c2333&qzone=1&data=${encodeURIComponent(url)}`;

  return (
    <>
      {/* Room code */}
      <div className="side-card">
        <div className="side-card-header">
          <span className="side-card-title">Room</span>
        </div>
        <div className="room-info-body">
          <div className="room-code-large">
            {roomCode.split('').map((d, i) => (
              <div key={i} className="room-code-digit">{d}</div>
            ))}
          </div>
          <button className="btn btn-danger" style={{width:'100%', fontSize:12}} onClick={onLeave}>
            Leave room
          </button>
        </div>
      </div>

      {/* QR / share */}
      <div className="side-card">
        <div className="side-card-header">
          <span className="side-card-title">Open on another device</span>
        </div>
        <div className="qr-body">
          <div className="qr-img-wrap">
            <img src={qrSrc} alt="QR Code" className="qr-img" loading="lazy" />
          </div>
          <p className="qr-hint">Scan to open on phone — room code pre-filled.</p>
          <div className="qr-actions">
            <button className="btn btn-ghost" style={{flex:1}} onClick={() => { navigator.clipboard?.writeText(url); toast('Link copied'); }}>
              Copy link
            </button>
            <button className="btn btn-ghost" style={{flex:1}} onClick={() => { navigator.clipboard?.writeText(roomCode); toast('Code copied'); }}>
              Copy code
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function ClipboardSyncPanel({ permission, onRequest, syncEnabled, onToggle }) {
  return (
    <div className="side-card">
      <div className="side-card-header">
        <span className="side-card-title">Auto clipboard sync</span>
        {permission === 'granted' && (
          <label className="toggle">
            <input type="checkbox" checked={syncEnabled} onChange={onToggle} />
            <span className="toggle-track" />
          </label>
        )}
      </div>
      <div className="clip-body">
        {permission === 'granted' ? (
          <p className="clip-desc">
            {syncEnabled
              ? 'Active — system clipboard changes sync automatically.'
              : 'Paused. Toggle to resume.'}
          </p>
        ) : permission === 'denied' ? (
          <p className="clip-desc err">Permission denied. Allow in browser settings and reload.</p>
        ) : (
          <>
            <p className="clip-desc" style={{marginBottom:12}}>
              Allow access to sync system clipboard changes across devices automatically.
            </p>
            <button className="btn btn-secondary" style={{width:'100%', fontSize:12}} onClick={onRequest}>
              Allow access
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function SidePanel({ roomCode, clipPermission, clipSyncEnabled, onClipRequest, onClipToggle, onLeave }) {
  return (
    <aside className="side-panel">
      <RoomInfo roomCode={roomCode} onLeave={onLeave} />
      <ClipboardSyncPanel
        permission={clipPermission}
        syncEnabled={clipSyncEnabled}
        onRequest={onClipRequest}
        onToggle={onClipToggle}
      />
    </aside>
  );
}
