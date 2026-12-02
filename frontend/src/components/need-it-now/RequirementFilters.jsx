import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  ALL_REQUIREMENT_CATEGORIES,
  URGENCY_OPTIONS,
} from '../../data/needItNowConfig';

const FULFILMENT_FILTERS = [
  { value: 'all', label: 'All types' },
  { value: 'buy', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
  { value: 'either', label: 'Open to either' },
  { value: 'service', label: 'Service' },
];

const BUDGET_FILTERS = [
  { value: 'all', label: 'All budgets' },
  { value: 'flexible', label: 'Flexible / Quotation' },
  { value: 'under_1000', label: 'Under ₹1,000' },
  { value: '1000_5000', label: '₹1,000 – ₹5,000' },
  { value: 'above_5000', label: 'Above ₹5,000' },
];

const SORT_OPTIONS = [
  { value: 'recent', label: 'Recently added' },
  { value: 'urgent', label: 'Most urgent' },
  { value: 'budget_asc', label: 'Budget: Low to High' },
];

function FilterSelect({ id, label, value, onChange, options }) {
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
        {options.map((opt) => {
          const optValue = typeof opt === 'string' ? opt : opt.value;
          const optLabel = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={optValue} value={optValue}>
              {optLabel}
            </option>
          );
        })}
      </select>
    </div>
  );
}

export function RequirementFilters({
  category,
  onCategoryChange,
  fulfilment,
  onFulfilmentChange,
  budget,
  onBudgetChange,
  urgency,
  onUrgencyChange,
  area,
  onAreaChange,
  areaOptions,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onClearFilters,
  resultCount,
}) {
  return (
    <div className="rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-4 sm:p-5 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#777777]">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
          <span>Filter &amp; Sort Requests</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#777777]">
            {resultCount} {resultCount === 1 ? 'request' : 'requests'}
          </span>
          <button
            type="button"
            onClick={onClearFilters}
            disabled={!hasActiveFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-1.5 text-xs font-medium text-[#202020] hover:border-[#C5A46D] disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <FilterSelect
          id="req-filter-category"
          label="Category"
          value={category}
          onChange={onCategoryChange}
          options={ALL_REQUIREMENT_CATEGORIES}
        />

        <FilterSelect
          id="req-filter-fulfilment"
          label="Fulfilment"
          value={fulfilment}
          onChange={onFulfilmentChange}
          options={FULFILMENT_FILTERS}
        />

        <FilterSelect
          id="req-filter-budget"
          label="Budget"
          value={budget}
          onChange={onBudgetChange}
          options={BUDGET_FILTERS}
        />

        <FilterSelect
          id="req-filter-urgency"
          label="Urgency"
          value={urgency}
          onChange={onUrgencyChange}
          options={[
            { value: 'all', label: 'Any urgency' },
            ...URGENCY_OPTIONS,
          ]}
        />

        <FilterSelect
          id="req-filter-area"
          label="Area"
          value={area}
          onChange={onAreaChange}
          options={['All', ...areaOptions]}
        />

        <FilterSelect
          id="req-filter-sort"
          label="Sort by"
          value={sortBy}
          onChange={onSortChange}
          options={SORT_OPTIONS}
        />
      </div>
    </div>
  );
}
