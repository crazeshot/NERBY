import { useState } from 'react';
import { Heart, ImageOff, MapPin, Star, User } from 'lucide-react';
import { formatDistanceKm } from '../../lib/locationUtils';

function formatRupees(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function ListingCard({
  listing,
  isFavourite,
  onToggleFavourite,
  onSelect,
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const listingType = listing.listing_type || listing.type || 'sale';
  const primaryImage = listing.images?.[0]?.image || listing.image;
  const showFallback = !primaryImage || imageFailed;
  const ownerLabel =
    listing.seller_display_name ||
    (listingType === 'service' ? listing.provider : listing.seller);
  const locationLabel = listing.public_location || listing.location;
  const distanceLabel = formatDistanceKm(listing.distance_km);
  const priceUnit = listing.price_unit ?? listing.priceUnit;
  const pricingType = listing.pricing_type || (priceUnit === 'starting' ? 'starting' : 'fixed');

  const handleCardKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(listing);
    }
  };

  return (
    <article
      onClick={() => onSelect(listing)}
      onKeyDown={handleCardKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${listing.title}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] text-left shadow-[0_1px_2px_rgba(32,32,32,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5A46D]/75 hover:shadow-[0_12px_28px_rgba(32,32,32,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] cursor-pointer"
    >
      {/* Image container with consistent 4:3 aspect ratio */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F8F8F6] border-b border-[#E9E8E3]">
        {!showFallback ? (
          <img
            src={primaryImage}
            alt={listing.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F8F8F6] px-4 text-center">
            <ImageOff className="w-6 h-6 text-[#777777]" aria-hidden="true" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#777777]">
              {listing.category}
            </span>
          </div>
        )}

        {/* Top left category badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="rounded-md border border-[#E9E8E3] bg-[#FFFFFF]/95 px-2.5 py-1 text-[11px] font-medium text-[#202020] shadow-xs">
            {listing.category}
          </span>
        </div>

        {/* Top right favourite button */}
        <button
          type="button"
          aria-pressed={isFavourite}
          aria-label={
            isFavourite
              ? `Remove ${listing.title} from favourites`
              : `Add ${listing.title} to favourites`
          }
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavourite(listing.id);
          }}
          className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
            isFavourite
              ? 'border-[#C5A46D] bg-[#FFFFFF] text-[#A98750]'
              : 'border-[#E9E8E3] bg-[#FFFFFF]/95 text-[#777777] hover:text-[#202020]'
          }`}
        >
          <Heart
            className={`w-4 h-4 ${isFavourite ? 'fill-[#C5A46D]' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          {/* Type-specific secondary metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            {listingType === 'sale' && listing.condition && (
              <span className="rounded-md bg-[#F8F8F6] border border-[#E9E8E3] px-2 py-0.5 font-medium text-[#202020]">
                {listing.condition}
              </span>
            )}

            {listingType === 'rental' && listing.availability && (
              <span
                className={`rounded-md border px-2 py-0.5 font-medium ${
                  listing.availability === 'Available'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-[#E9E8E3] bg-[#F8F8F6] text-[#777777]'
                }`}
              >
                {listing.availability}
              </span>
            )}

            {listingType === 'service' && (
              <span className="rounded-md bg-[#F8F8F6] border border-[#E9E8E3] px-2 py-0.5 font-medium text-[#777777]">
                Service
              </span>
            )}

            {listingType === 'service' && typeof listing.rating === 'number' && (
              <span className="inline-flex items-center gap-1 font-medium text-[#202020]">
                <Star
                  className="w-3.5 h-3.5 fill-[#C5A46D] text-[#C5A46D]"
                  aria-hidden="true"
                />
                {listing.rating.toFixed(1)}
              </span>
            )}
          </div>

          <h3 className="mt-2.5 text-sm sm:text-base font-semibold tracking-tight text-[#202020] line-clamp-1">
            {listing.title}
          </h3>

          {/* Price line */}
          <div className="mt-1.5 flex items-baseline gap-1.5">
            {listingType === 'service' && pricingType === 'quotation' ? (
              <span className="text-sm font-semibold text-[#202020]">
                Quotation required
              </span>
            ) : (
              <>
                {listingType === 'service' && pricingType === 'starting' && (
                  <span className="text-xs text-[#777777]">From</span>
                )}
                {listing.price !== null && listing.price !== undefined && (
                  <span className="text-base font-semibold text-[#202020]">
                    {formatRupees(listing.price)}
                  </span>
                )}
                {listingType === 'rental' && priceUnit && (
                  <span className="text-xs text-[#777777]">
                    / {priceUnit}
                  </span>
                )}
              </>
            )}
          </div>

          {listingType === 'rental' &&
            listing.deposit !== null &&
            listing.deposit !== undefined && (
              <p className="mt-1 text-xs text-[#777777]">
                Deposit: {formatRupees(listing.deposit)}
              </p>
            )}
        </div>

        {/* Location & Seller/Provider + View details */}
        <div className="mt-4 pt-3.5 border-t border-[#E9E8E3] space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[#777777]">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <MapPin
                className="w-3.5 h-3.5 text-[#C5A46D] shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">
                {locationLabel}
                {distanceLabel ? ` · ${distanceLabel}` : ''}
              </span>
            </span>

            {ownerLabel && (
              <span className="inline-flex items-center gap-1 min-w-0 truncate">
                <User className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{ownerLabel}</span>
              </span>
            )}
          </div>

          <div className="text-xs font-medium text-[#202020] group-hover:text-[#A98750] transition-colors">
            View details &rarr;
          </div>
        </div>
      </div>
    </article>
  );
}
