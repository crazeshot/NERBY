import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchSellerProfile } from '../../services/sellerApi';
import { LoadingState } from '../../components/ui/LoadingState';

/**
 * Smart entry route for /become-seller and /sell:
 * - Unauthenticated -> /login (redirecting back to /seller/onboarding after login)
 * - Authenticated & onboarded -> /seller/dashboard
 * - Authenticated & not onboarded -> /seller/onboarding
 */
export function BecomeSellerEntry() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: { pathname: '/seller/onboarding' } },
        replace: true,
      });
      return;
    }

    let active = true;
    async function resolveDestination() {
      try {
        const data = await fetchSellerProfile();
        if (!active) return;
        navigate(
          data.onboarded ? '/seller/dashboard' : '/seller/onboarding',
          { replace: true }
        );
      } catch {
        if (active) navigate('/seller/onboarding', { replace: true });
      }
    }

    resolveDestination();
    return () => {
      active = false;
    };
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-20">
      <LoadingState label="Opening seller portal..." />
    </div>
  );
}
