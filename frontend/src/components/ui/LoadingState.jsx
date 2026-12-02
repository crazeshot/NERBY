import { Loader2 } from 'lucide-react';

export function LoadingState({
  label = 'Loading...',
  compact = false,
  className = '',
}) {
  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-2 text-xs text-[#777777] ${className}`}
        role="status"
        aria-live="polite"
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C5A46D]" aria-hidden="true" />
        <span>{label}</span>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] px-6 py-12 text-center ${className}`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="w-5 h-5 animate-spin text-[#C5A46D]" aria-hidden="true" />
      <p className="text-sm text-[#777777]">{label}</p>
    </div>
  );
}
