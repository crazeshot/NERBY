import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export function ErrorState({
  title = 'Unable to load content',
  message = 'Something went wrong while connecting to the service.',
  onRetry,
  retryLabel = 'Try again',
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-start sm:items-center sm:text-center gap-3 rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 ${className}`}
      role="alert"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F8F8F6] border border-[#E9E8E3] text-[#A98750]">
        <AlertCircle className="w-4 h-4" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-[#202020]">{title}</h3>
        <p className="text-sm text-[#777777] max-w-md">{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
