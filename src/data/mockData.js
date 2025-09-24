// Mock data for development and testing

export const mockRentProperties = [
  {
    id: 'rent_1',
    type: 'rent',
    title: '2BHK Apartment in Sevoke Road',
    location: 'Sevoke Road',
    subLocation: 'Near City Center Mall',
    rent: 8000,
    securityDeposit: 16000,
    roomSize: 250, // sq ft
    floor: 2,
    totalFloors: 4,
    withBathroom: true,
    withBalcony: true,
    furnished: true,
    nearRoad: true,
    amenities: ['Furnished', 'AC', 'Balcony', 'Parking', 'Security'],
    ownerName: 'Rajesh Kumar',
    ownerPhone: '9876543210',
    mapLocation: 'https://maps.google.com/?q=Sevoke+Road+Siliguri',
    description: 'Beautiful 2BHK apartment with modern amenities in prime location.',
    media: [
      { type: 'image', url: '/images/rent1_1.jpg' },
      { type: 'image', url: '/images/rent1_2.jpg' },
      { type: 'image', url: '/images/rent1_3.jpg' }
    ],
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  },
  {
    id: 'rent_2', 
    type: 'rent',
    title: '1BHK Room in Hill Cart Road',
    location: 'Hill Cart Road',
    subLocation: 'Near NJP Railway Station',
    rent: 5500,
    securityDeposit: 11000,
    roomSize: 180,
    floor: 1,
    totalFloors: 3,
    withBathroom: true,
    withBalcony: false,
    furnished: false,
    nearRoad: true,
    amenities: ['Separate Kitchen', 'Parking', 'Water 24x7'],
    ownerName: 'Priya Sharma',
    ownerPhone: '9876543211',
    mapLocation: 'https://maps.google.com/?q=Hill+Cart+Road+Siliguri',
    description: 'Spacious 1BHK with kitchen facilities near railway station.',
    media: [
      { type: 'image', url: '/images/rent2_1.jpg' },
      { type: 'image', url: '/images/rent2_2.jpg' }
    ],
    isActive: true,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20')
  }
];

// Empty mock PG properties - use Firebase data instead
export const mockPGProperties = [];

export const mockLeads = [
  {
    id: 'lead_1',
    name: 'Amit Singh',
    phone: '9876543214',
    email: 'amit.singh@email.com',
    whatsapp: '9876543214',
    preferredLocation: 'Sevoke Road',
    budgetRange: { min: 6000, max: 10000 },
    propertyType: 'rent',
    status: 'new',
    source: 'website',
    interactions: [],
    createdAt: new Date('2024-01-25'),
    updatedAt: new Date('2024-01-25')
  },
  {
    id: 'lead_2',
    name: 'Priya Verma',
    phone: '9876543215',
    email: 'priya.v@email.com',
    whatsapp: '9876543215',
    preferredLocation: 'Pradhan Nagar',
    budgetRange: { min: 4000, max: 6000 },
    propertyType: 'pg',
    status: 'contacted',
    source: 'website',
    interactions: [
      {
        id: '1',
        type: 'call',
        notes: 'Interested in girls PG, looking for AC room',
        timestamp: new Date('2024-01-26').toISOString(),
        createdBy: 'admin'
      }
    ],
    createdAt: new Date('2024-01-24'),
    updatedAt: new Date('2024-01-26')
  }
];

export const mockUserRegistrations = [
  {
    id: 'reg_1',
    name: 'Rohit Kumar',
    phone: '9876543216',
    email: 'rohit.k@email.com',
    whatsapp: '9876543216',
    preferredLocation: 'Hill Cart Road',
    budgetRange: { min: 5000, max: 8000 },
    propertyType: 'both',
    registeredAt: new Date('2024-01-20'),
    isActive: true,
    notifications: {
      email: true,
      whatsapp: true
    }
  },
  {
    id: 'reg_2',
    name: 'Sneha Agarwal',
    phone: '9876543217',
    email: 'sneha.a@email.com',
    preferredLocation: 'Matigara',
    budgetRange: { min: 4000, max: 7000 },
    propertyType: 'pg',
    registeredAt: new Date('2024-01-23'),
    isActive: true,
    notifications: {
      email: true,
      whatsapp: false
    }
  }
];

// Helper function to get all properties
export const getAllProperties = () => {
  return [...mockRentProperties, ...mockPGProperties].sort((a, b) => 
    new Date(b.createdAt) - new Date(a.createdAt)
  );
};

// Helper function to search properties
export const searchProperties = (searchTerm, filters = {}) => {
  let properties = getAllProperties();
  
  // Filter by search term
  if (searchTerm) {
    properties = properties.filter(property =>
      property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }
  
  // Filter by type
  if (filters.type && filters.type !== 'both') {
    properties = properties.filter(property => property.type === filters.type);
  }
  
  // Filter by location
  if (filters.location) {
    properties = properties.filter(property => 
      property.location === filters.location
    );
  }
  
  // Filter by price range
  if (filters.minPrice || filters.maxPrice) {
    properties = properties.filter(property => {
      const price = property.type === 'rent' ? property.rent : property.minPrice;
      const matchesMin = !filters.minPrice || price >= filters.minPrice;
      const matchesMax = !filters.maxPrice || price <= filters.maxPrice;
      return matchesMin && matchesMax;
    });
  }
  
  return properties;
};

// Helper function to get property by ID and type
export const getPropertyById = (id, type) => {
  const properties = type === 'rent' ? mockRentProperties : mockPGProperties;
  return properties.find(property => property.id === id);
};