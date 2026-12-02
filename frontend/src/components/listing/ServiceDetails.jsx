import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Heart,
  Info,
  MapPin,
  Star,
  Tag,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractApiErrorMessage } from '../../lib/api';
import { formatINR } from '../../lib/listingService';
import {
  SERVICE_TIME_WINDOWS,
  getTodayIsoDate,
  isBackendListingId,
} from '../../lib/transactionHelpers';
import { createServiceBooking } from '../../services/ordersApi';
import { StartChatButton } from '../messages/StartChatButton';
import { Button } from '../ui/Button';
import { ListingGallery } from './ListingGallery';
import { ProviderInfoCard } from './ProviderInfoCard';

export function ServiceDetails({ listing, isFavourite, onToggleFavourite }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const routeLocation = useLocation();

  const todayIso = getTodayIsoDate();
  const [serviceDate, setServiceDate] = useState(todayIso);
  const [serviceTimeWindow, setServiceTimeWindow] = useState(
    SERVICE_TIME_WINDOWS[0]
  );
  const [workDescription, setWorkDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState(null);
  const [sampleNotice, setSampleNotice] = useState(false);

  const isRealListing = isBackendListingId(listing.id);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!isRealListing) {
      setSampleNotice(true);
      return;
    }
    if (!isAuthenticated) {
      navigate('/login', { state: { from: routeLocation } });
      return;
    }
    if (workDescription.trim().length < 5) {
      setError('Please describe the work needed (at least 5 characters).');
      return;
    }
    if (submitting) return;

    setError('');
    setSubmitting(true);
    try {
      const created = await createServiceBooking({
        listingId: Number(listing.id),
        serviceDate,
        serviceTimeWindow,
        workDescription: workDescription.trim(),
      });
      setCreatedBooking(created);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to submit service booking request.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const images = listing.images?.length
    ? listing.images
    : listing.image
    ? [listing.image]
    : [];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Left column: Gallery + Description + What this service includes + Service Area */}
      <div className="lg:col-span-7 space-y-6">
        <ListingGallery
          images={images}
          title={listing.title}
          category={listing.category}
        />

        {/* Mobile/Tablet header */}
        <div className="lg:hidden rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-xs font-medium text-[#202020]">
              {listing.category}
            </span>
            {typeof listing.rating === 'number' && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#E9E8E3] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#202020]">
                <Star
                  className="w-3.5 h-3.5 fill-[#C5A46D] text-[#C5A46D]"
                  aria-hidden="true"
                />
                {listing.rating.toFixed(1)}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#202020]">
            {listing.title}
          </h1>
          <div className="flex items-baseline gap-1.5">
            {typeof listing.price === 'number' ? (
              <>
                {listing.priceUnit === 'starting' && (
                  <span className="text-sm text-[#777777]">Starting at</span>
                )}
                <span className="text-2xl font-semibold text-[#202020]">
                  {formatINR(listing.price)}
                </span>
              </>
            ) : (
              <span className="text-lg font-semibold text-[#202020]">
                Quotation required
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
          <h2 className="text-base font-semibold text-[#202020]">
            Service Overview
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#777777] leading-relaxed">
            {listing.description}
          </p>
        </section>

        {/* What this service includes */}
        {Array.isArray(listing.includes) && listing.includes.length > 0 && (
          <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
            <h2 className="text-base font-semibold text-[#202020]">
              What this service includes
            </h2>
            <ul className="mt-4 space-y-3">
              {listing.includes.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-[#777777] leading-relaxed"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#E9E8E3] bg-[#F8F8F6] text-[#A98750] shrink-0 mt-0.5">
                    <Check className="w-3 h-3" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Service Location */}
        <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
          <h2 className="text-base font-semibold text-[#202020]">
            Service Location
          </h2>
          <div className="mt-3 flex items-center gap-2.5 text-sm text-[#202020]">
            <MapPin
              className="w-4 h-4 text-[#C5A46D] shrink-0"
              aria-hidden="true"
            />
            <span>{listing.location}</span>
          </div>
          {listing.availability && (
            <div className="mt-2.5 flex items-center gap-2.5 text-xs text-[#777777]">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Availability: {listing.availability}</span>
            </div>
          )}
        </section>
      </div>

      {/* Right column: Service Pricing & CTAs + Provider Card */}
      <div className="lg:col-span-5 space-y-6">
        <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_2px_12px_rgba(32,32,32,0.03)] space-y-5">
          <div className="hidden lg:block space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-xs font-medium text-[#202020]">
                <Tag className="w-3 h-3 text-[#A98750]" aria-hidden="true" />
                {listing.category}
              </span>
              {typeof listing.rating === 'number' && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#E9E8E3] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#202020]">
                  <Star
                    className="w-3.5 h-3.5 fill-[#C5A46D] text-[#C5A46D]"
                    aria-hidden="true"
                  />
                  {listing.rating.toFixed(1)}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020]">
              {listing.title}
            </h1>

            <div className="flex items-baseline gap-2">
              {typeof listing.price === 'number' ? (
                <>
                  {listing.priceUnit === 'starting' && (
                    <span className="text-sm text-[#777777]">Starting at</span>
                  )}
                  <span className="text-3xl font-semibold tracking-tight text-[#202020]">
                    {formatINR(listing.price)}
                  </span>
                </>
              ) : (
                <span className="text-xl font-semibold text-[#202020]">
                  Quotation required
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2 text-xs text-[#777777] lg:pt-3 lg:border-t lg:border-[#E9E8E3]">
            <div className="flex items-center gap-2">
              <MapPin
                className="w-3.5 h-3.5 text-[#C5A46D] shrink-0"
                aria-hidden="true"
              />
              <span>Service area: {listing.location}</span>
            </div>
            {listing.availability && (
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{listing.availability}</span>
              </div>
            )}
          </div>

          <div className="space-y-4 pt-3 border-t border-[#E9E8E3]">
            {listing.is_owner ? (
              <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-3.5 text-xs text-[#777777] space-y-2">
                <p className="font-medium text-[#202020]">
                  This is your service offering
                </p>
                <p>Manage incoming service booking requests in Seller Orders.</p>
                <Link
                  to="/seller/orders"
                  className="inline-block font-semibold text-[#A98750] hover:underline"
                >
                  Open Seller Orders &rarr;
                </Link>
              </div>
            ) : createdBooking ? (
              <div
                className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2.5 text-xs text-emerald-900"
                role="status"
              >
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Service request submitted</span>
                </div>
                <p>
                  Reference:{' '}
                  <span className="font-semibold">{createdBooking.reference}</span>{' '}
                  · Status: <span className="font-semibold">{createdBooking.status_label}</span>
                </p>
                <p className="text-[11px] text-emerald-800">
                  Booking is pending until the service provider reviews and
                  confirms your preferred slot.
                </p>
                <Button
                  to={`/account/orders/${createdBooking.id}`}
                  variant="primary"
                  size="sm"
                >
                  Track in My Orders
                </Button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-3.5">
                {error && (
                  <div
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                    role="alert"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="svc-date"
                      className="block text-xs font-medium text-[#202020] mb-1"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="svc-date"
                      type="date"
                      min={todayIso}
                      value={serviceDate}
                      onChange={(e) => setServiceDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="svc-window"
                      className="block text-xs font-medium text-[#202020] mb-1"
                    >
                      Preferred Time Window
                    </label>
                    <select
                      id="svc-window"
                      value={serviceTimeWindow}
                      onChange={(e) => setServiceTimeWindow(e.target.value)}
                      className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none cursor-pointer"
                    >
                      {SERVICE_TIME_WINDOWS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="svc-work-desc"
                    className="block text-xs font-medium text-[#202020] mb-1"
                  >
                    Describe the work required <span className="text-[#A98750]">*</span>
                  </label>
                  <textarea
                    id="svc-work-desc"
                    rows={3}
                    value={workDescription}
                    onChange={(e) => setWorkDescription(e.target.value)}
                    placeholder="Describe the issue, room/equipment scope, or special requirements..."
                    className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>

                <p className="text-[11px] text-[#777777] leading-snug">
                  Unpaid estimate · Bookings are not confirmed until accepted by
                  the service provider.
                </p>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting
                    ? 'Submitting request...'
                    : isAuthenticated || !isRealListing
                    ? 'Request Service Booking'
                    : 'Sign in to Book Service'}
                </Button>
              </form>
            )}

            {!listing.is_owner && (
              <StartChatButton
                listingId={isRealListing ? listing.id : null}
                isSample={!isRealListing}
                label="Message Provider"
                variant="secondary"
                size="md"
                className="w-full"
              />
            )}

            <Button
              variant="ghost"
              size="md"
              onClick={onToggleFavourite}
              className="w-full border border-[#E9E8E3]"
            >
              <Heart
                className={`w-4 h-4 ${
                  isFavourite ? 'fill-[#C5A46D] text-[#A98750]' : ''
                }`}
                aria-hidden="true"
              />
              {isFavourite ? 'Saved to Favourites' : 'Save to Favourites'}
            </Button>
          </div>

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
                This is a showcase sample listing. Real service booking requests
                can be submitted on published listings in Explore.
              </p>
            </div>
          )}
        </div>

        <ProviderInfoCard
          name={listing.provider}
          avatarUrl={listing.providerAvatar}
          category={listing.category}
          location={listing.location}
          rating={listing.rating}
          reviewCount={listing.reviewCount}
          verified={listing.verified}
        />
      </div>
    </div>
  );
}
