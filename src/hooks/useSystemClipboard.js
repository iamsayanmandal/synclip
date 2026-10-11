import { useEffect, useRef, useCallback, useState } from 'react';

export function useSystemClipboard({ enabled, onNewText }) {
  const [permission, setPermission] = useState('prompt'); // 'prompt'|'granted'|'denied'
  const lastClipRef = useRef('');
  const intervalRef = useRef(null);

  // Check permission status
  useEffect(() => {
    if (!navigator.permissions) return;
    navigator.permissions.query({ name: 'clipboard-read' }).then((result) => {
      setPermission(result.state);
      result.onchange = () => setPermission(result.state);
    }).catch(() => {});
  }, []);

  // Poll system clipboard
  useEffect(() => {
    if (!enabled || permission !== 'granted') return;
    if (!navigator.clipboard?.readText) return;

    const poll = async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text && text !== lastClipRef.current) {
          lastClipRef.current = text;
          onNewText(text);
        }
      } catch {}
    };

    intervalRef.current = setInterval(poll, 2000);
    return () => clearInterval(intervalRef.current);
  }, [enabled, permission, onNewText]);

  const requestPermission = useCallback(async () => {
    try {
      // Trigger a read to prompt the permission dialog
      await navigator.clipboard.readText();
      setPermission('granted');
    } catch (e) {
      if (e.name === 'NotAllowedError') {
        setPermission('denied');
      }
    }
  }, []);

  const writeToClipboard = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
  }, []);

  return { permission, requestPermission, writeToClipboard };
}
