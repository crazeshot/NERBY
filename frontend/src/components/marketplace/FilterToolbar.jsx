import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  AVAILABILITY_OPTIONS,
  CONDITION_OPTIONS,
  PRICE_RANGE_OPTIONS,
  RATING_OPTIONS,
  SORT_OPTIONS,
} from '../../data/marketplaceConfig';
import { NearbyRadiusFilter } from '../map/NearbyRadiusFilter';

function SelectControl({ id, label, value, onChange, options }) {
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <label
        htmlFor={id}
        className="text-[11px] font-medium uppercase tracking-wider text-[#777777]"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs sm:text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function FilterToolbar({
  activeMode,
  sortBy,
  onSortChange,
  priceRange,
  onPriceRangeChange,
  condition,
  onConditionChange,
  availability,
  onAvailabilityChange,
  minRating,
  onMinRatingChange,
  hasCoordinates = false,
  radiusKm = null,
  onRadiusChange,
  hasActiveFilters,
  onClearFilters,
  resultCount,
}) {
  const sortOptions = hasCoordinates
    ? [{ value: 'distance', label: 'Distance: Nearest first' }, ...SORT_OPTIONS]
    : SORT_OPTIONS;

  return (
    <div className="rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-4 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-end lg:gap-4 flex-1">
          <div className="hidden lg:flex items-center gap-2 pb-2 pr-1 text-xs font-medium text-[#777777]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
            <span>Filters</span>
          </div>

          <div className="lg:min-w-[175px]">
            <SelectControl
              id="filter-sort-by"
              label="Sort by"
              value={sortBy}
              onChange={onSortChange}
              options={sortOptions}
            />
          </div>

          {onRadiusChange && (
            <div className="lg:min-w-[175px]">
              <NearbyRadiusFilter
                radiusKm={radiusKm}
                onChangeRadius={onRadiusChange}
                disabled={!hasCoordinates}
              />
            </div>
          )}

          <div className="lg:min-w-[170px]">
            <SelectControl
              id="filter-price-range"
              label="Price range"
              value={priceRange}
              onChange={onPriceRangeChange}
              options={PRICE_RANGE_OPTIONS}
            />
          </div>

          {activeMode === 'sale' && (
            <div className="lg:min-w-[155px]">
              <SelectControl
                id="filter-condition"
                label="Condition"
                value={condition}
                onChange={onConditionChange}
                options={CONDITION_OPTIONS}
              />
            </div>
          )}

          {activeMode === 'rental' && (
            <div className="lg:min-w-[165px]">
              <SelectControl
                id="filter-availability"
                label="Availability"
                value={availability}
                onChange={onAvailabilityChange}
                options={AVAILABILITY_OPTIONS}
              />
            </div>
          )}

          {activeMode === 'service' && (
            <div className="lg:min-w-[155px]">
              <SelectControl
                id="filter-rating"
                label="Rating"
                value={minRating}
                onChange={onMinRatingChange}
                options={RATING_OPTIONS}
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#E9E8E3]">
          <span className="text-xs text-[#777777]">
            {resultCount} {resultCount === 1 ? 'listing' : 'listings'}
          </span>

          <button
            type="button"
            onClick={onClearFilters}
            disabled={!hasActiveFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs font-medium text-[#202020] hover:border-[#C5A46D] disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Clear filters
          </button>
        </div>
      </div>
    </div>
  );
}
