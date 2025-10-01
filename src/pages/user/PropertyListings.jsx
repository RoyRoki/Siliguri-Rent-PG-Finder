import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { SearchResultsSkeleton } from '../../components/ui/Skeleton';
import ModernDropdown from '../../components/ui/ModernDropdown';
import SearchableDropdown from '../../components/ui/SearchableDropdown';
import PropertyCard from '../../components/ui/PropertyCard';
import BrokerCard from '../../components/ui/BrokerCard';
import { useProperties } from '../../hooks/useProperties';
import { useWishlist } from '../../contexts/WishlistContext';
import { brokersService } from '../../services/dataService';
import { SILIGURI_LOCATIONS } from '../../constants';

const PropertyListings = ({ type = 'both' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [filters, setFilters] = useState({
    location: '',
    priceRange: '',
    amenities: [],
    furnished: ''
  });
  const [showBrokerCard, setShowBrokerCard] = useState(false);
  const [broker, setBroker] = useState(null);
  const [locationOptions, setLocationOptions] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(false);

  // Handle broker card
  const handleBrokerCardOpen = async () => {
    try {
      const randomBroker = await brokersService.getRandom();
      setBroker(randomBroker);
      setShowBrokerCard(true);
    } catch (error) {
      console.error('Error fetching random broker:', error);
    }
  };

  const handleBrokerCardClose = () => {
    setShowBrokerCard(false);
    setBroker(null);
  };

  // Use the actual properties hook
  const { properties, loading: isLoading, error, searchProperties } = useProperties(type, filters);
  const { pgFavorites, rentFavorites, toggleFavorite, setAllProperties, allProperties, isInitialized } = useWishlist();

  // Load locations from constants
  useEffect(() => {
    const options = [
      { value: '', label: 'All Locations' },
      ...SILIGURI_LOCATIONS.map(location => ({
        value: location.toLowerCase().replace(/\s+/g, ''),
        label: location
      }))
    ];
    setLocationOptions(options);
    setLoadingLocations(false);
  }, []);

  // Set properties in context for wishlist (only after initialization and if not already loaded from localStorage)
  useEffect(() => {
    if (isInitialized && properties && properties.length > 0 && allProperties.length === 0) {
      setAllProperties(properties);
    }
  }, [isInitialized, properties, setAllProperties, allProperties.length]);

  // Debug: Log properties to see if there are duplicates
  useEffect(() => {
    if (properties && properties.length > 0) {
      console.log('Properties data:', properties);
      const ids = properties.map(p => p.id);
      const uniqueIds = [...new Set(ids)];
      if (ids.length !== uniqueIds.length) {
        console.warn('Duplicate IDs found:', ids);
        console.warn('Unique IDs:', uniqueIds);
      }
    }
  }, [properties]);

  // Handle search functionality
  const handleSearch = async () => {
    if (searchTerm.trim()) {
      await searchProperties(searchTerm, filters);
    }
  };

  // Handle filter changes
  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  return (
    <div className="container-custom py-8">
      {/* Header */}
      <motion.div 
        className="mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          {type === 'rent' ? 'Rental Properties' : 
           type === 'pg' ? 'PG Accommodations' : 'All Properties'}
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          Find the perfect accommodation in Siliguri
        </p>
      </motion.div>

      {/* Search and Filter Bar */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        {/* Search Bar */}
        <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-3 md:p-6 shadow-lg">
          <div className="flex flex-row gap-2 md:gap-4 items-center">
            {/* Search Input */}
            <div className="flex-1 relative min-w-0">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-gray-700 border-0 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            
            {/* Search Button */}
            <motion.button
              className="flex items-center justify-center px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg"
              onClick={handleSearch}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <MagnifyingGlassIcon className="h-4 w-4" />
            </motion.button>
            
            {/* Filter Button */}
            <motion.button
              className="flex items-center justify-center px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg relative"
              onClick={() => setShowFilters(!showFilters)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FunnelIcon className="h-4 w-4" />
              {/* Filter count badge */}
              {Object.values(filters).some(value => value !== '' && value !== null && value !== undefined) && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  {Object.values(filters).filter(value => value !== '' && value !== null && value !== undefined).length}
                </span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Advanced Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-4"
            >
              <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-4 md:p-6 shadow-lg">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <ModernDropdown
                    options={[
                      { value: 'newest', label: 'Newest' },
                      { value: 'price-low', label: 'Price: Low to High' },
                      { value: 'price-high', label: 'Price: High to Low' }
                    ]}
                    value={sortBy}
                    onChange={setSortBy}
                    placeholder="Sort by"
                  />
                  
                  <SearchableDropdown
                    options={locationOptions}
                    value={filters.location}
                    onChange={(value) => handleFilterChange('location', value)}
                    placeholder="All Locations"
                    searchPlaceholder="Search locations..."
                  />
                  
                  <ModernDropdown
                    options={[
                      { value: '', label: 'All Prices' },
                      { value: '0-5000', label: 'Under ₹5,000' },
                      { value: '5000-10000', label: '₹5,000 - ₹10,000' },
                      { value: '10000+', label: 'Above ₹10,000' }
                    ]}
                    value={filters.priceRange}
                    onChange={(value) => handleFilterChange('priceRange', value)}
                    placeholder="All Prices"
                  />
                  
                  <ModernDropdown
                    options={[
                      { value: '', label: 'Any Furnishing' },
                      { value: 'furnished', label: 'Furnished' },
                      { value: 'unfurnished', label: 'Unfurnished' },
                      { value: 'semi', label: 'Semi-furnished' }
                    ]}
                    value={filters.furnished}
                    onChange={(value) => handleFilterChange('furnished', value)}
                    placeholder="Any Furnishing"
                  />
                  
                  <button className="px-4 md:px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg w-full sm:w-auto">
                    Apply Filters
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Error State */}
      {error && (
        <motion.div 
          className="text-center py-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-md mx-auto">
            <div className="w-24 h-24 mx-auto mb-8 bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/20 dark:to-red-800/20 rounded-2xl flex items-center justify-center shadow-lg">
              <svg className="w-12 h-12 text-red-500 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Error loading properties
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
              {error}
            </p>
            <motion.button 
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Try Again
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Property Grid */}
      {isLoading ? (
        <SearchResultsSkeleton count={6} />
      ) : !error && (
        <motion.div 
          className="property-grid"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {properties.map((property, index) => {
            const allFavorites = Array.from(pgFavorites).concat(Array.from(rentFavorites));
            return (
              <PropertyCard
                key={`${property.id}-${index}`}
                property={property}
                index={index}
                wishlist={allFavorites}
                onToggleWishlist={toggleFavorite}
                onBrokerCardOpen={handleBrokerCardOpen}
                variants={itemVariants}
                whileHover={{ y: -8 }}
              />
            );
          })}
        </motion.div>
      )}
      {/* No Results */}
      {!isLoading && !error && properties.length === 0 && (
        <motion.div 
          className="text-center py-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-md mx-auto">
            <div className="w-24 h-24 mx-auto mb-8 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-2xl flex items-center justify-center shadow-lg">
              <svg className="w-12 h-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              No properties found
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
              We couldn't find any properties matching your search criteria. Try adjusting your filters or search terms.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                onClick={() => {
                  setSearchTerm('');
                  setFilters({ location: '', priceRange: '', amenities: [], furnished: '' });
                  setShowFilters(false);
                }}
                className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Clear All Filters
              </motion.button>
              <motion.button
                onClick={() => setShowFilters(true)}
                className="px-6 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Adjust Filters
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Broker Card Modal */}
      <BrokerCard 
        isOpen={showBrokerCard}
        onClose={handleBrokerCardClose}
        broker={broker}
      />
    </div>
  );
};

export default PropertyListings;