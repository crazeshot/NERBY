import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Info, Layers, MapPin } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { SearchBar } from '../components/home/SearchBar';
import { useLocationContext } from '../context/LocationContext';

export function PlaceholderPage({
  eyebrow = 'Coming Soon',
  title,
  description,
  showSearch = false,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const submittedQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(submittedQuery);
  const { displayLocation, isPlaceholder } = useLocationContext();

  useEffect(() => {
    setQuery(submittedQuery);
  }, [submittedQuery]);

  const handleSearch = (val) => {
    const trimmed = (val || '').trim();
    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#A98750]">
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          {eyebrow}
        </span>

        <h1 className="mt-5 text-3xl sm:text-4xl font-semibold tracking-tight text-[#202020]">
          {title}
        </h1>

        <p className="mt-4 text-base text-[#777777] leading-relaxed">
          {description}
        </p>

        {showSearch && (
          <div className="mt-8">
            <SearchBar
              value={query}
              onChange={setQuery}
              onSubmit={handleSearch}
              placeholder="Search for products, rentals or services..."
            />
          </div>
        )}

        {submittedQuery && (
          <div
            className="mt-6 rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(32,32,32,0.03)]"
            role="status"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] text-[#A98750] shrink-0">
                <Info className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#202020]">
                  Search functionality coming soon
                </p>
                <p className="text-sm text-[#777777] leading-relaxed">
                  Your query{' '}
                  <span className="font-medium text-[#202020]">
                    &ldquo;{submittedQuery}&rdquo;
                  </span>{' '}
                  has been preserved. Live neighbourhood search and marketplace
                  results will be connected in an upcoming release.
                </p>
                <div className="inline-flex items-center gap-1.5 pt-1 text-xs text-[#777777]">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                  <span>
                    Location context:{' '}
                    {isPlaceholder ? 'Not set (Placeholder)' : displayLocation}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8">
          <Button to="/" variant="secondary" size="md">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Homepage
          </Button>
        </div>
      </div>
    </div>
  );
}
