import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractApiErrorMessage } from '../../lib/api';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { PasswordInput } from '../../components/auth/PasswordInput';
import { Button } from '../../components/ui/Button';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const destination = location.state?.from?.pathname || '/account';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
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
      await login({
        email: trimmedEmail,
        password,
        remember_me: rememberMe,
      });
      navigate(destination, { replace: true });
    } catch (err) {
      setSubmitError(
        extractApiErrorMessage(err, 'Invalid email or password.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue exploring your neighbourhood."
      footer={
        <span>
          New to NEARBY?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#202020] hover:text-[#A98750] underline underline-offset-4"
          >
            Create an account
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
            htmlFor="login-email"
            className="block text-xs font-medium text-[#202020] mb-1.5"
          >
            Email address <span className="text-[#A98750]">*</span>
          </label>
          <input
            id="login-email"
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

        <PasswordInput
          id="login-password"
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={fieldErrors.password}
          required
          disabled={submitting}
        />

        <div className="flex items-center justify-between gap-2 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-[#777777] cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={submitting}
              className="h-4 w-4 rounded border-[#E9E8E3] accent-[#202020]"
            />
            <span>Keep me signed in</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-xs font-medium text-[#202020] hover:text-[#A98750] transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={submitting}
          className="w-full mt-2"
        >
          {submitting ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
    </AuthLayout>
  );
}
