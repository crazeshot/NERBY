import { useMemo, useState } from 'react';
import { GoogleMap } from './GoogleMap';
import { MapMarker, UserLocationMarker } from './MapMarker';
import { ListingMapPreview } from './ListingMapPreview';

/**
 * Lazy-loaded interactive map panel for Explore.
 * Renders markers strictly for backend listings that have real approximate coordinates.
 */
export function ExploreMapPanel({ listings = [], userCoordinates = null }) {
  const [selectedListing, setSelectedListing] = useState(null);

  const mappableListings = useMemo(
    () =>
      listings.filter(
        (item) =>
          item.approximate_latitude !== null &&
          item.approximate_latitude !== undefined &&
          item.approximate_longitude !== null &&
          item.approximate_longitude !== undefined
      ),
    [listings]
  );

  const fitPoints = useMemo(() => {
    const pts = mappableListings.map((item) => ({
      lat: Number(item.approximate_latitude),
      lng: Number(item.approximate_longitude),
    }));
    if (userCoordinates) {
      pts.push({
        lat: Number(userCoordinates.lat),
        lng: Number(userCoordinates.lng),
      });
    }
    return pts;
  }, [mappableListings, userCoordinates]);

  const mapCenter = userCoordinates
    ? { lat: Number(userCoordinates.lat), lng: Number(userCoordinates.lng) }
    : fitPoints[0] || undefined;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#777777]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#202020]" />
            Buy &amp; Sell
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C5A46D]" />
            Rent &amp; Share
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2F5D50]" />
            Local Services
          </span>
        </div>
        <span>
          Showing {mappableListings.length} mapped{' '}
          {mappableListings.length === 1 ? 'listing' : 'listings'} (approximate
          locations)
        </span>
      </div>

      <div className="relative">
        <GoogleMap
          center={mapCenter}
          fitPoints={fitPoints}
          onMapClick={() => setSelectedListing(null)}
          className="h-[460px] sm:h-[520px] w-full"
        >
          <UserLocationMarker coordinates={userCoordinates} />
          {mappableListings.map((listing) => (
            <MapMarker
              key={listing.id}
              listing={listing}
              isSelected={selectedListing?.id === listing.id}
              onClick={setSelectedListing}
            />
          ))}
        </GoogleMap>

        {selectedListing && (
          <div className="mt-4 sm:mt-0 sm:absolute sm:bottom-4 sm:left-4 sm:z-20">
            <ListingMapPreview
              listing={selectedListing}
              onClose={() => setSelectedListing(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default ExploreMapPanel;
