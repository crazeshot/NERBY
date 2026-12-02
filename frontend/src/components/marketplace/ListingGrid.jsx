import { ListingCard } from './ListingCard';
import { EmptyState } from './EmptyState';

export function ListingGrid({
  listings,
  favourites,
  onToggleFavourite,
  onSelectListing,
  onClearFilters,
}) {
  if (!listings.length) {
    return (
      <EmptyState
        title="No listings found"
        description="Try changing your search or removing some filters."
        onClearFilters={onClearFilters}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {listings.map((listing) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          isFavourite={favourites.includes(listing.id)}
          onToggleFavourite={onToggleFavourite}
          onSelect={onSelectListing}
        />
      ))}
    </div>
  );
}
