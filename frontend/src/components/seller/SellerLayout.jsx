import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchSellerProfile } from '../../services/sellerApi';
import { LoadingState } from '../ui/LoadingState';
import { ErrorState } from '../ui/ErrorState';
import { SellerSidebar } from './SellerSidebar';

export function SellerLayout({
  title,
  subtitle,
  actions,
  children,
  requireOnboarded = true,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(requireOnboarded);
  const [profileError, setProfileError] = useState('');
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!requireOnboarded) {
      setCheckingProfile(false);
      return;
    }

    let active = true;
    async function verifyOnboarding() {
      try {
        const data = await fetchSellerProfile();
        if (!active) return;
        if (!data.onboarded) {
          navigate('/seller/onboarding', { replace: true });
          return;
        }
        setProfile(data.profile);
      } catch (err) {
        if (!active) return;
        setProfileError(
          err?.response?.data?.detail || 'Unable to verify seller profile.'
        );
      } finally {
        if (active) setCheckingProfile(false);
      }
    }

    verifyOnboarding();
    return () => {
      active = false;
    };
  }, [requireOnboarded, navigate]);

  return (
    <div className="min-h-screen flex bg-[#F8F8F6] text-[#202020]">
      <SellerSidebar
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-[#E9E8E3] bg-[#F8F8F6]/95 backdrop-blur-sm">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open seller navigation"
                className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020]"
              >
                <Menu className="w-4 h-4" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#777777] truncate">
                  {profile?.display_name || user?.full_name}
                </p>
              </div>
            </div>

            <Link
              to="/account"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#202020] hover:border-[#C5A46D] transition-colors"
            >
              <User className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
              <span className="truncate max-w-[140px]">
                {user?.email}
              </span>
            </Link>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10 max-w-6xl w-full mx-auto space-y-8">
          {checkingProfile ? (
            <LoadingState label="Loading seller portal..." />
          ) : profileError ? (
            <ErrorState
              title="Seller portal unavailable"
              message={profileError}
              onRetry={() => window.location.reload()}
            />
          ) : (
            <>
              {(title || actions) && (
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                  <div>
                    {title && (
                      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020]">
                        {title}
                      </h1>
                    )}
                    {subtitle && (
                      <p className="mt-1.5 text-sm text-[#777777]">
                        {subtitle}
                      </p>
                    )}
                  </div>
                  {actions && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      {actions}
                    </div>
                  )}
                </div>
              )}

              {typeof children === 'function' ? children({ profile }) : children}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
