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
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage, auth } from '../config/firebase';
import cloudinaryUploadService from './cloudinaryUploadService';

// Dual collection service - handles both public and owner collections
export const dualRentService = {
  // Add rent property to both collections
  add: async (propertyData, mediaArray = []) => {
    try {
      const mediaUrls = mediaArray.length > 0 ? await uploadNewMedia(mediaArray, 'rents') : [];
      
      // Split data into public and owner collections
      const { publicData, ownerData } = splitRentPropertyData({
        ...propertyData,
        media: mediaUrls,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true
      });

      const batch = writeBatch(db);
      
      // Add to public collection
      const publicRef = doc(collection(db, 'rents'));
      batch.set(publicRef, publicData);
      
      // Add to owner collection
      const ownerRef = doc(collection(db, 'rent_owners'));
      batch.set(ownerRef, {
        ...ownerData,
        propertyId: publicRef.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      await batch.commit();
      
      return { 
        id: publicRef.id, 
        ...publicData,
        // Return owner data for admin use
        ownerData: ownerData
      };
    } catch (error) {
      console.error('Add rent property error:', error);
      throw error;
    }
  },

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
      
      let properties = querySnapshot.docs.map(doc => ({
        id: doc.id,
        type: 'rent', // Ensure rent properties have the correct type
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

  // Get rent property by ID (public data only)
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
  },

  // Update rent property in both collections
  update: async (id, propertyData, mediaArray = []) => {
    try {
      const existingProperty = await dualRentService.getById(id);
      let mediaUrls = existingProperty.media || [];

      if (mediaArray.length > 0) {
        // Check if there are any new files to upload
        const hasNewFiles = mediaArray.some(media => media.isNew && media.file);
        if (hasNewFiles) {
          mediaUrls = await uploadNewMedia(mediaArray, 'rents');
        } else {
          // No new files, just use the existing media from the array
          mediaUrls = mediaArray;
        }
      }

      // Split updated data
      const { publicData, ownerData } = splitRentPropertyData({
        ...propertyData,
        media: mediaUrls,
        updatedAt: serverTimestamp()
      });

      const batch = writeBatch(db);
      
      // Update public collection
      const publicRef = doc(db, 'rents', id);
      batch.update(publicRef, publicData);
      
      // Update owner collection
      const ownerRef = doc(db, 'rent_owners', id);
      batch.update(ownerRef, {
        ...ownerData,
        updatedAt: serverTimestamp()
      });
      
      await batch.commit();
      
      return { id, ...publicData };
    } catch (error) {
      console.error('Update rent property error:', error);
      throw error;
    }
  },

  // Delete rent property from both collections
  delete: async (id) => {
    try {
      const property = await dualRentService.getById(id);
      
      // Delete associated files
      if (property.media && property.media.length > 0) {
        await Promise.all(
          property.media.map(url => deleteFileByUrl(url))
        );
      }

      const batch = writeBatch(db);
      
      // Delete from public collection
      batch.delete(doc(db, 'rents', id));
      
      // Delete from owner collection
      batch.delete(doc(db, 'rent_owners', id));
      
      await batch.commit();
      
      return { success: true };
    } catch (error) {
      console.error('Delete rent property error:', error);
      throw error;
    }
  }
};

// Dual PG service - handles both public and owner collections
export const dualPGService = {
  // Add PG property to both collections
  add: async (propertyData, mediaArray = []) => {
    try {
      const mediaUrls = mediaArray.length > 0 ? await uploadNewMedia(mediaArray, 'pgs') : [];
      
      // Calculate price range from room options
      const priceRange = calculatePriceRange(propertyData.roomOptions);
      
      // Split data into public and owner collections
      const { publicData, ownerData } = splitPGPropertyData({
        ...propertyData,
        type: 'pg',
        media: mediaUrls,
        minPrice: priceRange.min,
        maxPrice: priceRange.max,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true
      });

      const batch = writeBatch(db);
      
      // Add to public collection
      const publicRef = doc(collection(db, 'pgs'));
      batch.set(publicRef, publicData);
      
      // Add to owner collection
      const ownerRef = doc(collection(db, 'pg_owners'));
      batch.set(ownerRef, {
        ...ownerData,
        propertyId: publicRef.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      await batch.commit();
      
      return { 
        id: publicRef.id, 
        ...publicData,
        // Return owner data for admin use
        ownerData: ownerData
      };
    } catch (error) {
      console.error('Add PG property error:', error);
      throw error;
    }
  },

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
      
      let properties = querySnapshot.docs.map(doc => ({
        id: doc.id,
        type: 'pg', // Ensure PG properties have the correct type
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

  // Get PG property by ID (public data only)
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
  },

  // Update PG property in both collections
  update: async (id, propertyData, mediaArray = []) => {
    try {
      const existingProperty = await dualPGService.getById(id);
      let mediaUrls = existingProperty.media || [];

      if (mediaArray.length > 0) {
        // Check if there are any new files to upload
        const hasNewFiles = mediaArray.some(media => media.isNew && media.file);
        if (hasNewFiles) {
          mediaUrls = await uploadNewMedia(mediaArray, 'pgs');
        } else {
          // No new files, just use the existing media from the array
          mediaUrls = mediaArray;
        }
      }

      // Recalculate price range if room options changed
      const priceRange = calculatePriceRange(propertyData.roomOptions);

      // Split updated data
      const { publicData, ownerData } = splitPGPropertyData({
        ...propertyData,
        media: mediaUrls,
        minPrice: priceRange.min,
        maxPrice: priceRange.max,
        updatedAt: serverTimestamp()
      });

      const batch = writeBatch(db);
      
      // Update public collection
      const publicRef = doc(db, 'pgs', id);
      batch.update(publicRef, publicData);
      
      // Update owner collection
      const ownerRef = doc(db, 'pg_owners', id);
      batch.update(ownerRef, {
        ...ownerData,
        updatedAt: serverTimestamp()
      });
      
      await batch.commit();
      
      return { id, ...publicData };
    } catch (error) {
      console.error('Update PG property error:', error);
      throw error;
    }
  },

  // Delete PG property from both collections
  delete: async (id) => {
    try {
      const property = await dualPGService.getById(id);
      
      // Delete associated files
      if (property.media && property.media.length > 0) {
        await Promise.all(
          property.media.map(mediaItem => {
            if (typeof mediaItem === 'string') {
              return deleteFileByUrl(mediaItem);
            } else if (mediaItem.url) {
              return deleteFileByUrl(mediaItem.url);
            }
          })
        );
      }

      const batch = writeBatch(db);
      
      // Delete from public collection
      batch.delete(doc(db, 'pgs', id));
      
      // Delete from owner collection
      batch.delete(doc(db, 'pg_owners', id));
      
      await batch.commit();
      
      return { success: true };
    } catch (error) {
      console.error('Delete PG property error:', error);
      throw error;
    }
  }
};

// Fallback service for existing data structure (before migration)
export const fallbackAdminService = {
  // Get all PG properties (fallback for existing data)
  getAllPGs: async (filters = {}) => {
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
        type: 'pg', // Ensure PG properties have the correct type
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
      console.error('Get all PGs fallback error:', error);
      throw error;
    }
  },

  // Get all rent properties (fallback for existing data)
  getAllRents: async (filters = {}) => {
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
        type: 'rent', // Ensure rent properties have the correct type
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
      console.error('Get all rents fallback error:', error);
      throw error;
    }
  },

  // Update PG property (fallback for existing data)
  updatePG: async (id, propertyData, mediaArray = []) => {
    try {
      const existingProperty = await fallbackAdminService.getPGById(id);
      let mediaUrls = existingProperty.media || [];

      if (mediaArray.length > 0) {
        // Check if there are any new files to upload
        const hasNewFiles = mediaArray.some(media => media.isNew && media.file);
        if (hasNewFiles) {
          mediaUrls = await uploadNewMedia(mediaArray, 'pgs');
        } else {
          // No new files, just use the existing media from the array
          mediaUrls = mediaArray;
        }
      }

      // Recalculate price range if room options changed
      const priceRange = calculatePriceRange(propertyData.roomOptions);

      const updateData = {
        ...propertyData,
        media: mediaUrls,
        minPrice: priceRange.min,
        maxPrice: priceRange.max,
        updatedAt: serverTimestamp()
      };

      const pgRef = doc(db, 'pgs', id);
      await updateDoc(pgRef, updateData);

      return { id, ...updateData };
    } catch (error) {
      console.error('Update PG fallback error:', error);
      throw error;
    }
  },

  // Update rent property (fallback for existing data)
  updateRent: async (id, propertyData, mediaArray = []) => {
    try {
      const existingProperty = await fallbackAdminService.getRentById(id);
      let mediaUrls = existingProperty.media || [];

      if (mediaArray.length > 0) {
        // Check if there are any new files to upload
        const hasNewFiles = mediaArray.some(media => media.isNew && media.file);
        if (hasNewFiles) {
          mediaUrls = await uploadNewMedia(mediaArray, 'rents');
        } else {
          // No new files, just use the existing media from the array
          mediaUrls = mediaArray;
        }
      }

      const updateData = {
        ...propertyData,
        media: mediaUrls,
        updatedAt: serverTimestamp()
      };

      const rentRef = doc(db, 'rents', id);
      await updateDoc(rentRef, updateData);

      return { id, ...updateData };
    } catch (error) {
      console.error('Update rent fallback error:', error);
      throw error;
    }
  },

  // Delete PG property (fallback for existing data)
  deletePG: async (id) => {
    try {
      const property = await fallbackAdminService.getPGById(id);
      
      // Delete associated files
      if (property.media && property.media.length > 0) {
        await Promise.all(
          property.media.map(mediaItem => {
            if (typeof mediaItem === 'string') {
              return deleteFileByUrl(mediaItem);
            } else if (mediaItem.url) {
              return deleteFileByUrl(mediaItem.url);
            }
          })
        );
      }

      await deleteDoc(doc(db, 'pgs', id));
      return { success: true };
    } catch (error) {
      console.error('Delete PG fallback error:', error);
      throw error;
    }
  },

  // Delete rent property (fallback for existing data)
  deleteRent: async (id) => {
    try {
      const property = await fallbackAdminService.getRentById(id);
      
      // Delete associated files
      if (property.media && property.media.length > 0) {
        await Promise.all(
          property.media.map(url => deleteFileByUrl(url))
        );
      }

      await deleteDoc(doc(db, 'rents', id));
      return { success: true };
    } catch (error) {
      console.error('Delete rent fallback error:', error);
      throw error;
    }
  },

  // Get PG by ID (fallback)
  getPGById: async (id) => {
    try {
      const docRef = doc(db, 'pgs', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      } else {
        throw new Error('PG property not found');
      }
    } catch (error) {
      console.error('Get PG by ID fallback error:', error);
      throw error;
    }
  },

  // Get rent by ID (fallback)
  getRentById: async (id) => {
    try {
      const docRef = doc(db, 'rents', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      } else {
        throw new Error('Rent property not found');
      }
    } catch (error) {
      console.error('Get rent by ID fallback error:', error);
      throw error;
    }
  }
};

// Admin service - can access both collections
export const adminDualService = {
  // Get all rent properties with owner details
  getAllRentWithOwners: async (filters = {}) => {
    try {
      let q = collection(db, 'rents');
      const queryConstraints = [orderBy('createdAt', 'desc')];

      if (filters.limit) {
        queryConstraints.push(limit(filters.limit));
      }

      q = query(q, ...queryConstraints);
      const querySnapshot = await getDocs(q);
      
      const properties = [];
      
      for (const docSnapshot of querySnapshot.docs) {
        const publicData = docSnapshot.data();
        const propertyId = docSnapshot.id;
        
        // Try to get owner data, but don't fail if collection doesn't exist
        let ownerData = {};
        try {
          const ownerDoc = await getDoc(doc(db, 'rent_owners', propertyId));
          ownerData = ownerDoc.exists() ? ownerDoc.data() : {};
        } catch (ownerError) {
          console.warn(`Owner data not found for rent ${propertyId}:`, ownerError.message);
          // If owner collection doesn't exist, use the original data
          // This handles the case where data hasn't been migrated yet
          ownerData = {};
        }
        
        // Combine public and owner data
        properties.push({
          id: propertyId,
          ...publicData,
          ...ownerData
        });
      }

      // Apply client-side filtering
      let filteredProperties = properties;
      
      if (filters.location) {
        filteredProperties = filteredProperties.filter(property => 
          property.location?.toLowerCase().includes(filters.location.toLowerCase())
        );
      }
      if (filters.minPrice) {
        filteredProperties = filteredProperties.filter(property => 
          property.rent >= parseInt(filters.minPrice)
        );
      }
      if (filters.maxPrice) {
        filteredProperties = filteredProperties.filter(property => 
          property.rent <= parseInt(filters.maxPrice)
        );
      }
      if (filters.furnished !== undefined && filters.furnished !== '') {
        filteredProperties = filteredProperties.filter(property => 
          property.furnished === (filters.furnished === 'true')
        );
      }
      if (filters.withBathroom !== undefined && filters.withBathroom !== '') {
        filteredProperties = filteredProperties.filter(property => 
          property.withBathroom === (filters.withBathroom === 'true')
        );
      }
      if (filters.withBalcony !== undefined && filters.withBalcony !== '') {
        filteredProperties = filteredProperties.filter(property => 
          property.withBalcony === (filters.withBalcony === 'true')
        );
      }
      
      return filteredProperties;
    } catch (error) {
      console.error('Get all rent with owners error:', error);
      throw error;
    }
  },

  // Get all PG properties with owner details
  getAllPGWithOwners: async (filters = {}) => {
    try {
      let q = collection(db, 'pgs');
      const queryConstraints = [orderBy('createdAt', 'desc')];

      if (filters.limit) {
        queryConstraints.push(limit(filters.limit));
      }

      q = query(q, ...queryConstraints);
      const querySnapshot = await getDocs(q);
      
      const properties = [];
      
      for (const docSnapshot of querySnapshot.docs) {
        const publicData = docSnapshot.data();
        const propertyId = docSnapshot.id;
        
        // Try to get owner data, but don't fail if collection doesn't exist
        let ownerData = {};
        try {
          const ownerDoc = await getDoc(doc(db, 'pg_owners', propertyId));
          ownerData = ownerDoc.exists() ? ownerDoc.data() : {};
        } catch (ownerError) {
          console.warn(`Owner data not found for PG ${propertyId}:`, ownerError.message);
          // If owner collection doesn't exist, use the original data
          // This handles the case where data hasn't been migrated yet
          ownerData = {};
        }
        
        // Combine public and owner data
        properties.push({
          id: propertyId,
          ...publicData,
          ...ownerData
        });
      }

      // Apply client-side filtering
      let filteredProperties = properties;
      
      if (filters.pgType) {
        filteredProperties = filteredProperties.filter(property => 
          property.pgType === filters.pgType
        );
      }
      if (filters.location) {
        filteredProperties = filteredProperties.filter(property => 
          property.location?.toLowerCase().includes(filters.location.toLowerCase())
        );
      }
      if (filters.minPrice) {
        filteredProperties = filteredProperties.filter(property => 
          property.minPrice >= parseInt(filters.minPrice)
        );
      }
      if (filters.maxPrice) {
        filteredProperties = filteredProperties.filter(property => 
          property.maxPrice <= parseInt(filters.maxPrice)
        );
      }
      
      return filteredProperties;
    } catch (error) {
      console.error('Get all PG with owners error:', error);
      throw error;
    }
  },

  // Get rent property with owner details
  getRentWithOwner: async (id) => {
    try {
      const [publicDoc, ownerDoc] = await Promise.all([
        getDoc(doc(db, 'rents', id)),
        getDoc(doc(db, 'rent_owners', id))
      ]);

      if (!publicDoc.exists()) {
        throw new Error('Property not found');
      }

      const publicData = publicDoc.data();
      const ownerData = ownerDoc.exists() ? ownerDoc.data() : {};

      return {
        id: publicDoc.id,
        ...publicData,
        ...ownerData
      };
    } catch (error) {
      console.error('Get rent with owner error:', error);
      throw error;
    }
  },

  // Get PG property with owner details
  getPGWithOwner: async (id) => {
    try {
      console.log(`🔍 [DEBUG] Getting PG with owner for ID: ${id}`);
      
      const [publicDoc, ownerDoc] = await Promise.all([
        getDoc(doc(db, 'pgs', id)),
        getDoc(doc(db, 'pg_owners', id))
      ]);

      console.log(`🔍 [DEBUG] Public doc exists: ${publicDoc.exists()}, Owner doc exists: ${ownerDoc.exists()}`);

      if (!publicDoc.exists()) {
        throw new Error('PG property not found');
      }

      const publicData = publicDoc.data();
      const ownerData = ownerDoc.exists() ? ownerDoc.data() : {};

      console.log(`🔍 [DEBUG] Retrieved PG data successfully`);

      return {
        id: publicDoc.id,
        ...publicData,
        ...ownerData
      };
    } catch (error) {
      console.error('Get PG with owner error:', error);
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  },

  // Update rent property in both collections
  updateRentWithOwner: async (id, propertyData, mediaArray = []) => {
    try {
      const existingProperty = await adminDualService.getRentWithOwner(id);
      let mediaUrls = existingProperty.media || [];

      if (mediaArray.length > 0) {
        // Check if there are any new files to upload
        const hasNewFiles = mediaArray.some(media => media.isNew && media.file);
        if (hasNewFiles) {
          mediaUrls = await uploadNewMedia(mediaArray, 'rents');
        } else {
          // No new files, just use the existing media from the array
          mediaUrls = mediaArray;
        }
      }

      // Split updated data
      const { publicData, ownerData } = splitRentPropertyData({
        ...propertyData,
        media: mediaUrls,
        updatedAt: serverTimestamp()
      });

      const batch = writeBatch(db);
      
      // Update public collection
      const publicRef = doc(db, 'rents', id);
      batch.update(publicRef, publicData);
      
      // Update owner collection
      const ownerRef = doc(db, 'rent_owners', id);
      batch.update(ownerRef, {
        ...ownerData,
        updatedAt: serverTimestamp()
      });
      
      await batch.commit();
      
      return { id, ...publicData, ...ownerData };
    } catch (error) {
      console.error('Update rent with owner error:', error);
      throw error;
    }
  },

  // Update PG property in both collections
  updatePGWithOwner: async (id, propertyData, mediaArray = []) => {
    try {
      const existingProperty = await adminDualService.getPGWithOwner(id);
      let mediaUrls = existingProperty.media || [];

      if (mediaArray.length > 0) {
        // Check if there are any new files to upload
        const hasNewFiles = mediaArray.some(media => media.isNew && media.file);
        if (hasNewFiles) {
          mediaUrls = await uploadNewMedia(mediaArray, 'pgs');
        } else {
          // No new files, just use the existing media from the array
          mediaUrls = mediaArray;
        }
      }

      // Recalculate price range if room options changed
      const priceRange = calculatePriceRange(propertyData.roomOptions);

      // Split updated data
      const { publicData, ownerData } = splitPGPropertyData({
        ...propertyData,
        media: mediaUrls,
        minPrice: priceRange.min,
        maxPrice: priceRange.max,
        updatedAt: serverTimestamp()
      });

      const batch = writeBatch(db);
      
      // Update public collection
      const publicRef = doc(db, 'pgs', id);
      batch.update(publicRef, publicData);
      
      // Update owner collection
      const ownerRef = doc(db, 'pg_owners', id);
      batch.update(ownerRef, {
        ...ownerData,
        updatedAt: serverTimestamp()
      });
      
      await batch.commit();
      
      return { id, ...publicData, ...ownerData };
    } catch (error) {
      console.error('Update PG with owner error:', error);
      throw error;
    }
  },

  // Delete rent property from both collections
  deleteRentWithOwner: async (id) => {
    try {
      const property = await adminDualService.getRentWithOwner(id);
      
      // Delete associated files
      if (property.media && property.media.length > 0) {
        await Promise.all(
          property.media.map(url => deleteFileByUrl(url))
        );
      }

      const batch = writeBatch(db);
      
      // Delete from public collection
      batch.delete(doc(db, 'rents', id));
      
      // Delete from owner collection
      batch.delete(doc(db, 'rent_owners', id));
      
      await batch.commit();
      
      return { success: true };
    } catch (error) {
      console.error('Delete rent with owner error:', error);
      throw error;
    }
  },

  // Delete PG property from both collections
  deletePGWithOwner: async (id) => {
    try {
      console.log(`🔍 [DEBUG] Starting deletePGWithOwner for ID: ${id}`);
      
      const property = await adminDualService.getPGWithOwner(id);
      console.log(`🔍 [DEBUG] Retrieved property for deletion:`, property);
      
      // Delete associated files
      if (property.media && property.media.length > 0) {
        console.log(`🔍 [DEBUG] Deleting ${property.media.length} media files`);
        await Promise.all(
          property.media.map(mediaItem => {
            if (typeof mediaItem === 'string') {
              return deleteFileByUrl(mediaItem);
            } else if (mediaItem.url) {
              return deleteFileByUrl(mediaItem.url);
            }
          })
        );
      }

      console.log(`🔍 [DEBUG] Creating batch delete for collections: pgs/${id} and pg_owners/${id}`);
      const batch = writeBatch(db);
      
      // Delete from public collection
      batch.delete(doc(db, 'pgs', id));
      
      // Delete from owner collection
      batch.delete(doc(db, 'pg_owners', id));
      
      console.log(`🔍 [DEBUG] Committing batch delete...`);
      await batch.commit();
      console.log(`🔍 [DEBUG] Batch delete committed successfully`);
      
      return { success: true };
    } catch (error) {
      console.error('Delete PG with owner error:', error);
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  },

  // Add PG property to both collections
  addPGWithOwner: async (propertyData, mediaArray = []) => {
    try {
      console.log(`🔍 [DEBUG] Starting addPGWithOwner`);
      
      const mediaUrls = mediaArray.length > 0 ? await uploadNewMedia(mediaArray, 'pgs') : [];
      console.log(`🔍 [DEBUG] Uploaded ${mediaUrls.length} media files`);
      
      // Split data into public and owner collections
      const { publicData, ownerData } = splitPGPropertyData({
        ...propertyData,
        media: mediaUrls,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      console.log(`🔍 [DEBUG] Split data - Public fields:`, Object.keys(publicData));
      console.log(`🔍 [DEBUG] Split data - Owner fields:`, Object.keys(ownerData));

      const batch = writeBatch(db);
      
      // Add to public collection
      const publicRef = doc(collection(db, 'pgs'));
      batch.set(publicRef, {
        ...publicData,
        id: publicRef.id
      });
      
      // Add to owner collection
      const ownerRef = doc(db, 'pg_owners', publicRef.id);
      batch.set(ownerRef, {
        ...ownerData,
        id: publicRef.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      console.log(`🔍 [DEBUG] Committing batch for PG creation...`);
      await batch.commit();
      console.log(`🔍 [DEBUG] PG created successfully with ID: ${publicRef.id}`);
      
      return { 
        success: true, 
        id: publicRef.id,
        ...publicData,
        ...ownerData
      };
    } catch (error) {
      console.error('Add PG with owner error:', error);
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  }
};

// Helper functions
function splitRentPropertyData(propertyData) {
  const publicFields = [
    'title', 'description', 'type', 'location', 'subLocation',
    'rent', 'bedrooms', 'bathrooms', 'area', 'floorNumber',
    'furnished', 'withBathroom', 'withBalcony', 'nearRoad',
    'amenities', 'media', 'brokerName', 'brokerPhone', 'brokerEmail',
    'minPrice', 'maxPrice', 'isActive', 'createdAt', 'updatedAt'
  ];

  const ownerFields = [
    'ownerName', 'ownerPhone', 'ownerEmail', 'ownerMobile',
    'mapLocation', 'googleMapsLink', 'exactLocation', 'latitude', 'longitude',
    'address', 'landmark', 'securityDeposit', 'maintenanceCharges',
    'advancePayment', 'brokerageFee', 'negotiablePrice', 'isVerified',
    'isFeatured', 'priority', 'whatsappNumber', 'telegramHandle',
    'socialMediaLinks', 'website', 'propertyId', 'listingId', 'referenceNumber'
  ];

  const publicData = {};
  const ownerData = {};

  Object.keys(propertyData).forEach(key => {
    let value = propertyData[key];
    
    // Special handling for media array to remove File objects
    if (key === 'media' && Array.isArray(value)) {
      value = value.map(media => {
        // Remove File objects and other non-serializable properties
        const cleanMedia = { ...media };
        delete cleanMedia.file; // Remove File object
        delete cleanMedia.preview; // Remove object URL
        return cleanMedia;
      });
    }
    
    if (publicFields.includes(key)) {
      publicData[key] = value;
    } else if (ownerFields.includes(key)) {
      ownerData[key] = value;
    } else {
      publicData[key] = value;
    }
  });

  return { publicData, ownerData };
}

function splitPGPropertyData(propertyData) {
  const publicFields = [
    'title', 'description', 'type', 'location', 'subLocation',
    'pgType', 'minPrice', 'maxPrice', 'amenities', 'roomOptions',
    'mealPlan', 'media', 'brokerName', 'brokerPhone', 'brokerEmail',
    'isActive', 'createdAt', 'updatedAt'
  ];

  const ownerFields = [
    'ownerName', 'ownerPhone', 'ownerEmail', 'ownerMobile',
    'mapLocation', 'googleMapsLink', 'exactLocation', 'latitude', 'longitude',
    'address', 'landmark', 'securityDeposit', 'maintenanceCharges',
    'advancePayment', 'brokerageFee', 'negotiablePrice', 'isVerified',
    'isFeatured', 'priority', 'whatsappNumber', 'telegramHandle',
    'socialMediaLinks', 'website', 'propertyId', 'listingId', 'referenceNumber'
  ];

  const publicData = {};
  const ownerData = {};

  Object.keys(propertyData).forEach(key => {
    let value = propertyData[key];
    
    // Special handling for media array to remove File objects
    if (key === 'media' && Array.isArray(value)) {
      value = value.map(media => {
        // Remove File objects and other non-serializable properties
        const cleanMedia = { ...media };
        delete cleanMedia.file; // Remove File object
        delete cleanMedia.preview; // Remove object URL
        return cleanMedia;
      });
    }
    
    if (publicFields.includes(key)) {
      publicData[key] = value;
    } else if (ownerFields.includes(key)) {
      ownerData[key] = value;
    } else {
      publicData[key] = value;
    }
  });

  return { publicData, ownerData };
}

function calculatePriceRange(roomOptions) {
  if (!roomOptions || roomOptions.length === 0) {
    return { min: 0, max: 0 };
  }
  
  const prices = roomOptions.map(room => room.price || 0);
  return {
    min: Math.min(...prices),
    max: Math.max(...prices)
  };
}

async function uploadFiles(files, folder) {
  try {
    if (!files || files.length === 0) {
      return [];
    }

    // Check if user is authenticated
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('User must be authenticated to upload files');
    }

    console.log(`Uploading ${files.length} files to Cloudinary folder: ${folder}`);
    
    // Convert files to media array format
    const mediaArray = files.map(file => ({
      file: file,
      isNew: true,
      name: file.name,
      size: file.size,
      type: file.type
    }));
    
    // Use Cloudinary upload service
    const results = await cloudinaryUploadService.uploadNewMedia(mediaArray, folder);
    
    console.log(`Successfully uploaded ${results.length} files to Cloudinary`);
    return results;
  } catch (error) {
    console.error('Error in uploadFiles:', error);
    throw error;
  }
}

// New function to handle media uploads with both existing and new files
async function uploadNewMedia(mediaArray, folder) {
  try {
    if (!mediaArray || mediaArray.length === 0) {
      return [];
    }

    // Check if user is authenticated
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('User must be authenticated to upload files');
    }

    console.log(`Processing ${mediaArray.length} media items for folder: ${folder}`);
    
    // Use Cloudinary upload service to handle new media
    const results = await cloudinaryUploadService.uploadNewMedia(mediaArray, folder);
    
    console.log(`Successfully processed ${results.length} media items`);
    return results;
  } catch (error) {
    console.error('Error in uploadNewMedia:', error);
    throw error;
  }
}

async function deleteFileByUrl(url) {
  try {
    if (!storage) {
      throw new Error('Firebase Storage not configured');
    }

    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
    console.log('File deleted successfully:', url);
  } catch (error) {
    console.error('File deletion error:', error);
  }
}
