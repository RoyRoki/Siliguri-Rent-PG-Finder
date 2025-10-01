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
import { removeOwnerDetails, removeOwnerDetailsFromArray } from '../utils/dataFilter';

// Public property service - only returns data without owner details
export const publicRentService = {
  // Get all rent properties (public data only)
  getAll: async (filters = {}) => {
    try {
      let q = collection(db, 'rents');
      const queryConstraints = [orderBy('createdAt', 'desc')];

      if (filters.limit) {
        queryConstraints.push(limit(filters.limit));
      }

      q = query(q, ...queryConstraints);
      const querySnapshot = await getDocs(q);
      
      let properties = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const property = { id: doc.id, ...data };
        
        // Remove owner details for public access
        return removeOwnerDetails(property);
      });

      // Apply client-side filtering
      if (filters.location) {
        properties = properties.filter(property => 
          property.location?.toLowerCase().includes(filters.location.toLowerCase())
        );
      }
      if (filters.minPrice) {
        properties = properties.filter(property => 
          property.rent >= parseInt(filters.minPrice)
        );
      }
      if (filters.maxPrice) {
        properties = properties.filter(property => 
          property.rent <= parseInt(filters.maxPrice)
        );
      }
      if (filters.furnished !== undefined && filters.furnished !== '') {
        properties = properties.filter(property => 
          property.furnished === (filters.furnished === 'true')
        );
      }
      if (filters.withBathroom !== undefined && filters.withBathroom !== '') {
        properties = properties.filter(property => 
          property.withBathroom === (filters.withBathroom === 'true')
        );
      }
      if (filters.withBalcony !== undefined && filters.withBalcony !== '') {
        properties = properties.filter(property => 
          property.withBalcony === (filters.withBalcony === 'true')
        );
      }
      
      return properties;
    } catch (error) {
      console.error('Get rent properties error:', error);
      throw error;
    }
  },

  // Get rent property by ID (public data only)
  getById: async (id) => {
    try {
      const docRef = doc(db, 'rents', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        const property = { id: docSnap.id, ...data };
        
        // Remove owner details for public access
        return removeOwnerDetails(property);
      } else {
        throw new Error('Property not found');
      }
    } catch (error) {
      console.error('Get rent property error:', error);
      throw error;
    }
  }
};

// Public PG properties service - only returns data without owner details
export const publicPGService = {
  // Get all PG properties (public data only)
  getAll: async (filters = {}) => {
    try {
      let q = collection(db, 'pgs');
      const queryConstraints = [orderBy('createdAt', 'desc')];

      if (filters.limit) {
        queryConstraints.push(limit(filters.limit));
      }

      q = query(q, ...queryConstraints);
      const querySnapshot = await getDocs(q);
      
      let properties = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const property = { id: doc.id, ...data };
        
        // Remove owner details for public access
        return removeOwnerDetails(property);
      });

      // Apply client-side filtering
      if (filters.pgType) {
        properties = properties.filter(property => 
          property.pgType === filters.pgType
        );
      }
      if (filters.location) {
        properties = properties.filter(property => 
          property.location?.toLowerCase().includes(filters.location.toLowerCase())
        );
      }
      if (filters.minPrice) {
        properties = properties.filter(property => 
          property.minPrice >= parseInt(filters.minPrice)
        );
      }
      if (filters.maxPrice) {
        properties = properties.filter(property => 
          property.maxPrice <= parseInt(filters.maxPrice)
        );
      }
      
      return properties;
    } catch (error) {
      console.error('Get PG properties error:', error);
      throw error;
    }
  },

  // Get PG property by ID (public data only)
  getById: async (id) => {
    try {
      const docRef = doc(db, 'pgs', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        const property = { id: docSnap.id, ...data };
        
        // Remove owner details for public access
        return removeOwnerDetails(property);
      } else {
        throw new Error('PG property not found');
      }
    } catch (error) {
      console.error('Get PG property error:', error);
      throw error;
    }
  }
};

// Public search service
export const publicSearchService = {
  // Search properties (public data only)
  search: async (searchTerm, filters = {}) => {
    try {
      const [rentResults, pgResults] = await Promise.all([
        publicRentService.getAll(filters),
        publicPGService.getAll(filters)
      ]);

      // Simple text search
      const filterBySearchTerm = (properties) => {
        if (!searchTerm) return properties;
        
        return properties.filter(property => 
          property.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          property.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          property.amenities?.some(amenity => 
            amenity.toLowerCase().includes(searchTerm.toLowerCase())
          )
        );
      };

      return {
        rents: filterBySearchTerm(rentResults),
        pgs: filterBySearchTerm(pgResults),
        total: filterBySearchTerm([...rentResults, ...pgResults]).length
      };
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
  }
};
