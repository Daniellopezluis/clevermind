import { useEffect, useRef, useState } from 'react';

const MIN_CHECK_GAP_MS = 60_000;
const POLL_INTERVAL_MS = 10 * 60_000;

/**
 * Checks ./version.json when the user returns to the tab (or periodically)
 * so players with an already-open tab see a gentle prompt when a new build deploys.
 */
export function useVersionCheck(): boolean {
  const [updateAvailable, setUpdateAvailable] = useState(() => {
    if (import.meta.env.DEV && typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('previewUpdate') === '1';
    }
    return false;
  });
  const lastCheckedRef = useRef(0);

  useEffect(() => {
    if (!import.meta.env.PROD) return;

    let cancelled = false;

    const check = async () => {
      const now = Date.now();
      if (now - lastCheckedRef.current < MIN_CHECK_GAP_MS) return;
      lastCheckedRef.current = now;

      try {
        const res = await fetch(`./version.json?t=${now}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: string };
        if (
          !cancelled &&
          data.version &&
          typeof __APP_VERSION__ === 'string' &&
          data.version !== __APP_VERSION__
        ) {
          setUpdateAvailable(true);
        }
      } catch {
        // Ignore offline or transient network errors
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void check();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void check();
      }
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.clearInterval(interval);
    };
  }, []);

  return updateAvailable;
}
