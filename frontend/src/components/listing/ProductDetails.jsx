import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Heart,
  Info,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractApiErrorMessage } from '../../lib/api';
import { formatINR } from '../../lib/listingService';
import { isBackendListingId } from '../../lib/transactionHelpers';
import { createPurchaseOrder } from '../../services/ordersApi';
import { StartChatButton } from '../messages/StartChatButton';
import { Button } from '../ui/Button';
import { ListingGallery } from './ListingGallery';
import { SellerInfoCard } from './SellerInfoCard';

export function ProductDetails({ listing, isFavourite, onToggleFavourite }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const routeLocation = useLocation();

  const [quantity, setQuantity] = useState(1);
  const [customerNote, setCustomerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [sampleNotice, setSampleNotice] = useState(false);

  const isRealListing = isBackendListingId(listing.id);
  const estimatedSubtotal = (Number(listing.price) || 0) * quantity;

  const handlePurchaseSubmit = async (e) => {
    e.preventDefault();
    if (!isRealListing) {
      setSampleNotice(true);
      return;
    }
    if (!isAuthenticated) {
      navigate('/login', { state: { from: routeLocation } });
      return;
    }
    if (submitting) return;

    setError('');
    setSubmitting(true);
    try {
      const created = await createPurchaseOrder({
        listingId: Number(listing.id),
        quantity,
        fulfilmentPreference: 'pickup',
        customerNote,
      });
      setCreatedOrder(created);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to submit purchase request.')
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
      {/* Left column: Gallery + Description + Specs + Location */}
      <div className="lg:col-span-7 space-y-6">
        <ListingGallery
          images={images}
          title={listing.title}
          category={listing.category}
        />

        {/* Mobile/Tablet summary header */}
        <div className="lg:hidden rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-xs font-medium text-[#202020]">
              {listing.category}
            </span>
            {listing.condition && (
              <span className="rounded-md border border-[#E9E8E3] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#777777]">
                Condition: {listing.condition}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#202020]">
            {listing.title}
          </h1>
          <p className="text-2xl font-semibold text-[#202020]">
            {formatINR(listing.price)}
          </p>
        </div>

        {/* Description */}
        <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
          <h2 className="text-base font-semibold text-[#202020]">
            Description
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#777777] leading-relaxed">
            {listing.description}
          </p>
        </section>

        {/* Specifications (only when provided in data) */}
        {Array.isArray(listing.specifications) &&
          listing.specifications.length > 0 && (
            <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
              <h2 className="text-base font-semibold text-[#202020]">
                Specifications
              </h2>
              <dl className="mt-4 divide-y divide-[#E9E8E3]">
                {listing.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <dt className="text-[#777777]">{spec.label}</dt>
                    <dd className="font-medium text-[#202020] text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

        {/* Location Information */}
        <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
          <h2 className="text-base font-semibold text-[#202020]">Location</h2>
          <div className="mt-3 flex items-center gap-2.5 text-sm text-[#202020]">
            <MapPin
              className="w-4 h-4 text-[#C5A46D] shrink-0"
              aria-hidden="true"
            />
            <span>{listing.location}</span>
          </div>
          <p className="mt-2 text-xs text-[#777777]">
            Exact meetup details will be coordinated directly once messaging is
            enabled in a future update.
          </p>
        </section>
      </div>

      {/* Right column: Summary & Actions + Seller Card */}
      <div className="lg:col-span-5 space-y-6">
        <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_2px_12px_rgba(32,32,32,0.03)] space-y-5">
          <div className="hidden lg:block space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-xs font-medium text-[#202020]">
                <Tag className="w-3 h-3 text-[#A98750]" aria-hidden="true" />
                {listing.category}
              </span>
              {listing.condition && (
                <span className="rounded-md border border-[#E9E8E3] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#777777]">
                  Condition: {listing.condition}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020]">
              {listing.title}
            </h1>

            <p className="text-3xl font-semibold tracking-tight text-[#202020]">
              {formatINR(listing.price)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#777777] lg:pt-2 lg:border-t lg:border-[#E9E8E3]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
              {listing.location}
            </span>

            {listing.dateListed && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#777777]" aria-hidden="true" />
                Listed {listing.dateListed}
              </span>
            )}
          </div>

          <div className="space-y-4 pt-2 border-t border-[#E9E8E3]">
            {listing.is_owner ? (
              <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-3.5 text-xs text-[#777777] space-y-2">
                <p className="font-medium text-[#202020]">
                  This is your listing
                </p>
                <p>
                  You can manage incoming customer requests from your Seller
                  Orders page.
                </p>
                <Link
                  to="/seller/orders"
                  className="inline-block font-semibold text-[#A98750] hover:underline"
                >
                  Open Seller Orders &rarr;
                </Link>
              </div>
            ) : createdOrder ? (
              <div
                className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2.5 text-xs text-emerald-900"
                role="status"
              >
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Purchase request submitted</span>
                </div>
                <p>
                  Reference:{' '}
                  <span className="font-semibold">{createdOrder.reference}</span>{' '}
                  · Status: <span className="font-semibold">{createdOrder.status_label}</span>
                </p>
                <p className="text-[11px] text-emerald-800">
                  Estimated amount: {formatINR(createdOrder.estimated_total_amount)}{' '}
                  (Unpaid estimate · No online payment collected)
                </p>
                <div className="pt-1 flex flex-wrap gap-2">
                  <Button
                    to={`/account/orders/${createdOrder.id}`}
                    variant="primary"
                    size="sm"
                  >
                    Track in My Orders
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePurchaseSubmit} className="space-y-3.5">
                {error && (
                  <div
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                    role="alert"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5">
                  <span className="text-xs font-medium text-[#202020]">
                    Quantity
                  </span>
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1 || submitting}
                      aria-label="Decrease quantity"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020] disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold text-[#202020]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                      disabled={quantity >= 10 || submitting}
                      aria-label="Increase quantity"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-xs">
                  <PackageCheck
                    className="w-4 h-4 text-[#A98750] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-[#202020]">
                      Local Pickup / Collection
                    </p>
                    <p className="text-[11px] text-[#777777]">
                      Seller confirms pickup readiness after accepting your request.
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="purchase-note"
                    className="block text-xs font-medium text-[#202020] mb-1"
                  >
                    Note for seller (optional)
                  </label>
                  <textarea
                    id="purchase-note"
                    rows={2}
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="e.g. Available to pick up this weekend"
                    className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>

                <div className="flex items-baseline justify-between rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] px-3.5 py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-[#202020]">
                      Estimated Total
                    </p>
                    <p className="text-[11px] text-[#777777]">
                      Unpaid estimate · No online payment in this step
                    </p>
                  </div>
                  <span className="text-base font-semibold text-[#202020]">
                    {formatINR(estimatedSubtotal)}
                  </span>
                </div>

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
                    ? 'Request Purchase'
                    : 'Sign in to Request Purchase'}
                </Button>
              </form>
            )}

            {!listing.is_owner && (
              <StartChatButton
                listingId={isRealListing ? listing.id : null}
                isSample={!isRealListing}
                label="Message Seller"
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
                This is a showcase sample listing. Orders can be submitted on live
                listings published by local sellers in Explore.
              </p>
            </div>
          )}

          {/* Safety reminder */}
          <div className="flex items-start gap-2.5 pt-3 border-t border-[#E9E8E3] text-xs text-[#777777]">
            <ShieldCheck
              className="w-4 h-4 text-[#A98750] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              Inspect the item and agree on the details before completing a
              transaction.
            </p>
          </div>
        </div>

        <SellerInfoCard
          name={listing.seller}
          avatarUrl={listing.sellerAvatar}
          sellerType={listing.sellerType}
          location={listing.location}
          rating={listing.rating}
          heading="Seller Information"
        />
      </div>
    </div>
  );
}
