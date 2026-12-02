import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';

/**
 * Debounced search input for map/location filtering.
 * Uses local state + 350ms debounce to avoid unnecessary API calls on every keystroke.
 */
export function MapSearch({
  value = '',
  onDebouncedChange,
  placeholder = 'Search by locality, city, or listing...',
}) {
  const [localValue, setLocalValue] = useState(value);
  const debouncedValue = useDebounce(localValue, 350);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    onDebouncedChange?.(debouncedValue);
  }, [debouncedValue, onDebouncedChange]);

  return (
    <div className="flex items-center rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-1.5 focus-within:border-[#C5A46D] transition-colors">
      <Search className="w-4 h-4 text-[#777777] shrink-0 mr-2.5" aria-hidden="true" />
      <label htmlFor="map-search-input" className="sr-only">
        {placeholder}
      </label>
      <input
        id="map-search-input"
        type="text"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent py-1.5 text-xs sm:text-sm text-[#202020] placeholder:text-[#777777] focus:outline-none"
      />
      {localValue && (
        <button
          type="button"
          onClick={() => {
            setLocalValue('');
            onDebouncedChange?.('');
          }}
          aria-label="Clear location search"
          className="ml-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
