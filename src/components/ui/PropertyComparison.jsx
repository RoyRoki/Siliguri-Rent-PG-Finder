import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  XMarkIcon,
  ScaleIcon,
  HeartIcon,
  MapPinIcon,
  CurrencyRupeeIcon,
  HomeIcon,
  CheckIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import Button from './Button';
import Card from './Card';

const PropertyComparison = ({ 
  isOpen, 
  onClose, 
  properties = [],
  onRemoveProperty,
  onToggleFavorite,
  favorites = new Set()
}) => {
  const [compareItems, setCompareItems] = useState(properties.slice(0, 3));

  useEffect(() => {
    setCompareItems(properties.slice(0, 3));
  }, [properties]);

  const comparisonFeatures = [
    { key: 'price', label: 'Monthly Rent', type: 'currency' },
    { key: 'location', label: 'Location', type: 'text' },
    { key: 'type', label: 'Property Type', type: 'text' },
    { key: 'size', label: 'Size (sq ft)', type: 'number' },
    { key: 'bedrooms', label: 'Bedrooms', type: 'number' },
    { key: 'bathrooms', label: 'Bathrooms', type: 'number' },
    { key: 'furnished', label: 'Furnished', type: 'boolean' },
    { key: 'parking', label: 'Parking', type: 'boolean' },
    { key: 'balcony', label: 'Balcony', type: 'boolean' },
    { key: 'security', label: '24/7 Security', type: 'boolean' },
    { key: 'wifi', label: 'WiFi', type: 'boolean' },
    { key: 'ac', label: 'AC', type: 'boolean' },
    { key: 'water247', label: '24/7 Water', type: 'boolean' },
    { key: 'powerBackup', label: 'Power Backup', type: 'boolean' },
    { key: 'rating', label: 'Rating', type: 'rating' }
  ];

  const renderFeatureValue = (property, feature) => {
    const value = property[feature.key];
    
    switch (feature.type) {
      case 'currency':
        return (
          <div className="flex items-center justify-center font-semibold text-lg">
            <CurrencyRupeeIcon className="h-4 w-4 mr-1" />
            {value ? value.toLocaleString() : 'N/A'}
          </div>
        );
      
      case 'boolean':
        return (
          <div className="flex justify-center">
            {value ? (
              <CheckIcon className="h-6 w-6 text-green-500" />
            ) : (
              <XMarkIcon className="h-6 w-6 text-red-400" />
            )}
          </div>
        );
      
      case 'rating':
        return (
          <div className="flex items-center justify-center">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <StarIcon 
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(value || 0) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                  }`}
                />
              ))}
              <span className="ml-1 text-sm font-medium">{value || 'N/A'}</span>
            </div>
          </div>
        );
      
      case 'number':
        return (
          <div className="text-center font-medium">
            {value || 'N/A'}
          </div>
        );
      
      default:
        return (
          <div className="text-center">
            {value || 'N/A'}
          </div>
        );
    }
  };

  const getBestValue = (feature) => {
    if (compareItems.length === 0) return null;
    
    switch (feature.key) {
      case 'price':
        return Math.min(...compareItems.map(p => p[feature.key] || Infinity));
      case 'rating':
        return Math.max(...compareItems.map(p => p[feature.key] || 0));
      case 'size':
        return Math.max(...compareItems.map(p => p[feature.key] || 0));
      default:
        return null;
    }
  };

  const isBestValue = (property, feature) => {
    const bestValue = getBestValue(feature);
    if (bestValue === null) return false;
    
    const value = property[feature.key];
    if (value === undefined || value === null) return false;
    
    return value === bestValue;
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <ScaleIcon className="h-8 w-8 text-primary-600" />
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  Property Comparison
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Compare up to 3 properties side by side
                </p>
              </div>
            </div>
            
            <Button variant="ghost" onClick={onClose}>
              <XMarkIcon className="h-6 w-6" />
            </Button>
          </div>

          {/* Content */}
          <div className="overflow-auto max-h-[calc(90vh-120px)]">
            {compareItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <ScaleIcon className="h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  No Properties to Compare
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-center max-w-md">
                  Add properties to your comparison list to see them side by side
                </p>
              </div>
            ) : (
              <div className="p-6">
                {/* Property Cards Row */}
                <div className="grid gap-6 mb-8" style={{ gridTemplateColumns: `200px repeat(${compareItems.length}, 1fr)` }}>
                  {/* Empty cell for feature labels */}
                  <div></div>
                  
                  {/* Property Cards */}
                  {compareItems.map((property, index) => (
                    <motion.div
                      key={property.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="relative overflow-hidden">
                        {/* Remove Button */}
                        <button
                          className="absolute top-3 right-3 p-1 bg-red-100 hover:bg-red-200 text-red-600 rounded-full z-10 transition-colors"
                          onClick={() => onRemoveProperty(property.id)}
                        >
                          <XMarkIcon className="h-4 w-4" />
                        </button>
                        
                        {/* Favorite Button */}
                        <button
                          className="absolute top-3 left-3 p-1 bg-white/90 hover:bg-white rounded-full z-10 transition-colors"
                          onClick={() => onToggleFavorite(property.id)}
                        >
                          {favorites.has(property.id) ? (
                            <HeartSolidIcon className="h-4 w-4 text-red-500" />
                          ) : (
                            <HeartIcon className="h-4 w-4 text-gray-600" />
                          )}
                        </button>
                        
                        {/* Property Image */}
                        <div className="aspect-video bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg mb-4 overflow-hidden">
                          <div className="w-full h-full flex items-center justify-center text-gray-500">
                            {property.images?.[0] ? (
                              <img 
                                src={property.images[0]} 
                                alt={property.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <HomeIcon className="h-12 w-12" />
                            )}
                          </div>
                        </div>
                        
                        {/* Property Info */}
                        <div className="space-y-2">
                          <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm leading-tight">
                            {property.title}
                          </h3>
                          
                          <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                            <MapPinIcon className="h-3 w-3 mr-1" />
                            {property.location}
                          </div>
                          
                          <div className="flex items-center text-primary-600 font-semibold">
                            <CurrencyRupeeIcon className="h-4 w-4" />
                            {property.price?.toLocaleString() || 'N/A'}/mo
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* Comparison Table */}
                <div className="space-y-1">
                  {comparisonFeatures.map((feature, featureIndex) => (
                    <motion.div
                      key={feature.key}
                      className="grid gap-6 py-3 px-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      style={{ gridTemplateColumns: `200px repeat(${compareItems.length}, 1fr)` }}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: featureIndex * 0.05 }}
                    >
                      {/* Feature Label */}
                      <div className="font-medium text-gray-900 dark:text-gray-100 py-2">
                        {feature.label}
                      </div>
                      
                      {/* Feature Values */}
                      {compareItems.map((property) => {
                        const isBest = isBestValue(property, feature);
                        return (
                          <div 
                            key={`${property.id}-${feature.key}`}
                            className={`py-2 px-3 rounded-lg transition-all ${
                              isBest 
                                ? 'bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-800'
                                : ''
                            }`}
                          >
                            {renderFeatureValue(property, feature)}
                            {isBest && (
                              <div className="text-xs text-green-600 dark:text-green-400 text-center mt-1 font-medium">
                                Best Value
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          {compareItems.length > 0 && (
            <div className="flex justify-between items-center p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Comparing {compareItems.length} of {properties.length} properties
              </div>
              
              <div className="flex space-x-3">
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
                <Button variant="primary">
                  Save Comparison
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PropertyComparison;