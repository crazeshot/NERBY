import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Package,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractApiErrorMessage } from '../../lib/api';
import {
  fetchSellerProfile,
  submitSellerOnboarding,
} from '../../services/sellerApi';
import { Logo } from '../../components/common/Logo';
import { Button } from '../../components/ui/Button';
import { LoadingState } from '../../components/ui/LoadingState';

const CAPABILITY_OPTIONS = [
  {
    key: 'can_sell_products',
    title: 'Sell Products',
    description: 'List new or pre-owned products.',
    icon: ShoppingBag,
  },
  {
    key: 'can_rent_items',
    title: 'Rent Out Items',
    description: 'Earn by making useful items available to others.',
    icon: Package,
  },
  {
    key: 'can_offer_services',
    title: 'Offer Services',
    description: 'Reach customers looking for local professionals.',
    icon: Wrench,
  },
];

export function SellerOnboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [capabilities, setCapabilities] = useState({
    can_sell_products: true,
    can_rent_items: false,
    can_offer_services: false,
  });
  const [displayName, setDisplayName] = useState(user?.full_name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number || '');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadExisting() {
      try {
        const data = await fetchSellerProfile();
        if (!active) return;
        if (data.onboarded) {
          navigate('/seller/dashboard', { replace: true });
          return;
        }
      } catch {
        // Proceed with onboarding form
      } finally {
        if (active) setChecking(false);
      }
    }
    loadExisting();
    return () => {
      active = false;
    };
  }, [navigate]);

  const toggleCapability = (key) => {
    setCapabilities((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    if (
      !capabilities.can_sell_products &&
      !capabilities.can_rent_items &&
      !capabilities.can_offer_services
    ) {
      setError('Select at least one way to participate on NEARBY.');
      return;
    }

    if (displayName.trim().length < 2) {
      setError('Display or business name must be at least 2 characters.');
      return;
    }

    if (location.trim().length < 2) {
      setError('Operating location or service area is required.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await submitSellerOnboarding({
        display_name: displayName.trim(),
        phone_number: phoneNumber.trim(),
        location: location.trim(),
        description: description.trim(),
        ...capabilities,
      });
      navigate('/seller/dashboard', { replace: true });
    } catch (err) {
      setError(
        extractApiErrorMessage(
          err,
          'Unable to complete seller onboarding. Please check your details.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] px-4 py-20">
        <div className="mx-auto max-w-2xl">
          <LoadingState label="Checking your seller profile..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8F6] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex items-center justify-between">
          <Logo />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777777] hover:text-[#202020]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to home
          </Link>
        </div>

        <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-10 shadow-[0_4px_24px_rgba(32,32,32,0.04)] space-y-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
              Seller &amp; Provider Onboarding
            </p>
            <h1 className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight text-[#202020]">
              Start reaching your neighbourhood
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#777777] leading-relaxed">
              Choose how you want to participate in NEARBY. You can enable
              multiple options and change them later.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7" noValidate>
            {error && (
              <div
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-800"
                role="alert"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {/* Capability Cards */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#777777] mb-3">
                Select Capabilities (Choose one or more)
              </p>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {CAPABILITY_OPTIONS.map((item) => {
                  const Icon = item.icon;
                  const active = capabilities[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleCapability(item.key)}
                      className={`relative flex flex-col justify-between rounded-xl border p-4 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
                        active
                          ? 'border-[#202020] bg-[#F8F8F6] ring-1 ring-[#202020]'
                          : 'border-[#E9E8E3] bg-[#FFFFFF] hover:border-[#C5A46D]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020]">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            active
                              ? 'border-[#202020] bg-[#202020] text-[#FFFFFF]'
                              : 'border-[#E9E8E3] bg-[#FFFFFF]'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" aria-hidden="true" />}
                        </span>
                      </div>

                      <div className="mt-4">
                        <p className="text-sm font-semibold text-[#202020]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-[#777777] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Profile Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="onboard-display-name"
                  className="block text-xs font-medium text-[#202020] mb-1.5"
                >
                  Display / business name <span className="text-[#A98750]">*</span>
                </label>
                <input
                  id="onboard-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name or studio name"
                  disabled={submitting}
                  className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="onboard-phone"
                  className="block text-xs font-medium text-[#202020] mb-1.5"
                >
                  Contact phone number
                </label>
                <input
                  id="onboard-phone"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  disabled={submitting}
                  className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="onboard-location"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Operating location or service area{' '}
                <span className="text-[#A98750]">*</span>
              </label>
              <input
                id="onboard-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Model Town, Panipat"
                disabled={submitting}
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="onboard-description"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Short description
              </label>
              <textarea
                id="onboard-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe what you sell, rent, or offer to neighbours..."
                disabled={submitting}
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#E9E8E3]">
              <p className="text-xs text-[#777777]">
                Uses your unified NEARBY account ({user?.email}).
              </p>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitting}
              >
                {submitting ? 'Activating...' : 'Activate Seller Portal'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
