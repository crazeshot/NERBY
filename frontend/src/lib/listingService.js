import { SAMPLE_LISTINGS } from '../data/listings';

/**
 * Data access helpers structured for easy replacement by Django REST API calls.
 */

export function getAllListings() {
  return SAMPLE_LISTINGS;
}

export function getListingById(id) {
  if (!id) return null;
  return SAMPLE_LISTINGS.find((item) => item.id === id) || null;
}

/**
 * Return up to `limit` (3-4) related listings:
 * 1. Exclude the currently opened listing.
 * 2. Prefer listings in the same category first.
 * 3. Fill remaining slots with listings of the same marketplace type.
 */
export function getRelatedListings(currentListing, limit = 4) {
  if (!currentListing) return [];

  const candidates = SAMPLE_LISTINGS.filter(
    (item) => item.id !== currentListing.id
  );

  const sameCategory = candidates.filter(
    (item) => item.category === currentListing.category
  );

  const sameTypeOtherCategory = candidates.filter(
    (item) =>
      item.category !== currentListing.category &&
      item.type === currentListing.type
  );

  const remaining = candidates.filter(
    (item) =>
      item.category !== currentListing.category &&
      item.type !== currentListing.type
  );

  return [...sameCategory, ...sameTypeOtherCategory, ...remaining].slice(
    0,
    limit
  );
}

export function formatINR(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}
