import { useEffect, useRef } from 'react';

const listeners = new Set();
let sharedEventSource = null;
let reconnectTimer = null;
let connectTimer = null;
let retryCount = 0;

function notifyAll(payload) {
  for (const fn of listeners) {
    try {
      fn(payload);
    } catch {
      // ignore subscriber errors
    }
  }
}

function getStreamUrl() {
  const apiBase = import.meta.env.VITE_API_URL || '/api';
  const cleanBase = apiBase.replace(/\/$/, '');
  return `${cleanBase}/events/stream`;
}

function disconnectEventSource() {
  if (connectTimer) {
    clearTimeout(connectTimer);
    connectTimer = null;
  }
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (sharedEventSource) {
    sharedEventSource.close();
    sharedEventSource = null;
  }
}

function scheduleConnect(delayMs = 500) {
  if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;
  if (document.visibilityState === 'hidden') return;
  if (sharedEventSource || connectTimer || listeners.size === 0) return;

  connectTimer = setTimeout(() => {
    connectTimer = null;
    connectEventSource();
  }, delayMs);
}

function connectEventSource() {
  if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;
  if (document.visibilityState === 'hidden') return;
  if (sharedEventSource || listeners.size === 0) return;

  try {
    const es = new EventSource(getStreamUrl());
    sharedEventSource = es;

    es.onopen = () => {
      retryCount = 0;
    };

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data?.type && data.type !== 'connected') {
          notifyAll(data);
        }
      } catch {
        // ignore malformed keepalive
      }
    };

    es.onerror = () => {
      es.close();
      sharedEventSource = null;
      if (listeners.size === 0 || document.visibilityState === 'hidden' || reconnectTimer) return;
      const delay = Math.min(30000, 5000 * Math.pow(2, retryCount));
      retryCount = Math.min(retryCount + 1, 4);
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connectEventSource();
      }, delay);
    };
  } catch {
    sharedEventSource = null;
  }
}

/**
 * Subscribe a public page or context to real-time updates whenever
 * the Admin Panel saves changes to any matching resource.
 * Only keeps an EventSource open while the tab is visible so background tabs
 * never exhaust the browser's HTTP/1.1 connection pool (6 per origin).
 */
export function useLiveSync(topics, onUpdate) {
  const callbackRef = useRef(onUpdate);
  callbackRef.current = onUpdate;
  const topicsKey = Array.isArray(topics) ? topics.slice().sort().join(',') : String(topics);

  useEffect(() => {
    const allowed = new Set(topicsKey.split(',').filter(Boolean));

    const handler = (payload) => {
      if (!payload?.type) return;
      if (allowed.size === 0 || allowed.has('*') || allowed.has(payload.type)) {
        callbackRef.current?.(payload);
      }
    };

    listeners.add(handler);
    scheduleConnect(500);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        callbackRef.current?.({ type: 'focus' });
        scheduleConnect(200);
      } else {
        // Free the HTTP/1.1 socket immediately when tab moves to background
        disconnectEventSource();
      }
    };

    const onUnload = () => {
      disconnectEventSource();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onUnload);
    window.addEventListener('beforeunload', onUnload);

    return () => {
      listeners.delete(handler);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onUnload);
      window.removeEventListener('beforeunload', onUnload);
      if (listeners.size === 0) {
        disconnectEventSource();
      }
    };
  }, [topicsKey]);
}
