import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  MapPinIcon, 
  EyeIcon, 
  PhoneIcon, 
  HeartIcon,
  ShieldCheckIcon 
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

const PropertyCard = ({ 
  property, 
  index = 0, 
  wishlist = [], 
  onToggleWishlist,
  onBrokerCardOpen,
  className = "",
  variants = null,
  whileHover = { y: -8 }
}) => {
  const isInWishlist = wishlist.includes(property.id);
  const propertyType = property.type || 'rent'; // Default to 'rent' if type is not specified
  
  // Get property image - use actual image if available, otherwise placeholder
  const getPropertyImage = () => {
    // First try the new media array structure
    if (property.media && Array.isArray(property.media) && property.media.length > 0) {
      const firstMedia = property.media[0];
      // Handle both URL string and object with url property
      if (typeof firstMedia === 'string') {
        return firstMedia;
      } else if (firstMedia.url) {
        return firstMedia.url;
      }
    }
    
    // Fallback to old structure
    if (property.image) return property.image;
    if (property.imageUrl) return property.imageUrl;
    
    // Default placeholder image
    return `https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80`;
  };
  
  const propertyImage = getPropertyImage();
  
  // Get property title
  const propertyTitle = property.title || property.name || 'Property';
  
  // Get property location
  const propertyLocation = property.location || 'Location not specified';
  
  // Get property price
  const propertyPrice = property.type === 'rent' 
    ? property.rent || property.price || property.minPrice || 0
    : property.minPrice || property.price || property.rent || 0;
  
  // Get amenities
  const amenities = property.amenities || [];
  
  // Rating and reviews removed - not tracking this anymore
  
  // Check if verified
  const isVerified = property.verified || property.isVerified || false;

  // Handle call button click
  const handleCallClick = () => {
    if (onBrokerCardOpen) {
      onBrokerCardOpen();
    }
  };

  return (
    <motion.div
      className={`property-card-enhanced group relative bg-white dark:bg-gray-800 rounded-3xl shadow-lg hover:shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden transition-all duration-500 hover:-translate-y-2 ${className}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={whileHover}
      variants={variants}
    >
      {/* Property Image Container */}
      <div className="relative overflow-hidden h-56">
        <img 
          src={propertyImage} 
          alt={propertyTitle}
          className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* Property Type Badge */}
        <div className="absolute top-4 left-4">
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg backdrop-blur-sm ${
            property.type === 'rent' 
              ? 'bg-blue-500/90 text-white' 
              : 'bg-green-500/90 text-white'
          }`}>
            {property.type === 'rent' ? 'RENT' : 'PG'}
          </span>
        </div>
        
        {/* Verified Badge */}
        {isVerified && (
          <div className="absolute top-4 right-4">
            <div className="bg-emerald-500/90 text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center shadow-lg backdrop-blur-sm">
              <ShieldCheckIcon className="h-3 w-3 mr-1" />
              Verified
            </div>
          </div>
        )}
        
        {/* Wishlist Button */}
        {onToggleWishlist && (
          <motion.button
            className={`absolute bottom-4 right-4 p-2.5 rounded-full backdrop-blur-sm transition-all duration-300 shadow-lg ${
              isInWishlist
                ? 'bg-red-500 text-white'
                : 'bg-white/90 text-gray-600 hover:bg-white hover:text-red-500'
            }`}
            onClick={(e) => {
              e.preventDefault();
              onToggleWishlist(property.id, propertyType);
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {isInWishlist ? (
              <HeartSolidIcon className="h-5 w-5" />
            ) : (
              <HeartIcon className="h-5 w-5" />
            )}
          </motion.button>
        )}
      </div>
      
      {/* Property Details */}
      <div className="p-6 space-y-4">
        {/* Title and Location */}
        <div className="space-y-2">
          <h3 className="font-bold text-xl text-gray-900 dark:text-gray-100 line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-300">
            {propertyTitle}
          </h3>
          
          <div className="flex items-center text-gray-600 dark:text-gray-400 text-sm">
            <MapPinIcon className="h-4 w-4 mr-2 text-primary-500" />
            <span className="font-medium">{propertyLocation}</span>
          </div>
        </div>
        
        {/* Amenities */}
        {amenities.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Amenities</h4>
            <div className="flex flex-wrap gap-2">
              {amenities.slice(0, 3).map((amenity, idx) => (
                <span key={idx} className="inline-flex items-center px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium rounded-full border border-gray-200 dark:border-gray-600">
                  {amenity}
                </span>
              ))}
              {amenities.length > 3 && (
                <span className="inline-flex items-center px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-xs font-medium rounded-full border border-primary-200 dark:border-primary-800">
                  +{amenities.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
        
        {/* PG Specific Info */}
        {property.type === 'pg' && property.pgType && (
          <div className="flex items-center">
            <span className="inline-flex items-center px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 text-xs font-medium rounded-full border border-green-200 dark:border-green-800">
              {property.pgType.charAt(0).toUpperCase() + property.pgType.slice(1)}
            </span>
          </div>
        )}
        
        {/* Price Section */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
          <div className="space-y-1">
            <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
              ₹{propertyPrice.toLocaleString()}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">per month</div>
          </div>
          
          {/* Quick Actions */}
          <div className="flex gap-2">
            <motion.button 
              className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-primary-100 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400 transition-all duration-200"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Quick Call"
              onClick={handleCallClick}
            >
              <PhoneIcon className="h-4 w-4" />
            </motion.button>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="pt-2">
          <Link to={`/property/${property.id}?type=${property.type}`} className="block">
            <motion.button 
              className="w-full bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-lg hover:shadow-xl"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <EyeIcon className="h-5 w-5" />
              View Details
            </motion.button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
