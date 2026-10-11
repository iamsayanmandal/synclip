import { useState } from 'react';

function timeAgo(ts) {
  const d = Date.now() - ts;
  if (d < 60000)    return 'just now';
  if (d < 3600000)  return Math.floor(d / 60000) + 'm ago';
  if (d < 86400000) return Math.floor(d / 3600000) + 'h ago';
  return Math.floor(d / 86400000) + 'd ago';
}

function esc(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function HistoryModal({ item, deviceId, onClose, onLoad }) {
  const mine = item.dev === deviceId;

  return (
    <div className="hmodal-overlay" onClick={onClose}>
      <div className="hmodal" onClick={e => e.stopPropagation()}>
        <div className="hmodal-header">
          <div className="hmodal-meta">
            <span>{timeAgo(item.ts)}</span>
            <span className="hmodal-sep">·</span>
            <span>{mine ? 'From you' : 'From other device'}</span>
            <span className="hmodal-sep">·</span>
            <span>{item.text.length} chars</span>
          </div>
          <button className="hmodal-close" onClick={onClose}>×</button>
        </div>

        <div className="hmodal-body">
          <pre className="hmodal-text">{item.text}</pre>
        </div>

        <div className="hmodal-footer">
          <button
            className="btn btn-ghost"
            onClick={() => { navigator.clipboard?.writeText(item.text); }}
          >
            Copy text
          </button>
          <button
            className="btn btn-primary"
            onClick={() => { onLoad(item.text); onClose(); }}
          >
            Load into editor
          </button>
        </div>
      </div>
    </div>
  );
}

export function History({ items, deviceId, onLoad, onClear }) {
  const [selected, setSelected] = useState(null);

  return (
    <>
      <div className="history-section">
        <div className="hist-head">
          <span className="hist-title">Recent syncs <span className="hist-count">{items.length}</span></span>
          {items.length > 0 && (
            <button className="btn btn-danger" onClick={() => {
              if (confirm('Clear all sync history for this room?')) onClear();
            }}>Clear all</button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="empty">No syncs yet. Start typing above.</div>
        ) : (
          <div className="hist-list">
            {items.map((it, i) => {
              const preview = it.text.length > 80 ? it.text.slice(0, 80) + '…' : it.text;
              const mine    = it.dev === deviceId;
              return (
                <div
                  key={it.key}
                  className={`hist-item${i === 0 ? ' new-item' : ''}`}
                  onClick={() => setSelected(it)}
                  title="Click to preview"
                >
                  <div className="hist-text" dangerouslySetInnerHTML={{ __html: esc(preview) }} />
                  <div className="hist-meta">
                    {timeAgo(it.ts)} &nbsp;·&nbsp; {mine ? 'you' : 'other device'}
                    &nbsp;·&nbsp; <span className="hist-preview-hint">click to preview</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selected && (
        <HistoryModal
          item={selected}
          deviceId={deviceId}
          onClose={() => setSelected(null)}
          onLoad={onLoad}
        />
      )}
    </>
  );
}
