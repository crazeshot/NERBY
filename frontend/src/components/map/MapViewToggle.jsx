import { LayoutGrid, Map } from 'lucide-react';

export function MapViewToggle({ viewMode, onChange }) {
  return (
    <div
      role="group"
      aria-label="Toggle between list and map views"
      className="inline-flex rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-1 shadow-[0_1px_2px_rgba(32,32,32,0.03)]"
    >
      <button
        type="button"
        aria-pressed={viewMode === 'list'}
        onClick={() => onChange('list')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
          viewMode === 'list'
            ? 'bg-[#202020] text-[#FFFFFF]'
            : 'text-[#777777] hover:text-[#202020]'
        }`}
      >
        <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
        <span>List</span>
      </button>

      <button
        type="button"
        aria-pressed={viewMode === 'map'}
        onClick={() => onChange('map')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
          viewMode === 'map'
            ? 'bg-[#202020] text-[#FFFFFF]'
            : 'text-[#777777] hover:text-[#202020]'
        }`}
      >
        <Map className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Map</span>
      </button>
    </div>
  );
}
