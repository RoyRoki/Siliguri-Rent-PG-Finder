import { 
  collection, 
  getDocs, 
  doc, 
  getDoc,
  query,
  orderBy,
  limit
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { removeOwnerDetails, removeOwnerDetailsFromArray } from '../utils/dataFilter';

// Secure property service that handles data filtering based on user role
export const secureRentService = {
  // Get all rent properties with proper data filtering
  getAll: async (filters = {}, user = null) => {
    try {
      let q = collection(db, 'rents');
      const queryConstraints = [orderBy('createdAt', 'desc')];

      if (filters.limit) {
        queryConstraints.push(limit(filters.limit));
      }

      q = query(q, ...queryConstraints);
      const querySnapshot = await getDocs(q);
      
      let properties = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Apply data filtering based on user role
      properties = removeOwnerDetailsFromArray(properties);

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

  // Get rent property by ID with proper data filtering
  getById: async (id, user = null) => {
    try {
      const docRef = doc(db, 'rents', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const property = { id: docSnap.id, ...docSnap.data() };
        
        // Apply data filtering based on user role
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

// Secure PG properties service
export const securePGService = {
  // Get all PG properties with proper data filtering
  getAll: async (filters = {}, user = null) => {
    try {
      let q = collection(db, 'pgs');
      const queryConstraints = [orderBy('createdAt', 'desc')];

      if (filters.limit) {
        queryConstraints.push(limit(filters.limit));
      }

      q = query(q, ...queryConstraints);
      const querySnapshot = await getDocs(q);
      
      let properties = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Apply data filtering based on user role
      properties = removeOwnerDetailsFromArray(properties);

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

  // Get PG property by ID with proper data filtering
  getById: async (id, user = null) => {
    try {
      const docRef = doc(db, 'pgs', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const property = { id: docSnap.id, ...docSnap.data() };
        
        // Apply data filtering based on user role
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

// Secure search service
export const secureSearchService = {
  // Search properties with proper data filtering
  search: async (searchTerm, filters = {}, user = null) => {
    try {
      const [rentResults, pgResults] = await Promise.all([
        secureRentService.getAll(filters, user),
        securePGService.getAll(filters, user)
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
