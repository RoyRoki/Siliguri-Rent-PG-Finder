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
import { db, storage, auth } from '../config/firebase';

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
  getAll: async (filters = {}, hideOwnerDetails = true) => {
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
      
      let properties = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const property = { id: doc.id, ...data };
        
        // Hide owner details for users if requested
        if (hideOwnerDetails) {
          delete property.ownerName;
          delete property.ownerPhone;
          delete property.ownerEmail;
          delete property.ownerMobile;
        }
        
        return property;
      });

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
  getById: async (id, hideOwnerDetails = true) => {
    try {
      const docRef = doc(db, 'rents', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        const property = { id: docSnap.id, ...data };
        
        // Hide owner details for users if requested
        if (hideOwnerDetails) {
          delete property.ownerName;
          delete property.ownerPhone;
          delete property.ownerEmail;
          delete property.ownerMobile;
        }
        
        return property;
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
      const mediaUrls = await uploadFiles(files, 'pgs');
      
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
  getAll: async (filters = {}, hideOwnerDetails = true) => {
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
      
      let properties = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const property = { id: doc.id, ...data };
        
        // Hide owner details for users if requested
        if (hideOwnerDetails) {
          delete property.ownerName;
          delete property.ownerPhone;
          delete property.ownerEmail;
          delete property.ownerMobile;
        }
        
        return property;
      });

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
  getById: async (id, hideOwnerDetails = true) => {
    try {
      const docRef = doc(db, 'pgs', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        const property = { id: docSnap.id, ...data };
        
        // Hide owner details for users if requested
        if (hideOwnerDetails) {
          delete property.ownerName;
          delete property.ownerPhone;
          delete property.ownerEmail;
          delete property.ownerMobile;
        }
        
        return property;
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
        const newMediaUrls = await uploadFiles(newFiles, 'pgs');
        mediaUrls = [...mediaUrls, ...newMediaUrls];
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

    // Check if Firebase Storage is available
    if (!storage) {
      throw new Error('Firebase Storage not configured');
    }

    // Check if user is authenticated
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('User must be authenticated to upload files');
    }

    const uploadPromises = files.map(async (file) => {
      try {
        const fileName = `${folder}/${Date.now()}_${file.name}`;
        const storageRef = ref(storage, fileName);
        
        console.log('Uploading file:', fileName, 'to folder:', folder);
        console.log('File size:', file.size, 'bytes');
        console.log('File type:', file.type);
        
        // Upload with retry mechanism
        let snapshot;
        let retries = 3;
        
        while (retries > 0) {
          try {
            snapshot = await uploadBytes(storageRef, file);
            break;
          } catch (uploadError) {
            console.warn(`Upload attempt failed, retries left: ${retries - 1}`, uploadError);
            retries--;
            
            if (retries === 0) {
              throw uploadError;
            }
            
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
        
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        console.log('File uploaded successfully:', downloadURL);
        
        return {
          url: downloadURL,
          name: file.name,
          type: file.type,
          size: file.size
        };
      } catch (fileError) {
        console.error('Error uploading individual file:', file.name, fileError);
        
        // Check for specific error types
        if (fileError.code === 'storage/unauthorized') {
          throw new Error('Unauthorized: Please check your authentication and storage permissions');
        } else if (fileError.code === 'storage/network-request-failed') {
          throw new Error('Network error: Please check your internet connection and try again');
        } else if (fileError.message.includes('CORS') || fileError.message.includes('Cross-Origin')) {
          throw new Error('CORS Error: Please configure CORS for Firebase Storage. See CORS_SETUP_INSTRUCTIONS.md for details.');
        } else {
          throw new Error(`Failed to upload ${file.name}: ${fileError.message}`);
        }
      }
    });

    return await Promise.all(uploadPromises);
  } catch (error) {
    console.error('File upload error:', error);
    
    // Provide more specific error messages
    if (error.message.includes('CORS') || error.message.includes('Cross-Origin')) {
      throw new Error('CORS Error: Firebase Storage CORS configuration is missing. Please follow the instructions in CORS_SETUP_INSTRUCTIONS.md to fix this issue.');
    } else if (error.message.includes('Unauthorized')) {
      throw new Error('Authentication Error: Please make sure you are logged in and have permission to upload files.');
    } else if (error.message.includes('Network')) {
      throw new Error('Network Error: Please check your internet connection and try again.');
    } else {
      throw new Error(`Failed to upload files: ${error.message}`);
    }
  }
};

// Delete file by URL
const deleteFileByUrl = async (url) => {
  try {
    if (!storage) {
      throw new Error('Firebase Storage not configured');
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
  search: async (searchTerm, filters = {}, hideOwnerDetails = true) => {
    try {
      const [rentResults, pgResults] = await Promise.all([
        rentService.getAll(filters, hideOwnerDetails),
        pgService.getAll(filters, hideOwnerDetails)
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