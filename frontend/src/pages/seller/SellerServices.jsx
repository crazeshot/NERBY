import { useEffect, useState } from 'react';
import { Plus, Wrench } from 'lucide-react';
import {
  archiveSellerListing,
  deleteSellerListing,
  fetchSellerServices,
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

export function SellerServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadServices = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSellerServices();
      setServices(data.results || []);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to load service offerings.')
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleAction = async (id, fn) => {
    setBusyId(id);
    try {
      await fn(id);
      await loadServices();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SellerLayout
      title="Service Management"
      subtitle="Manage your local service offerings, pricing preferences, and service areas."
      actions={
        <Button to="/seller/listings/new?type=service" variant="primary" size="md">
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Service
        </Button>
      }
    >
      {loading ? (
        <LoadingState label="Loading your services..." />
      ) : error ? (
        <ErrorState
          title="Could not load services"
          message={error}
          onRetry={loadServices}
        />
      ) : services.length === 0 ? (
        <SellerEmptyState
          icon={Wrench}
          title="No service offerings yet"
          description="Create a local service listing with fixed, starting, or quotation-based pricing."
          ctaLabel="Add Service"
          ctaTo="/seller/listings/new?type=service"
        />
      ) : (
        <div className="space-y-4">
          {services.map((item) => (
            <ListingManagementCard
              key={item.id}
              listing={item}
              busy={busyId === item.id}
              onPause={(id) => handleAction(id, pauseSellerListing)}
              onResume={(id) => handleAction(id, resumeSellerListing)}
              onArchive={(id) => handleAction(id, archiveSellerListing)}
              onDelete={(id) => handleAction(id, deleteSellerListing)}
              extraFooter={
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#777777]">
                  <span>Service area: {item.location || 'Not set'}</span>
                  {item.availability && (
                    <span>Schedule: {item.availability}</span>
                  )}
                </div>
              }
            />
          ))}
        </div>
      )}
    </SellerLayout>
  );
}
