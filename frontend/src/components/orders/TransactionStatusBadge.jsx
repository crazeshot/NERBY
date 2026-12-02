import { STATUS_BADGE_STYLES } from '../../lib/transactionHelpers';

export function TransactionStatusBadge({ status, label }) {
  const style =
    STATUS_BADGE_STYLES[status] ||
    'border-[#E9E8E3] bg-[#F8F8F6] text-[#202020]';
  const display =
    label || (status ? status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Pending');

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${style}`}
    >
      {display}
    </span>
  );
}
