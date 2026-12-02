import { useEffect, useRef, useState } from 'react';
import { ChevronDown, MapPin, Search, X } from 'lucide-react';
import { useLocationContext } from '../../context/LocationContext';
import { LocationPermission } from '../map/LocationPermission';
import { MapViewToggle } from '../map/MapViewToggle';

export function MarketplaceHeader({
  searchQuery,
  onSearchChange,
  viewMode = 'list',
  onViewModeChange,
  userCoordinates,
  onCoordinatesChange,
}) {
  const [locationOpen, setLocationOpen] = useState(false);
  const locationRef = useRef(null);
  const {
    selectedLocation,
    setSelectedLocation,
    clearLocation,
    options,
  } = useLocationContext();

  useEffect(() => {
    function handleOutsideClick(event) {
      if (locationRef.current && !locationRef.current.contains(event.target)) {
        setLocationOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const locationDisplay = userCoordinates
    ? `GPS (${userCoordinates.lat.toFixed(2)}, ${userCoordinates.lng.toFixed(2)})`
    : selectedLocation || 'Select your area';

  const handleSubmit = (event) => {
    event.preventDefault();
  };

  return (
    <section className="border-b border-[#E9E8E3] bg-[#FFFFFF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
              NEARBY Marketplace
            </p>
            <h1 className="mt-2.5 text-3xl sm:text-4xl font-semibold tracking-tight text-[#202020]">
              Explore your neighbourhood
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#777777] leading-relaxed">
              Discover products, rentals, and services available around you.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-end">
            {/* Location Placeholder Display & Selector */}
            <div className="relative" ref={locationRef}>
              <button
                type="button"
                onClick={() => setLocationOpen((prev) => !prev)}
                aria-expanded={locationOpen}
                aria-haspopup="listbox"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#202020] hover:border-[#C5A46D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
              >
                <MapPin
                  className="w-4 h-4 text-[#C5A46D] shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[#777777] font-normal">Location:</span>
                <span className="truncate max-w-[165px]">
                  {locationDisplay}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#777777] transition-transform duration-150 ${
                    locationOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {locationOpen && (
                <div
                  role="listbox"
                  aria-label="Select neighbourhood area"
                  className="absolute left-0 lg:left-auto lg:right-0 z-30 mt-2 w-72 rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-2.5 shadow-[0_12px_32px_rgba(32,32,32,0.08)] space-y-2"
                >
                  <div className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-[#777777]">
                    Choose Location
                  </div>

                  <div className="px-2 pb-2 border-b border-[#E9E8E3]">
                    <LocationPermission
                      coordinates={userCoordinates}
                      onLocationGranted={(coords) => {
                        onCoordinatesChange?.(coords);
                        setLocationOpen(false);
                      }}
                      onClearLocation={() => onCoordinatesChange?.(null)}
                    />
                  </div>

                  <div className="space-y-0.5">
                    <button
                      type="button"
                      role="option"
                      aria-selected={!selectedLocation && !userCoordinates}
                      onClick={() => {
                        clearLocation();
                        onCoordinatesChange?.(null);
                        setLocationOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                        !selectedLocation && !userCoordinates
                          ? 'bg-[#F8F8F6] font-semibold text-[#202020]'
                          : 'text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020]'
                      }`}
                    >
                      <span>Select your area (Default)</span>
                      {!selectedLocation && !userCoordinates && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
                      )}
                    </button>

                    {options.map((opt) => {
                      const isSelected = selectedLocation === opt.label;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSelectedLocation(opt.label);
                            setLocationOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#F8F8F6] font-semibold text-[#202020]'
                              : 'text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020]'
                          }`}
                        >
                          <span className="truncate">{opt.label}</span>
                          {isSelected && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {onViewModeChange && (
              <MapViewToggle
                viewMode={viewMode}
                onChange={onViewModeChange}
              />
            )}
          </div>
        </div>

        {/* Search Bar + Geolocation shortcut */}
        <div className="mt-7 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form
            onSubmit={handleSubmit}
            role="search"
            aria-label="Search marketplace listings"
            className="flex-1 max-w-3xl"
          >
            <div className="flex items-center rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-1.5 focus-within:border-[#C5A46D] focus-within:bg-[#FFFFFF] transition-colors">
              <Search
                className="w-4 h-4 text-[#777777] shrink-0 mr-3"
                aria-hidden="true"
              />
              <label htmlFor="explore-search-input" className="sr-only">
                Search for anything nearby
              </label>
              <input
                id="explore-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search for anything nearby..."
                className="w-full bg-transparent py-2.5 text-sm sm:text-base text-[#202020] placeholder:text-[#777777] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="ml-2 inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#777777] hover:bg-[#E9E8E3]/60 hover:text-[#202020] transition-colors cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </form>

          {onCoordinatesChange && (
            <LocationPermission
              coordinates={userCoordinates}
              onLocationGranted={onCoordinatesChange}
              onClearLocation={() => onCoordinatesChange(null)}
            />
          )}
        </div>
      </div>
    </section>
  );
}
