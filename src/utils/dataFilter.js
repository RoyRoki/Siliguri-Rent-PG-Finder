// Data filtering utilities for hiding owner details from non-admin users

/**
 * Remove sensitive data from property data for public access
 * @param {Object} property - Property object
 * @returns {Object} - Property object without sensitive data
 */
export const removeOwnerDetails = (property) => {
  if (!property || typeof property !== 'object') {
    return property;
  }

  // Create a copy of the property object
  const filteredProperty = { ...property };
  
  // List of sensitive fields to remove for users
  const sensitiveFields = [
    // Owner Information
    'ownerName',
    'ownerPhone',
    'ownerEmail',
    'ownerMobile',
    
    // Location & Map Data
    'mapLocation',
    'googleMapsLink',
    'exactLocation',
    'latitude',
    'longitude',
    'address',
    'landmark',
    
    // Financial Details
    'securityDeposit',
    'maintenanceCharges',
    'advancePayment',
    'brokerageFee',
    'negotiablePrice',
    
    // Internal Management
    'createdAt',
    'updatedAt',
    'isActive',
    'isVerified',
    'isFeatured',
    'priority',
    
    // Contact Information
    'whatsappNumber',
    'telegramHandle',
    'socialMediaLinks',
    'website',
    
    // Property Identification
    'propertyId',
    'listingId',
    'referenceNumber'
    // Note: Keep 'id' as it's needed for application functionality
  ];
  
  // Remove sensitive fields
  sensitiveFields.forEach(field => {
    delete filteredProperty[field];
  });
  
  return filteredProperty;
};

/**
 * Remove owner details from an array of properties
 * @param {Array} properties - Array of property objects
 * @returns {Array} - Array of property objects without owner details
 */
export const removeOwnerDetailsFromArray = (properties) => {
  if (!Array.isArray(properties)) {
    return properties;
  }
  
  return properties.map(property => removeOwnerDetails(property));
};

/**
 * Check if user is admin (you can implement your own logic here)
 * @param {Object} user - User object
 * @returns {boolean} - True if user is admin
 */
export const isAdmin = (user) => {
  // Implement your admin check logic here
  // This could check user role, permissions, etc.
  return user?.role === 'admin' || user?.isAdmin === true;
};

/**
 * Filter property data based on user role
 * @param {Object} property - Property object
 * @param {Object} user - User object (optional)
 * @returns {Object} - Filtered property object
 */
export const filterPropertyData = (property, user = null) => {
  if (!property) {
    return property;
  }

  // If user is admin, return all data
  if (isAdmin(user)) {
    return property;
  }

  // For non-admin users, remove owner details
  return removeOwnerDetails(property);
};

/**
 * Filter array of properties based on user role
 * @param {Array} properties - Array of property objects
 * @param {Object} user - User object (optional)
 * @returns {Array} - Filtered array of property objects
 */
export const filterPropertiesData = (properties, user = null) => {
  if (!Array.isArray(properties)) {
    return properties;
  }

  // If user is admin, return all data
  if (isAdmin(user)) {
    return properties;
  }

  // For non-admin users, remove owner details
  return removeOwnerDetailsFromArray(properties);
};
