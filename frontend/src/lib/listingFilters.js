/**
 * Pure filtering and sorting helpers for marketplace listings.
 * Structured so frontend sample data can later be replaced by Django API results.
 */

function matchesPriceRange(price, priceRange) {
  switch (priceRange) {
    case 'under_500':
      return price < 500;
    case '500_2000':
      return price >= 500 && price <= 2000;
    case '2000_10000':
      return price > 2000 && price <= 10000;
    case 'above_10000':
      return price > 10000;
    case 'all':
    default:
      return true;
  }
}

export function filterAndSortListings(
  listings,
  {
    activeMode,
    searchQuery = '',
    selectedCategory = 'All',
    priceRange = 'all',
    condition = 'All',
    availability = 'All',
    minRating = 'All',
    sortBy = 'recommended',
  }
) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = listings.filter((item) => {
    if (item.type !== activeMode) return false;

    if (selectedCategory !== 'All' && item.category !== selectedCategory) {
      return false;
    }

    if (!matchesPriceRange(item.price, priceRange)) {
      return false;
    }

    if (activeMode === 'sale' && condition !== 'All') {
      if (item.condition !== condition) return false;
    }

    if (activeMode === 'rental' && availability !== 'All') {
      if (item.availability !== availability) return false;
    }

    if (activeMode === 'service' && minRating !== 'All') {
      const threshold = Number(minRating);
      if (typeof item.rating !== 'number' || item.rating < threshold) {
        return false;
      }
    }

    if (normalizedQuery) {
      const searchable = [
        item.title,
        item.category,
        item.description,
        item.location,
        item.seller,
        item.provider,
        item.condition,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];

  switch (sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'recent':
      sorted.sort(
        (a, b) => (b.addedOrder ?? 0) - (a.addedOrder ?? 0)
      );
      break;
    case 'recommended':
    default:
      sorted.sort(
        (a, b) => (a.recommendedOrder ?? 0) - (b.recommendedOrder ?? 0)
      );
      break;
  }

  return sorted;
}
