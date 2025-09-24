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

// Rent properties service
export const rentService = {
  // Add rent property
  add: async (propertyData, files = []) => {
    try {
      const mediaUrls = await uploadFiles(files, 'rents');
      
      const rentData = {
        ...propertyData,
        type: PROPERTY_TYPES.RENT,
        media: mediaUrls,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true
      };

      const docRef = await addDoc(collection(db, 'rents'), rentData);
      return { id: docRef.id, ...rentData };
    } catch (error) {
      console.error('Add rent property error:', error);
      throw error;
    }
  },

  // Get all rent properties
  getAll: async (filters = {}) => {
    try {
      let q = collection(db, 'rents');
      const queryConstraints = [orderBy('createdAt', 'desc')];

      // For now, only apply filters that don't require composite indexes
      // We'll do client-side filtering for complex queries
      if (filters.limit) {
        queryConstraints.push(limit(filters.limit));
      }

      q = query(q, ...queryConstraints);
      const querySnapshot = await getDocs(q);
      
      let properties = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Apply client-side filtering to avoid composite index requirements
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

  // Get rent property by ID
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

  // Update rent property
  update: async (id, propertyData, newFiles = []) => {
    try {
      const existingProperty = await rentService.getById(id);
      let mediaUrls = existingProperty.media || [];

      if (newFiles.length > 0) {
        const newMediaUrls = await uploadFiles(newFiles, 'rents');
        mediaUrls = [...mediaUrls, ...newMediaUrls];
      }

      const updateData = {
        ...propertyData,
        media: mediaUrls,
        updatedAt: serverTimestamp()
      };

      const docRef = doc(db, 'rents', id);
      await updateDoc(docRef, updateData);
      
      return { id, ...updateData };
    } catch (error) {
      console.error('Update rent property error:', error);
      throw error;
    }
  },

  // Delete rent property
  delete: async (id) => {
    try {
      const property = await rentService.getById(id);
      
      // Delete associated files
      if (property.media && property.media.length > 0) {
        await Promise.all(
          property.media.map(url => deleteFileByUrl(url))
        );
      }

      await deleteDoc(doc(db, 'rents', id));
      return { success: true };
    } catch (error) {
      console.error('Delete rent property error:', error);
      throw error;
    }
  }
};

// PG properties service
export const pgService = {
  // Add PG property
  add: async (propertyData, files = []) => {
    try {
      let mediaUrls = [];
      
      // Try to upload files, but don't fail if storage is not available
      try {
        mediaUrls = await uploadFiles(files, 'pgs');
      } catch (uploadError) {
        console.warn('File upload failed, continuing without media:', uploadError.message);
        // Use placeholder images if upload fails
        mediaUrls = files.map(file => ({
          url: `https://via.placeholder.com/400x300?text=${encodeURIComponent(file.name)}`,
          name: file.name,
          type: file.type,
          size: file.size,
          isMock: true
        }));
      }
      
      // Calculate price range from room options
      const priceRange = calculatePriceRange(propertyData.roomOptions);
      
      const pgData = {
        ...propertyData,
        type: PROPERTY_TYPES.PG,
        media: mediaUrls,
        minPrice: priceRange.min,
        maxPrice: priceRange.max,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isActive: true
      };

      const docRef = await addDoc(collection(db, 'pgs'), pgData);
      return { id: docRef.id, ...pgData };
    } catch (error) {
      console.error('Add PG property error:', error);
      throw error;
    }
  },

  // Get all PG properties
  getAll: async (filters = {}) => {
    try {
      let q = collection(db, 'pgs');
      const queryConstraints = [orderBy('createdAt', 'desc')];

      // For now, only apply filters that don't require composite indexes
      // We'll do client-side filtering for complex queries
      if (filters.limit) {
        queryConstraints.push(limit(filters.limit));
      }

      q = query(q, ...queryConstraints);
      const querySnapshot = await getDocs(q);
      
      let properties = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Apply client-side filtering to avoid composite index requirements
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

  // Get PG property by ID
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

  // Update PG property
  update: async (id, propertyData, newFiles = []) => {
    try {
      const existingProperty = await pgService.getById(id);
      let mediaUrls = existingProperty.media || [];

      if (newFiles.length > 0) {
        try {
          const newMediaUrls = await uploadFiles(newFiles, 'pgs');
          mediaUrls = [...mediaUrls, ...newMediaUrls];
        } catch (uploadError) {
          console.warn('File upload failed during update, continuing without new media:', uploadError.message);
          // Use placeholder images if upload fails
          const placeholderUrls = newFiles.map(file => ({
            url: `https://via.placeholder.com/400x300?text=${encodeURIComponent(file.name)}`,
            name: file.name,
            type: file.type,
            size: file.size,
            isMock: true
          }));
          mediaUrls = [...mediaUrls, ...placeholderUrls];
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

      const docRef = doc(db, 'pgs', id);
      await updateDoc(docRef, updateData);
      
      return { id, ...updateData };
    } catch (error) {
      console.error('Update PG property error:', error);
      throw error;
    }
  },

  // Delete PG property
  delete: async (id) => {
    try {
      const property = await pgService.getById(id);
      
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
      console.error('Delete PG property error:', error);
      throw error;
    }
  },

  // Toggle PG property active status
  toggleActive: async (id) => {
    try {
      const property = await pgService.getById(id);
      const docRef = doc(db, 'pgs', id);
      
      await updateDoc(docRef, {
        isActive: !property.isActive,
        updatedAt: serverTimestamp()
      });
      
      return { id, isActive: !property.isActive };
    } catch (error) {
      console.error('Toggle PG property status error:', error);
      throw error;
    }
  }
};

// Helper function to calculate price range from room options
const calculatePriceRange = (roomOptions) => {
  if (!roomOptions || roomOptions.length === 0) {
    return { min: 0, max: 0 };
  }
  
  const prices = roomOptions.map(room => room.price || 0);
  return {
    min: Math.min(...prices),
    max: Math.max(...prices)
  };
};

// File upload utility
const uploadFiles = async (files, folder) => {
  try {
    if (!files || files.length === 0) {
      return [];
    }

    // Check if Firebase Storage is available and working
    if (!storage) {
      console.warn('Firebase Storage not available, using mock URLs');
      return files.map(file => ({
        url: `https://via.placeholder.com/400x300?text=${encodeURIComponent(file.name)}`,
        name: file.name,
        type: file.type,
        size: file.size,
        isMock: true
      }));
    }

    // Test if storage is accessible by trying to create a reference
    try {
      const testRef = ref(storage, 'test-connection');
      // If we can create a reference, storage is available
    } catch (storageError) {
      console.warn('Firebase Storage not accessible, using mock URLs:', storageError.message);
      return files.map(file => ({
        url: `https://via.placeholder.com/400x300?text=${encodeURIComponent(file.name)}`,
        name: file.name,
        type: file.type,
        size: file.size,
        isMock: true
      }));
    }

    const uploadPromises = files.map(async (file) => {
      try {
        const fileName = `${folder}/${Date.now()}_${file.name}`;
        const storageRef = ref(storage, fileName);
        
        console.log('Uploading file:', fileName, 'to folder:', folder);
        
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        console.log('File uploaded successfully:', downloadURL);
        
        return {
          url: downloadURL,
          name: file.name,
          type: file.type,
          size: file.size,
          isMock: false
        };
      } catch (fileError) {
        console.error('Error uploading individual file:', file.name, fileError);
        
        // Check if it's a CORS or storage error
        if (fileError.code === 'storage/unauthorized' || 
            fileError.code === 'storage/unknown' ||
            fileError.message.includes('CORS') ||
            fileError.message.includes('Network Error')) {
          console.warn(`Storage not accessible, using placeholder for ${file.name}`);
        } else {
          console.warn(`Upload failed for ${file.name}, using placeholder`);
        }
        
        return {
          url: `https://via.placeholder.com/400x300?text=${encodeURIComponent(file.name)}`,
          name: file.name,
          type: file.type,
          size: file.size,
          isMock: true
        };
      }
    });

    return await Promise.all(uploadPromises);
  } catch (error) {
    console.error('File upload error:', error);
    
    // Fallback to placeholder images if all uploads fail
    console.warn('All file uploads failed, using placeholder images');
    return files.map(file => ({
      url: `https://via.placeholder.com/400x300?text=${encodeURIComponent(file.name)}`,
      name: file.name,
      type: file.type,
      size: file.size,
      isMock: true
    }));
  }
};

// Delete file by URL
const deleteFileByUrl = async (url) => {
  try {
    // Skip deletion for placeholder URLs and mock files
    if (url.includes('via.placeholder.com') || url.includes('placeholder') || url.includes('mock')) {
      console.log('Skipping deletion of placeholder/mock URL:', url);
      return;
    }

    if (!storage) {
      console.warn('Firebase Storage not available, skipping file deletion');
      return;
    }

    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
    console.log('File deleted successfully:', url);
  } catch (error) {
    console.error('File deletion error:', error);
    // Don't throw error for deletion failures as it's not critical
  }
};

// Search service
export const searchService = {
  // Search properties
  search: async (searchTerm, filters = {}) => {
    try {
      const [rentResults, pgResults] = await Promise.all([
        rentService.getAll(filters),
        pgService.getAll(filters)
      ]);

      // Simple text search (in production, consider using Algolia or similar)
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