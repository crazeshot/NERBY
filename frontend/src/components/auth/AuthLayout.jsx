import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '../common/Logo';

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-[#F8F8F6] flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md flex items-center justify-between">
        <Logo />
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777777] hover:text-[#202020] transition-colors rounded-lg px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to home
        </Link>
      </div>

      <main className="mx-auto w-full max-w-md my-10">
        <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_4px_24px_rgba(32,32,32,0.04)]">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-sm text-[#777777] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {children}

          {footer && (
            <div className="mt-6 pt-5 border-t border-[#E9E8E3] text-center text-xs sm:text-sm text-[#777777]">
              {footer}
            </div>
          )}
        </div>
      </main>

      <p className="text-center text-xs text-[#777777]">
        NEARBY — Everything you need. Available around you.
      </p>
    </div>
  );
}
