import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import {
  deleteListingImage,
  fetchSellerListingDetail,
  updateSellerListing,
} from '../../services/sellerApi';
import { extractApiErrorMessage } from '../../lib/api';
import { SellerLayout } from '../../components/seller/SellerLayout';
import { ListingForm } from '../../components/seller/ListingForm';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';

export function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const loadDetail = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchSellerListingDetail(id);
      setListing(data);
    } catch (err) {
      setLoadError(
        extractApiErrorMessage(err, 'Listing could not be loaded or you do not have access.')
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleUpdate = async (formData) => {
    setSubmitting(true);
    setServerError('');
    try {
      await updateSellerListing(id, formData);
      navigate('/seller/listings', { replace: true });
    } catch (err) {
      setServerError(
        extractApiErrorMessage(err, 'Unable to update listing.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    await deleteListingImage(id, imageId);
  };

  return (
    <SellerLayout
      title={listing ? `Edit: ${listing.title}` : 'Edit Listing'}
      subtitle="Update listing details, pricing, images, or publish status."
      actions={
        <Link
          to="/seller/listings"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777777] hover:text-[#202020]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to My Listings
        </Link>
      }
    >
      {loading ? (
        <LoadingState label="Loading listing..." />
      ) : loadError ? (
        <ErrorState
          title="Could not load listing"
          message={loadError}
          onRetry={loadDetail}
        />
      ) : (
        <ListingForm
          initialData={listing}
          submitting={submitting}
          serverError={serverError}
          onSubmitListing={handleUpdate}
          onDeleteExistingImage={handleDeleteImage}
        />
      )}
    </SellerLayout>
  );
}
