import { Link, NavLink } from 'react-router-dom';
import {
  ArrowLeft,
  BellRing,
  IndianRupee,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  Package,
  PlusCircle,
  Settings,
  ShoppingBag,
  Wrench,
  X,
} from 'lucide-react';
import { useMessagesContext } from '../../context/MessagesContext';
import { Logo } from '../common/Logo';
import { UnreadBadge } from '../messages/UnreadBadge';

const SELLER_NAV_ITEMS = [
  { label: 'Overview', to: '/seller/dashboard', icon: LayoutDashboard },
  { label: 'My Listings', to: '/seller/listings', icon: ListChecks, exact: true },
  { label: 'Add New Listing', to: '/seller/listings/new', icon: PlusCircle },
  { label: 'Rentals', to: '/seller/rentals', icon: Package },
  { label: 'Services', to: '/seller/services', icon: Wrench },
  { label: 'Need It Now', to: '/seller/requests', icon: BellRing },
  { label: 'Orders & Bookings', to: '/seller/orders', icon: ShoppingBag },
  { label: 'Messages', to: '/messages', icon: MessageSquare, showUnread: true },
  { label: 'Earnings', to: '/seller/earnings', icon: IndianRupee },
  { label: 'Profile & Settings', to: '/seller/settings', icon: Settings },
];

export function SellerSidebar({ mobileOpen, onCloseMobile }) {
  const { totalUnreadMessages } = useMessagesContext();
  const navContent = (
    <div className="flex h-full flex-col justify-between py-5 px-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div>
            <Logo to="/" />
            <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#A98750]">
              Seller Portal
            </p>
          </div>
          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close seller navigation"
              className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9E8E3] text-[#202020]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <nav aria-label="Seller portal navigation" className="space-y-1">
          {SELLER_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
                    isActive
                      ? 'bg-[#202020] text-[#FFFFFF]'
                      : 'text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#C5A46D]' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate flex-1">{item.label}</span>
                    {item.showUnread && (
                      <UnreadBadge count={totalUnreadMessages} />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-[#E9E8E3]">
        <Link
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Marketplace</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#E9E8E3] bg-[#FFFFFF]">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-[#202020]/45 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        >
          <aside
            className="h-full w-72 max-w-[85vw] border-r border-[#E9E8E3] bg-[#FFFFFF] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
