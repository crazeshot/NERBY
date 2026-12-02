import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SAMPLE_LISTINGS } from '../data/listings';
import {
  MARKETPLACE_MODES,
  MODE_CATEGORIES,
} from '../data/marketplaceConfig';
import { filterAndSortListings } from '../lib/listingFilters';
import { useFavourites } from '../context/FavouritesContext';
import { useDebounce } from '../hooks/useDebounce';
import { fetchPublicListings } from '../services/marketplaceApi';
import { MarketplaceHeader } from '../components/marketplace/MarketplaceHeader';
import { MarketplaceTabs } from '../components/marketplace/MarketplaceTabs';
import { CategoryFilters } from '../components/marketplace/CategoryFilters';
import { FilterToolbar } from '../components/marketplace/FilterToolbar';
import { ListingGrid } from '../components/marketplace/ListingGrid';
import { LoadingState } from '../components/ui/LoadingState';

const LazyExploreMapPanel = lazy(() =>
  import('../components/map/ExploreMapPanel')
);

const VALID_MODES = new Set(['sale', 'rental', 'service']);

function matchesPriceRange(price, priceRange) {
  if (price === null || price === undefined) return priceRange === 'all';
  const num = Number(price);
  switch (priceRange) {
    case 'under_500':
      return num < 500;
    case '500_2000':
      return num >= 500 && num <= 2000;
    case '2000_10000':
      return num > 2000 && num <= 10000;
    case 'above_10000':
      return num > 10000;
    default:
      return true;
  }
}

export function Explore({ initialViewMode = 'list' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { favourites, toggleFavourite } = useFavourites();

  const rawType = searchParams.get('type');
  const activeMode = VALID_MODES.has(rawType) ? rawType : 'sale';
  const urlQuery = searchParams.get('q') || '';

  const [viewMode, setViewMode] = useState(initialViewMode);
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const debouncedQuery = useDebounce(searchQuery, 300);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('recommended');
  const [priceRange, setPriceRange] = useState('all');
  const [condition, setCondition] = useState('All');
  const [availability, setAvailability] = useState('All');
  const [minRating, setMinRating] = useState('All');

  const [userCoordinates, setUserCoordinates] = useState(null);
  const [radiusKm, setRadiusKm] = useState(null);

  const [backendListings, setBackendListings] = useState([]);
  const [backendLoading, setBackendLoading] = useState(false);

  useEffect(() => {
    setViewMode(initialViewMode);
  }, [initialViewMode]);

  useEffect(() => {
    setSearchQuery(urlQuery);
  }, [urlQuery]);

  // Reset mode-specific filters whenever the marketplace mode changes
  useEffect(() => {
    setSelectedCategory('All');
    setCondition('All');
    setAvailability('All');
    setMinRating('All');
  }, [activeMode]);

  // Fetch live published listings from Django backend with nearby radius filtering
  useEffect(() => {
    let active = true;
    async function loadBackendListings() {
      setBackendLoading(true);
      try {
        const backendSort =
          sortBy === 'distance' && userCoordinates
            ? 'distance'
            : sortBy === 'price_asc' || sortBy === 'price_desc'
            ? sortBy
            : 'recent';

        const data = await fetchPublicListings({
          listingType: activeMode,
          category: selectedCategory,
          q: debouncedQuery,
          lat: userCoordinates?.lat,
          lng: userCoordinates?.lng,
          radiusKm,
          sort: backendSort,
        });
        if (!active) return;
        setBackendListings(data.results || []);
      } catch {
        if (active) setBackendListings([]);
      } finally {
        if (active) setBackendLoading(false);
      }
    }
    loadBackendListings();
    return () => {
      active = false;
    };
  }, [
    activeMode,
    selectedCategory,
    debouncedQuery,
    userCoordinates,
    radiusKm,
    sortBy,
  ]);

  const filteredBackendListings = useMemo(() => {
    return backendListings.filter((item) => {
      if (!matchesPriceRange(item.price, priceRange)) return false;
      if (activeMode === 'sale' && condition !== 'All') {
        if (item.condition !== condition) return false;
      }
      if (activeMode === 'rental' && availability !== 'All') {
        if (item.availability !== availability) return false;
      }
      return true;
    });
  }, [backendListings, priceRange, activeMode, condition, availability]);

  const filteredSampleListings = useMemo(() => {
    if (radiusKm || userCoordinates) {
      // Never fabricate GPS distances for static sample records when filtering by radius
      return [];
    }
    return filterAndSortListings(SAMPLE_LISTINGS, {
      activeMode,
      searchQuery,
      selectedCategory,
      priceRange,
      condition,
      availability,
      minRating,
      sortBy: sortBy === 'distance' ? 'recommended' : sortBy,
    });
  }, [
    activeMode,
    searchQuery,
    selectedCategory,
    priceRange,
    condition,
    availability,
    minRating,
    sortBy,
    radiusKm,
    userCoordinates,
  ]);

  const modesWithCounts = useMemo(() => {
    return MARKETPLACE_MODES.map((mode) => ({
      ...mode,
      count: SAMPLE_LISTINGS.filter((item) => item.type === mode.id).length,
    }));
  }, []);

  const categories = MODE_CATEGORIES[activeMode] || MODE_CATEGORIES.sale;

  const handleModeChange = (nextMode) => {
    if (!VALID_MODES.has(nextMode)) return;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('type', nextMode);
    setSearchParams(nextParams);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) {
      nextParams.set('q', value);
    } else {
      nextParams.delete('q');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleViewModeChange = (nextView) => {
    setViewMode(nextView);
    const qs = searchParams.toString();
    const targetPath = nextView === 'map' ? '/explore/map' : '/explore';
    navigate(qs ? `${targetPath}?${qs}` : targetPath);
  };

  const handleCoordinatesChange = (coords) => {
    setUserCoordinates(coords);
    if (!coords) {
      setRadiusKm(null);
      if (sortBy === 'distance') setSortBy('recommended');
    } else if (!radiusKm) {
      setRadiusKm(10);
      setSortBy('distance');
    }
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'All' ||
    priceRange !== 'all' ||
    sortBy !== 'recommended' ||
    Boolean(radiusKm) ||
    Boolean(userCoordinates) ||
    (activeMode === 'sale' && condition !== 'All') ||
    (activeMode === 'rental' && availability !== 'All') ||
    (activeMode === 'service' && minRating !== 'All');

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('recommended');
    setPriceRange('all');
    setCondition('All');
    setAvailability('All');
    setMinRating('All');
    setUserCoordinates(null);
    setRadiusKm(null);

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('q');
    setSearchParams(nextParams, { replace: true });
  };

  const totalCount =
    filteredBackendListings.length + filteredSampleListings.length;

  return (
    <div className="bg-[#F8F8F6] min-h-screen">
      <MarketplaceHeader
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
        userCoordinates={userCoordinates}
        onCoordinatesChange={handleCoordinatesChange}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <MarketplaceTabs
          modes={modesWithCounts}
          activeMode={activeMode}
          onSelectMode={handleModeChange}
        />

        <CategoryFilters
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <FilterToolbar
          activeMode={activeMode}
          sortBy={sortBy}
          onSortChange={setSortBy}
          priceRange={priceRange}
          onPriceRangeChange={setPriceRange}
          condition={condition}
          onConditionChange={setCondition}
          availability={availability}
          onAvailabilityChange={setAvailability}
          minRating={minRating}
          onMinRatingChange={setMinRating}
          hasCoordinates={Boolean(userCoordinates)}
          radiusKm={radiusKm}
          onRadiusChange={setRadiusKm}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          resultCount={totalCount}
        />

        {viewMode === 'map' ? (
          <Suspense fallback={<LoadingState label="Loading Google Map..." />}>
            <LazyExploreMapPanel
              listings={filteredBackendListings}
              userCoordinates={userCoordinates}
            />
          </Suspense>
        ) : backendLoading && filteredSampleListings.length === 0 ? (
          <LoadingState label="Searching nearby listings..." />
        ) : (
          <div className="space-y-10">
            {filteredBackendListings.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#202020]">
                    Published Nearby Listings ({filteredBackendListings.length})
                  </h2>
                </div>
                <ListingGrid
                  listings={filteredBackendListings}
                  favourites={favourites}
                  onToggleFavourite={toggleFavourite}
                  onSelectListing={(listing) =>
                    navigate(`/listing/${listing.id}`)
                  }
                  onClearFilters={handleClearFilters}
                />
              </section>
            )}

            {filteredBackendListings.length === 0 &&
            filteredSampleListings.length === 0 ? (
              <ListingGrid
                listings={[]}
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                onSelectListing={(listing) =>
                  navigate(`/listing/${listing.id}`)
                }
                onClearFilters={handleClearFilters}
              />
            ) : (
              filteredSampleListings.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-[#777777]">
                      Sample Demonstration Listings
                    </h2>
                  </div>
                  <ListingGrid
                    listings={filteredSampleListings}
                    favourites={favourites}
                    onToggleFavourite={toggleFavourite}
                    onSelectListing={(listing) =>
                      navigate(`/listing/${listing.id}`)
                    }
                    onClearFilters={handleClearFilters}
                  />
                </section>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
