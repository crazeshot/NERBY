import {
  BellRing,
  CheckCircle2,
  Compass,
  MessageSquare,
  Package,
  ShoppingBag,
  Wrench,
} from 'lucide-react';

export const SUGGESTED_SEARCHES = [
  'Furniture',
  'Electronics',
  'Electrician',
  'Cleaning',
  'Appliances',
];

export const HOME_CATEGORIES = [
  {
    id: 'buy-sell',
    title: 'Buy & Sell',
    description: 'Discover products from people around you.',
    to: '/buy-sell',
    icon: ShoppingBag,
    ctaLabel: 'Explore Buy & Sell',
  },
  {
    id: 'rent-share',
    title: 'Rent & Share',
    description: 'Get access to things you need without buying them.',
    to: '/rent',
    icon: Package,
    ctaLabel: 'Explore Rent & Share',
  },
  {
    id: 'local-services',
    title: 'Local Services',
    description: 'Find trusted professionals for everyday tasks.',
    to: '/services',
    icon: Wrench,
    ctaLabel: 'Explore Services',
  },
  {
    id: 'need-it-now',
    title: 'Need It Now',
    description: 'Tell us what you need and discover local options.',
    to: '/need-it-now',
    icon: BellRing,
    ctaLabel: 'Post a Requirement',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Discover',
    description: 'Find products, rentals, and services around you.',
    icon: Compass,
  },
  {
    number: '02',
    title: 'Connect',
    description: 'Explore options and connect with local sellers or providers.',
    icon: MessageSquare,
  },
  {
    number: '03',
    title: 'Get It Done',
    description: 'Complete your purchase, rental, or service booking.',
    icon: CheckCircle2,
  },
];

export const SELLER_PILLARS = [
  {
    label: 'Product Sellers',
    title: 'List new or pre-owned goods',
    detail: 'Reach neighbours actively looking nearby without complex shipping.',
  },
  {
    label: 'Rental Providers',
    title: 'Share tools, gear & equipment',
    detail: 'Turn idle items into steady value within your own community.',
  },
  {
    label: 'Service Professionals',
    title: 'Get discovered locally',
    detail: 'Connect with nearby households seeking trusted everyday help.',
  },
];
