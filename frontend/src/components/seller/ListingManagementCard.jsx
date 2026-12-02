import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Edit3,
  ImageOff,
  PauseCircle,
  PlayCircle,
  Trash2,
} from 'lucide-react';
import { formatINR } from '../../lib/listingService';

const TYPE_LABELS = {
  sale: 'Product for Sale',
  rental: 'Item for Rent',
  service: 'Local Service',
};

const STATUS_BADGE = {
  active: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  draft: 'border-[#E9E8E3] bg-[#F8F8F6] text-[#777777]',
  paused: 'border-amber-200 bg-amber-50 text-amber-800',
  archived: 'border-[#E9E8E3] bg-[#F8F8F6] text-[#777777]',
};

function formatListingPrice(listing) {
  if (listing.listing_type === 'service' && listing.pricing_type === 'quotation') {
    return 'Quotation required';
  }
  if (listing.price === null || listing.price === undefined || listing.price === '') {
    return 'Price not set';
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

export function ListingManagementCard({
  listing,
  busy = false,
  onPause,
  onResume,
  onArchive,
  onDelete,
  extraFooter,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const firstImage = listing.images?.[0]?.image;
  const createdDate = listing.created_at
    ? new Date(listing.created_at).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '';

  return (
    <article className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-4 sm:p-5 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: thumbnail + metadata */}
        <div className="flex items-start gap-4 min-w-0">
          <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E9E8E3] bg-[#F8F8F6]">
            {firstImage && !imgFailed ? (
              <img
                src={firstImage}
                alt={listing.title}
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#777777]">
                <ImageOff className="w-5 h-5" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize ${
                  STATUS_BADGE[listing.status] || STATUS_BADGE.draft
                }`}
              >
                {listing.status}
              </span>
              <span className="rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2 py-0.5 text-[11px] font-medium text-[#777777]">
                {TYPE_LABELS[listing.listing_type] || listing.listing_type}
              </span>
            </div>

            <h3 className="text-base font-semibold text-[#202020] truncate">
              {listing.title}
            </h3>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#777777]">
              <span className="font-semibold text-[#202020]">
                {formatListingPrice(listing)}
              </span>
              {listing.category && <span>{listing.category}</span>}
              {createdDate && <span>Created {createdDate}</span>}
            </div>
          </div>
        </div>

        {/* Right: action buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to={`/seller/listings/${listing.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#202020] hover:border-[#C5A46D] transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
            Edit
          </Link>

          {listing.status === 'active' && onPause && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onPause(listing.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs font-medium text-[#202020] hover:border-[#C5A46D] disabled:opacity-50 cursor-pointer"
            >
              <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Pause
            </button>
          )}

          {(listing.status === 'paused' || listing.status === 'draft') &&
            onResume && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onResume(listing.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs font-medium text-[#202020] hover:border-[#C5A46D] disabled:opacity-50 cursor-pointer"
              >
                <PlayCircle className="w-3.5 h-3.5 text-[#A98750]" aria-hidden="true" />
                {listing.status === 'draft' ? 'Publish' : 'Resume'}
              </button>
            )}

          {listing.status !== 'archived' && onArchive && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onArchive(listing.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#777777] hover:text-[#202020] hover:border-[#C5A46D] disabled:opacity-50 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" aria-hidden="true" />
              Archive
            </button>
          )}

          {onDelete && !confirmDelete && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 hover:border-red-200 disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Delete
            </button>
          )}
        </div>
      </div>

      {extraFooter && (
        <div className="mt-4 pt-4 border-t border-[#E9E8E3]">{extraFooter}</div>
      )}

      {confirmDelete && (
        <div className="mt-4 pt-4 border-t border-[#E9E8E3] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-red-50/70 p-3.5">
          <p className="text-xs font-medium text-red-900">
            Delete &ldquo;{listing.title}&rdquo; permanently? This cannot be
            undone.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmDelete(false)}
              className="rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#202020] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setConfirmDelete(false);
                onDelete(listing.id);
              }}
              className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800 disabled:opacity-50 cursor-pointer"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
