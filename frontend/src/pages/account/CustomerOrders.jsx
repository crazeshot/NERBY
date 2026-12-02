import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Package,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { extractApiErrorMessage } from '../../lib/api';
import { formatINR } from '../../lib/listingService';
import { formatShortDate } from '../../lib/transactionHelpers';
import {
  acceptServiceReschedule,
  cancelCustomerOrder,
  fetchCustomerOrders,
} from '../../services/ordersApi';
import { TransactionStatusBadge } from '../../components/orders/TransactionStatusBadge';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';

const TYPE_TABS = [
  { key: 'all', label: 'All Transactions' },
  { key: 'purchase', label: 'Purchases' },
  { key: 'rental', label: 'Rentals' },
  { key: 'service', label: 'Service Bookings' },
];

function getTypeIcon(type) {
  if (type === 'rental') return Package;
  if (type === 'service') return Wrench;
  return ShoppingBag;
}

export function CustomerOrders() {
  const [activeTab, setActiveTab] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionBusyId, setActionBusyId] = useState(null);
  const [actionMessage, setActionMessage] = useState('');

  const loadOrders = async (tab = activeTab) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCustomerOrders({ transactionType: tab });
      setItems(Array.isArray(data?.results) ? data.results : []);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load your orders.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(activeTab);
  }, [activeTab]);

  const handleCancel = async (orderId) => {
    if (actionBusyId) return;
    setActionBusyId(orderId);
    setActionMessage('');
    try {
      const updated = await cancelCustomerOrder(orderId);
      setItems((prev) =>
        prev.map((item) => (item.id === orderId ? updated : item))
      );
      setActionMessage(`Cancelled ${updated.reference}.`);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to cancel transaction.'));
    } finally {
      setActionBusyId(null);
    }
  };

  const handleAcceptReschedule = async (orderId) => {
    if (actionBusyId) return;
    setActionBusyId(orderId);
    setActionMessage('');
    try {
      const updated = await acceptServiceReschedule(orderId);
      setItems((prev) =>
        prev.map((item) => (item.id === orderId ? updated : item))
      );
      setActionMessage(
        `Confirmed new schedule for ${updated.reference}.`
      );
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to accept proposed schedule.')
      );
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <div className="bg-[#F8F8F6] min-h-screen py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
              Customer Transactions
            </p>
            <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-[#202020]">
              My Orders &amp; Bookings
            </h1>
            <p className="mt-1 text-sm text-[#777777]">
              Track your product purchases, equipment rentals, and local service
              requests.
            </p>
          </div>
          <Button to="/explore" variant="secondary" size="md">
            Browse Marketplace
          </Button>
        </div>

        {/* Category Tabs */}
        <div
          className="flex flex-wrap gap-2 border-b border-[#E9E8E3] pb-4"
          role="tablist"
          aria-label="Filter transactions by type"
        >
          {TYPE_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-xl border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#202020] bg-[#202020] text-[#FFFFFF]'
                    : 'border-[#E9E8E3] bg-[#FFFFFF] text-[#777777] hover:border-[#C5A46D] hover:text-[#202020]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {actionMessage && (
          <div
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
            role="status"
          >
            {actionMessage}
          </div>
        )}

        {loading ? (
          <LoadingState label="Loading your transactions..." />
        ) : error ? (
          <ErrorState
            title="Could not load transactions"
            message={error}
            onRetry={() => loadOrders(activeTab)}
          />
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-10 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] text-[#A98750]">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-[#202020]">
              No transactions yet
            </h2>
            <p className="mx-auto max-w-md text-xs sm:text-sm text-[#777777]">
              When you submit a product purchase request, rental booking, or
              service request on NEARBY, it will appear here with live status
              tracking.
            </p>
            <div className="pt-2">
              <Button to="/explore" variant="primary" size="md">
                Explore Listings
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((txn) => {
              const TypeIcon = getTypeIcon(txn.transaction_type);
              return (
                <article
                  key={txn.id}
                  className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] flex items-center justify-center">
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
                            to={`/account/orders/${txn.id}`}
                            className="hover:underline"
                          >
                            {txn.listing_title_snapshot}
                          </Link>
                        </h2>

                        <p className="text-xs text-[#777777]">
                          Provider:{' '}
                          <span className="font-medium text-[#202020]">
                            {txn.seller_name_snapshot}
                          </span>{' '}
                          · Requested{' '}
                          {new Date(txn.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      <TransactionStatusBadge
                        status={txn.status}
                        label={txn.status_label}
                      />
                      {txn.estimated_total_amount !== null ? (
                        <div className="text-left sm:text-right">
                          <p className="text-sm font-semibold text-[#202020]">
                            {formatINR(txn.estimated_total_amount)}
                          </p>
                          <p className="text-[11px] text-[#777777]">
                            Unpaid estimate · {txn.payment_status_label}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs font-medium text-[#777777]">
                          Quotation estimate pending
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Key workflow details row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E9E8E3] text-xs text-[#777777]">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      {txn.transaction_type === 'purchase' && (
                        <span>
                          Quantity:{' '}
                          <strong className="text-[#202020]">
                            {txn.quantity}
                          </strong>{' '}
                          · Local Pickup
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
                          {Number(txn.deposit_snapshot) > 0 && (
                            <span>
                              · Deposit (separate):{' '}
                              {formatINR(txn.deposit_snapshot)}
                            </span>
                          )}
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
                      {txn.can_accept_reschedule && (
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={actionBusyId === txn.id}
                          onClick={() => handleAcceptReschedule(txn.id)}
                        >
                          Accept Proposed Time
                        </Button>
                      )}

                      {txn.can_cancel && (
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={actionBusyId === txn.id}
                          onClick={() => handleCancel(txn.id)}
                        >
                          Cancel Request
                        </Button>
                      )}

                      <Link
                        to={`/account/orders/${txn.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-1.5 text-xs font-medium text-[#202020] hover:border-[#C5A46D]"
                      >
                        View Details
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
    </div>
  );
}
