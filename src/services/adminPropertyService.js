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
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage } from '../config/firebase';

// Property types
export const PROPERTY_TYPES = {
  RENT: 'rent',
  PG: 'pg'
};

// PG types
export const PG_TYPES = {
  BOYS: 'boys',
  GIRLS: 'girls',
  CO_LIVING: 'co_living'
};

// Admin Rent properties service - shows all data including owner details
export const adminRentService = {
  // Get all rent properties with owner details
  getAll: async (filters = {}) => {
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

  // Get rent property by ID with owner details
  getById: async (id) => {
    try {
      const docRef = doc(db, 'rents', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      } else {
        throw new Error('Property not found');
      }
    } catch (error) {
      console.error('Get rent property error:', error);
      throw error;
    }
  }
};

// Admin PG properties service - shows all data including owner details
export const adminPGService = {
  // Get all PG properties with owner details
  getAll: async (filters = {}) => {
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

  // Get PG property by ID with owner details
  getById: async (id) => {
    try {
      const docRef = doc(db, 'pgs', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      } else {
        throw new Error('PG property not found');
      }
    } catch (error) {
      console.error('Get PG property error:', error);
      throw error;
    }
  }
};
