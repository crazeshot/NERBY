import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  archiveSellerListing,
  deleteSellerListing,
  fetchSellerListings,
  pauseSellerListing,
  resumeSellerListing,
} from '../../services/sellerApi';
import { extractApiErrorMessage } from '../../lib/api';
import { SellerLayout } from '../../components/seller/SellerLayout';
import { ListingManagementCard } from '../../components/seller/ListingManagementCard';
import { SellerEmptyState } from '../../components/seller/SellerEmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Button } from '../../components/ui/Button';

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'draft', label: 'Draft' },
  { id: 'paused', label: 'Paused' },
  { id: 'archived', label: 'Archived' },
];

export function SellerListings() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadListings = async (status = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSellerListings({ status });
      setListings(data.results || []);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load your listings.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings(statusFilter);
  }, [statusFilter]);

  const handleAction = async (id, fn) => {
    setBusyId(id);
    setActionError('');
    try {
      await fn(id);
      await loadListings(statusFilter);
    } catch (err) {
      setActionError(
        extractApiErrorMessage(err, 'Could not complete that action.')
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SellerLayout
      title="My Listings"
      subtitle="Manage your published products, rentals, services, and saved drafts."
      actions={
        <Button to="/seller/listings/new" variant="primary" size="md">
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add New Listing
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Status filter bar */}
        <div
          role="tablist"
          aria-label="Filter listings by status"
          className="flex flex-wrap gap-2"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#202020] bg-[#202020] text-[#FFFFFF]'
                    : 'border-[#E9E8E3] bg-[#FFFFFF] text-[#777777] hover:border-[#C5A46D] hover:text-[#202020]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {actionError && (
          <ErrorState
            title="Action failed"
            message={actionError}
            onRetry={() => setActionError('')}
            retryLabel="Dismiss"
          />
        )}

        {loading ? (
          <LoadingState label="Loading your listings..." />
        ) : error ? (
          <ErrorState
            title="Could not load listings"
            message={error}
            onRetry={() => loadListings(statusFilter)}
          />
        ) : listings.length === 0 ? (
          <SellerEmptyState
            title={
              statusFilter === 'all'
                ? 'No listings created yet'
                : `No ${statusFilter} listings`
            }
            description={
              statusFilter === 'all'
                ? 'Create your first product, rental item, or local service to get started.'
                : 'Try switching status filters or add a new listing.'
            }
            ctaLabel="Add New Listing"
            ctaTo="/seller/listings/new"
          />
        ) : (
          <div className="space-y-4">
            {listings.map((item) => (
              <ListingManagementCard
                key={item.id}
                listing={item}
                busy={busyId === item.id}
                onPause={(id) => handleAction(id, pauseSellerListing)}
                onResume={(id) => handleAction(id, resumeSellerListing)}
                onArchive={(id) => handleAction(id, archiveSellerListing)}
                onDelete={(id) => handleAction(id, deleteSellerListing)}
              />
            ))}
          </div>
        )}
      </div>
    </SellerLayout>
  );
}
