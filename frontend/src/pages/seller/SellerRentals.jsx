import { useEffect, useState } from 'react';
import { Package, Plus } from 'lucide-react';
import {
  archiveSellerListing,
  deleteSellerListing,
  fetchSellerRentals,
  pauseSellerListing,
  resumeSellerListing,
  updateSellerListing,
} from '../../services/sellerApi';
import { extractApiErrorMessage } from '../../lib/api';
import { SellerLayout } from '../../components/seller/SellerLayout';
import { ListingManagementCard } from '../../components/seller/ListingManagementCard';
import { SellerEmptyState } from '../../components/seller/SellerEmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Button } from '../../components/ui/Button';

const AVAILABILITY_OPTIONS = [
  'Available',
  'Booked Until Weekend',
  'By Request',
];

export function SellerRentals() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadRentals = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSellerRentals();
      setRentals(data.results || []);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load rental listings.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRentals();
  }, []);

  const handleAction = async (id, fn) => {
    setBusyId(id);
    try {
      await fn(id);
      await loadRentals();
    } finally {
      setBusyId(null);
    }
  };

  const handleAvailabilityChange = async (id, nextAvailability) => {
    setBusyId(id);
    try {
      await updateSellerListing(id, { availability: nextAvailability });
      await loadRentals();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SellerLayout
      title="Rentals Management"
      subtitle="Manage your rental inventory, availability status, deposits, and terms."
      actions={
        <Button to="/seller/listings/new?type=rental" variant="primary" size="md">
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Rental Item
        </Button>
      }
    >
      {loading ? (
        <LoadingState label="Loading your rental items..." />
      ) : error ? (
        <ErrorState
          title="Could not load rentals"
          message={error}
          onRetry={loadRentals}
        />
      ) : rentals.length === 0 ? (
        <SellerEmptyState
          icon={Package}
          title="No rental items yet"
          description="List cameras, tools, appliances, or event gear to share with neighbours."
          ctaLabel="Add Rental Item"
          ctaTo="/seller/listings/new?type=rental"
        />
      ) : (
        <div className="space-y-4">
          {rentals.map((item) => (
            <ListingManagementCard
              key={item.id}
              listing={item}
              busy={busyId === item.id}
              onPause={(id) => handleAction(id, pauseSellerListing)}
              onResume={(id) => handleAction(id, resumeSellerListing)}
              onArchive={(id) => handleAction(id, archiveSellerListing)}
              onDelete={(id) => handleAction(id, deleteSellerListing)}
              extraFooter={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                  <div className="text-[#777777]">
                    {item.deposit
                      ? `Security deposit (separate): ₹${Number(item.deposit).toLocaleString('en-IN')}`
                      : 'No security deposit set'}
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`avail-${item.id}`}
                      className="text-[#777777] font-medium"
                    >
                      Availability:
                    </label>
                    <select
                      id={`avail-${item.id}`}
                      value={item.availability || 'Available'}
                      disabled={busyId === item.id}
                      onChange={(e) =>
                        handleAvailabilityChange(item.id, e.target.value)
                      }
                      className="rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1.5 text-xs text-[#202020] focus:border-[#C5A46D] focus:outline-none cursor-pointer"
                    >
                      {AVAILABILITY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              }
            />
          ))}
        </div>
      )}
    </SellerLayout>
  );
}
