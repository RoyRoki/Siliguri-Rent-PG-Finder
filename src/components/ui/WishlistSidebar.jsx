import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HeartIcon,
  ScaleIcon,
  ClockIcon,
  BookmarkIcon,
  XMarkIcon,
  EyeIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { useWishlist } from '../../contexts/WishlistContext';
import Button from './Button';
import Card from './Card';

const WishlistSidebar = ({ isOpen, onClose, onOpenComparison }) => {
  const [activeTab, setActiveTab] = useState('favorites');
  const {
    favorites,
    compareList,
    recentlyViewed,
    savedSearches,
    removeFromFavorites,
    removeFromCompare,
    removeSavedSearch,
    getFavoriteCount,
    getCompareCount
  } = useWishlist();

  const tabs = [
    {
      id: 'favorites',
      label: 'Favorites',
      icon: HeartIcon,
      activeIcon: HeartSolidIcon,
      count: getFavoriteCount(),
      color: 'text-red-500'
    },
    {
      id: 'compare',
      label: 'Compare',
      icon: ScaleIcon,
      count: getCompareCount(),
      color: 'text-blue-500'
    },
    {
      id: 'recent',
      label: 'Recently Viewed',
      icon: ClockIcon,
      count: recentlyViewed.length,
      color: 'text-green-500'
    },
    {
      id: 'searches',
      label: 'Saved Searches',
      icon: BookmarkIcon,
      count: savedSearches.length,
      color: 'text-purple-500'
    }
  ];

  const mockProperties = {
    1: { id: 1, title: '2BHK in Sevoke Road', location: 'Sevoke Road', price: 8000, image: '/placeholder1.jpg' },
    2: { id: 2, title: 'PG for Girls', location: 'Hill Cart Road', price: 5500, image: '/placeholder2.jpg' },
    3: { id: 3, title: '1BHK Near NJP', location: 'Pradhan Nagar', price: 6000, image: '/placeholder3.jpg' }
  };

  const getFavoriteProperties = () => {
    return Array.from(favorites).map(id => mockProperties[id]).filter(Boolean);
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
          {property.image ? (
            <img src={property.image} alt={property.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              🏠
            </div>
          )}
        </div>

        {/* Property Info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
            {property.title}
          </h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
            {property.location}
          </p>
          <p className="text-sm font-semibold text-primary-600 dark:text-primary-400">
            ₹{property.price?.toLocaleString()}/mo
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col space-y-1">
          <motion.button
            className="p-1.5 text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 rounded-md transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <EyeIcon className="h-4 w-4" />
          </motion.button>
          
          {showRemove && (
            <motion.button
              className="p-1.5 text-gray-400 hover:text-red-500 rounded-md transition-colors opacity-0 group-hover:opacity-100"
              onClick={() => onRemove(property.id)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <TrashIcon className="h-4 w-4" />
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );

  const SearchCard = ({ search, index, onRemove }) => (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="group"
    >
      <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-primary-300 dark:hover:border-primary-600 transition-colors">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h4 className="font-medium text-sm text-gray-900 dark:text-gray-100">
              {search.name || 'Unnamed Search'}
            </h4>
            <div className="mt-1 space-y-1">
              {search.location && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  📍 {search.location}
                </p>
              )}
              {search.priceRange && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  💰 ₹{search.priceRange.min} - ₹{search.priceRange.max}
                </p>
              )}
              {search.type && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  🏠 {search.type.toUpperCase()}
                </p>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Saved {new Date(search.savedAt).toLocaleDateString()}
            </p>
          </div>
          
          <motion.button
            className="p-1 text-gray-400 hover:text-red-500 rounded-md transition-colors opacity-0 group-hover:opacity-100"
            onClick={() => onRemove(index)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <TrashIcon className="h-4 w-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'favorites':
        const favoriteProperties = getFavoriteProperties();
        return (
          <div className="space-y-2">
            <AnimatePresence>
              {favoriteProperties.length === 0 ? (
                <motion.div 
                  className="text-center py-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <HeartIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No favorites yet
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                    Click the heart icon on properties to save them here
                  </p>
                </motion.div>
              ) : (
                favoriteProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onRemove={removeFromFavorites}
                    type="favorites"
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        );

      case 'compare':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {compareList.length}/3 properties
              </p>
              {compareList.length >= 2 && (
                <Button 
                  size="sm" 
                  variant="primary"
                  onClick={() => {
                    onOpenComparison();
                    onClose();
                  }}
                >
                  Compare Now
                </Button>
              )}
            </div>
            
            <div className="space-y-2">
              <AnimatePresence>
                {compareList.length === 0 ? (
                  <motion.div 
                    className="text-center py-8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <ScaleIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400">
                      No properties to compare
                    </p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                      Add properties to compare them side by side
                    </p>
                  </motion.div>
                ) : (
                  compareList.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      onRemove={removeFromCompare}
                      type="compare"
                    />
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        );

      case 'recent':
        return (
          <div className="space-y-2">
            <AnimatePresence>
              {recentlyViewed.length === 0 ? (
                <motion.div 
                  className="text-center py-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <ClockIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No recently viewed properties
                  </p>
                </motion.div>
              ) : (
                recentlyViewed.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    showRemove={false}
                    type="recent"
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        );

      case 'searches':
        return (
          <div className="space-y-3">
            <AnimatePresence>
              {savedSearches.length === 0 ? (
                <motion.div 
                  className="text-center py-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <BookmarkIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No saved searches
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                    Save your favorite search criteria for quick access
                  </p>
                </motion.div>
              ) : (
                savedSearches.map((search, index) => (
                  <SearchCard
                    key={search.id}
                    search={search}
                    index={index}
                    onRemove={removeSavedSearch}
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
                    <div className="flex items-center justify-center space-x-1">
                      <IconComponent className="h-4 w-4" />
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