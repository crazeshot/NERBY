import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  confirmPasswordReset,
  extractApiErrorMessage,
} from '../../lib/api';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { PasswordInput } from '../../components/auth/PasswordInput';
import { Button } from '../../components/ui/Button';

export function ResetPassword() {
  const [searchParams] = useSearchParams();
  const uid = searchParams.get('uid') || '';
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [tokenInvalid, setTokenInvalid] = useState(!uid || !token);
  const [submitting, setSubmitting] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = {};
    if (newPassword.length < 8) {
      nextErrors.new_password = 'Password must be at least 8 characters long.';
    }
    if (newPassword !== confirmPassword) {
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
      await confirmPasswordReset({
        uid,
        token,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setResetComplete(true);
    } catch (err) {
      const serverData = err?.response?.data;
      if (serverData?.token) {
        setTokenInvalid(true);
      }
      setSubmitError(
        extractApiErrorMessage(
          err,
          'Unable to reset password. The reset link may be invalid or expired.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong new password for your NEARBY account."
      footer={
        <span>
          <Link
            to="/login"
            className="font-semibold text-[#202020] hover:text-[#A98750] underline underline-offset-4"
          >
            Back to Sign in
          </Link>
        </span>
      }
    >
      {resetComplete ? (
        <div className="space-y-4">
          <div
            className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
            role="status"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-medium">Password updated</p>
              <p className="mt-1 text-xs text-emerald-800">
                Your password has been reset. You can now sign in with your new
                password.
              </p>
            </div>
          </div>

          <Button to="/login" variant="primary" size="lg" className="w-full">
            Continue to Sign in
          </Button>
        </div>
      ) : tokenInvalid ? (
        <div className="space-y-4">
          <div
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
            role="alert"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-medium">Invalid or expired reset link</p>
              <p className="mt-1 text-xs text-red-800 leading-relaxed">
                {submitError ||
                  'This password reset link is missing, invalid, or has expired. Please request a new one.'}
              </p>
            </div>
          </div>

          <Button
            to="/forgot-password"
            variant="primary"
            size="md"
            className="w-full"
          >
            Request a new reset link
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {submitError && (
            <div
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
              role="alert"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{submitError}</span>
            </div>
          )}

          <PasswordInput
            id="reset-new-password"
            label="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            autoComplete="new-password"
            error={fieldErrors.new_password}
            required
            disabled={submitting}
          />

          <PasswordInput
            id="reset-confirm-password"
            label="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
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
            className="w-full"
          >
            {submitting ? 'Updating password...' : 'Update password'}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
