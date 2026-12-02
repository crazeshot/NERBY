import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, MapPin, Menu, MessageSquare, ShoppingBag, User, X } from 'lucide-react';
import { Logo } from '../common/Logo';
import { Button } from '../ui/Button';
import { UnreadBadge } from '../messages/UnreadBadge';
import { NotificationsMenu } from '../orders/NotificationsMenu';
import { useLocationContext } from '../../context/LocationContext';
import { useAuth } from '../../context/AuthContext';
import { useMessagesContext } from '../../context/MessagesContext';

const CENTER_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Explore', to: '/explore' },
  { label: 'Rent', to: '/rent' },
  { label: 'Services', to: '/services' },
  { label: 'How it works', to: '/#how-it-works', isHash: true },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [locationMenuOpen, setLocationMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const locationMenuRef = useRef(null);
  const accountMenuRef = useRef(null);

  const {
    selectedLocation,
    displayLocation,
    setSelectedLocation,
    clearLocation,
    options,
  } = useLocationContext();

  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { totalUnreadMessages } = useMessagesContext();
  const routeLocation = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
    setLocationMenuOpen(false);
    setAccountMenuOpen(false);
  }, [routeLocation.pathname, routeLocation.hash]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        locationMenuRef.current &&
        !locationMenuRef.current.contains(event.target)
      ) {
        setLocationMenuOpen(false);
      }
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setAccountMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleHowItWorksClick = (event) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    if (routeLocation.pathname === '/') {
      const target = document.getElementById('how-it-works');
      target?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#how-it-works');
    }
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E9E8E3] bg-[#F8F8F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Location Indicator */}
        <div className="flex items-center gap-3 min-w-0">
          <Logo />

          <div
            className="hidden sm:block h-4 w-px bg-[#E9E8E3]"
            aria-hidden="true"
          />

          <div className="relative hidden sm:block" ref={locationMenuRef}>
            <button
              type="button"
              onClick={() => setLocationMenuOpen((prev) => !prev)}
              aria-expanded={locationMenuOpen}
              aria-haspopup="listbox"
              title="Location placeholder"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#202020] hover:border-[#C5A46D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
            >
              <MapPin
                className="w-3.5 h-3.5 text-[#C5A46D] shrink-0"
                aria-hidden="true"
              />
              <span className="max-w-[120px] truncate">{displayLocation}</span>
              <ChevronDown
                className={`w-3 h-3 text-[#777777] transition-transform duration-150 ${
                  locationMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {locationMenuOpen && (
              <div
                role="listbox"
                aria-label="Location placeholder options"
                className="absolute left-0 z-40 mt-2 w-64 rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-2 shadow-[0_12px_32px_rgba(32,32,32,0.08)]"
              >
                <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#777777]">
                  Location Placeholder
                </div>
                <p className="px-2.5 pb-2 text-[11px] text-[#777777] leading-snug border-b border-[#E9E8E3]">
                  Live location selection is coming in a later phase.
                </p>

                <div className="mt-1.5 space-y-0.5">
                  <button
                    type="button"
                    role="option"
                    aria-selected={!selectedLocation}
                    onClick={() => {
                      clearLocation();
                      setLocationMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                      !selectedLocation
                        ? 'bg-[#F8F8F6] font-semibold text-[#202020]'
                        : 'text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020]'
                    }`}
                  >
                    <span>Select location (Default)</span>
                    {!selectedLocation && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
                    )}
                  </button>

                  {options.map((opt) => {
                    const isSelected = selectedLocation === opt.label;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelectedLocation(opt.label);
                          setLocationMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#F8F8F6] font-semibold text-[#202020]'
                            : 'text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020]'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isSelected && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Primary navigation */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label="Primary navigation"
        >
          {CENTER_LINKS.map((item) =>
            item.isHash ? (
              <a
                key={item.label}
                href={item.to}
                onClick={handleHowItWorksClick}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#777777] hover:text-[#202020] hover:bg-[#FFFFFF]/70 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
                    isActive
                      ? 'text-[#202020] bg-[#FFFFFF] border border-[#E9E8E3] shadow-[0_1px_2px_rgba(32,32,32,0.03)]'
                      : 'text-[#777777] hover:text-[#202020] hover:bg-[#FFFFFF]/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            )
          )}
        </nav>

        {/* Right: Auth-aware actions */}
        <div className="hidden lg:flex items-center gap-2">
          <Link
            to="/become-seller"
            className="px-3 py-2 text-sm font-medium text-[#777777] hover:text-[#202020] transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
          >
            Become a Seller
          </Link>

          {!isLoading && isAuthenticated ? (
            <>
              <Link
                to="/messages"
                aria-label="Messages"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020] hover:border-[#C5A46D] transition-colors"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                {totalUnreadMessages > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C5A46D] px-1 text-[10px] font-semibold text-[#FFFFFF]">
                    {totalUnreadMessages > 9 ? '9+' : totalUnreadMessages}
                  </span>
                )}
              </Link>
              <NotificationsMenu />
              <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#202020] hover:border-[#C5A46D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#202020] text-[#FFFFFF]">
                  <User className="w-3 h-3" aria-hidden="true" />
                </span>
                <span className="max-w-[130px] truncate">
                  {user?.full_name || user?.email}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#777777] transition-transform duration-150 ${
                    accountMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account menu"
                  className="absolute right-0 z-40 mt-2 w-52 rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-1.5 shadow-[0_12px_32px_rgba(32,32,32,0.08)]"
                >
                  <div className="px-3 py-2 border-b border-[#E9E8E3]">
                    <p className="text-xs font-semibold text-[#202020] truncate">
                      {user?.full_name}
                    </p>
                    <p className="text-[11px] text-[#777777] truncate">
                      {user?.email}
                    </p>
                  </div>

                  <Link
                    to="/account"
                    role="menuitem"
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#202020] hover:bg-[#F8F8F6] transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                    <span>Account</span>
                  </Link>

                  <Link
                    to="/account/orders"
                    role="menuitem"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#202020] hover:bg-[#F8F8F6] transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                    <span>My Orders &amp; Bookings</span>
                  </Link>

                  <Link
                    to="/messages"
                    role="menuitem"
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#202020] hover:bg-[#F8F8F6] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MessageSquare className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                      <span>Messages</span>
                    </span>
                    <UnreadBadge count={totalUnreadMessages} />
                  </Link>

                  <Link
                    to="/become-seller"
                    role="menuitem"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#202020] hover:bg-[#F8F8F6] transition-colors"
                  >
                    <span>Seller Portal</span>
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2 text-sm font-medium text-[#202020] hover:text-[#A98750] transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
              >
                Sign in
              </Link>

              <Button
                to="/register"
                variant="primary"
                size="sm"
                className="px-4 py-2.5 text-xs font-semibold"
              >
                Get Started
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          {!isLoading && isAuthenticated ? (
            <Button
              to="/account"
              variant="secondary"
              size="sm"
              className="hidden sm:inline-flex px-3 py-2 text-xs font-medium"
            >
              <User className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
              Account
            </Button>
          ) : (
            <Button
              to="/register"
              variant="primary"
              size="sm"
              className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold"
            >
              Get Started
            </Button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020] hover:border-[#C5A46D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E9E8E3] bg-[#FFFFFF] px-4 py-5 space-y-5">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {CENTER_LINKS.map((item) =>
              item.isHash ? (
                <a
                  key={item.label}
                  href={item.to}
                  onClick={handleHowItWorksClick}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020] transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F8F8F6] text-[#202020]'
                        : 'text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="pt-4 border-t border-[#E9E8E3] space-y-3">
            <div>
              <label
                htmlFor="mobile-location-select"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#777777] mb-1.5"
              >
                Location (Placeholder)
              </label>
              <div className="relative flex items-center">
                <MapPin
                  className="w-4 h-4 text-[#C5A46D] absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="mobile-location-select"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] py-2.5 pl-9 pr-8 text-sm text-[#202020] focus:border-[#C5A46D] focus:outline-none"
                >
                  <option value="">Select location (Default)</option>
                  {options.map((opt) => (
                    <option key={opt.id} value={opt.label}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-[#777777] absolute right-3 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            {!isLoading && isAuthenticated ? (
              <div className="space-y-2.5 pt-1">
                <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5">
                  <p className="text-xs font-semibold text-[#202020] truncate">
                    {user?.full_name}
                  </p>
                  <p className="text-[11px] text-[#777777] truncate">
                    {user?.email}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <Button
                    to="/account"
                    variant="primary"
                    size="md"
                    className="w-full"
                  >
                    Account
                  </Button>
                  <Button
                    to="/account/orders"
                    variant="secondary"
                    size="md"
                    className="w-full"
                  >
                    My Orders
                  </Button>
                  <Button
                    to="/messages"
                    variant="secondary"
                    size="md"
                    className="w-full"
                  >
                    Messages{totalUnreadMessages > 0 ? ` (${totalUnreadMessages})` : ''}
                  </Button>
                  <Button
                    to="/become-seller"
                    variant="secondary"
                    size="md"
                    className="w-full"
                  >
                    Seller Portal
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={handleLogout}
                    className="w-full"
                  >
                    Log out
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <Button
                  to="/become-seller"
                  variant="secondary"
                  size="md"
                  className="w-full"
                >
                  Become a Seller
                </Button>
                <Button
                  to="/login"
                  variant="secondary"
                  size="md"
                  className="w-full"
                >
                  Sign in
                </Button>
                <Button
                  to="/register"
                  variant="primary"
                  size="md"
                  className="w-full"
                >
                  Get Started
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
