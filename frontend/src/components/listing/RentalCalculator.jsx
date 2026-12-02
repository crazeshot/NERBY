import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Heart,
  Info,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractApiErrorMessage } from '../../lib/api';
import {
  RENTAL_DURATION_OPTIONS,
  calculateRentalEstimate,
} from '../../lib/rentalCalculator';
import { formatINR } from '../../lib/listingService';
import {
  computeInclusiveDays,
  formatShortDate,
  getTodayIsoDate,
  isBackendListingId,
} from '../../lib/transactionHelpers';
import { createRentalBooking, fetchListingAvailability } from '../../services/ordersApi';
import { StartChatButton } from '../messages/StartChatButton';
import { Button } from '../ui/Button';

function addDaysToIso(isoDate, deltaDays) {
  const base = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setDate(base.getDate() + deltaDays);
  const year = base.getFullYear();
  const month = String(base.getMonth() + 1).padStart(2, '0');
  const day = String(base.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function RentalCalculator({
  listing,
  isFavourite,
  onToggleFavourite,
}) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const routeLocation = useLocation();

  const todayIso = getTodayIsoDate();
  const defaultStart = addDaysToIso(todayIso, 1);
  const defaultEnd = addDaysToIso(defaultStart, 2); // 3 inclusive days

  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [customerNote, setCustomerNote] = useState('');
  const [blockedRanges, setBlockedRanges] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdRental, setCreatedRental] = useState(null);
  const [sampleNotice, setSampleNotice] = useState(false);

  const isRealListing = isBackendListingId(listing.id);

  useEffect(() => {
    if (!isRealListing) return;
    let active = true;
    fetchListingAvailability(listing.id)
      .then((res) => {
        if (active && Array.isArray(res?.blocked_ranges)) {
          setBlockedRanges(res.blocked_ranges);
        }
      })
      .catch(() => {
        if (active) setBlockedRanges([]);
      });
    return () => {
      active = false;
    };
  }, [listing.id, isRealListing]);

  const rawDays = computeInclusiveDays(startDate, endDate);
  const validRange = rawDays !== null && rawDays >= 1;
  const selectedDays = validRange ? rawDays : 1;

  const estimate = calculateRentalEstimate({
    price: listing.price,
    priceUnit: listing.priceUnit || 'day',
    days: selectedDays,
  });

  const periodLabel = listing.priceUnit === 'week' ? 'week' : 'day';
  const depositAmount =
    typeof listing.deposit === 'number' && listing.deposit > 0
      ? listing.deposit
      : 0;
  const totalEstimatedAmount = estimate.estimatedCost + depositAmount;

  const handlePresetDays = (days) => {
    const safeStart = startDate || defaultStart;
    setStartDate(safeStart);
    setEndDate(addDaysToIso(safeStart, days - 1));
    setError('');
  };

  const handleSubmitRental = async (e) => {
    e.preventDefault();
    if (!isRealListing) {
      setSampleNotice(true);
      return;
    }
    if (!isAuthenticated) {
      navigate('/login', { state: { from: routeLocation } });
      return;
    }
    if (!validRange) {
      setError('Rental end date cannot be before start date.');
      return;
    }
    if (submitting) return;

    setError('');
    setSubmitting(true);
    try {
      const created = await createRentalBooking({
        listingId: Number(listing.id),
        startDate,
        endDate,
        customerNote,
      });
      setCreatedRental(created);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to submit rental booking request.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_2px_12px_rgba(32,32,32,0.03)] space-y-5">
      {/* Rate & Availability header */}
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E9E8E3]">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#777777]">
            Rental Rate
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020]">
              {formatINR(listing.price)}
            </span>
            <span className="text-sm text-[#777777]">/ {periodLabel}</span>
          </div>
        </div>

        {listing.availability && (
          <span
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium shrink-0 ${
              listing.availability === 'Available'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-[#E9E8E3] bg-[#F8F8F6] text-[#777777]'
            }`}
          >
            {listing.availability}
          </span>
        )}
      </div>

      {/* Blocked dates visibility */}
      {blockedRanges.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 space-y-1.5">
          <p className="font-semibold">Booked / Unavailable Dates</p>
          <ul className="space-y-0.5 text-[11px]">
            {blockedRanges.map((range, idx) => (
              <li key={`${range.start_date}-${idx}`}>
                {formatShortDate(range.start_date)} –{' '}
                {formatShortDate(range.end_date)} ({range.status.replace(/_/g, ' ')})
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Date selection + quick presets */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#777777]">
          <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
          <span>Select Rental Dates</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="rental-start-date"
              className="block text-xs font-medium text-[#202020] mb-1"
            >
              Start Date
            </label>
            <input
              id="rental-start-date"
              type="date"
              min={todayIso}
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (endDate < e.target.value) setEndDate(e.target.value);
                setError('');
              }}
              className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="rental-end-date"
              className="block text-xs font-medium text-[#202020] mb-1"
            >
              End Date
            </label>
            <input
              id="rental-end-date"
              type="date"
              min={startDate || todayIso}
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setError('');
              }}
              className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>
        </div>

        <div
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2"
          role="group"
          aria-label="Quick rental duration presets"
        >
          {RENTAL_DURATION_OPTIONS.map((opt) => {
            const isSelected = validRange && selectedDays === opt.days;
            return (
              <button
                key={opt.days}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handlePresetDays(opt.days)}
                className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
                  isSelected
                    ? 'border-[#202020] bg-[#202020] text-[#FFFFFF]'
                    : 'border-[#E9E8E3] bg-[#F8F8F6] text-[#202020] hover:border-[#C5A46D]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Estimated rental cost breakdown */}
      <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-[#777777]">
          <span>Duration</span>
          <span className="font-medium text-[#202020]">
            {validRange ? `${selectedDays} ${selectedDays === 1 ? 'day' : 'days'} inclusive` : 'Invalid dates'}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-[#777777]">
          <span>
            Rental Subtotal ({formatINR(listing.price)} &times;{' '}
            {estimate.unitsCharged} {estimate.unitLabel})
          </span>
          <span className="font-medium text-[#202020]">
            {formatINR(estimate.estimatedCost)}
          </span>
        </div>

        <div className="pt-2.5 border-t border-[#E9E8E3] flex items-baseline justify-between">
          <div>
            <span className="text-sm font-semibold text-[#202020] block">
              Total Estimated Amount
            </span>
            <span className="text-[11px] text-[#777777]">
              Unpaid estimate · No payment or deposit collected online
            </span>
          </div>
          <span className="text-lg font-semibold text-[#202020]">
            {formatINR(totalEstimatedAmount)}
          </span>
        </div>

        <p className="text-[11px] text-[#777777] leading-relaxed">
          {estimate.ruleDescription}
        </p>
      </div>

      {/* Security deposit displayed separately */}
      {depositAmount > 0 && (
        <div className="rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#202020]">
              Refundable Security Deposit (Separate)
            </p>
            <p className="mt-0.5 text-[11px] text-[#777777] leading-snug">
              Displayed separately from rental revenue. Held/settled only per
              owner terms at handover.
            </p>
          </div>
          <span className="text-sm font-semibold text-[#202020] shrink-0">
            {formatINR(depositAmount)}
          </span>
        </div>
      )}

      {/* Actions / Submission */}
      {listing.is_owner ? (
        <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-3.5 text-xs text-[#777777] space-y-2">
          <p className="font-medium text-[#202020]">This is your rental item</p>
          <p>Review incoming booking requests in Seller Orders.</p>
          <Link
            to="/seller/orders"
            className="inline-block font-semibold text-[#A98750] hover:underline"
          >
            Open Seller Orders &rarr;
          </Link>
        </div>
      ) : createdRental ? (
        <div
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2.5 text-xs text-emerald-900"
          role="status"
        >
          <div className="flex items-center gap-2 font-semibold text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Rental request submitted</span>
          </div>
          <p>
            Reference:{' '}
            <span className="font-semibold">{createdRental.reference}</span> ·
            Status: <span className="font-semibold">{createdRental.status_label}</span>
          </p>
          <p className="text-[11px] text-emerald-800">
            {formatShortDate(createdRental.rental_start_date)} –{' '}
            {formatShortDate(createdRental.rental_end_date)} (
            {createdRental.rental_duration_days} days) · Rental subtotal{' '}
            {formatINR(createdRental.subtotal_amount)}
          </p>
          <Button
            to={`/account/orders/${createdRental.id}`}
            variant="primary"
            size="sm"
          >
            Track in My Orders
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmitRental} className="space-y-3 pt-1">
          {error && (
            <div
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="rental-note"
              className="block text-xs font-medium text-[#202020] mb-1"
            >
              Pickup time or usage note (optional)
            </label>
            <textarea
              id="rental-note"
              rows={2}
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="e.g. Planning pickup around 10 AM"
              className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting || !validRange}
            className="w-full"
          >
            {submitting
              ? 'Submitting request...'
              : isAuthenticated || !isRealListing
              ? 'Request Rental Booking'
              : 'Sign in to Request Rental'}
          </Button>
        </form>
      )}

      {!listing.is_owner && (
        <StartChatButton
          listingId={isRealListing ? listing.id : null}
          isSample={!isRealListing}
          label="Message Owner"
          variant="secondary"
          size="md"
          className="w-full"
        />
      )}

      <Button
        variant="secondary"
        size="md"
        onClick={onToggleFavourite}
        className="w-full"
      >
        <Heart
          className={`w-4 h-4 ${
            isFavourite ? 'fill-[#C5A46D] text-[#A98750]' : ''
          }`}
          aria-hidden="true"
        />
        {isFavourite ? 'Saved to Favourites' : 'Save to Favourites'}
      </Button>

      {sampleNotice && (
        <div
          className="flex items-start gap-2.5 rounded-xl border border-[#C5A46D]/60 bg-[#F8F8F6] p-3.5 text-xs text-[#777777]"
          role="status"
        >
          <Info
            className="w-4 h-4 text-[#A98750] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            This is a showcase sample listing. Live rental booking requests can
            be submitted on published listings in Explore.
          </p>
        </div>
      )}
    </div>
  );
}
