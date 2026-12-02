import { Link } from 'react-router-dom';
import { ArrowRight, ImageOff, MapPin, X } from 'lucide-react';
import { formatINR } from '../../lib/listingService';
import { formatDistanceKm } from '../../lib/locationUtils';

const TYPE_LABELS = {
  sale: 'Buy & Sell',
  rental: 'Rent & Share',
  service: 'Local Service',
};

function formatPreviewPrice(listing) {
  if (listing.listing_type === 'service' && listing.pricing_type === 'quotation') {
    return 'Quotation required';
  }
  if (listing.price === null || listing.price === undefined) {
    return 'Price on request';
  }
  const base = formatINR(listing.price);
  if (listing.listing_type === 'rental' && listing.price_unit) {
    return `${base} / ${listing.price_unit}`;
  }
  if (listing.listing_type === 'service' && listing.pricing_type === 'starting') {
    return `From ${base}`;
  }
  return base;
}

export function ListingMapPreview({ listing, onClose }) {
  if (!listing) return null;

  const firstImage = listing.images?.[0]?.image || listing.image;
  const distanceLabel = formatDistanceKm(listing.distance_km);

  return (
    <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-4 shadow-[0_12px_32px_rgba(32,32,32,0.12)] max-w-sm w-full">
      <div className="flex items-start gap-3.5">
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E9E8E3] bg-[#F8F8F6]">
          {firstImage ? (
            <img
              src={firstImage}
              alt={listing.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#777777]">
              <ImageOff className="w-5 h-5" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2 py-0.5 text-[10px] font-medium text-[#777777]">
              {TYPE_LABELS[listing.listing_type] || listing.category}
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close listing preview"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <h3 className="text-sm font-semibold text-[#202020] truncate">
            {listing.title}
          </h3>

          <p className="text-sm font-semibold text-[#202020]">
            {formatPreviewPrice(listing)}
          </p>

          <div className="flex items-center gap-1 text-xs text-[#777777]">
            <MapPin className="w-3 h-3 text-[#C5A46D] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {listing.public_location || listing.location}
              {distanceLabel ? ` · ${distanceLabel}` : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-[#E9E8E3] flex justify-end">
        <Link
          to={`/listing/${listing.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#202020] hover:text-[#A98750] transition-colors"
        >
          <span>View listing details</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
