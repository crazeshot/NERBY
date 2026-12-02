import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { extractApiErrorMessage } from '../../lib/api';
import { formatINR } from '../../lib/listingService';
import {
  formatDateTime,
  formatShortDate,
} from '../../lib/transactionHelpers';
import {
  acceptServiceReschedule,
  cancelCustomerOrder,
  fetchCustomerOrderDetail,
} from '../../services/ordersApi';
import { TransactionStatusBadge } from '../../components/orders/TransactionStatusBadge';
import { StartChatButton } from '../../components/messages/StartChatButton';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';

export function CustomerOrderDetail() {
  const { id } = useParams();
  const [txn, setTxn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCustomerOrderDetail(id);
      setTxn(data);
    } catch (err) {
      setError(
        extractApiErrorMessage(
          err,
          'Transaction not found or you do not have access.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleCancel = async () => {
    if (busy || !txn) return;
    setBusy(true);
    setFeedback('');
    try {
      const updated = await cancelCustomerOrder(txn.id);
      setTxn(updated);
      setFeedback('Your transaction request has been cancelled.');
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to cancel transaction.'));
    } finally {
      setBusy(false);
    }
  };

  const handleAcceptReschedule = async () => {
    if (busy || !txn) return;
    setBusy(true);
    setFeedback('');
    try {
      const updated = await acceptServiceReschedule(txn.id);
      setTxn(updated);
      setFeedback('Proposed service schedule accepted and confirmed.');
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to accept proposed schedule.')
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#F8F8F6] min-h-screen py-14">
        <div className="mx-auto max-w-4xl px-4">
          <LoadingState label="Loading transaction details..." />
        </div>
      </div>
    );
  }

  if (error || !txn) {
    return (
      <div className="bg-[#F8F8F6] min-h-screen py-14">
        <div className="mx-auto max-w-4xl px-4 space-y-4">
          <Link
            to="/account/orders"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777777] hover:text-[#202020]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to My Orders
          </Link>
          <ErrorState
            title="Transaction unavailable"
            message={error || 'Unable to locate this transaction.'}
            onRetry={loadDetail}
          />
        </div>
      </div>
    );
  }

  const TypeIcon =
    txn.transaction_type === 'rental'
      ? Package
      : txn.transaction_type === 'service'
      ? Wrench
      : ShoppingBag;

  return (
    <div className="bg-[#F8F8F6] min-h-screen py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        <Link
          to="/account/orders"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777777] hover:text-[#202020]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to My Orders
        </Link>

        {feedback && (
          <div
            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
            role="status"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Header Summary Card */}
        <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E9E8E3]">
            <div className="flex items-start gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] flex items-center justify-center">
                {txn.listing_image ? (
                  <img
                    src={txn.listing_image}
                    alt={txn.listing_title_snapshot}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <TypeIcon className="w-6 h-6 text-[#A98750]" aria-hidden="true" />
                )}
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A98750]">
                  {txn.reference} · {txn.transaction_type_label}
                </span>
                <h1 className="text-2xl font-semibold text-[#202020]">
                  {txn.listing_title_snapshot}
                </h1>
                <p className="text-xs text-[#777777]">
                  Seller / Provider:{' '}
                  <span className="font-medium text-[#202020]">
                    {txn.seller_name_snapshot}
                  </span>
                </p>
                {txn.listing_location_snapshot && (
                  <p className="inline-flex items-center gap-1 text-xs text-[#777777]">
                    <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                    <span>{txn.listing_location_snapshot}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-2">
              <TransactionStatusBadge
                status={txn.status}
                label={txn.status_label}
              />
              <span className="text-[11px] text-[#777777]">
                Payment Status: {txn.payment_status_label} (Unpaid estimate)
              </span>
              {txn.listing && (
                <Link
                  to={`/listing/${txn.listing}`}
                  className="text-xs font-medium text-[#A98750] hover:underline"
                >
                  View Listing &rarr;
                </Link>
              )}
              <StartChatButton
                transactionId={txn.id}
                label="Message Seller / Provider"
                variant="secondary"
                size="sm"
              />
            </div>
          </div>

          {/* Workflow Specific Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {txn.transaction_type === 'purchase' && (
              <>
                <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 space-y-1">
                  <p className="text-xs text-[#777777]">Order Details</p>
                  <p className="font-semibold text-[#202020]">
                    Quantity: {txn.quantity}
                  </p>
                  <p className="text-xs text-[#777777]">
                    Fulfilment: Local Pickup / Collection
                  </p>
                </div>
                <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 space-y-1">
                  <p className="text-xs text-[#777777]">
                    Price Snapshot &amp; Unpaid Estimate
                  </p>
                  <p className="text-lg font-semibold text-[#202020]">
                    {formatINR(txn.estimated_total_amount)}
                  </p>
                  <p className="text-xs text-[#777777]">
                    Unit price snapshot: {formatINR(txn.unit_price_snapshot)} &times;{' '}
                    {txn.quantity}
                  </p>
                </div>
              </>
            )}

            {txn.transaction_type === 'rental' && (
              <>
                <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 space-y-1.5">
                  <p className="text-xs text-[#777777]">Rental Period</p>
                  <p className="font-semibold text-[#202020] flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
                    {formatShortDate(txn.rental_start_date)} –{' '}
                    {formatShortDate(txn.rental_end_date)}
                  </p>
                  <p className="text-xs text-[#777777]">
                    {txn.rental_duration_days} inclusive days ·{' '}
                    {txn.rental_units_charged}{' '}
                    {txn.price_unit_snapshot === 'week' ? 'week(s)' : 'day(s)'}{' '}
                    charged
                  </p>
                </div>
                <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 space-y-1.5">
                  <p className="text-xs text-[#777777]">
                    Rental Breakdown (Unpaid Estimate)
                  </p>
                  <p className="text-xs text-[#202020]">
                    Rental Subtotal:{' '}
                    <strong>{formatINR(txn.subtotal_amount)}</strong>
                  </p>
                  <p className="text-xs text-[#202020]">
                    Refundable Deposit (Separate):{' '}
                    <strong>
                      {formatINR(Number(txn.deposit_snapshot) || 0)}
                    </strong>
                  </p>
                  <p className="text-sm font-semibold text-[#202020] pt-1 border-t border-[#E9E8E3]">
                    Total Estimated Payable: {formatINR(txn.estimated_total_amount)}
                  </p>
                </div>
              </>
            )}

            {txn.transaction_type === 'service' && (
              <>
                <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 space-y-1.5">
                  <p className="text-xs text-[#777777]">Service Schedule</p>
                  <p className="font-semibold text-[#202020] flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
                    {formatShortDate(txn.service_date)}
                  </p>
                  <p className="text-xs text-[#777777]">
                    {txn.service_time_window || 'Flexible time window'}
                  </p>
                  {txn.status === 'reschedule_proposed' && (
                    <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                      <p className="font-semibold">Provider Proposed New Time:</p>
                      <p>
                        {txn.proposed_date
                          ? formatShortDate(txn.proposed_date)
                          : formatShortDate(txn.service_date)}
                        {txn.proposed_time_window
                          ? ` · ${txn.proposed_time_window}`
                          : ''}
                      </p>
                    </div>
                  )}
                </div>
                <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 space-y-1.5">
                  <p className="text-xs text-[#777777]">
                    Price Snapshot (Unpaid Estimate)
                  </p>
                  {txn.estimated_total_amount !== null ? (
                    <>
                      <p className="text-lg font-semibold text-[#202020]">
                        {txn.pricing_type_snapshot === 'starting'
                          ? 'Starting at '
                          : ''}
                        {formatINR(txn.estimated_total_amount)}
                      </p>
                      <p className="text-xs text-[#777777]">
                        No online payment collected in this step.
                      </p>
                    </>
                  ) : (
                    <p className="text-sm font-medium text-[#202020]">
                      Quotation required (final amount agreed with provider)
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Notes */}
          {(txn.customer_note || txn.seller_note) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {txn.customer_note && (
                <div className="rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-4">
                  <p className="font-semibold text-[#202020] mb-1">
                    {txn.transaction_type === 'service'
                      ? 'Work Description'
                      : 'Your Note'}
                  </p>
                  <p className="text-[#777777] whitespace-pre-line">
                    {txn.customer_note}
                  </p>
                </div>
              )}
              {txn.seller_note && (
                <div className="rounded-xl border border-[#C5A46D]/40 bg-[#F8F8F6] p-4">
                  <p className="font-semibold text-[#202020] mb-1">
                    Seller / Provider Update
                  </p>
                  <p className="text-[#777777] whitespace-pre-line">
                    {txn.seller_note}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Customer Actions */}
          {(txn.can_accept_reschedule || txn.can_cancel) && (
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E9E8E3]">
              {txn.can_accept_reschedule && (
                <Button
                  variant="primary"
                  size="md"
                  disabled={busy}
                  onClick={handleAcceptReschedule}
                >
                  Accept Proposed Schedule
                </Button>
              )}
              {txn.can_cancel && (
                <Button
                  variant="secondary"
                  size="md"
                  disabled={busy}
                  onClick={handleCancel}
                >
                  Cancel Request
                </Button>
              )}
            </div>
          )}

          <div className="flex items-start gap-2 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-3.5 text-xs text-[#777777]">
            <ShieldCheck className="w-4 h-4 text-[#A98750] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Payment processing is not live yet. Amounts above are unpaid
              estimates captured from the listing at request time.
            </p>
          </div>
        </section>

        {/* Status History */}
        {Array.isArray(txn.status_history) && txn.status_history.length > 0 && (
          <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#202020]">
              Status Timeline
            </h2>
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
    </div>
  );
}
