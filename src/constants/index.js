// Siliguri locations/areas
export const SILIGURI_LOCATIONS = [
  'Sevoke Road',
  'Hill Cart Road',
  'Matigara',
  'Pradhan Nagar',
  'Ashighar',
  'Jalpaiguri Road',
  'Sukanta Nagar',
  'Kawakhali',
  'Bhaktinagar',
  'Hakimpara',
  'Salugara',
  'Champasari',
  'Dabgram',
  'Fulbari',
  'Rangapani',
  'Station Feeder Road',
  'Hospital Para',
  'College Para',
  'Subhash Pally',
  'Hakim Para'
];

// Property amenities
export const AMENITIES = [
  'WiFi',
  'AC/Cooler',
  'Attached Bathroom',
  'Balcony',
  'Furnished',
  'Semi-Furnished',
  'Parking',
  'Security',
  'Elevator',
  'Power Backup',
  'Water Supply 24x7',
  'Near Bus Stop',
  'Near Market',
  'Near Hospital',
  'Near College/School'
];

// Rent property amenities
export const RENT_AMENITIES = [
  'Attached Bathroom',
  'Shared Bathroom',
  'Balcony',
  'Fully Furnished',
  'Semi-Furnished',
  'Unfurnished',
  'Kitchen Access',
  'Separate Kitchen',
  'Parking Space',
  'Security Guard',
  'CCTV',
  'Power Backup',
  'Water Supply 24x7'
];

// PG amenities
export const PG_AMENITIES = [
  'WiFi',
  'AC/Fan',
  'Attached Bathroom',
  'Shared Bathroom',
  'Meals Included',
  'Laundry Service',
  'Room Cleaning',
  'Security',
  'CCTV Surveillance',
  'Visitor Policy',
  'Power Backup',
  'Common TV/Recreation',
  'Study Room',
  'Parking',
  'Near Bus Stop'
];

// Price ranges
export const PRICE_RANGES = [
  { label: 'Under ₹5,000', min: 0, max: 5000 },
  { label: '₹5,000 - ₹10,000', min: 5000, max: 10000 },
  { label: '₹10,000 - ₹15,000', min: 10000, max: 15000 },
  { label: '₹15,000 - ₹20,000', min: 15000, max: 20000 },
  { label: '₹20,000 - ₹30,000', min: 20000, max: 30000 },
  { label: 'Above ₹30,000', min: 30000, max: 100000 }
];

// Property types
export const PROPERTY_TYPES = {
  RENT: 'rent',
  PG: 'pg',
  BOTH: 'both'
};

// PG types
export const PG_TYPES = {
  BOYS: 'boys',
  GIRLS: 'girls',
  CO_LIVING: 'co_living'
};

// Meal plans for PG
export const MEAL_DAYS = [
  'Monday',
  'Tuesday', 
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

export const MEAL_TYPES = [
  'Breakfast',
  'Lunch',
  'Evening Snacks',
  'Dinner'
];

// Room sizes (in sq ft)
export const ROOM_SIZES = [
  { label: 'Small (< 100 sq ft)', min: 0, max: 100 },
  { label: 'Medium (100-200 sq ft)', min: 100, max: 200 },
  { label: 'Large (200-300 sq ft)', min: 200, max: 300 },
  { label: 'Extra Large (> 300 sq ft)', min: 300, max: 1000 }
];

// Form validation patterns
export const VALIDATION_PATTERNS = {
  PHONE: /^[6-9]\d{9}$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  WHATSAPP: /^[6-9]\d{9}$/
};

// API endpoints (if using external APIs)
export const API_ENDPOINTS = {
  MAPS: 'https://maps.googleapis.com/maps/api',
  GEOCODING: 'https://maps.googleapis.com/maps/api/geocode'
};

// Default images for properties (placeholders)
export const DEFAULT_IMAGES = {
  RENT: '/images/default-rent.jpg',
  PG: '/images/default-pg.jpg',
  PROPERTY: '/images/default-property.jpg'
};

// Social media links
export const SOCIAL_LINKS = {
  WHATSAPP: 'https://wa.me',
  FACEBOOK: 'https://facebook.com',
  INSTAGRAM: 'https://instagram.com'
};

// Contact information
export const CONTACT_INFO = {
  PHONE: '+91-9876543210',
  EMAIL: 'info@siligurirents.com',
  WHATSAPP: '+91-9876543210',
  ADDRESS: 'Siliguri, West Bengal, India'
};

// Feature flags
export const FEATURES = {
  ENABLE_PHONE_AUTH: false,
  ENABLE_GOOGLE_MAPS: true,
  ENABLE_NOTIFICATIONS: true,
  ENABLE_ANALYTICS: true
};

// Default broker information for users
export const DEFAULT_BROKER = {
  name: 'Siliguri Property Hub',
  phone: '+91 9876543210',
  email: 'info@siliguripropertyhub.com',
  whatsapp: '+91 9876543210',
  image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
  responseTime: '2 hours',
  rating: 4.8,
  propertiesListed: '150+',
  joinedDate: '2020',
  verified: true,
  mobile: '+91 9876543210'
};