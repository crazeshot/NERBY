/**
 * Demonstration offers for NEARBY Part 5 (Need It Now).
 * Providers are explicitly demo placeholders and are never labelled verified unless confirmed in data.
 */
export const SAMPLE_OFFERS = [
  {
    id: 'offer-001',
    requirementId: 'need-001',
    providerName: 'Sample Seller',
    type: 'sale',
    price: 8500,
    priceUnit: 'total',
    description:
      'Pre-owned 190L single-door refrigerator in clean working condition with intact cooling seal.',
    availability: 'Available for pickup this week',
    terms: 'In-person inspection can be arranged prior to purchase.',
    isDemoSample: true,
  },
  {
    id: 'offer-002',
    requirementId: 'need-001',
    providerName: 'Sample Rental Host',
    type: 'rental',
    price: 950,
    priceUnit: 'per-month',
    deposit: 2000,
    description:
      'Compact 185L refrigerator available on monthly rental with stabilizer stand included.',
    availability: 'Available within 24 hours',
    terms:
      'Security deposit held separately; confirm return checklist during handover.',
    rating: 4.7,
    isDemoSample: true,
  },
  {
    id: 'offer-003',
    requirementId: 'need-002',
    providerName: 'Sample Owner',
    type: 'rental',
    price: 750,
    priceUnit: 'per-day',
    deposit: 2000,
    description:
      '24MP DSLR camera with 50mm prime lens, two charged batteries, and padded bag.',
    availability: 'Available for all 3 requested days',
    terms:
      'Local ID verification at handover; security deposit listed separately from rental fee.',
    isDemoSample: true,
  },
  {
    id: 'offer-004',
    requirementId: 'need-003',
    providerName: 'Sample Technician',
    type: 'service',
    price: 350,
    priceUnit: 'visit-quote',
    description:
      'Switchboard inspection, tripping fault diagnosis, and fan regulator replacement labour.',
    availability: 'Available today after 4:00 PM',
    terms:
      'Inspection fee covers visit and diagnosis; replacement parts quoted before work begins.',
    rating: 4.8,
    isDemoSample: true,
  },
];
