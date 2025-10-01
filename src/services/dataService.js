import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Brokers service
export const brokersService = {
  // Get all brokers
  getAll: async () => {
    try {
      const q = query(collection(db, 'brokers'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Get brokers error:', error);
      throw error;
    }
  },

  // Get broker by ID
  getById: async (id) => {
    try {
      const docRef = doc(db, 'brokers', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      } else {
        throw new Error('Broker not found');
      }
    } catch (error) {
      console.error('Get broker error:', error);
      throw error;
    }
  },

  // Get random broker
  getRandom: async () => {
    try {
      const brokers = await brokersService.getAll();
      if (brokers.length === 0) return null;
      return brokers[Math.floor(Math.random() * brokers.length)];
    } catch (error) {
      console.error('Get random broker error:', error);
      throw error;
    }
  },

  // Add broker
  add: async (brokerData) => {
    try {
      const data = {
        ...brokerData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true
      };
      const docRef = await addDoc(collection(db, 'brokers'), data);
      return { id: docRef.id, ...data };
    } catch (error) {
      console.error('Add broker error:', error);
      throw error;
    }
  }
};

// Locations service
export const locationsService = {
  // Get all locations
  getAll: async () => {
    try {
      const q = query(collection(db, 'locations'), orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Get locations error:', error);
      // Return empty array if locations collection doesn't exist or has permission issues
      return [];
    }
  },

  // Get location suggestions for search
  getSuggestions: async (searchTerm = '') => {
    try {
      const locations = await locationsService.getAll();
      if (!searchTerm) return locations;
      
      return locations.filter(location =>
        location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        location.area?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } catch (error) {
      console.error('Get location suggestions error:', error);
      throw error;
    }
  },

  // Add location
  add: async (locationData) => {
    try {
      const data = {
        ...locationData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true
      };
      const docRef = await addDoc(collection(db, 'locations'), data);
      return { id: docRef.id, ...data };
    } catch (error) {
      console.error('Add location error:', error);
      throw error;
    }
  }
};

// Amenities service
export const amenitiesService = {
  // Get all amenities
  getAll: async () => {
    try {
      const q = query(collection(db, 'amenities'), orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Get amenities error:', error);
      throw error;
    }
  },

  // Get amenities by category
  getByCategory: async (category) => {
    try {
      const q = query(
        collection(db, 'amenities'), 
        where('category', '==', category),
        orderBy('name', 'asc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Get amenities by category error:', error);
      throw error;
    }
  },

  // Add amenity
  add: async (amenityData) => {
    try {
      const data = {
        ...amenityData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true
      };
      const docRef = await addDoc(collection(db, 'amenities'), data);
      return { id: docRef.id, ...data };
    } catch (error) {
      console.error('Add amenity error:', error);
      throw error;
    }
  }
};

// Reviews service
export const reviewsService = {
  // Get reviews for a property
  getByPropertyId: async (propertyId, propertyType) => {
    try {
      const q = query(
        collection(db, 'reviews'),
        where('propertyId', '==', propertyId),
        where('propertyType', '==', propertyType),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Get reviews error:', error);
      throw error;
    }
  },

  // Add review
  add: async (reviewData) => {
    try {
      const data = {
        ...reviewData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true
      };
      const docRef = await addDoc(collection(db, 'reviews'), data);
      return { id: docRef.id, ...data };
    } catch (error) {
      console.error('Add review error:', error);
      throw error;
    }
  },

  // Update review
  update: async (id, reviewData) => {
    try {
      const docRef = doc(db, 'reviews', id);
      await updateDoc(docRef, {
        ...reviewData,
        updatedAt: serverTimestamp()
      });
      return { id, ...reviewData };
    } catch (error) {
      console.error('Update review error:', error);
      throw error;
    }
  },

  // Delete review
  delete: async (id) => {
    try {
      await deleteDoc(doc(db, 'reviews', id));
      return { success: true };
    } catch (error) {
      console.error('Delete review error:', error);
      throw error;
    }
  }
};

// Search service for suggestions
export const searchSuggestionsService = {
  // Get property suggestions
  getPropertySuggestions: async (searchTerm) => {
    try {
      const [rentProperties, pgProperties] = await Promise.all([
        getDocs(query(collection(db, 'rents'), limit(5))),
        getDocs(query(collection(db, 'pgs'), limit(5)))
      ]);

      const allProperties = [
        ...rentProperties.docs.map(doc => ({ id: doc.id, ...doc.data(), type: 'rent' })),
        ...pgProperties.docs.map(doc => ({ id: doc.id, ...doc.data(), type: 'pg' }))
      ];

      if (!searchTerm) return allProperties.slice(0, 10);

      return allProperties.filter(property =>
        property.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.description?.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 10);
    } catch (error) {
      console.error('Get property suggestions error:', error);
      throw error;
    }
  },

  // Get location suggestions
  getLocationSuggestions: async (searchTerm) => {
    try {
      return await locationsService.getSuggestions(searchTerm);
    } catch (error) {
      console.error('Get location suggestions error:', error);
      throw error;
    }
  }
};

// Combined data service for backward compatibility
export const dataService = {
  // Get all properties (rent + PG)
  getAllProperties: async (filters = {}) => {
    try {
      const [rentProperties, pgProperties] = await Promise.all([
        getDocs(query(collection(db, 'rents'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'pgs'), orderBy('createdAt', 'desc')))
      ]);

      const allProperties = [
        ...rentProperties.docs.map(doc => ({ id: doc.id, ...doc.data(), type: 'rent' })),
        ...pgProperties.docs.map(doc => ({ id: doc.id, ...doc.data(), type: 'pg' }))
      ];

      // Apply filters
      let filtered = allProperties;
      
      if (filters.type && filters.type !== 'both') {
        filtered = filtered.filter(property => property.type === filters.type);
      }
      
      if (filters.location) {
        filtered = filtered.filter(property => 
          property.location?.toLowerCase().includes(filters.location.toLowerCase())
        );
      }
      
      if (filters.minPrice) {
        filtered = filtered.filter(property => {
          const price = property.type === 'rent' ? property.rent : property.minPrice;
          return price >= parseInt(filters.minPrice);
        });
      }
      
      if (filters.maxPrice) {
        filtered = filtered.filter(property => {
          const price = property.type === 'rent' ? property.rent : property.maxPrice;
          return price <= parseInt(filters.maxPrice);
        });
      }

      // Sort by creation date
      const sorted = filtered.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.() || new Date(a.createdAt);
        const bTime = b.createdAt?.toDate?.() || new Date(b.createdAt);
        return bTime - aTime;
      });

      // Apply limit if specified
      if (filters.limit) {
        return sorted.slice(0, parseInt(filters.limit));
      }

      return sorted;
    } catch (error) {
      console.error('Get all properties error:', error);
      throw error;
    }
  },

  // Search properties
  searchProperties: async (searchTerm, filters = {}) => {
    try {
      const allProperties = await dataService.getAllProperties(filters);
      
      if (!searchTerm) return allProperties;
      
      return allProperties.filter(property =>
        property.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.amenities?.some(amenity => 
          amenity.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } catch (error) {
      console.error('Search properties error:', error);
      throw error;
    }
  }
};
