import woodenTableImg from '../assets/listings/wooden-table.jpg';
import fabricSofaImg from '../assets/listings/fabric-sofa.jpg';
import laptopImg from '../assets/listings/laptop.jpg';
import bicycleImg from '../assets/listings/bicycle.jpg';
import booksImg from '../assets/listings/books.jpg';
import washingMachineImg from '../assets/listings/washing-machine.jpg';
import dslrCameraImg from '../assets/listings/dslr-camera.jpg';
import powerToolsImg from '../assets/listings/power-tools.jpg';
import projectorImg from '../assets/listings/projector.jpg';
import eventGearImg from '../assets/listings/event-gear.jpg';
import outdoorGearImg from '../assets/listings/outdoor-gear.svg';
import electricalServiceImg from '../assets/listings/electrical-service.svg';
import cleaningServiceImg from '../assets/listings/cleaning-service.svg';
import plumbingServiceImg from '../assets/listings/plumbing-service.jpg';
import paintingServiceImg from '../assets/listings/painting-service.jpg';
import applianceServiceImg from '../assets/listings/appliance-service.svg';

/**
 * Sample frontend dataset for NEARBY discovery and detail demonstration.
 * Structured to match future Django REST API responses without duplicating records.
 */
export const SAMPLE_LISTINGS = [
  // --- Buy & Sell (sale) ---
  {
    id: 'item-001',
    type: 'sale',
    title: 'Wooden Study Table',
    price: 2500,
    category: 'Furniture',
    condition: 'Good',
    location: 'Nearby area',
    seller: 'Sample Seller',
    sellerType: 'Individual Seller',
    dateListed: '2 days ago',
    description:
      'Solid wood writing and study desk with spacious tabletop. Lightly used and ready for local pickup.',
    specifications: [
      { label: 'Material', value: 'Solid Oak Veneer' },
      { label: 'Dimensions', value: '120 cm × 60 cm × 75 cm' },
      { label: 'Finish', value: 'Natural Matte' },
    ],
    image: woodenTableImg,
    recommendedOrder: 1,
    addedOrder: 12,
  },
  {
    id: 'item-002',
    type: 'sale',
    title: 'Minimalist 3-Seater Linen Sofa',
    price: 14500,
    category: 'Furniture',
    condition: 'Like New',
    location: 'Nearby area',
    seller: 'Sample Seller',
    sellerType: 'Individual Seller',
    dateListed: '4 days ago',
    description:
      'Warm oatmeal fabric three-seater sofa with solid wood legs from a smoke-free home.',
    specifications: [
      { label: 'Seating Capacity', value: '3 Persons' },
      { label: 'Upholstery', value: 'Woven Oatmeal Linen' },
      { label: 'Frame', value: 'Kiln-Dried Timber' },
    ],
    image: fabricSofaImg,
    recommendedOrder: 2,
    addedOrder: 15,
  },
  {
    id: 'item-003',
    type: 'sale',
    title: '14-inch Silver Ultrabook Laptop',
    price: 36000,
    category: 'Electronics',
    condition: 'Like New',
    location: 'Nearby area',
    seller: 'Sample Seller',
    sellerType: 'Individual Seller',
    dateListed: '1 day ago',
    description:
      'Lightweight aluminum laptop with 16GB RAM and 512GB SSD. Includes original charger and sleeve.',
    specifications: [
      { label: 'Display', value: '14-inch IPS Anti-Glare' },
      { label: 'Memory', value: '16 GB RAM' },
      { label: 'Storage', value: '512 GB NVMe SSD' },
    ],
    image: laptopImg,
    recommendedOrder: 3,
    addedOrder: 14,
  },
  {
    id: 'item-004',
    type: 'sale',
    title: 'Urban Commuter Bicycle',
    price: 7200,
    category: 'Sports & Fitness',
    condition: 'Good',
    location: 'Nearby area',
    seller: 'Sample Seller',
    description:
      'Matte charcoal single-speed city bicycle, recently serviced with smooth tires and working brakes.',
    specifications: [
      { label: 'Frame Size', value: 'Medium (54 cm)' },
      { label: 'Drivetrain', value: 'Single-Speed' },
      { label: 'Brakes', value: 'Dual Caliper Rim' },
    ],
    image: bicycleImg,
    recommendedOrder: 4,
    addedOrder: 9,
  },
  {
    id: 'item-005',
    type: 'sale',
    title: 'Architecture & Design Book Set',
    price: 1150,
    category: 'Books',
    condition: 'New',
    location: 'Nearby area',
    seller: 'Sample Seller',
    dateListed: '3 days ago',
    description:
      'Collection of four hardcover design and residential architecture reference books in unused condition.',
    specifications: [
      { label: 'Format', value: '4 Hardcover Volumes' },
      { label: 'Language', value: 'English' },
    ],
    image: booksImg,
    recommendedOrder: 5,
    addedOrder: 11,
  },
  {
    id: 'item-006',
    type: 'sale',
    title: 'Front-Load 7kg Washing Machine',
    price: 11800,
    category: 'Home Appliances',
    condition: 'Fair',
    location: 'Nearby area',
    seller: 'Sample Seller',
    sellerType: 'Individual Seller',
    description:
      'Fully functional 7kg front-load washer with quick-wash cycle. Minor cosmetic scuffs on side panel.',
    specifications: [
      { label: 'Capacity', value: '7 kg' },
      { label: 'Load Type', value: 'Front Load' },
    ],
    image: washingMachineImg,
    recommendedOrder: 6,
    addedOrder: 6,
  },

  // --- Rent & Share (rental) ---
  {
    id: 'rent-001',
    type: 'rental',
    title: 'DSLR Camera with 50mm Lens',
    price: 700,
    priceUnit: 'day',
    category: 'Electronics',
    availability: 'Available',
    deposit: 2000,
    location: 'Nearby area',
    seller: 'Sample Owner',
    sellerType: 'Neighbourhood Lender',
    description:
      '24MP DSLR camera kit with 50mm prime lens, two batteries, and padded shoulder bag for short-term rental.',
    rentalTerms: [
      'Security deposit is refundable upon undamaged return of camera, lens, and batteries.',
      'Local pickup and return within agreed neighbourhood hours.',
      'Valid government ID inspection required at handover.',
    ],
    image: dslrCameraImg,
    recommendedOrder: 1,
    addedOrder: 13,
  },
  {
    id: 'rent-002',
    type: 'rental',
    title: 'Cordless Power Drill & Tool Kit',
    price: 350,
    priceUnit: 'day',
    category: 'Tools & Equipment',
    availability: 'Available',
    deposit: 1000,
    location: 'Nearby area',
    seller: 'Sample Owner',
    description:
      '18V cordless drill driver with bit set, level, and hand tools in a carry case for weekend home projects.',
    rentalTerms: [
      'Return drill bits and battery charger packed inside the carry case.',
      'Deposit held separately during the rental period.',
    ],
    image: powerToolsImg,
    recommendedOrder: 2,
    addedOrder: 10,
  },
  {
    id: 'rent-003',
    type: 'rental',
    title: 'Portable Home Cinema Projector',
    price: 900,
    priceUnit: 'day',
    category: 'Electronics',
    availability: 'Available',
    deposit: 2500,
    location: 'Nearby area',
    seller: 'Sample Owner',
    sellerType: 'Neighbourhood Lender',
    description:
      'Full HD compact projector with HDMI cable and built-in speaker. Ideal for movie nights and small presentations.',
    rentalTerms: [
      'Indoor use only; avoid moisture and direct dust exposure.',
      'Includes power adapter and HDMI cable to be returned together.',
    ],
    image: projectorImg,
    recommendedOrder: 3,
    addedOrder: 16,
  },
  {
    id: 'rent-004',
    type: 'rental',
    title: 'Folding Event Chairs & Table Set',
    price: 1400,
    priceUnit: 'week',
    category: 'Event Equipment',
    availability: 'Booked Until Weekend',
    deposit: 1500,
    location: 'Nearby area',
    seller: 'Sample Owner',
    description:
      'Six minimalist folding wooden chairs and two clean folding tables suitable for family gatherings.',
    rentalTerms: [
      'Wipe surfaces clean before returning.',
      'Self-pickup or local transport arranged directly with owner.',
    ],
    image: eventGearImg,
    recommendedOrder: 4,
    addedOrder: 5,
  },
  {
    id: 'rent-005',
    type: 'rental',
    title: '4-Person Weekend Camping Tent',
    price: 450,
    priceUnit: 'day',
    category: 'Sports Equipment',
    availability: 'By Request',
    deposit: 1200,
    location: 'Nearby area',
    seller: 'Sample Owner',
    description:
      'Weather-resistant dome tent with stakes and carry bag. Easy 10-minute setup for weekend trips.',
    rentalTerms: [
      'Ensure tent fabric is dry and shaken free of dirt before packing.',
      'Verify stake count at pickup and return.',
    ],
    image: outdoorGearImg,
    recommendedOrder: 5,
    addedOrder: 4,
  },

  // --- Local Services (service) ---
  {
    id: 'service-001',
    type: 'service',
    title: 'Home Electrical Repair',
    price: 300,
    priceUnit: 'starting',
    category: 'Electrician',
    rating: 4.8,
    reviewCount: 14,
    availability: 'Mon–Sat, 9:00 AM – 7:00 PM',
    location: 'Nearby area',
    provider: 'Sample Provider',
    description:
      'Switchboard diagnostics, ceiling fan mounting, lighting fixes, and residential electrical safety checks.',
    includes: [
      'Initial on-site fault inspection and load check',
      'Standard minor switch or socket replacement labour',
      'Clear upfront estimate before parts replacement',
    ],
    image: electricalServiceImg,
    recommendedOrder: 1,
    addedOrder: 11,
  },
  {
    id: 'service-002',
    type: 'service',
    title: 'Deep Home & Kitchen Cleaning',
    price: 1200,
    priceUnit: 'starting',
    category: 'Cleaning',
    rating: 4.9,
    reviewCount: 22,
    availability: 'Daily, 8:00 AM – 6:00 PM',
    location: 'Nearby area',
    provider: 'Sample Provider',
    description:
      'Detailed apartment, kitchen, and upholstery cleaning using gentle supplies and thorough checklists.',
    includes: [
      'Surface dusting, vacuuming, and floor mopping',
      'Kitchen counter, sink, and exterior cabinet degreasing',
      'Basic cleaning supplies brought by the provider',
    ],
    image: cleaningServiceImg,
    recommendedOrder: 2,
    addedOrder: 14,
  },
  {
    id: 'service-003',
    type: 'service',
    title: 'Plumbing & Fixture Maintenance',
    price: 350,
    priceUnit: 'starting',
    category: 'Plumbing',
    rating: 4.6,
    reviewCount: 9,
    availability: 'Mon–Sun, 9:00 AM – 8:00 PM',
    location: 'Nearby area',
    provider: 'Sample Provider',
    description:
      'Tap replacements, leak sealing, drain clearing, and bathroom fixture installations around your neighbourhood.',
    includes: [
      'Leak source inspection and pressure check',
      'Standard faucet washer or cartridge replacement labour',
      'Sink trap clearing for minor blockages',
    ],
    image: plumbingServiceImg,
    recommendedOrder: 3,
    addedOrder: 8,
  },
  {
    id: 'service-004',
    type: 'service',
    title: 'Interior Wall Painting & Touch-Up',
    price: 2400,
    priceUnit: 'starting',
    category: 'Painting',
    rating: 4.7,
    reviewCount: 11,
    availability: 'By appointment (Weekdays & Weekends)',
    location: 'Nearby area',
    provider: 'Sample Provider',
    description:
      'Clean single-room painting, accent walls, and move-out plaster touch-ups with low-odour finishes.',
    includes: [
      'Surface sanding and minor crack putty prep',
      'Furniture and floor drop-cloth masking',
      'Two-coat roller and brush application',
    ],
    image: paintingServiceImg,
    recommendedOrder: 4,
    addedOrder: 7,
  },
  {
    id: 'service-005',
    type: 'service',
    title: 'Appliance & Wall Mount Installation',
    price: 450,
    priceUnit: 'starting',
    category: 'Installation',
    location: 'Nearby area',
    provider: 'Sample Provider',
    description:
      'TV wall mounting, shelving alignment, and washing machine inlet setup for new home moves.',
    includes: [
      'Wall stud and level alignment check',
      'Mounting of customer-provided bracket or inlet hose',
    ],
    image: applianceServiceImg,
    recommendedOrder: 5,
    addedOrder: 3,
  },
];
