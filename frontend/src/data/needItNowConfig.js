export const ITEM_CATEGORIES = [
  'Furniture',
  'Electronics',
  'Appliances',
  'Books',
  'Tools',
  'Sports equipment',
  'Home and living',
  'Other',
];

export const SERVICE_CATEGORIES = [
  'Electrical',
  'Plumbing',
  'Cleaning',
  'Carpentry',
  'Installation',
  'Painting',
  'Other',
];

export const ALL_REQUIREMENT_CATEGORIES = [
  'All',
  ...Array.from(new Set([...ITEM_CATEGORIES, ...SERVICE_CATEGORIES])),
];

export const FULFILMENT_OPTIONS_ITEM = [
  {
    value: 'buy',
    label: 'Buy',
    description: 'Receive purchase offers for new or pre-owned items.',
  },
  {
    value: 'rent',
    label: 'Rent',
    description: 'Borrow or rent an item without buying it outright.',
  },
  {
    value: 'either',
    label: 'Open to either',
    description: 'Compare both purchase and rental offers side by side.',
  },
];

export const URGENCY_OPTIONS = [
  { value: 'immediately', label: 'Immediately', rank: 1 },
  { value: 'within-24-hours', label: 'Within 24 hours', rank: 2 },
  { value: 'within-3-days', label: 'Within 3 days', rank: 3 },
  { value: 'within-a-week', label: 'Within a week', rank: 4 },
  { value: 'flexible', label: 'Flexible', rank: 5 },
];

export const BUDGET_UNIT_OPTIONS = [
  { value: 'per-day', label: 'Per day' },
  { value: 'per-week', label: 'Per week' },
  { value: 'total', label: 'Total rental budget' },
];

export const RADIUS_OPTIONS = [
  { value: '', label: 'No preference' },
  { value: '2km', label: 'Within 2 km' },
  { value: '5km', label: 'Within 5 km' },
  { value: '10km', label: 'Within 10 km' },
  { value: 'city', label: 'Anywhere in city' },
];

export const REGULATED_SERVICE_CATEGORIES = new Set(['Electrical', 'Plumbing']);
