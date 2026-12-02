import { useMemo, useState } from 'react';
import { Layers } from 'lucide-react';
import { OfferCard } from './OfferCard';

export function OfferComparison({ offers = [], requirement }) {
  const [filterType, setFilterType] = useState('all');

  const availableTypes = useMemo(
    () => Array.from(new Set(offers.map((o) => o.type))),
    [offers]
  );

  const visibleOffers = useMemo(() => {
    if (filterType === 'all') return offers;
    return offers.filter((o) => o.type === filterType);
  }, [offers, filterType]);

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
            Compare Options
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#202020]">
            Offers for this requirement ({offers.length})
          </h2>
          <p className="mt-1 text-sm text-[#777777]">
            {requirement.fulfilmentPreference === 'either'
              ? 'Compare purchase prices and rental options side by side.'
              : 'Review available responses, pricing, and terms.'}
          </p>
        </div>

        {availableTypes.length > 1 && (
          <div
            className="inline-flex rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-1 self-start sm:self-auto"
            role="group"
            aria-label="Filter offers by type"
          >
            {[
              { id: 'all', label: 'All' },
              ...(availableTypes.includes('sale')
                ? [{ id: 'sale', label: 'Buy' }]
                : []),
              ...(availableTypes.includes('rental')
                ? [{ id: 'rental', label: 'Rent' }]
                : []),
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  filterType === tab.id
                    ? 'bg-[#202020] text-[#FFFFFF]'
                    : 'text-[#777777] hover:text-[#202020]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {visibleOffers.length === 0 ? (
        <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-8 sm:p-10 text-center space-y-2">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] text-[#A98750]">
            <Layers className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-[#202020]">
            No offers yet
          </h3>
          <p className="text-sm text-[#777777] max-w-md mx-auto">
            Use &ldquo;Send an Offer&rdquo; above to preview how a local seller,
            rental host, or service provider submits a demonstration offer.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleOffers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      )}
    </section>
  );
}
