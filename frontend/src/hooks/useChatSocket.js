import { useCallback, useEffect, useRef, useState } from 'react';

export function buildWebSocketUrl(path) {
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${protocol}://${window.location.host}${normalized}`;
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
