import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { formatDateTime } from '../../lib/transactionHelpers';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/ordersApi';

const SELLER_NOTIFICATION_TYPES = new Set([
  'order_created',
  'rental_requested',
  'service_requested',
  'service_reschedule_accepted',
]);

function getNotificationHref(notif) {
  if (notif?.action_url) return notif.action_url;
  if (!notif?.transaction) return '/account/orders';
  if (
    SELLER_NOTIFICATION_TYPES.has(notif.notification_type) ||
    (notif.notification_type === 'transaction_cancelled' &&
      (notif.message || '').startsWith('Customer cancelled'))
  ) {
    return `/seller/orders/${notif.transaction}`;
  }
  return `/account/orders/${notif.transaction}`;
}

export function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const menuRef = useRef(null);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await fetchNotifications();
      setNotifications(Array.isArray(data?.results) ? data.results : []);
      setUnreadCount(data?.unread_count || 0);
    } catch {
      // ignore transient notification polling errors
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      loadNotifications();
    }
  };

  const handleMarkRead = async (notif) => {
    setOpen(false);
    if (notif.is_read) return;
    try {
      await markNotificationRead(notif.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label="In-app notifications"
        aria-expanded={open}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020] hover:border-[#C5A46D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
      >
        <Bell className="w-4 h-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C5A46D] px-1 text-[10px] font-semibold text-[#FFFFFF]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 sm:w-96 rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] shadow-[0_12px_32px_rgba(32,32,32,0.1)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E9E8E3] px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#202020]">
              Notifications
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A98750] hover:text-[#202020] cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[#E9E8E3]">
            {loading && notifications.length === 0 ? (
              <p className="p-4 text-xs text-[#777777]">
                Loading notifications...
              </p>
            ) : notifications.length === 0 ? (
              <p className="p-5 text-center text-xs text-[#777777]">
                No notifications yet. Order and booking updates appear here.
              </p>
            ) : (
              notifications.map((notif) => (
                <Link
                  key={notif.id}
                  to={getNotificationHref(notif)}
                  onClick={() => handleMarkRead(notif)}
                  className={`block px-4 py-3 transition-colors hover:bg-[#F8F8F6] ${
                    notif.is_read ? 'bg-[#FFFFFF]' : 'bg-[#F8F8F6]/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#202020]">
                      {notif.title}
                    </p>
                    {!notif.is_read && (
                      <span className="mt-1 h-2 w-2 rounded-full bg-[#C5A46D] shrink-0" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#777777] leading-snug">
                    {notif.message}
                  </p>
                  <p className="mt-1 text-[10px] text-[#777777]">
                    {formatDateTime(notif.created_at)}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
