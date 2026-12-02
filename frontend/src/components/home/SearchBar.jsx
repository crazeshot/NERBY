import { useEffect, useRef, useState } from 'react';
import { ChevronDown, MapPin, Search } from 'lucide-react';
import { Button } from '../ui/Button';
import { useLocationContext } from '../../context/LocationContext';

export function SearchBar({
  value,
  onChange,
  onSubmit,
  inputRef,
  placeholder = 'Search for products, rentals or services...',
}) {
  const [locationOpen, setLocationOpen] = useState(false);
  const dropdownRef = useRef(null);
  const {
    selectedLocation,
    displayLocation,
    setSelectedLocation,
    clearLocation,
    options,
  } = useLocationContext();

  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setLocationOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleFormSubmit = (event) => {
    event.preventDefault();
    onSubmit?.(value);
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      role="search"
      aria-label="Search nearby products, rentals, and services"
      className="relative flex flex-col sm:flex-row sm:items-center gap-2 rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-2 shadow-[0_2px_12px_rgba(32,32,32,0.04)] focus-within:border-[#C5A46D] transition-colors duration-150"
    >
      {/* Search text input */}
      <div className="flex flex-1 items-center min-w-0 px-2.5">
        <Search
          className="w-4 h-4 text-[#777777] shrink-0 mr-2.5"
          aria-hidden="true"
        />
        <label htmlFor="hero-search-input" className="sr-only">
          {placeholder}
        </label>
        <input
          ref={inputRef}
          id="hero-search-input"
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent py-2.5 text-sm sm:text-base text-[#202020] placeholder:text-[#777777] focus:outline-none"
        />
      </div>

      {/* Divider on larger screens */}
      <div
        className="hidden sm:block h-7 w-px bg-[#E9E8E3] shrink-0"
        aria-hidden="true"
      />

      {/* Location selector + Search CTA */}
      <div className="flex items-center justify-between sm:justify-end gap-2">
        <div className="relative flex-1 sm:flex-initial" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setLocationOpen((prev) => !prev)}
            aria-expanded={locationOpen}
            aria-haspopup="listbox"
            className="flex w-full sm:w-auto items-center justify-between sm:justify-start gap-2 rounded-lg px-3 py-2.5 text-xs sm:text-sm font-medium text-[#202020] hover:bg-[#F8F8F6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <MapPin
                className="w-3.5 h-3.5 text-[#C5A46D] shrink-0"
                aria-hidden="true"
              />
              <span className="truncate max-w-[140px]">{displayLocation}</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#777777] shrink-0 transition-transform duration-150 ${
                locationOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {locationOpen && (
            <div
              role="listbox"
              aria-label="Location placeholder options"
              className="absolute left-0 sm:left-auto sm:right-0 z-30 mt-2 w-64 rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-2 shadow-[0_12px_32px_rgba(32,32,32,0.08)]"
            >
              <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#777777]">
                Location Placeholder
              </div>
              <p className="px-2.5 pb-2 text-[11px] text-[#777777] leading-snug border-b border-[#E9E8E3]">
                Live location &amp; radius filtering will arrive in a later phase.
              </p>

              <div className="mt-1.5 space-y-0.5">
                <button
                  type="button"
                  role="option"
                  aria-selected={!selectedLocation}
                  onClick={() => {
                    clearLocation();
                    setLocationOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    !selectedLocation
                      ? 'bg-[#F8F8F6] font-semibold text-[#202020]'
                      : 'text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020]'
                  }`}
                >
                  <span>Select location (Default)</span>
                  {!selectedLocation && (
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

        <Button
          type="submit"
          variant="primary"
          size="md"
          className="px-5 py-2.5 sm:py-3 rounded-lg shrink-0"
        >
          Search
        </Button>
      </div>
    </form>
  );
}
