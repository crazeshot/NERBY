import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createSellerListing } from '../../services/sellerApi';
import { extractApiErrorMessage } from '../../lib/api';
import { SellerLayout } from '../../components/seller/SellerLayout';
import { ListingForm } from '../../components/seller/ListingForm';

export function CreateListing() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const requestedType = searchParams.get('type');
  const initialType = ['sale', 'rental', 'service'].includes(requestedType)
    ? requestedType
    : 'sale';

  const handleCreate = async (formData) => {
    setSubmitting(true);
    setServerError('');
    try {
      await createSellerListing(formData);
      navigate('/seller/listings', { replace: true });
    } catch (err) {
      setServerError(
        extractApiErrorMessage(err, 'Unable to save listing. Please review your fields.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SellerLayout
      title="Add New Listing"
      subtitle="Create a product for sale, an item to rent, or a local service offering."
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
      {({ profile }) => (
        <ListingForm
          initialData={{ listing_type: initialType }}
          defaultLocation={profile?.location || ''}
          defaultProfile={profile}
          submitting={submitting}
          serverError={serverError}
          onSubmitListing={handleCreate}
        />
      )}
    </SellerLayout>
  );
}
