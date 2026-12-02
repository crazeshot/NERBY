import { SearchX } from 'lucide-react';
import { Button } from '../ui/Button';

export function EmptyState({
  title = 'No listings found',
  description = 'Try changing your search or removing some filters.',
  onClearFilters,
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] px-6 py-16 text-center shadow-[0_1px_2px_rgba(32,32,32,0.03)]"
      role="status"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] text-[#A98750]">
        <SearchX className="w-5 h-5" aria-hidden="true" />
      </div>

      <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#202020]">
        {title}
      </h3>

      <p className="mt-2 max-w-md text-sm text-[#777777] leading-relaxed">
        {description}
      </p>

      {onClearFilters && (
        <div className="mt-6">
          <Button variant="secondary" size="md" onClick={onClearFilters}>
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
