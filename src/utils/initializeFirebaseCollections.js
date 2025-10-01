import { 
  collection, 
  addDoc, 
  getDocs,
  doc,
  getDoc
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Sample data for initialization
const sampleBrokers = [
  {
    name: 'Rajesh Kumar',
    mobile: '9876543210',
    whatsapp: '9876543210',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    location: 'Sevoke Road',
    experience: '5+ years',
    propertiesListed: 45,
    rating: 4.8,
    verified: true,
    responseTime: '1 hour',
    joinedDate: 'Jan 2020'
  },
  {
    name: 'Priya Sharma',
    mobile: '9876543211',
    whatsapp: '9876543211',
    image: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    location: 'Hill Cart Road',
    experience: '3+ years',
    propertiesListed: 32,
    rating: 4.6,
    verified: true,
    responseTime: '2 hours',
    joinedDate: 'Mar 2021'
  },
  {
    name: 'Amit Singh',
    mobile: '9876543212',
    whatsapp: '9876543212',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    location: 'Pradhan Nagar',
    experience: '7+ years',
    propertiesListed: 67,
    rating: 4.9,
    verified: true,
    responseTime: '30 minutes',
    joinedDate: 'Jan 2019'
  },
  {
    name: 'Sneha Agarwal',
    mobile: '9876543213',
    whatsapp: '9876543213',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    location: 'Matigara',
    experience: '4+ years',
    propertiesListed: 28,
    rating: 4.7,
    verified: true,
    responseTime: '1 hour',
    joinedDate: 'Jun 2020'
  }
];

const sampleLocations = [
  { name: 'Sevoke Road', area: 'Central Siliguri', popular: true },
  { name: 'Hill Cart Road', area: 'Central Siliguri', popular: true },
  { name: 'Pradhan Nagar', area: 'North Siliguri', popular: true },
  { name: 'Matigara', area: 'North Siliguri', popular: false },
  { name: 'Bidhan Nagar', area: 'East Siliguri', popular: false },
  { name: 'Sukna', area: 'South Siliguri', popular: false },
  { name: 'Bagdogra', area: 'Airport Area', popular: true },
  { name: 'NJP Railway Station Area', area: 'Railway Area', popular: true },
  { name: 'City Center', area: 'Central Siliguri', popular: true },
  { name: 'Salugara', area: 'South Siliguri', popular: false }
];

const sampleAmenities = [
  { name: 'WiFi', category: 'internet', icon: 'wifi' },
  { name: 'AC', category: 'comfort', icon: 'snowflake' },
  { name: 'Parking', category: 'transport', icon: 'truck' },
  { name: 'Security', category: 'safety', icon: 'shield-check' },
  { name: 'Lift', category: 'accessibility', icon: 'arrow-up' },
  { name: 'Gym', category: 'fitness', icon: 'dumbbell' },
  { name: 'Swimming Pool', category: 'recreation', icon: 'water' },
  { name: 'Garden', category: 'outdoor', icon: 'tree' },
  { name: 'Balcony', category: 'outdoor', icon: 'home' },
  { name: 'Furnished', category: 'furnishing', icon: 'sofa' },
  { name: 'Meals', category: 'food', icon: 'utensils' },
  { name: 'Laundry', category: 'services', icon: 'shirt' },
  { name: 'Housekeeping', category: 'services', icon: 'broom' }
];

// Initialize collections with sample data
export const initializeFirebaseCollections = async () => {
  try {
    console.log('🚀 Initializing Firebase collections...');

    // Initialize brokers
    const brokersSnapshot = await getDocs(collection(db, 'brokers'));
    if (brokersSnapshot.empty) {
      console.log('📝 Adding sample brokers...');
      for (const broker of sampleBrokers) {
        await addDoc(collection(db, 'brokers'), {
          ...broker,
          createdAt: new Date(),
          updatedAt: new Date(),
          isActive: true
        });
      }
      console.log('✅ Brokers initialized');
    } else {
      console.log('ℹ️ Brokers collection already has data');
    }

    // Initialize locations
    const locationsSnapshot = await getDocs(collection(db, 'locations'));
    if (locationsSnapshot.empty) {
      console.log('📝 Adding sample locations...');
      for (const location of sampleLocations) {
        await addDoc(collection(db, 'locations'), {
          ...location,
          createdAt: new Date(),
          updatedAt: new Date(),
          isActive: true
        });
      }
      console.log('✅ Locations initialized');
    } else {
      console.log('ℹ️ Locations collection already has data');
    }

    // Initialize amenities
    const amenitiesSnapshot = await getDocs(collection(db, 'amenities'));
    if (amenitiesSnapshot.empty) {
      console.log('📝 Adding sample amenities...');
      for (const amenity of sampleAmenities) {
        await addDoc(collection(db, 'amenities'), {
          ...amenity,
          createdAt: new Date(),
          updatedAt: new Date(),
          isActive: true
        });
      }
      console.log('✅ Amenities initialized');
    } else {
      console.log('ℹ️ Amenities collection already has data');
    }

    console.log('🎉 Firebase collections initialization completed!');
    return true;
  } catch (error) {
    console.error('❌ Error initializing Firebase collections:', error);
    return false;
  }
};

// Check if collections are initialized
export const checkCollectionsInitialized = async () => {
  try {
    const [brokersSnapshot, locationsSnapshot, amenitiesSnapshot] = await Promise.all([
      getDocs(collection(db, 'brokers')),
      getDocs(collection(db, 'locations')),
      getDocs(collection(db, 'amenities'))
    ]);

    return {
      brokers: !brokersSnapshot.empty,
      locations: !locationsSnapshot.empty,
      amenities: !amenitiesSnapshot.empty,
      allInitialized: !brokersSnapshot.empty && !locationsSnapshot.empty && !amenitiesSnapshot.empty
    };
  } catch (error) {
    console.error('Error checking collections:', error);
    return {
      brokers: false,
      locations: false,
      amenities: false,
      allInitialized: false
    };
  }
};
