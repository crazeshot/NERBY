import { useCallback, useEffect, useState } from 'react';
import { checkApiHealth } from '../lib/api';

/**
 * Tracks real-time connectivity with the Django /api/health/ endpoint.
 * States: 'connecting' | 'connected' | 'unavailable'
 */
export function useApiHealth() {
  const [status, setStatus] = useState('connecting');
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState(null);

  const verifyConnection = useCallback(async () => {
    setStatus('connecting');
    setError(null);

    try {
      const data = await checkApiHealth();
      if (data?.status === 'ok') {
        setPayload(data);
        setStatus('connected');
      } else {
        setPayload(null);
        setStatus('unavailable');
        setError('Unexpected response from backend health endpoint.');
      }
    } catch (err) {
      setPayload(null);
      setStatus('unavailable');
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          'Unable to reach backend API.'
      );
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function runInitialCheck() {
      try {
        const data = await checkApiHealth();
        if (!active) return;
        if (data?.status === 'ok') {
          setPayload(data);
          setStatus('connected');
        } else {
          setStatus('unavailable');
          setError('Unexpected response from backend health endpoint.');
        }
      } catch (err) {
        if (!active) return;
        setStatus('unavailable');
        setError(
          err?.response?.data?.detail ||
            err?.message ||
            'Unable to reach backend API.'
        );
      }
    }

    runInitialCheck();

    return () => {
      active = false;
    };
  }, []);

  return {
    status,
    payload,
    error,
    refresh: verifyConnection,
  };
}
