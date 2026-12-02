import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractApiErrorMessage } from '../../lib/api';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { PasswordInput } from '../../components/auth/PasswordInput';
import { Button } from '../../components/ui/Button';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const hasMinLength = password.length >= 8;
  const hasLetterAndNumber =
    /[A-Za-z]/.test(password) && /\d/.test(password);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.full_name = 'Full name must be at least 2 characters.';
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.';
    }

    if (password !== confirmPassword) {
      nextErrors.confirm_password = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setSubmitError('');
      return;
    }

    setFieldErrors({});
    setSubmitError('');
    setSubmitting(true);

    try {
      await register({
        full_name: fullName.trim(),
        email: trimmedEmail,
        phone_number: phoneNumber.trim(),
        password,
        confirm_password: confirmPassword,
      });
      navigate('/account', { replace: true });
    } catch (err) {
      const serverData = err?.response?.data;
      if (serverData && typeof serverData === 'object' && !serverData.detail) {
        const mapped = {};
        for (const [key, val] of Object.entries(serverData)) {
          mapped[key] = Array.isArray(val) ? String(val[0]) : String(val);
        }
        setFieldErrors(mapped);
      }
      setSubmitError(
        extractApiErrorMessage(err, 'Unable to create account. Please check your details.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Join your neighbourhood"
      subtitle="Create your NEARBY account and discover everything around you."
      footer={
        <span>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#202020] hover:text-[#A98750] underline underline-offset-4"
          >
            Sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {submitError && (
          <div
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="reg-full-name"
            className="block text-xs font-medium text-[#202020] mb-1.5"
          >
            Full name <span className="text-[#A98750]">*</span>
          </label>
          <input
            id="reg-full-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            autoComplete="name"
            disabled={submitting}
            className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none disabled:opacity-60"
          />
          {fieldErrors.full_name && (
            <p className="mt-1.5 text-xs text-red-700" role="alert">
              {fieldErrors.full_name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-xs font-medium text-[#202020] mb-1.5"
          >
            Email address <span className="text-[#A98750]">*</span>
          </label>
          <input
            id="reg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={submitting}
            className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none disabled:opacity-60"
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-xs text-red-700" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-phone"
            className="block text-xs font-medium text-[#202020] mb-1.5"
          >
            Phone number (optional)
          </label>
          <input
            id="reg-phone"
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="+91 98765 43210"
            autoComplete="tel"
            disabled={submitting}
            className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none disabled:opacity-60"
          />
          {fieldErrors.phone_number && (
            <p className="mt-1.5 text-xs text-red-700" role="alert">
              {fieldErrors.phone_number}
            </p>
          )}
        </div>

        <PasswordInput
          id="reg-password"
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Create a strong password"
          autoComplete="new-password"
          error={fieldErrors.password}
          required
          disabled={submitting}
        />

        {/* Password guidance */}
        <ul className="space-y-1 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-[11px] text-[#777777]">
          <li className="flex items-center gap-2">
            <Check
              className={`w-3.5 h-3.5 ${
                hasMinLength ? 'text-emerald-600' : 'text-[#777777]'
              }`}
              aria-hidden="true"
            />
            <span>At least 8 characters</span>
          </li>
          <li className="flex items-center gap-2">
            <Check
              className={`w-3.5 h-3.5 ${
                hasLetterAndNumber ? 'text-emerald-600' : 'text-[#777777]'
              }`}
              aria-hidden="true"
            />
            <span>Mix of letters and numbers recommended; avoid common passwords</span>
          </li>
        </ul>

        <PasswordInput
          id="reg-confirm-password"
          label="Confirm password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={fieldErrors.confirm_password}
          required
          disabled={submitting}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={submitting}
          className="w-full mt-2"
        >
          {submitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  );
}
