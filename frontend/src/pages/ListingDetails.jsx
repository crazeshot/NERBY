import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getListingById, getRelatedListings } from '../lib/listingService';
import { fetchPublicListingById } from '../services/marketplaceApi';
import { useFavourites } from '../context/FavouritesContext';
import { ListingBreadcrumbs } from '../components/listing/ListingBreadcrumbs';
import { ProductDetails } from '../components/listing/ProductDetails';
import { RentalDetails } from '../components/listing/RentalDetails';
import { ServiceDetails } from '../components/listing/ServiceDetails';
import { RelatedListings } from '../components/listing/RelatedListings';
import { ListingNotFound } from '../components/listing/ListingNotFound';
import { LoadingState } from '../components/ui/LoadingState';

function normalizeBackendListing(raw) {
  if (!raw) return null;
  const images = Array.isArray(raw.images)
    ? raw.images.map((img) => img.image).filter(Boolean)
    : [];

  return {
    ...raw,
    type: raw.listing_type,
    price: raw.price !== null && raw.price !== undefined ? Number(raw.price) : null,
    deposit:
      raw.deposit !== null && raw.deposit !== undefined
        ? Number(raw.deposit)
        : null,
    priceUnit:
      raw.listing_type === 'service' && raw.pricing_type === 'starting'
        ? 'starting'
        : raw.price_unit,
    location: raw.public_location || raw.location,
    seller: raw.seller_display_name,
    provider: raw.seller_display_name,
    rentalTerms: raw.rental_terms ? [raw.rental_terms] : [],
    images,
    image: images[0] || '',
  };
}

export function ListingDetails() {
  const { id } = useParams();
  const sampleMatch = getListingById(id);
  const { isFavourite, toggleFavourite } = useFavourites();

  const [backendListing, setBackendListing] = useState(null);
  const [loading, setLoading] = useState(!sampleMatch && /^\d+$/.test(id || ''));

  useEffect(() => {
    if (sampleMatch || !/^\d+$/.test(id || '')) {
      setBackendListing(null);
      setLoading(false);
      return;
    }

    let active = true;
    async function loadFromApi() {
      setLoading(true);
      try {
        const data = await fetchPublicListingById(id);
        if (active) setBackendListing(normalizeBackendListing(data));
      } catch {
        if (active) setBackendListing(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFromApi();
    return () => {
      active = false;
    };
  }, [id, sampleMatch]);

  const listing = sampleMatch || backendListing;

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <LoadingState label="Loading listing details..." />
      </div>
    );
  }

  if (!listing) {
    return <ListingNotFound listingId={id} />;
  }

  const relatedListings = sampleMatch ? getRelatedListings(sampleMatch, 4) : [];
  const favourited = isFavourite(listing.id);
  const handleToggleFavourite = () => toggleFavourite(listing.id);

  return (
    <div className="bg-[#F8F8F6] min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <ListingBreadcrumbs listing={listing} />

        {listing.type === 'sale' && (
          <ProductDetails
            listing={listing}
            isFavourite={favourited}
            onToggleFavourite={handleToggleFavourite}
          />
        )}

        {listing.type === 'rental' && (
          <RentalDetails
            listing={listing}
            isFavourite={favourited}
            onToggleFavourite={handleToggleFavourite}
          />
        )}

        {listing.type === 'service' && (
          <ServiceDetails
            listing={listing}
            isFavourite={favourited}
            onToggleFavourite={handleToggleFavourite}
          />
        )}

        <RelatedListings listings={relatedListings} />
      </div>
    </div>
  );
}
