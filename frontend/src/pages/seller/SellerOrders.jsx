import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  Package,
  ShoppingBag,
  Wrench,
  X,
} from 'lucide-react';
import { extractApiErrorMessage } from '../../lib/api';
import { formatINR } from '../../lib/listingService';
import { formatShortDate } from '../../lib/transactionHelpers';
import {
  acceptSellerOrder,
  fetchSellerOrders,
  rejectSellerOrder,
} from '../../services/sellerApi';
import { SellerLayout } from '../../components/seller/SellerLayout';
import { SellerEmptyState } from '../../components/seller/SellerEmptyState';
import { TransactionStatusBadge } from '../../components/orders/TransactionStatusBadge';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const TYPE_FILTERS = [
  { key: 'all', label: 'All Types' },
  { key: 'purchase', label: 'Product Orders' },
  { key: 'rental', label: 'Rental Requests' },
  { key: 'service', label: 'Service Bookings' },
];

function getTypeIcon(type) {
  if (type === 'rental') return Package;
  if (type === 'service') return Wrench;
  return ShoppingBag;
}

export function SellerOrders() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [actionBanner, setActionBanner] = useState('');

  const loadOrders = async (
    nextFilter = statusFilter,
    nextType = typeFilter
  ) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchSellerOrders({
        filter: nextFilter,
        transactionType: nextType,
      });
      setItems(Array.isArray(res?.results) ? res.results : []);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to load incoming orders.')
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(statusFilter, typeFilter);
  }, [statusFilter, typeFilter]);

  const handleAccept = async (txn) => {
    if (busyId) return;
    setBusyId(txn.id);
    setError('');
    setActionBanner('');
    try {
      const updated = await acceptSellerOrder(txn.id);
      setItems((prev) =>
        prev.map((item) => (item.id === txn.id ? updated : item))
      );
      setActionBanner(
        `${updated.reference} updated to ${updated.status_label}.`
      );
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to accept request.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (txn) => {
    if (busyId) return;
    setBusyId(txn.id);
    setError('');
    setActionBanner('');
    try {
      const updated = await rejectSellerOrder(txn.id);
      setItems((prev) =>
        prev.map((item) => (item.id === txn.id ? updated : item))
      );
      setActionBanner(`${updated.reference} rejected.`);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to reject request.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SellerLayout
      title="Orders & Bookings"
      subtitle="Review and manage incoming product orders, rental periods, and service appointments."
    >
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter incoming orders by status"
          >
            {STATUS_FILTERS.map((f) => {
              const active = statusFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(f.key)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#202020] bg-[#202020] text-[#FFFFFF]'
                      : 'border-[#E9E8E3] bg-[#FFFFFF] text-[#777777] hover:border-[#C5A46D] hover:text-[#202020]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div>
            <label htmlFor="seller-order-type-filter" className="sr-only">
              Transaction type filter
            </label>
            <select
              id="seller-order-type-filter"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#202020] focus:border-[#C5A46D] focus:outline-none cursor-pointer"
            >
              {TYPE_FILTERS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {actionBanner && (
          <div
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
            role="status"
          >
            {actionBanner}
          </div>
        )}

        {error && !loading && items.length > 0 && (
          <div
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <LoadingState label="Loading incoming orders and bookings..." />
        ) : error && items.length === 0 ? (
          <ErrorState
            title="Could not load seller orders"
            message={error}
            onRetry={() => loadOrders(statusFilter, typeFilter)}
          />
        ) : items.length === 0 ? (
          <SellerEmptyState
            icon={ShoppingBag}
            title="No matching orders or bookings"
            description="Incoming product purchase orders, rental requests, and service booking requests for your published listings will appear here."
            ctaLabel="Manage My Listings"
            ctaTo="/seller/listings"
          />
        ) : (
          <div className="space-y-4">
            {items.map((txn) => {
              const TypeIcon = getTypeIcon(txn.transaction_type);
              const isPending = txn.status === 'pending';

              return (
                <article
                  key={txn.id}
                  className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] flex items-center justify-center">
                        {txn.listing_image ? (
                          <img
                            src={txn.listing_image}
                            alt={txn.listing_title_snapshot}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <TypeIcon
                            className="w-5 h-5 text-[#A98750]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A98750]">
                            {txn.reference}
                          </span>
                          <span className="text-[11px] text-[#777777]">
                            · {txn.transaction_type_label}
                          </span>
                        </div>

                        <h2 className="text-base font-semibold text-[#202020] truncate">
                          <Link
                            to={`/seller/orders/${txn.id}`}
                            className="hover:underline"
                          >
                            {txn.listing_title_snapshot}
                          </Link>
                        </h2>

                        <p className="text-xs text-[#777777]">
                          Customer:{' '}
                          <strong className="text-[#202020]">
                            {txn.customer_name}
                          </strong>{' '}
                          · Requested{' '}
                          {new Date(txn.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                      <TransactionStatusBadge
                        status={txn.status}
                        label={txn.status_label}
                      />
                      {txn.subtotal_amount !== null ? (
                        <div className="text-left sm:text-right">
                          <p className="text-sm font-semibold text-[#202020]">
                            {formatINR(txn.subtotal_amount)}
                          </p>
                          <p className="text-[11px] text-[#777777]">
                            Unpaid estimate
                            {txn.transaction_type === 'rental' &&
                            Number(txn.deposit_snapshot) > 0
                              ? ` (+ ${formatINR(txn.deposit_snapshot)} deposit)`
                              : ''}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-[#777777]">
                          Quotation required
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Summary bar + quick actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E9E8E3] text-xs text-[#777777]">
                    <div>
                      {txn.transaction_type === 'purchase' && (
                        <span>
                          Qty: <strong className="text-[#202020]">{txn.quantity}</strong> · Local Pickup
                        </span>
                      )}
                      {txn.transaction_type === 'rental' && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                          <span>
                            {formatShortDate(txn.rental_start_date)} –{' '}
                            {formatShortDate(txn.rental_end_date)} (
                            {txn.rental_duration_days} days)
                          </span>
                        </span>
                      )}
                      {txn.transaction_type === 'service' && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                          <span>
                            {formatShortDate(txn.service_date)}
                            {txn.service_time_window
                              ? ` · ${txn.service_time_window}`
                              : ''}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isPending && (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={busyId === txn.id}
                            onClick={() => handleAccept(txn)}
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Accept
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={busyId === txn.id}
                            onClick={() => handleReject(txn)}
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            Reject
                          </Button>
                        </>
                      )}

                      <Link
                        to={`/seller/orders/${txn.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-1.5 text-xs font-medium text-[#202020] hover:border-[#C5A46D]"
                      >
                        Manage
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </SellerLayout>
  );
}
