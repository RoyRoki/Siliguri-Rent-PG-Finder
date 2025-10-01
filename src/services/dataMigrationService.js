import { 
  collection, 
  getDocs, 
  addDoc, 
  doc, 
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  writeBatch
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Data migration service to split property data into public and owner collections
export const dataMigrationService = {
  // Migrate rent properties to two collections
  migrateRentProperties: async () => {
    try {
      console.log('Starting rent properties migration...');
      
      // Get all existing rent properties
      const rentQuery = query(collection(db, 'rents'), orderBy('createdAt', 'desc'));
      const rentSnapshot = await getDocs(rentQuery);
      
      const batch = writeBatch(db);
      let migratedCount = 0;
      
      for (const docSnapshot of rentSnapshot.docs) {
        const propertyData = docSnapshot.data();
        const propertyId = docSnapshot.id;
        
        // Split data into public and owner collections
        const { publicData, ownerData } = splitRentPropertyData(propertyData);
        
        // Update public collection with filtered data
        const publicRef = doc(db, 'rents', propertyId);
        batch.update(publicRef, publicData);
        
        // Create owner collection entry
        const ownerRef = doc(db, 'rent_owners', propertyId);
        batch.set(ownerRef, {
          ...ownerData,
          propertyId: propertyId,
          migratedAt: new Date(),
          originalCollection: 'rents'
        });
        
        migratedCount++;
      }
      
      // Commit the batch
      await batch.commit();
      
      console.log(`Successfully migrated ${migratedCount} rent properties`);
      return { success: true, count: migratedCount };
      
    } catch (error) {
      console.error('Rent properties migration error:', error);
      throw error;
    }
  },

  // Migrate PG properties to two collections
  migratePGProperties: async () => {
    try {
      console.log('Starting PG properties migration...');
      
      // Get all existing PG properties
      const pgQuery = query(collection(db, 'pgs'), orderBy('createdAt', 'desc'));
      const pgSnapshot = await getDocs(pgQuery);
      
      const batch = writeBatch(db);
      let migratedCount = 0;
      
      for (const docSnapshot of pgSnapshot.docs) {
        const propertyData = docSnapshot.data();
        const propertyId = docSnapshot.id;
        
        // Split data into public and owner collections
        const { publicData, ownerData } = splitPGPropertyData(propertyData);
        
        // Update public collection with filtered data
        const publicRef = doc(db, 'pgs', propertyId);
        batch.update(publicRef, publicData);
        
        // Create owner collection entry
        const ownerRef = doc(db, 'pg_owners', propertyId);
        batch.set(ownerRef, {
          ...ownerData,
          propertyId: propertyId,
          migratedAt: new Date(),
          originalCollection: 'pgs'
        });
        
        migratedCount++;
      }
      
      // Commit the batch
      await batch.commit();
      
      console.log(`Successfully migrated ${migratedCount} PG properties`);
      return { success: true, count: migratedCount };
      
    } catch (error) {
      console.error('PG properties migration error:', error);
      throw error;
    }
  },

  // Migrate all properties
  migrateAllProperties: async () => {
    try {
      console.log('Starting complete properties migration...');
      
      const [rentResult, pgResult] = await Promise.all([
        dataMigrationService.migrateRentProperties(),
        dataMigrationService.migratePGProperties()
      ]);
      
      const totalMigrated = rentResult.count + pgResult.count;
      
      console.log(`Migration completed: ${totalMigrated} properties migrated`);
      return {
        success: true,
        rentCount: rentResult.count,
        pgCount: pgResult.count,
        totalCount: totalMigrated
      };
      
    } catch (error) {
      console.error('Complete migration error:', error);
      throw error;
    }
  },

  // Verify migration status
  verifyMigration: async () => {
    try {
      const [rentSnapshot, pgSnapshot, rentOwnerSnapshot, pgOwnerSnapshot] = await Promise.all([
        getDocs(collection(db, 'rents')),
        getDocs(collection(db, 'pgs')),
        getDocs(collection(db, 'rent_owners')),
        getDocs(collection(db, 'pg_owners'))
      ]);

      return {
        rentProperties: rentSnapshot.size,
        pgProperties: pgSnapshot.size,
        rentOwners: rentOwnerSnapshot.size,
        pgOwners: pgOwnerSnapshot.size,
        isComplete: rentSnapshot.size === rentOwnerSnapshot.size && 
                   pgSnapshot.size === pgOwnerSnapshot.size
      };
    } catch (error) {
      console.error('Migration verification error:', error);
      throw error;
    }
  }
};

// Helper function to split rent property data
function splitRentPropertyData(propertyData) {
  // Fields that should be in public collection (safe for users)
  const publicFields = [
    'title', 'description', 'type', 'location', 'subLocation',
    'rent', 'bedrooms', 'bathrooms', 'area', 'floorNumber',
    'furnished', 'withBathroom', 'withBalcony', 'nearRoad',
    'amenities', 'media', 'brokerName', 'brokerPhone', 'brokerEmail',
    'minPrice', 'maxPrice', 'isActive', 'createdAt', 'updatedAt'
  ];

  // Fields that should be in owner collection (sensitive data)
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

  // Split the data
  Object.keys(propertyData).forEach(key => {
    if (publicFields.includes(key)) {
      publicData[key] = propertyData[key];
    } else if (ownerFields.includes(key)) {
      ownerData[key] = propertyData[key];
    } else {
      // Default to public for unknown fields
      publicData[key] = propertyData[key];
    }
  });

  return { publicData, ownerData };
}

// Helper function to split PG property data
function splitPGPropertyData(propertyData) {
  // Fields that should be in public collection (safe for users)
  const publicFields = [
    'title', 'description', 'type', 'location', 'subLocation',
    'pgType', 'minPrice', 'maxPrice', 'amenities', 'roomOptions',
    'mealPlan', 'media', 'brokerName', 'brokerPhone', 'brokerEmail',
    'isActive', 'createdAt', 'updatedAt'
  ];

  // Fields that should be in owner collection (sensitive data)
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

  // Split the data
  Object.keys(propertyData).forEach(key => {
    if (publicFields.includes(key)) {
      publicData[key] = propertyData[key];
    } else if (ownerFields.includes(key)) {
      ownerData[key] = propertyData[key];
    } else {
      // Default to public for unknown fields
      publicData[key] = propertyData[key];
    }
  });

  return { publicData, ownerData };
}
