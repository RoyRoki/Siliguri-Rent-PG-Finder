import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HeartIcon,
  XMarkIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { useWishlist } from '../../contexts/WishlistContext';
import Button from './Button';
import Card from './Card';
import { dataService } from '../../services/dataService';

const WishlistSidebar = ({ isOpen, onClose, onOpenComparison }) => {
  const [activeTab, setActiveTab] = useState('pg');
  const hasLoadedProperties = useRef(false);
  const {
    pgFavorites,
    rentFavorites,
    allProperties,
    removeFromPgFavorites,
    removeFromRentFavorites,
    getPgFavoriteCount,
    getRentFavoriteCount,
    setAllProperties,
    isInitialized
  } = useWishlist();

  // Load properties when sidebar opens (only after initialization and if not already loaded from localStorage)
  useEffect(() => {
    const loadProperties = async () => {
      if (isInitialized && isOpen && allProperties.length === 0 && !hasLoadedProperties.current) {
        try {
          const properties = await dataService.getAllProperties();
          setAllProperties(properties);
          hasLoadedProperties.current = true;
        } catch (error) {
          console.error('Error loading properties for wishlist:', error);
        }
      }
    };

    loadProperties();
  }, [isInitialized, isOpen, allProperties.length, setAllProperties]);

  const tabs = [
    {
      id: 'pg',
      label: 'PG',
      icon: HeartIcon,
      activeIcon: HeartSolidIcon,
      count: getPgFavoriteCount(),
      color: 'text-red-500'
    },
    {
      id: 'rent',
      label: 'Rent',
      icon: HeartIcon,
      activeIcon: HeartSolidIcon,
      count: getRentFavoriteCount(),
      color: 'text-blue-500'
    }
  ];

  // Create a map of properties by ID for quick lookup
  const propertiesMap = allProperties.reduce((acc, property) => {
    acc[property.id] = property;
    return acc;
  }, {});
  
  const getPgProperties = () => {
    return Array.from(pgFavorites)
      .map(id => propertiesMap[id])
      .filter(Boolean)
      .filter(property => property.type === 'pg');
  };

  const getRentProperties = () => {
    return Array.from(rentFavorites)
      .map(id => propertiesMap[id])
      .filter(Boolean)
      .filter(property => property.type === 'rent');
  };

  const PropertyCard = ({ property, onRemove, showRemove = true, type = 'favorites' }) => (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="group"
    >
      <div className="flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all duration-200">
        {/* Property Image */}
        <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
          {property.image || property.imageUrl ? (
            <img 
              src={property.image || property.imageUrl} 
              alt={property.title || property.name || 'Property'} 
              className="w-full h-full object-cover" 
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 2L3 7v11a1 1 0 001 1h12a1 1 0 001-1V7l-7-5zM8 15v-4h4v4H8z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>

        {/* Property Info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
            {property.title || property.name || 'Property'}
          </h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
            {property.location || 'Location not specified'}
          </p>
          <p className="text-sm font-semibold text-primary-600 dark:text-primary-400">
            ₹{(property.price || property.rent || 0).toLocaleString()}/mo
          </p>
        </div>

        {/* Actions */}
        {showRemove && (
          <div className="flex items-center">
            <motion.button
              className="p-1.5 text-gray-400 hover:text-red-500 rounded-md transition-colors opacity-0 group-hover:opacity-100"
              onClick={() => onRemove(property.id)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <TrashIcon className="h-4 w-4" />
            </motion.button>
          </div>
        )}
      </div>
    </motion.div>
  );


  const renderTabContent = () => {
    switch (activeTab) {
      case 'pg':
        const pgProperties = getPgProperties();
        return (
          <div className="space-y-2">
            <AnimatePresence>
              {pgProperties.length === 0 ? (
                <motion.div 
                  className="text-center py-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <HeartIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No PG favorites yet
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                    Click the heart icon on PG properties to save them here
                  </p>
                </motion.div>
              ) : (
                pgProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onRemove={removeFromPgFavorites}
                    type="pg"
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        );

      case 'rent':
        const rentProperties = getRentProperties();
        return (
          <div className="space-y-2">
            <AnimatePresence>
              {rentProperties.length === 0 ? (
                <motion.div 
                  className="text-center py-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <HeartIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No rent favorites yet
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                    Click the heart icon on rent properties to save them here
                  </p>
                </motion.div>
              ) : (
                rentProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onRemove={removeFromRentFavorites}
                    type="rent"
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        );


      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.div
            className="fixed right-0 top-0 h-full w-96 max-w-[90vw] bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                My Lists
              </h2>
              <Button variant="ghost" onClick={onClose}>
                <XMarkIcon className="h-6 w-6" />
              </Button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-700 px-6">
              {tabs.map((tab) => {
                const IconComponent = activeTab === tab.id ? (tab.activeIcon || tab.icon) : tab.icon;
                return (
                  <button
                    key={tab.id}
                    className={`flex-1 px-1 py-4 text-sm font-medium border-b-2 transition-colors relative ${
                      activeTab === tab.id
                        ? `border-primary-500 ${tab.color}`
                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <IconComponent className="h-4 w-4" />
                      <span className="text-sm font-medium">{tab.label}</span>
                      {tab.count > 0 && (
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                          activeTab === tab.id 
                            ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {tab.count}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {renderTabContent()}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default WishlistSidebar;