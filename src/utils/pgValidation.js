// PG Property validation utilities

export const PG_TYPES = {
  BOYS: 'boys',
  GIRLS: 'girls',
  CO_LIVING: 'co_living'
};

export const MEAL_TYPES = {
  BREAKFAST: 'breakfast',
  LUNCH: 'lunch',
  DINNER: 'dinner'
};

export const DAYS_OF_WEEK = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 
  'Friday', 'Saturday', 'Sunday'
];

export const COMMON_MEAL_ITEMS = [
  'Rice', 'Dal', 'Roti', 'Sabzi', 'Chicken', 'Fish', 'Egg', 
  'Paratha', 'Bread', 'Jam', 'Tea', 'Coffee', 'Milk', 
  'Curd', 'Pickle', 'Salad', 'Soup', 'Pulao', 'Biryani'
];

export const ROOM_FACILITIES = [
  'WiFi', 'AC', 'Fan', 'Study Table', 'Storage', 'Wardrobe', 
  'Balcony', 'Attached Bathroom', 'Geyser', 'TV', 'Refrigerator'
];

export const PG_AMENITIES = [
  'WiFi', 'Laundry', 'Security', 'CCTV', 'Common TV', 'Study Room', 
  'Common Kitchen', 'Parking', 'Power Backup', 'Water 24x7', 
  'Housekeeping', 'Gym', 'Garden', 'Rooftop'
];

// Validation functions
export const validatePGProperty = (propertyData) => {
  const errors = {};

  // Basic validation
  if (!propertyData.title?.trim()) {
    errors.title = 'Title is required';
  }

  if (!propertyData.location?.trim()) {
    errors.location = 'Location is required';
  }

  if (!propertyData.subLocation?.trim()) {
    errors.subLocation = 'Sub-location is required';
  }

  if (!propertyData.pgType || !Object.values(PG_TYPES).includes(propertyData.pgType)) {
    errors.pgType = 'Valid PG type is required';
  }

  if (!propertyData.ownerName?.trim()) {
    errors.ownerName = 'Owner name is required';
  }

  if (!propertyData.ownerPhone?.trim()) {
    errors.ownerPhone = 'Owner phone is required';
  } else if (!/^[6-9]\d{9}$/.test(propertyData.ownerPhone.replace(/\D/g, ''))) {
    errors.ownerPhone = 'Valid 10-digit phone number is required';
  }

  if (!propertyData.mapLocation?.trim()) {
    errors.mapLocation = 'Google Maps location is required';
  }

  // Room options validation
  if (!propertyData.roomOptions || propertyData.roomOptions.length === 0) {
    errors.roomOptions = 'At least one room option is required';
  } else {
    propertyData.roomOptions.forEach((room, index) => {
      if (!room.name?.trim()) {
        errors[`roomOptions.${index}.name`] = 'Room name is required';
      }
      if (!room.sharing || room.sharing < 1) {
        errors[`roomOptions.${index}.sharing`] = 'Valid sharing count is required';
      }
      if (!room.price || room.price < 0) {
        errors[`roomOptions.${index}.price`] = 'Valid price is required';
      }
      if (!room.securityDeposit || room.securityDeposit < 0) {
        errors[`roomOptions.${index}.securityDeposit`] = 'Valid security deposit is required';
      }
    });
  }

  // Meal plan validation
  if (propertyData.mealPlan) {
    DAYS_OF_WEEK.forEach(day => {
      if (propertyData.mealPlan[day]) {
        Object.values(MEAL_TYPES).forEach(mealType => {
          if (propertyData.mealPlan[day][mealType] && 
              (!Array.isArray(propertyData.mealPlan[day][mealType]) || 
               propertyData.mealPlan[day][mealType].length === 0)) {
            errors[`mealPlan.${day}.${mealType}`] = `${mealType} items are required for ${day}`;
          }
        });
      }
    });
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Helper function to create default meal plan
export const createDefaultMealPlan = () => {
  const mealPlan = {};
  DAYS_OF_WEEK.forEach(day => {
    mealPlan[day] = {
      [MEAL_TYPES.BREAKFAST]: ['Tea', 'Bread'],
      [MEAL_TYPES.LUNCH]: ['Rice', 'Dal', 'Sabzi'],
      [MEAL_TYPES.DINNER]: ['Rice', 'Dal', 'Sabzi']
    };
  });
  return mealPlan;
};

// Helper function to create default room option
export const createDefaultRoomOption = () => ({
  name: '',
  sharing: 2,
  toiletSharing: 1,
  price: 0,
  securityDeposit: 0,
  facilities: [],
  excluded: []
});

// Helper function to format price
export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0
  }).format(price);
};

// Helper function to calculate price range
export const calculatePriceRange = (roomOptions) => {
  if (!roomOptions || roomOptions.length === 0) {
    return { min: 0, max: 0 };
  }
  
  const prices = roomOptions.map(room => room.price);
  return {
    min: Math.min(...prices),
    max: Math.max(...prices)
  };
};

// Helper function to get sharing type text
export const getSharingText = (sharing) => {
  if (sharing === 1) return 'Single';
  if (sharing === 2) return 'Double';
  if (sharing === 3) return 'Triple';
  return `${sharing} Sharing`;
};

// Helper function to get toilet sharing text
export const getToiletSharingText = (toiletSharing) => {
  if (toiletSharing === 1) return 'Attached';
  return `${toiletSharing} Sharing`;
};
