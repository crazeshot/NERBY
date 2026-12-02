import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Package,
  ShoppingBag,
  User,
  Wrench,
} from 'lucide-react';
import { extractApiErrorMessage } from '../../lib/api';
import { formatINR } from '../../lib/listingService';
import {
  SELLER_NEXT_STATUS_LABELS,
  SERVICE_TIME_WINDOWS,
  formatDateTime,
  formatShortDate,
  getTodayIsoDate,
} from '../../lib/transactionHelpers';
import {
  acceptSellerOrder,
  fetchSellerOrderDetail,
  rejectSellerOrder,
  updateSellerOrderStatus,
} from '../../services/sellerApi';
import { SellerLayout } from '../../components/seller/SellerLayout';
import { TransactionStatusBadge } from '../../components/orders/TransactionStatusBadge';
import { StartChatButton } from '../../components/messages/StartChatButton';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';

export function SellerOrderDetail() {
  const { id } = useParams();
  const [txn, setTxn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const [sellerNote, setSellerNote] = useState('');
  const [rescheduleMode, setRescheduleMode] = useState(false);
  const [proposedDate, setProposedDate] = useState(getTodayIsoDate());
  const [proposedTimeWindow, setProposedTimeWindow] = useState(
    SERVICE_TIME_WINDOWS[0]
  );

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSellerOrderDetail(id);
      setTxn(data);
      setSellerNote(data.seller_note || '');
      if (data.service_date) setProposedDate(data.service_date);
      if (data.service_time_window) {
        setProposedTimeWindow(data.service_time_window);
      }
    } catch (err) {
      setError(
        extractApiErrorMessage(
          err,
          'Order could not be found or belongs to another seller.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleStatusTransition = async (nextStatus) => {
    if (busy || !txn) return;
    setBusy(true);
    setActionError('');
    setActionSuccess('');
    try {
      let updated;
      if (txn.status === 'pending' && (nextStatus === 'accepted' || nextStatus === 'confirmed')) {
        updated = await acceptSellerOrder(txn.id, sellerNote);
      } else if (txn.status === 'pending' && nextStatus === 'rejected') {
        updated = await rejectSellerOrder(txn.id, sellerNote);
      } else {
        updated = await updateSellerOrderStatus(txn.id, {
          status: nextStatus,
          seller_note: sellerNote,
        });
      }
      setTxn(updated);
      setRescheduleMode(false);
      setActionSuccess(`Transaction updated to ${updated.status_label}.`);
    } catch (err) {
      setActionError(
        extractApiErrorMessage(err, 'Unable to update transaction status.')
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (busy || !txn) return;
    setBusy(true);
    setActionError('');
    setActionSuccess('');
    try {
      const updated = await updateSellerOrderStatus(txn.id, {
        status: 'reschedule_proposed',
        proposed_date: proposedDate,
        proposed_time_window: proposedTimeWindow,
        seller_note: sellerNote,
      });
      setTxn(updated);
      setRescheduleMode(false);
      setActionSuccess('Proposed alternate time sent to customer.');
    } catch (err) {
      setActionError(
        extractApiErrorMessage(err, 'Unable to send reschedule proposal.')
      );
    } finally {
      setBusy(false);
    }
  };

  const TypeIcon =
    txn?.transaction_type === 'rental'
      ? Package
      : txn?.transaction_type === 'service'
      ? Wrench
      : ShoppingBag;

  const standardStatuses = (txn?.allowed_next_statuses || []).filter(
    (s) => s !== 'reschedule_proposed'
  );
  const canProposeReschedule = (txn?.allowed_next_statuses || []).includes(
    'reschedule_proposed'
  );

  return (
    <SellerLayout
      title={txn ? `${txn.reference} · ${txn.listing_title_snapshot}` : 'Order Detail'}
      subtitle="Inspect request details and manage status progression."
      actions={
        <Link
          to="/seller/orders"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777777] hover:text-[#202020]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Orders &amp; Bookings
        </Link>
      }
    >
      {loading ? (
        <LoadingState label="Loading transaction details..." />
      ) : error ? (
        <ErrorState
          title="Could not load order"
          message={error}
          onRetry={loadDetail}
        />
      ) : (
        <div className="space-y-6 max-w-4xl">
          {actionSuccess && (
            <div
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
              role="status"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{actionSuccess}</span>
            </div>
          )}

          {actionError && (
            <div
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
          )}

          <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E9E8E3]">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] flex items-center justify-center">
                  {txn.listing_image ? (
                    <img
                      src={txn.listing_image}
                      alt={txn.listing_title_snapshot}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <TypeIcon className="w-5 h-5 text-[#A98750]" aria-hidden="true" />
                  )}
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A98750]">
                    {txn.reference} · {txn.transaction_type_label}
                  </span>
                  <h2 className="text-xl font-semibold text-[#202020]">
                    {txn.listing_title_snapshot}
                  </h2>
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#777777]">
                    <User className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                    <span>
                      Customer:{' '}
                      <strong className="text-[#202020]">
                        {txn.customer_name}
                      </strong>
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-2">
                <TransactionStatusBadge
                  status={txn.status}
                  label={txn.status_label}
                />
                <span className="text-[11px] text-[#777777]">
                  Payment: {txn.payment_status_label} (Unpaid estimate)
                </span>
                <StartChatButton
                  transactionId={txn.id}
                  label="Message Customer"
                  variant="secondary"
                  size="sm"
                />
              </div>
            </div>

            {/* Transaction Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 space-y-1.5">
                <p className="text-xs text-[#777777]">Schedule / Quantity</p>
                {txn.transaction_type === 'purchase' && (
                  <>
                    <p className="font-semibold text-[#202020]">
                      Quantity: {txn.quantity}
                    </p>
                    <p className="text-xs text-[#777777]">
                      Local Pickup / Collection
                    </p>
                  </>
                )}
                {txn.transaction_type === 'rental' && (
                  <>
                    <p className="font-semibold text-[#202020] flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
                      {formatShortDate(txn.rental_start_date)} –{' '}
                      {formatShortDate(txn.rental_end_date)}
                    </p>
                    <p className="text-xs text-[#777777]">
                      {txn.rental_duration_days} inclusive days ·{' '}
                      {txn.rental_units_charged}{' '}
                      {txn.price_unit_snapshot === 'week' ? 'week(s)' : 'day(s)'}
                    </p>
                  </>
                )}
                {txn.transaction_type === 'service' && (
                  <>
                    <p className="font-semibold text-[#202020] flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
                      {formatShortDate(txn.service_date)}
                    </p>
                    <p className="text-xs text-[#777777]">
                      {txn.service_time_window || 'Flexible time window'}
                    </p>
                  </>
                )}
              </div>

              <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 space-y-1.5">
                <p className="text-xs text-[#777777]">
                  Amount Snapshot (Unpaid Estimate)
                </p>
                {txn.subtotal_amount !== null ? (
                  <>
                    <p className="text-lg font-semibold text-[#202020]">
                      {formatINR(txn.subtotal_amount)}
                    </p>
                    {txn.transaction_type === 'rental' &&
                      Number(txn.deposit_snapshot) > 0 && (
                        <p className="text-xs text-[#777777]">
                          Separate refundable deposit:{' '}
                          <strong className="text-[#202020]">
                            {formatINR(txn.deposit_snapshot)}
                          </strong>
                        </p>
                      )}
                  </>
                ) : (
                  <p className="text-sm font-medium text-[#202020]">
                    Quotation required
                  </p>
                )}
              </div>
            </div>

            {txn.customer_note && (
              <div className="rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-4 text-xs">
                <p className="font-semibold text-[#202020] mb-1">
                  {txn.transaction_type === 'service'
                    ? 'Customer Work Description'
                    : 'Customer Note'}
                </p>
                <p className="text-[#777777] whitespace-pre-line">
                  {txn.customer_note}
                </p>
              </div>
            )}

            {/* Seller Workflow Controls */}
            {txn.allowed_next_statuses && txn.allowed_next_statuses.length > 0 && (
              <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6]/70 p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#202020]">
                    Update Request Status
                  </h3>
                  <p className="text-xs text-[#777777] mt-0.5">
                    Transitions are validated on the backend and recorded in
                    history.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="seller-action-note"
                    className="block text-xs font-medium text-[#202020] mb-1"
                  >
                    Note / pickup instructions for customer (optional)
                  </label>
                  <textarea
                    id="seller-action-note"
                    rows={2}
                    value={sellerNote}
                    onChange={(e) => setSellerNote(e.target.value)}
                    placeholder="e.g. Pickup ready after 5 PM or reason if rejected"
                    className="w-full rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {standardStatuses.map((nextSt) => {
                    const isPrimary =
                      nextSt === 'accepted' ||
                      nextSt === 'confirmed' ||
                      nextSt === 'completed' ||
                      nextSt === 'ready_for_pickup';
                    return (
                      <Button
                        key={nextSt}
                        variant={isPrimary ? 'primary' : 'secondary'}
                        size="sm"
                        disabled={busy}
                        onClick={() => handleStatusTransition(nextSt)}
                      >
                        {SELLER_NEXT_STATUS_LABELS[nextSt] || nextSt}
                      </Button>
                    );
                  })}

                  {canProposeReschedule && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      onClick={() => setRescheduleMode((prev) => !prev)}
                    >
                      Propose Different Time
                    </Button>
                  )}
                </div>

                {rescheduleMode && canProposeReschedule && (
                  <form
                    onSubmit={handleRescheduleSubmit}
                    className="rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-4 space-y-3"
                  >
                    <p className="text-xs font-semibold text-[#202020]">
                      Propose Alternate Date &amp; Time Window
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="resched-date"
                          className="block text-xs font-medium text-[#202020] mb-1"
                        >
                          Proposed Date
                        </label>
                        <input
                          id="resched-date"
                          type="date"
                          min={getTodayIsoDate()}
                          value={proposedDate}
                          onChange={(e) => setProposedDate(e.target.value)}
                          className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs text-[#202020] focus:border-[#C5A46D] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="resched-window"
                          className="block text-xs font-medium text-[#202020] mb-1"
                        >
                          Proposed Time Window
                        </label>
                        <select
                          id="resched-window"
                          value={proposedTimeWindow}
                          onChange={(e) =>
                            setProposedTimeWindow(e.target.value)
                          }
                          className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs text-[#202020] focus:border-[#C5A46D] focus:outline-none"
                        >
                          {SERVICE_TIME_WINDOWS.map((w) => (
                            <option key={w} value={w}>
                              {w}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        disabled={busy}
                      >
                        Send Reschedule Proposal
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setRescheduleMode(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </section>

          {/* Status Timeline */}
          {Array.isArray(txn.status_history) && txn.status_history.length > 0 && (
            <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-4">
              <h3 className="text-base font-semibold text-[#202020]">
                Activity Timeline
              </h3>
              <ol className="space-y-3">
                {txn.status_history.map((entry, idx) => (
                  <li
                    key={`${entry.timestamp}-${idx}`}
                    className="flex items-start justify-between gap-4 border-b border-[#E9E8E3] pb-3 last:border-b-0 last:pb-0 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#202020]">
                        {String(entry.status || '')
                          .replace(/_/g, ' ')
                          .replace(/\b\w/g, (c) => c.toUpperCase())}{' '}
                        <span className="font-normal text-[#777777]">
                          ({entry.actor_role})
                        </span>
                      </p>
                      {entry.note && (
                        <p className="mt-0.5 text-[#777777]">{entry.note}</p>
                      )}
                    </div>
                    <span className="text-[11px] text-[#777777] shrink-0">
                      {formatDateTime(entry.timestamp)}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}
    </SellerLayout>
  );
}
