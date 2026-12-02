export const NEARBY_RADIUS_OPTIONS_KM = [1, 3, 5, 10, 25];

export const DEFAULT_MAP_CENTER = { lat: 29.3909, lng: 76.9635 };

const GEOCODE_CACHE_KEY = 'nearby_geocode_cache_v1';

export function formatDistanceKm(distanceKm) {
  if (distanceKm === null || distanceKm === undefined) return '';
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m away`;
  }
  return `${Number(distanceKm).toFixed(1)} km away`;
}

/**
 * Explicitly request the user's browser coordinates after user action.
 * Never calls any paid Google Geolocation API.
 */
export function requestBrowserLocation() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(
            new Error(
              'Location permission was denied. You can enter your locality manually.'
            )
          );
          return;
        }
        reject(
          new Error(
            'Unable to determine your current location. Please enter your area manually.'
          )
        );
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 300000,
      }
    );
  });
}

export function getCachedGeocode(query) {
  const key = (query || '').trim().toLowerCase();
  if (!key) return null;
  try {
    const raw = window.sessionStorage.getItem(GEOCODE_CACHE_KEY);
    if (!raw) return null;
    const cache = JSON.parse(raw);
    return cache[key] || null;
  } catch {
    return null;
  }
}

export function setCachedGeocode(query, coords) {
  const key = (query || '').trim().toLowerCase();
  if (!key || !coords) return;
  try {
    const raw = window.sessionStorage.getItem(GEOCODE_CACHE_KEY);
    const cache = raw ? JSON.parse(raw) : {};
    cache[key] = coords;
    window.sessionStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}
