import { URGENCY_OPTIONS } from '../data/needItNowConfig.js';

const URGENCY_MAP = Object.fromEntries(
  URGENCY_OPTIONS.map((item) => [item.value, item])
);

export function formatINR(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function getUrgencyLabel(urgencyValue) {
  return URGENCY_MAP[urgencyValue]?.label || 'Flexible';
}

export function getUrgencyRank(urgencyValue) {
  return URGENCY_MAP[urgencyValue]?.rank ?? 99;
}

export function getFulfilmentLabel(preference) {
  switch (preference) {
    case 'buy':
      return 'Buy';
    case 'rent':
      return 'Rent';
    case 'either':
      return 'Buy or Rent';
    case 'service':
      return 'Service Offer';
    default:
      return preference;
  }
}

export function getBudgetUnitSuffix(unit) {
  switch (unit) {
    case 'per-day':
      return '/ day';
    case 'per-week':
      return '/ week';
    case 'per-month':
      return '/ month';
    case 'visit-quote':
      return 'starting / visit';
    case 'total':
    default:
      return '';
  }
}

export function formatRequirementBudget(req) {
  if (req.quotationRequired) {
    return 'Quotation required';
  }

  const hasMin = typeof req.minBudget === 'number' && !Number.isNaN(req.minBudget);
  const hasMax = typeof req.maxBudget === 'number' && !Number.isNaN(req.maxBudget);

  if (!hasMin && !hasMax) {
    return req.budgetFlexible ? 'Flexible budget' : 'Budget not specified';
  }

  const suffix =
    req.fulfilmentPreference === 'rent' || req.fulfilmentPreference === 'either'
      ? getBudgetUnitSuffix(req.budgetUnit)
      : '';
  const suffixStr = suffix ? ` ${suffix}` : '';

  let rangeText = '';
  if (hasMin && hasMax) {
    rangeText = `${formatINR(req.minBudget)} – ${formatINR(req.maxBudget)}${suffixStr}`;
  } else if (hasMax) {
    rangeText = `Up to ${formatINR(req.maxBudget)}${suffixStr}`;
  } else {
    rangeText = `From ${formatINR(req.minBudget)}${suffixStr}`;
  }

  return req.budgetFlexible ? `${rangeText} (Flexible)` : rangeText;
}

/**
 * Determine which offer types are permitted for a given requirement.
 */
export function getAllowedOfferTypes(requirement) {
  if (!requirement) return [];
  if (requirement.type === 'service' || requirement.fulfilmentPreference === 'service') {
    return ['service'];
  }
  if (requirement.fulfilmentPreference === 'buy') {
    return ['sale'];
  }
  if (requirement.fulfilmentPreference === 'rent') {
    return ['rental'];
  }
  // 'either'
  return ['sale', 'rental'];
}

export function validateRequirementForm(form) {
  const errors = {};

  if (!form.title || form.title.trim().length < 4) {
    errors.title = 'Please enter a short requirement title (at least 4 characters).';
  }

  if (!form.category) {
    errors.category = 'Please choose a category.';
  }

  if (!form.description || form.description.trim().length < 10) {
    errors.description = 'Please describe your requirement (at least 10 characters).';
  }

  if (form.type === 'item' && !['buy', 'rent', 'either'].includes(form.fulfilmentPreference)) {
    errors.fulfilmentPreference = 'Please choose how you would like to fulfil this item need.';
  }

  const minVal =
    form.minBudget !== '' && form.minBudget !== null && form.minBudget !== undefined
      ? Number(form.minBudget)
      : null;
  const maxVal =
    form.maxBudget !== '' && form.maxBudget !== null && form.maxBudget !== undefined
      ? Number(form.maxBudget)
      : null;

  if (!form.quotationRequired) {
    if (minVal !== null && (Number.isNaN(minVal) || minVal < 0)) {
      errors.minBudget = 'Minimum budget cannot be negative.';
    }
    if (maxVal !== null && (Number.isNaN(maxVal) || maxVal < 0)) {
      errors.maxBudget = 'Maximum budget cannot be negative.';
    }
    if (minVal !== null && maxVal !== null && minVal > maxVal) {
      errors.budget = 'Minimum budget cannot exceed maximum budget.';
    }
  }

  if (!form.city || !form.city.trim()) {
    errors.city = 'Please enter your city.';
  }

  if (!form.area || !form.area.trim()) {
    errors.area = 'Please enter your area or neighbourhood.';
  }

  if (!form.urgency) {
    errors.urgency = 'Please select an urgency level.';
  }

  return errors;
}

export function validateOfferForm(form, requirement) {
  const errors = {};
  const allowed = getAllowedOfferTypes(requirement);

  if (!allowed.includes(form.type)) {
    errors.type = 'Selected offer type is not permitted for this requirement.';
  }

  const priceVal = Number(form.price);
  if (form.price === '' || Number.isNaN(priceVal) || priceVal <= 0) {
    errors.price = 'Please enter a valid positive amount in INR.';
  }

  if (form.type === 'rental' && form.deposit !== '' && form.deposit !== undefined) {
    const depVal = Number(form.deposit);
    if (Number.isNaN(depVal) || depVal < 0) {
      errors.deposit = 'Security deposit cannot be negative.';
    }
  }

  if (!form.description || form.description.trim().length < 8) {
    errors.description = 'Please include a short description (at least 8 characters).';
  }

  if (!form.availability || !form.availability.trim()) {
    errors.availability = 'Please specify availability.';
  }

  return errors;
}

function getEffectiveBudgetForSort(req) {
  if (typeof req.maxBudget === 'number') return req.maxBudget;
  if (typeof req.minBudget === 'number') return req.minBudget;
  return Number.MAX_SAFE_INTEGER;
}

function matchesBudgetFilter(req, budgetFilter) {
  if (budgetFilter === 'all') return true;
  if (budgetFilter === 'flexible') {
    return Boolean(req.budgetFlexible || req.quotationRequired);
  }

  const refAmount =
    typeof req.maxBudget === 'number'
      ? req.maxBudget
      : typeof req.minBudget === 'number'
      ? req.minBudget
      : null;

  if (refAmount === null) return false;

  switch (budgetFilter) {
    case 'under_1000':
      return refAmount < 1000;
    case '1000_5000':
      return refAmount >= 1000 && refAmount <= 5000;
    case 'above_5000':
      return refAmount > 5000;
    default:
      return true;
  }
}

export function filterAndSortRequirements(
  requirements,
  {
    category = 'All',
    fulfilment = 'all',
    budget = 'all',
    urgency = 'all',
    area = 'All',
    sortBy = 'recent',
  }
) {
  const filtered = requirements.filter((req) => {
    if (category !== 'All' && req.category !== category) {
      return false;
    }

    if (fulfilment !== 'all' && req.fulfilmentPreference !== fulfilment) {
      return false;
    }

    if (!matchesBudgetFilter(req, budget)) {
      return false;
    }

    if (urgency !== 'all' && req.urgency !== urgency) {
      return false;
    }

    if (area !== 'All' && req.location?.area !== area) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];

  switch (sortBy) {
    case 'urgent':
      sorted.sort((a, b) => getUrgencyRank(a.urgency) - getUrgencyRank(b.urgency));
      break;
    case 'budget_asc':
      sorted.sort(
        (a, b) => getEffectiveBudgetForSort(a) - getEffectiveBudgetForSort(b)
      );
      break;
    case 'recent':
    default:
      sorted.sort((a, b) => (b.addedOrder ?? 0) - (a.addedOrder ?? 0));
      break;
  }

  return sorted;
}
