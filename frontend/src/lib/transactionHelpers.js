export const SERVICE_TIME_WINDOWS = [
  'Morning (9 AM – 12 PM)',
  'Afternoon (12 PM – 4 PM)',
  'Evening (4 PM – 8 PM)',
  'Flexible / Any time',
];

export const STATUS_BADGE_STYLES = {
  pending: 'border-amber-200 bg-amber-50 text-amber-800',
  reschedule_proposed: 'border-amber-200 bg-amber-50 text-amber-900',
  accepted: 'border-[#C5A46D]/60 bg-[#F8F8F6] text-[#A98750]',
  confirmed: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  processing: 'border-[#C5A46D]/60 bg-[#F8F8F6] text-[#202020]',
  ready_for_pickup: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  active: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  in_progress: 'border-[#C5A46D]/60 bg-[#F8F8F6] text-[#202020]',
  return_pending: 'border-amber-200 bg-amber-50 text-amber-800',
  returned: 'border-stone-300 bg-stone-100 text-[#202020]',
  completed: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  rejected: 'border-red-200 bg-red-50 text-red-800',
  cancelled: 'border-[#E9E8E3] bg-[#F8F8F6] text-[#777777]',
};

export const SELLER_NEXT_STATUS_LABELS = {
  accepted: 'Accept Request',
  confirmed: 'Confirm Booking',
  processing: 'Mark Processing',
  ready_for_pickup: 'Mark Ready for Pickup',
  active: 'Mark Handed Over / Active',
  return_pending: 'Mark Return Pending',
  returned: 'Mark Item Returned',
  in_progress: 'Start Service (In Progress)',
  completed: 'Mark Completed',
  reschedule_proposed: 'Propose New Time',
  rejected: 'Reject Request',
  cancelled: 'Cancel Transaction',
};

export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatShortDate(iso) {
  if (!iso) return 'Not set';
  try {
    return new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatDateTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function isBackendListingId(id) {
  return typeof id === 'number' || /^\d+$/.test(String(id || ''));
}

export function computeInclusiveDays(startIso, endIso) {
  if (!startIso || !endIso) return null;
  const start = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff + 1;
}
