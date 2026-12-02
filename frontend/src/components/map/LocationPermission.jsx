import { useState } from 'react';
import { Loader2, LocateFixed } from 'lucide-react';
import { requestBrowserLocation } from '../../lib/locationUtils';

export function LocationPermission({
  coordinates,
  onLocationGranted,
  onClearLocation,
  buttonLabel = 'Use my current location',
}) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'requesting' | 'granted' | 'error'
  const [message, setMessage] = useState('');

  const handleRequest = async () => {
    setStatus('requesting');
    setMessage('');
    try {
      const coords = await requestBrowserLocation();
      setStatus('granted');
      onLocationGranted?.(coords);
    } catch (err) {
      setStatus('error');
      setMessage(
        err?.message ||
          'Location permission denied. Please enter your locality manually.'
      );
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleRequest}
          disabled={status === 'requesting'}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#202020] hover:border-[#C5A46D] disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
        >
          {status === 'requesting' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C5A46D]" aria-hidden="true" />
          ) : (
            <LocateFixed className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
          )}
          <span>
            {status === 'requesting' ? 'Requesting location...' : buttonLabel}
          </span>
        </button>

        {coordinates && onClearLocation && (
          <button
            type="button"
            onClick={() => {
              setStatus('idle');
              setMessage('');
              onClearLocation();
            }}
            className="text-xs text-[#777777] hover:text-[#202020] underline underline-offset-4 cursor-pointer"
          >
            Clear GPS coordinates
          </button>
        )}
      </div>

      {status === 'error' && message && (
        <p className="text-xs text-amber-800" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
