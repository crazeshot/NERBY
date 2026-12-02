import { BadgeCheck, Calendar, ShieldAlert, Star, User } from 'lucide-react';
import { formatINR, getBudgetUnitSuffix } from '../../lib/needItNowHelpers';

const OFFER_TYPE_META = {
  sale: {
    badge: 'Buy Offer',
    priceHeading: 'Purchase Price',
  },
  rental: {
    badge: 'Rental Offer',
    priceHeading: 'Rental Price',
  },
  service: {
    badge: 'Service Offer',
    priceHeading: 'Service Quotation',
  },
};

export function OfferCard({ offer }) {
  const meta = OFFER_TYPE_META[offer.type] || OFFER_TYPE_META.sale;
  const unitSuffix = getBudgetUnitSuffix(offer.priceUnit);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-5 sm:p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-5">
      <div className="space-y-4">
        {/* Top row: Offer type + Demo tag */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md border border-[#C5A46D]/40 bg-[#C5A46D]/10 px-2.5 py-1 text-xs font-medium text-[#A98750]">
            {meta.badge}
          </span>

          <span className="rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#777777]">
            {offer.isLocalDemo ? 'Local Demo Offer' : 'Sample Offer'}
          </span>
        </div>

        {/* Provider row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E9E8E3] bg-[#F8F8F6] text-[#202020] shrink-0">
              <User className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold text-[#202020] truncate">
                  {offer.providerName}
                </p>
                {offer.verified === true && (
                  <BadgeCheck
                    className="w-4 h-4 text-[#A98750] shrink-0"
                    aria-label="Verified provider"
                  />
                )}
              </div>
            </div>
          </div>

          {typeof offer.rating === 'number' && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-xs font-medium text-[#202020] shrink-0">
              <Star
                className="w-3.5 h-3.5 fill-[#C5A46D] text-[#C5A46D]"
                aria-hidden="true"
              />
              {offer.rating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Pricing box clearly distinguishing purchase vs rental vs service quote */}
        <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#777777]">
            {meta.priceHeading}
          </p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold text-[#202020]">
              {formatINR(offer.price)}
            </span>
            {unitSuffix && (
              <span className="text-xs text-[#777777]">{unitSuffix}</span>
            )}
          </div>

          {offer.type === 'rental' && typeof offer.deposit === 'number' && (
            <div className="pt-2 border-t border-[#E9E8E3] flex items-center justify-between text-xs">
              <span className="text-[#777777]">Security Deposit (Separate)</span>
              <span className="font-semibold text-[#202020]">
                {formatINR(offer.deposit)}
              </span>
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-sm text-[#777777] leading-relaxed">
          {offer.description}
        </p>
      </div>

      {/* Availability & Additional Terms */}
      <div className="pt-4 border-t border-[#E9E8E3] space-y-2 text-xs text-[#777777]">
        <div className="flex items-center gap-2 text-[#202020] font-medium">
          <Calendar className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" aria-hidden="true" />
          <span>{offer.availability}</span>
        </div>

        {offer.terms && (
          <div className="flex items-start gap-2">
            <ShieldAlert className="w-3.5 h-3.5 text-[#777777] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">{offer.terms}</p>
          </div>
        )}
      </div>
    </article>
  );
}
