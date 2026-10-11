import { useRef, useCallback, useEffect, useState } from 'react';

export function Editor({ text, onChange, syncing, lastEvt, incoming, onForcSync }) {
  const taRef    = useRef(null);
  const [chars, setChars] = useState(0);

  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    if (ta.value !== text) {
      const [s, e] = [ta.selectionStart, ta.selectionEnd];
      ta.value = text;
      setChars(text.length);
      try { ta.setSelectionRange(s, e); } catch {}
    }
  }, [text]);

  const handleInput = useCallback(() => {
    setChars(taRef.current.value.length);
    onChange(taRef.current.value);
  }, [onChange]);

  const handleKey = useCallback((e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault(); onForcSync();
    }
  }, [onForcSync]);

  const doPaste = useCallback(async () => {
    try {
      const t = await navigator.clipboard.readText();
      taRef.current.value = t;
      setChars(t.length);
      onChange(t);
    } catch { taRef.current.focus(); }
  }, [onChange]);

  const doCopy = useCallback(async () => {
    const val = taRef.current.value;
    if (!val) return false;
    try { await navigator.clipboard.writeText(val); return true; } catch { return false; }
  }, []);

  const doClear = useCallback(() => {
    taRef.current.value = '';
    setChars(0);
    onChange('');
  }, [onChange]);

  return (
    <div className={`card editor-card${incoming ? ' incoming' : ''}`}>
      <div className="card-header">
        <div className="card-label">
          Clipboard
          <span className={`sync-badge${syncing ? ' show' : ''}`}>
            <span className="sync-dot" />
            Syncing
          </span>
        </div>
        <div className="btn-row">
          <button className="btn btn-ghost" onClick={doPaste}>Paste</button>
          <button className="btn btn-ghost" onClick={async () => {
            const ok = await doCopy();
            if (!ok) toast('Nothing to copy', true);
          }}>Copy</button>
          <button className="btn btn-icon" onClick={doClear} title="Clear">×</button>
        </div>
      </div>

      <textarea
        ref={taRef}
        placeholder="Type or paste — syncs to all devices in this room instantly."
        onInput={handleInput}
        onKeyDown={handleKey}
        defaultValue={text}
        spellCheck={false}
      />

      <div className="card-footer">
        <span>{chars} chars</span>
        <span>{lastEvt}</span>
      </div>
    </div>
  );
}
