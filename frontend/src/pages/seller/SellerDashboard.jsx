import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  FileEdit,
  IndianRupee,
  Layers,
  MessageSquare,
  Package,
  Plus,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { fetchSellerDashboard } from '../../services/sellerApi';
import { formatINR } from '../../lib/listingService';
import { SellerLayout } from '../../components/seller/SellerLayout';
import { SellerStatCard } from '../../components/seller/SellerStatCard';
import { SellerEmptyState } from '../../components/seller/SellerEmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Button } from '../../components/ui/Button';

export function SellerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSellerDashboard();
      setDashboard(data);
    } catch (err) {
      setError(
        err?.response?.data?.detail || 'Unable to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <SellerLayout
      title={dashboard ? `Welcome, ${dashboard.seller_name}` : 'Seller Overview'}
      subtitle="Manage your listings, rentals, services, and neighbourhood profile."
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <Button to="/messages" variant="secondary" size="md">
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            Messages
          </Button>
          <Button to="/seller/listings/new" variant="primary" size="md">
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add New Listing
          </Button>
        </div>
      }
    >
      {loading ? (
        <LoadingState label="Loading dashboard statistics..." />
      ) : error ? (
        <ErrorState
          title="Could not load dashboard"
          message={error}
          onRetry={loadDashboard}
        />
      ) : (
        <div className="space-y-8">
          {/* Overview Stat Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <SellerStatCard
              label="Active Listings"
              value={dashboard.stats.active_listings}
              icon={Layers}
            />
            <SellerStatCard
              label="Draft Listings"
              value={dashboard.stats.draft_listings}
              icon={FileEdit}
            />
            <SellerStatCard
              label="Total Orders"
              value={dashboard.stats.total_orders}
              icon={ShoppingBag}
              note="Product purchases"
            />
            <SellerStatCard
              label="Total Bookings"
              value={dashboard.stats.total_bookings}
              icon={CalendarCheck}
              note="Rentals & services"
            />
            <SellerStatCard
              label="Paid Earnings"
              value={formatINR(dashboard.stats.earnings)}
              icon={IndianRupee}
              note="Payments not integrated yet"
            />
          </div>

          {/* Quick Actions & Profile Completion */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="lg:col-span-8 rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#202020]">
                Quick Actions
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Link
                  to="/seller/listings/new?type=sale"
                  className="flex items-center gap-3 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 hover:border-[#C5A46D] transition-colors"
                >
                  <ShoppingBag className="w-4 h-4 text-[#A98750] shrink-0" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#202020]">
                    Add Product
                  </span>
                </Link>
                <Link
                  to="/seller/listings/new?type=rental"
                  className="flex items-center gap-3 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 hover:border-[#C5A46D] transition-colors"
                >
                  <Package className="w-4 h-4 text-[#A98750] shrink-0" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#202020]">
                    Add Rental Item
                  </span>
                </Link>
                <Link
                  to="/seller/listings/new?type=service"
                  className="flex items-center gap-3 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 hover:border-[#C5A46D] transition-colors"
                >
                  <Wrench className="w-4 h-4 text-[#A98750] shrink-0" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#202020]">
                    Add Service
                  </span>
                </Link>
              </div>
            </section>

            <section className="lg:col-span-4 rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#202020]">
                  Profile Completion
                </h2>
                <span className="text-sm font-semibold text-[#A98750]">
                  {dashboard.profile_completion}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#F8F8F6] border border-[#E9E8E3]">
                <div
                  className="h-full bg-[#C5A46D] transition-all duration-300"
                  style={{ width: `${dashboard.profile_completion}%` }}
                />
              </div>
              <p className="text-xs text-[#777777]">
                Complete your description, location, and contact preferences in{' '}
                <Link
                  to="/seller/settings"
                  className="font-medium text-[#202020] underline underline-offset-4"
                >
                  Profile &amp; Settings
                </Link>
                .
              </p>
            </section>
          </div>

          {/* Recent Listings & Recent Activity */}
          {dashboard.recent_listings.length === 0 ? (
            <SellerEmptyState
              title="No listings yet"
              description="Create your first product, rental item, or local service listing to start organizing your offerings."
              ctaLabel="Create Your First Listing"
              ctaTo="/seller/listings/new"
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="lg:col-span-7 rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#202020]">
                    Recent Listings
                  </h2>
                  <Link
                    to="/seller/listings"
                    className="text-xs font-medium text-[#202020] hover:text-[#A98750]"
                  >
                    View all &rarr;
                  </Link>
                </div>

                <ul className="divide-y divide-[#E9E8E3]">
                  {dashboard.recent_listings.map((item) => (
                    <li
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/seller/listings/${item.id}/edit`}
                          className="text-sm font-medium text-[#202020] hover:text-[#A98750] truncate block"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-[#777777]">
                          {item.listing_type} · {item.category || 'Uncategorized'}
                        </p>
                      </div>
                      <span className="rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-[11px] font-medium capitalize text-[#202020] shrink-0">
                        {item.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="lg:col-span-5 rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#202020]">
                  Recent Activity
                </h2>
                <ul className="space-y-3">
                  {dashboard.recent_activity.map((act) => (
                    <li
                      key={act.id}
                      className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-3.5 text-xs"
                    >
                      <p className="font-medium text-[#202020]">{act.title}</p>
                      <p className="mt-0.5 text-[#777777] capitalize">
                        {act.action} ·{' '}
                        {new Date(act.timestamp).toLocaleDateString('en-IN')}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}
        </div>
      )}
    </SellerLayout>
  );
}
