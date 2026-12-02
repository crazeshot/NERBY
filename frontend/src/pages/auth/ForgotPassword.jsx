import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  extractApiErrorMessage,
  requestPasswordReset,
} from '../../lib/api';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { Button } from '../../components/ui/Button';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [neutralMessage, setNeutralMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const data = await requestPasswordReset(trimmedEmail);
      setNeutralMessage(
        data?.detail ||
          'If an account exists for this email address, password reset instructions have been sent.'
      );
    } catch (err) {
      setError(
        extractApiErrorMessage(
          err,
          'Unable to process your request right now. Please try again.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your registered email address and we will initiate password reset instructions."
      footer={
        <span>
          Remembered your password?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#202020] hover:text-[#A98750] underline underline-offset-4"
          >
            Back to Sign in
          </Link>
        </span>
      }
    >
      {neutralMessage ? (
        <div className="space-y-4">
          <div
            className="flex items-start gap-3 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 text-sm text-[#202020]"
            role="status"
          >
            <CheckCircle2
              className="w-5 h-5 text-[#A98750] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <p className="font-medium">Request processed</p>
              <p className="text-xs sm:text-sm text-[#777777] leading-relaxed">
                {neutralMessage}
              </p>
              <p className="text-[11px] text-[#777777] pt-1">
                Local development note: Django uses the console email backend,
                so reset links for existing accounts print in the backend
                terminal.
              </p>
            </div>
          </div>

          <Button to="/login" variant="secondary" size="md" className="w-full">
            Return to Sign in
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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

          <div>
            <label
              htmlFor="forgot-email"
              className="block text-xs font-medium text-[#202020] mb-1.5"
            >
              Email address <span className="text-[#A98750]">*</span>
            </label>
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              disabled={submitting}
              className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none disabled:opacity-60"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className="w-full"
          >
            {submitting ? 'Submitting...' : 'Send reset instructions'}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
