import { useEffect, useState } from 'react';
import { IndianRupee } from 'lucide-react';
import { fetchSellerEarnings } from '../../services/sellerApi';
import { formatINR } from '../../lib/listingService';
import { SellerLayout } from '../../components/seller/SellerLayout';
import { SellerStatCard } from '../../components/seller/SellerStatCard';
import { SellerEmptyState } from '../../components/seller/SellerEmptyState';
import { LoadingState } from '../../components/ui/LoadingState';

export function SellerEarnings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetchSellerEarnings();
        if (active) setData(res);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <SellerLayout
      title="Earnings"
      subtitle="Summary of completed payouts and transaction history."
    >
      {loading ? (
        <LoadingState label="Loading earnings summary..." />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 max-w-2xl">
            <SellerStatCard
              label="Total Earnings"
              value={formatINR(data?.earnings ?? 0)}
              icon={IndianRupee}
              note="Security deposits are never counted as revenue."
            />
          </div>

          <SellerEmptyState
            icon={IndianRupee}
            title="No earnings recorded yet"
            description={
              data?.message ||
              'Earnings and payout tracking will be available in a future update once transactions are enabled.'
            }
            ctaLabel="Return to Overview"
            ctaTo="/seller/dashboard"
          />
        </div>
      )}
    </SellerLayout>
  );
}
