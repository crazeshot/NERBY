import { apiClient } from '../lib/api';

/**
 * Fetch published listings from Django backend with optional nearby radius filtering.
 */
export async function fetchPublicListings({
  listingType,
  category,
  q,
  lat,
  lng,
  radiusKm,
  sort = 'recent',
  page = 1,
} = {}) {
  const params = { page, sort };
  if (listingType && listingType !== 'all') params.listing_type = listingType;
  if (category && category !== 'All') params.category = category;
  if (q && q.trim()) params.q = q.trim();
  if (lat !== null && lat !== undefined && lng !== null && lng !== undefined) {
    params.lat = lat;
    params.lng = lng;
    if (radiusKm) params.radius_km = radiusKm;
  }

  const response = await apiClient.get('/listings/', { params });
  return response.data;
}

export async function fetchPublicListingById(id) {
  const response = await apiClient.get(`/listings/${id}/`);
  return response.data;
}

export async function fetchNearbyAvailabilitySummary({
  lat,
  lng,
  radiusKm,
  listingType,
} = {}) {
  const params = {};
  if (lat !== null && lat !== undefined && lng !== null && lng !== undefined) {
    params.lat = lat;
    params.lng = lng;
    if (radiusKm) params.radius_km = radiusKm;
  }
  if (listingType) params.listing_type = listingType;

  const response = await apiClient.get('/listings/nearby-summary/', { params });
  return response.data;
}
