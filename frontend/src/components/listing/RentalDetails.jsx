import { MapPin, Tag } from 'lucide-react';
import { ListingGallery } from './ListingGallery';
import { RentalCalculator } from './RentalCalculator';
import { SellerInfoCard } from './SellerInfoCard';

export function RentalDetails({ listing, isFavourite, onToggleFavourite }) {
  const images = listing.images?.length
    ? listing.images
    : listing.image
    ? [listing.image]
    : [];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Left column: Gallery + Title/Description + Rental Terms + Location */}
      <div className="lg:col-span-7 space-y-6">
        <ListingGallery
          images={images}
          title={listing.title}
          category={listing.category}
        />

        {/* Overview Card */}
        <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-xs font-medium text-[#202020]">
              <Tag className="w-3 h-3 text-[#A98750]" aria-hidden="true" />
              {listing.category}
            </span>
            {listing.availability && (
              <span
                className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                  listing.availability === 'Available'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-[#E9E8E3] bg-[#F8F8F6] text-[#777777]'
                }`}
              >
                {listing.availability}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020]">
            {listing.title}
          </h1>

          <p className="text-sm sm:text-base text-[#777777] leading-relaxed">
            {listing.description}
          </p>
        </section>

        {/* Rental terms (only when provided in sample data) */}
        {Array.isArray(listing.rentalTerms) &&
          listing.rentalTerms.length > 0 && (
            <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
              <h2 className="text-base font-semibold text-[#202020]">
                Rental Terms
              </h2>
              <ul className="mt-3 space-y-2.5">
                {listing.rentalTerms.map((term) => (
                  <li
                    key={term}
                    className="flex items-start gap-2.5 text-sm text-[#777777] leading-relaxed"
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-[#C5A46D] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

        {/* Location */}
        <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
          <h2 className="text-base font-semibold text-[#202020]">
            Pickup Location
          </h2>
          <div className="mt-3 flex items-center gap-2.5 text-sm text-[#202020]">
            <MapPin
              className="w-4 h-4 text-[#C5A46D] shrink-0"
              aria-hidden="true"
            />
            <span>{listing.location}</span>
          </div>
        </section>
      </div>

      {/* Right column: Rental Calculator Panel + Owner Info Card */}
      <div className="lg:col-span-5 space-y-6">
        <RentalCalculator
          listing={listing}
          isFavourite={isFavourite}
          onToggleFavourite={onToggleFavourite}
        />

        <SellerInfoCard
          name={listing.seller}
          avatarUrl={listing.sellerAvatar}
          sellerType={listing.sellerType}
          location={listing.location}
          rating={listing.rating}
          heading="Owner Information"
        />
      </div>
    </div>
  );
}
