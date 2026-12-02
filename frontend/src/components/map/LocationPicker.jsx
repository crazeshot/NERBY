import { Marker } from '@vis.gl/react-google-maps';
import { Lock, MapPin } from 'lucide-react';
import { DEFAULT_MAP_CENTER } from '../../lib/locationUtils';
import { GoogleMap } from './GoogleMap';
import { LocationPermission } from './LocationPermission';

/**
 * Reusable LocationPicker for Seller Listings, Seller Settings, and Need It Now.
 * Supports:
 * 1. Explicit browser geolocation ("Use my current location")
 * 2. Manual locality / city / state / postal_code / optional private address
 * 3. Interactive Google Map pin placement (when VITE_GOOGLE_MAPS_API_KEY is set)
 *    with manual coordinate inputs fallback when the key is absent.
 */
export function LocationPicker({
  value,
  onChange,
  showAddressFields = true,
  showServiceRadius = false,
  radiusOptions = [1, 3, 5, 10, 25],
  privacyNote = 'Exact street address and precise coordinates are kept private. Only your approximate locality is shown publicly.',
}) {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();

  const latNum =
    value.latitude !== '' && value.latitude !== null && value.latitude !== undefined
      ? Number(value.latitude)
      : null;
  const lngNum =
    value.longitude !== '' && value.longitude !== null && value.longitude !== undefined
      ? Number(value.longitude)
      : null;

  const hasValidCoords =
    latNum !== null &&
    lngNum !== null &&
    !Number.isNaN(latNum) &&
    !Number.isNaN(lngNum);

  const updateField = (field, nextVal) => {
    onChange({ ...value, [field]: nextVal });
  };

  const handleCoordsUpdate = (coords) => {
    onChange({
      ...value,
      latitude: String(coords.lat),
      longitude: String(coords.lng),
    });
  };

  const handleClearCoords = () => {
    onChange({
      ...value,
      latitude: '',
      longitude: '',
    });
  };

  const handleMapClick = (event) => {
    const latLng = event?.detail?.latLng;
    if (!latLng) return;
    handleCoordsUpdate({
      lat: Number(latLng.lat.toFixed(6)),
      lng: Number(latLng.lng.toFixed(6)),
    });
  };

  const mapCenter = hasValidCoords
    ? { lat: latNum, lng: lngNum }
    : DEFAULT_MAP_CENTER;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#202020]">
          <MapPin className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
          <span>Location &amp; Coordinates</span>
        </div>

        <LocationPermission
          coordinates={hasValidCoords ? mapCenter : null}
          onLocationGranted={handleCoordsUpdate}
          onClearLocation={handleClearCoords}
        />
      </div>

      {/* Structured locality/city fields */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="loc-locality"
            className="block text-xs font-medium text-[#202020] mb-1.5"
          >
            Locality / Neighbourhood <span className="text-[#A98750]">*</span>
          </label>
          <input
            id="loc-locality"
            type="text"
            value={value.locality || ''}
            onChange={(e) => updateField('locality', e.target.value)}
            placeholder="e.g. Model Town"
            className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="loc-city"
            className="block text-xs font-medium text-[#202020] mb-1.5"
          >
            City <span className="text-[#A98750]">*</span>
          </label>
          <input
            id="loc-city"
            type="text"
            value={value.city || ''}
            onChange={(e) => updateField('city', e.target.value)}
            placeholder="e.g. Panipat"
            className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        {showAddressFields && (
          <>
            <div>
              <label
                htmlFor="loc-state"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                State (optional)
              </label>
              <input
                id="loc-state"
                type="text"
                value={value.state || ''}
                onChange={(e) => updateField('state', e.target.value)}
                placeholder="e.g. Haryana"
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="loc-postal"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Postal code (private, optional)
              </label>
              <input
                id="loc-postal"
                type="text"
                value={value.postal_code || ''}
                onChange={(e) => updateField('postal_code', e.target.value)}
                placeholder="e.g. 132103"
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          </>
        )}
      </div>

      {showAddressFields && (
        <div>
          <label
            htmlFor="loc-address"
            className="block text-xs font-medium text-[#202020] mb-1.5"
          >
            Street address (private — never shown publicly)
          </label>
          <input
            id="loc-address"
            type="text"
            value={value.address || ''}
            onChange={(e) => updateField('address', e.target.value)}
            placeholder="House/shop number and street (kept private)"
            className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>
      )}

      {showServiceRadius && (
        <div>
          <label
            htmlFor="loc-service-radius"
            className="block text-xs font-medium text-[#202020] mb-1.5"
          >
            Coverage / Search Radius (optional)
          </label>
          <select
            id="loc-service-radius"
            value={value.service_radius_km || ''}
            onChange={(e) => updateField('service_radius_km', e.target.value)}
            className="w-full sm:w-56 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none cursor-pointer"
          >
            <option value="">No preference</option>
            {radiusOptions.map((km) => (
              <option key={km} value={String(km)}>
                Within {km} km
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Map Pin Placement or Manual Coordinates Fallback */}
      {apiKey ? (
        <div className="space-y-2">
          <p className="text-xs text-[#777777]">
            Click anywhere on the map or drag the pin to set approximate
            coordinates.
          </p>
          <GoogleMap
            center={mapCenter}
            zoom={hasValidCoords ? 14 : 11}
            onMapClick={handleMapClick}
            className="h-64 w-full"
          >
            {hasValidCoords && (
              <Marker
                position={mapCenter}
                draggable={true}
                onDragEnd={(event) => {
                  const lat = event?.latLng?.lat?.();
                  const lng = event?.latLng?.lng?.();
                  if (typeof lat === 'number' && typeof lng === 'number') {
                    handleCoordsUpdate({
                      lat: Number(lat.toFixed(6)),
                      lng: Number(lng.toFixed(6)),
                    });
                  }
                }}
              />
            )}
          </GoogleMap>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 space-y-3">
          <p className="text-xs text-[#777777]">
            Interactive pin placement requires{' '}
            <code className="font-mono text-[#202020]">
              VITE_GOOGLE_MAPS_API_KEY
            </code>
            . You can still enter coordinates manually or use browser
            geolocation above.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="loc-lat"
                className="block text-[11px] font-medium text-[#777777] mb-1"
              >
                Latitude (optional)
              </label>
              <input
                id="loc-lat"
                type="number"
                step="any"
                min="-90"
                max="90"
                value={value.latitude ?? ''}
                onChange={(e) => updateField('latitude', e.target.value)}
                placeholder="e.g. 29.3909"
                className="w-full rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#202020] focus:border-[#C5A46D] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="loc-lng"
                className="block text-[11px] font-medium text-[#777777] mb-1"
              >
                Longitude (optional)
              </label>
              <input
                id="loc-lng"
                type="number"
                step="any"
                min="-180"
                max="180"
                value={value.longitude ?? ''}
                onChange={(e) => updateField('longitude', e.target.value)}
                placeholder="e.g. 76.9635"
                className="w-full rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#202020] focus:border-[#C5A46D] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {hasValidCoords && (
        <p className="text-[11px] text-[#777777]">
          Selected coordinates: {latNum.toFixed(4)}, {lngNum.toFixed(4)}
        </p>
      )}

      <div className="flex items-start gap-2 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-3 text-xs text-[#777777]">
        <Lock className="w-3.5 h-3.5 text-[#A98750] shrink-0 mt-0.5" aria-hidden="true" />
        <p>{privacyNote}</p>
      </div>
    </div>
  );
}
