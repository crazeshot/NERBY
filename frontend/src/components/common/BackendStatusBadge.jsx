import { CheckCircle2, Loader2, RefreshCw, WifiOff } from 'lucide-react';
import { useApiHealth } from '../../hooks/useApiHealth';

/**
 * Development-only backend connectivity indicator.
 * Renders only when Vite runs in development mode (import.meta.env.DEV).
 */
export function BackendStatusBadge() {
  const { status, payload, error, refresh } = useApiHealth();

  if (!import.meta.env.DEV) {
    return null;
  }

  const statusConfig = {
    connecting: {
      label: 'Connecting',
      detail: 'Checking Django API…',
      dotClass: 'bg-[#C5A46D]',
      badgeClass: 'border-[#E9E8E3] bg-[#FFFFFF] text-[#777777]',
      icon: Loader2,
      spin: true,
    },
    connected: {
      label: 'Connected',
      detail: payload?.message || 'NEARBY API is running',
      dotClass: 'bg-emerald-600',
      badgeClass: 'border-[#E9E8E3] bg-[#FFFFFF] text-[#202020]',
      icon: CheckCircle2,
      spin: false,
    },
    unavailable: {
      label: 'Backend unavailable',
      detail: error || 'Django API unreachable',
      dotClass: 'bg-amber-600',
      badgeClass: 'border-[#E9E8E3] bg-[#FFFFFF] text-[#202020]',
      icon: WifiOff,
      spin: false,
    },
  };

  const current = statusConfig[status] || statusConfig.connecting;
  const Icon = current.icon;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs shadow-[0_1px_2px_rgba(32,32,32,0.04)] ${current.badgeClass}`}
      title={current.detail}
      role="status"
      aria-live="polite"
    >
      <span
        className={`h-2 w-2 rounded-full shrink-0 ${current.dotClass}`}
        aria-hidden="true"
      />
      <Icon
        className={`w-3.5 h-3.5 shrink-0 text-[#777777] ${
          current.spin ? 'animate-spin text-[#C5A46D]' : ''
        }`}
        aria-hidden="true"
      />
      <span className="font-medium">{current.label}</span>
      {status !== 'connecting' && (
        <button
          type="button"
          onClick={refresh}
          className="ml-1 inline-flex items-center justify-center rounded p-0.5 text-[#777777] hover:text-[#202020] hover:bg-[#F8F8F6] transition-colors cursor-pointer"
          aria-label="Recheck backend connection"
          title="Recheck backend connection"
        >
          <RefreshCw className="w-3 h-3" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
