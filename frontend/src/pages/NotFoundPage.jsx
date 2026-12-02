import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
      <div className="max-w-lg">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
          404
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#202020]">
          Page not found
        </h1>
        <p className="mt-4 text-base text-[#777777] leading-relaxed">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-8">
          <Button to="/" variant="primary" size="md">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Return Home
          </Button>
        </div>
      </div>
    </div>
  );
}
