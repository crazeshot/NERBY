import { NEARBY_RADIUS_OPTIONS_KM } from '../../lib/locationUtils';

export function NearbyRadiusFilter({
  radiusKm,
  onChangeRadius,
  disabled = false,
}) {
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <label
        htmlFor="filter-nearby-radius"
        className="text-[11px] font-medium uppercase tracking-wider text-[#777777]"
      >
        Distance radius
      </label>
      <select
        id="filter-nearby-radius"
        value={radiusKm || ''}
        disabled={disabled}
        onChange={(e) => onChangeRadius(e.target.value ? Number(e.target.value) : null)}
        className="w-full rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-2 text-xs sm:text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none disabled:opacity-50 cursor-pointer"
      >
        <option value="">
          {disabled ? 'Set location to filter radius' : 'Any distance'}
        </option>
        {NEARBY_RADIUS_OPTIONS_KM.map((km) => (
          <option key={km} value={km}>
            Within {km} km
          </option>
        ))}
      </select>
    </div>
  );
}
