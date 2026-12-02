import { useCallback, useEffect, useRef, useState } from 'react';

export function buildWebSocketUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const isPageHttps = window.location.protocol === 'https:';
  const configuredBase = (import.meta.env.VITE_WS_URL || '')
    .trim()
    .replace(/\/+$/, '');

  if (!configuredBase) {
    const protocol = isPageHttps ? 'wss' : 'ws';
    return `${protocol}://${window.location.host}${normalized}`;
  }

  let wsBase = configuredBase;
  if (/^https?:\/\//i.test(wsBase) || /^wss?:\/\//i.test(wsBase)) {
    try {
      const normalizedHttp = wsBase
        .replace(/^wss:\/\//i, 'https://')
        .replace(/^ws:\/\//i, 'http://');
      const parsed = new URL(normalizedHttp);
      const useWss =
        isPageHttps ||
        wsBase.toLowerCase().startsWith('https://') ||
        wsBase.toLowerCase().startsWith('wss://');
      return `${useWss ? 'wss' : 'ws'}://${parsed.host}${normalized}`;
    } catch {
      // fall through to prefix handling
    }
  }

  if (!wsBase.startsWith('wss://') && !wsBase.startsWith('ws://')) {
    wsBase = `${isPageHttps ? 'wss' : 'ws'}://${wsBase}`;
  } else if (isPageHttps && wsBase.startsWith('ws://')) {
    wsBase = `wss://${wsBase.slice('ws://'.length)}`;
  }

  return `${wsBase}${normalized}`;
}

/**
 * Resilient WebSocket hook with reconnection backoff and clear connection state.
 */
export function useChatSocket({ path, enabled = true, onEvent }) {
  const [connectionState, setConnectionState] = useState(
    enabled && path ? 'connecting' : 'disconnected'
  );
  const wsRef = useRef(null);
  const onEventRef = useRef(onEvent);
  const reconnectAttemptRef = useRef(0);
  const reconnectTimerRef = useRef(null);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (!enabled || !path) {
      setConnectionState('disconnected');
      return undefined;
    }

    let disposed = false;

    function connectSocket() {
      if (disposed) return;
      setConnectionState(
        reconnectAttemptRef.current > 0 ? 'reconnecting' : 'connecting'
      );

      let socket;
      try {
        socket = new WebSocket(buildWebSocketUrl(path));
      } catch {
        setConnectionState('disconnected');
        return;
      }

      wsRef.current = socket;

      socket.onopen = () => {
        if (disposed) {
          socket.close();
          return;
        }
        reconnectAttemptRef.current = 0;
        setConnectionState('connected');
      };

      socket.onmessage = (event) => {
        if (disposed) return;
        try {
          const parsed = JSON.parse(event.data);
          onEventRef.current?.(parsed);
        } catch {
          // ignore malformed frames
        }
      };

      socket.onerror = () => {
        // handled in onclose for retry backoff
      };

      socket.onclose = (evt) => {
        wsRef.current = null;
        if (disposed) return;
        // 4001/4003 auth/permission closes should not spin reconnects
        if (evt?.code === 4001 || evt?.code === 4003) {
          setConnectionState('disconnected');
          return;
        }
        reconnectAttemptRef.current += 1;
        const delayMs = Math.min(10000, 1500 * 2 ** (reconnectAttemptRef.current - 1));
        setConnectionState('reconnecting');
        reconnectTimerRef.current = window.setTimeout(connectSocket, delayMs);
      };
    }

    connectSocket();

    return () => {
      disposed = true;
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [path, enabled]);

  const sendJson = useCallback((payload) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }, []);

  return {
    connectionState,
    isConnected: connectionState === 'connected',
    sendJson,
  };
}
