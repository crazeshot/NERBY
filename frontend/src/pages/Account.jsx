import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  LogOut,
  Mail,
  Phone,
  ShoppingBag,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractApiErrorMessage } from '../lib/api';
import { Button } from '../components/ui/Button';

function formatJoinedDate(isoDate) {
  if (!isoDate) return '';
  try {
    return new Date(isoDate).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

export function Account() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number || '');
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    setFullName(user?.full_name || '');
    setPhoneNumber(user?.phone_number || '');
  }, [user]);

  const handleSave = async (event) => {
    event.preventDefault();
    if (saving) return;

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      setSuccessMessage('');
      return;
    }

    setError('');
    setSuccessMessage('');
    setSaving(true);

    try {
      await updateProfile({
        full_name: fullName.trim(),
        phone_number: phoneNumber.trim(),
      });
      setSuccessMessage('Your account details have been updated.');
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to update your profile right now.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    await logout();
    navigate('/login', { replace: true });
  };

  const joinedLabel = formatJoinedDate(user?.date_joined);

  return (
    <div className="bg-[#F8F8F6] min-h-screen py-10 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
              Unified Account
            </p>
            <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-[#202020]">
              Your Account
            </h1>
            <p className="mt-1 text-sm text-[#777777]">
              Manage your personal details for buying, renting, and local
              services on NEARBY.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <Button to="/account/orders" variant="primary" size="md">
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              My Orders &amp; Bookings
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              {loggingOut ? 'Logging out...' : 'Log out'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Profile overview */}
          <aside className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E9E8E3] bg-[#F8F8F6] text-[#202020] shrink-0">
                  <User className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-semibold text-[#202020] truncate">
                    {user?.full_name}
                  </p>
                  <p className="text-xs text-[#777777] truncate">
                    {user?.email}
                  </p>
                </div>
              </div>

              <dl className="space-y-3 pt-4 border-t border-[#E9E8E3] text-sm">
                <div className="flex items-start gap-2.5">
                  <Mail
                    className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-xs text-[#777777]">Email address</dt>
                    <dd className="font-medium text-[#202020] break-all">
                      {user?.email}
                    </dd>
                  </div>
                </div>

                {user?.phone_number && (
                  <div className="flex items-start gap-2.5">
                    <Phone
                      className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs text-[#777777]">Phone number</dt>
                      <dd className="font-medium text-[#202020]">
                        {user.phone_number}
                      </dd>
                    </div>
                  </div>
                )}

                {joinedLabel && (
                  <div className="flex items-start gap-2.5">
                    <Calendar
                      className="w-4 h-4 text-[#777777] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs text-[#777777]">Member since</dt>
                      <dd className="font-medium text-[#202020]">
                        {joinedLabel}
                      </dd>
                    </div>
                  </div>
                )}
              </dl>
            </div>
          </aside>

          {/* Edit profile form */}
          <section className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
              <h2 className="text-lg font-semibold text-[#202020]">
                Profile Information
              </h2>
              <p className="mt-1 text-xs text-[#777777]">
                Update your display name or optional contact phone number.
              </p>

              <form onSubmit={handleSave} className="mt-6 space-y-4" noValidate>
                {error && (
                  <div
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
                    role="alert"
                  >
                    <AlertCircle
                      className="w-4 h-4 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{error}</span>
                  </div>
                )}

                {successMessage && (
                  <div
                    className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900"
                    role="status"
                  >
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{successMessage}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="acc-email"
                    className="block text-xs font-medium text-[#202020] mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="acc-email"
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#777777] cursor-not-allowed"
                  />
                </div>

                <div>
                  <label
                    htmlFor="acc-full-name"
                    className="block text-xs font-medium text-[#202020] mb-1.5"
                  >
                    Full name <span className="text-[#A98750]">*</span>
                  </label>
                  <input
                    id="acc-full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={saving}
                    className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="acc-phone"
                    className="block text-xs font-medium text-[#202020] mb-1.5"
                  >
                    Phone number (optional)
                  </label>
                  <input
                    id="acc-phone"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    disabled={saving}
                    className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={saving}
                  >
                    {saving ? 'Saving changes...' : 'Save changes'}
                  </Button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
