import { Package, ShoppingBag, Wrench } from 'lucide-react';

export const MARKETPLACE_MODES = [
  {
    id: 'sale',
    label: 'Buy & Sell',
    description: 'Find useful products and great deals from people nearby.',
    icon: ShoppingBag,
  },
  {
    id: 'rental',
    label: 'Rent & Share',
    description: 'Access useful items without having to buy them.',
    icon: Package,
  },
  {
    id: 'service',
    label: 'Local Services',
    description: 'Discover professionals offering services in your neighbourhood.',
    icon: Wrench,
  },
];

export const MODE_CATEGORIES = {
  sale: [
    'All',
    'Furniture',
    'Electronics',
    'Home Appliances',
    'Fashion',
    'Books',
    'Sports & Fitness',
    'Tools',
    'Home & Living',
    'Other',
  ],
  rental: [
    'All',
    'Electronics',
    'Tools & Equipment',
    'Furniture',
    'Event Equipment',
    'Appliances',
    'Sports Equipment',
    'Other',
  ],
  service: [
    'All',
    'Electrician',
    'Plumbing',
    'Cleaning',
    'Home Repairs',
    'Painting',
    'Installation',
    'Personal Services',
    'Other',
  ],
};

export const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'recent', label: 'Recently added' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

export const PRICE_RANGE_OPTIONS = [
  { value: 'all', label: 'All prices' },
  { value: 'under_500', label: 'Under ₹500' },
  { value: '500_2000', label: '₹500 – ₹2,000' },
  { value: '2000_10000', label: '₹2,000 – ₹10,000' },
  { value: 'above_10000', label: 'Above ₹10,000' },
];

export const CONDITION_OPTIONS = [
  { value: 'All', label: 'All conditions' },
  { value: 'New', label: 'New' },
  { value: 'Like New', label: 'Like New' },
  { value: 'Good', label: 'Good' },
  { value: 'Fair', label: 'Fair' },
];

export const AVAILABILITY_OPTIONS = [
  { value: 'All', label: 'All availability' },
  { value: 'Available', label: 'Available' },
  { value: 'Booked Until Weekend', label: 'Booked Until Weekend' },
  { value: 'By Request', label: 'By Request' },
];

export const RATING_OPTIONS = [
  { value: 'All', label: 'All ratings' },
  { value: '4.5', label: '4.5 & above' },
  { value: '4.0', label: '4.0 & above' },
];
