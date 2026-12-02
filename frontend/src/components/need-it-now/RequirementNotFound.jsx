import { ArrowLeft, SearchX } from 'lucide-react';
import { Button } from '../ui/Button';

export function RequirementNotFound({ requirementId }) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
      <div className="mx-auto max-w-lg rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-8 sm:p-10 text-center shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] text-[#A98750]">
          <SearchX className="w-5 h-5" aria-hidden="true" />
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
          404 · Requirement Not Found
        </p>

        <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020]">
          We couldn&apos;t find that requirement
        </h1>

        <p className="mt-3 text-sm sm:text-base text-[#777777] leading-relaxed">
          {requirementId
            ? `No requirement matches ID "${requirementId}". It may have been cleared from local demonstration storage or the URL is incorrect.`
            : 'The requested requirement could not be found.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button to="/need-it-now" variant="primary" size="md">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Need It Now
          </Button>
          <Button to="/need-it-now/new" variant="secondary" size="md">
            Post a Requirement
          </Button>
        </div>
      </div>
    </div>
  );
}
