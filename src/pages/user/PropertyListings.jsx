import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { SearchResultsSkeleton } from '../../components/ui/Skeleton';
import ModernDropdown from '../../components/ui/ModernDropdown';
import PropertyCard from '../../components/ui/PropertyCard';
import { useProperties } from '../../hooks/useProperties';
import { useWishlist } from '../../contexts/WishlistContext';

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

  // Use the actual properties hook
  const { properties, loading: isLoading, error, searchProperties } = useProperties(type, filters);
  const { favorites, toggleFavorite } = useWishlist();

  // Debug: Log properties to see if there are duplicates
  React.useEffect(() => {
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
        <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-4 md:p-6 shadow-lg">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
            <div className="flex-1 relative w-full">
              <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search properties..."
                className="w-full pl-12 pr-4 py-3 md:py-4 bg-white dark:bg-gray-700 border-0 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <motion.button
                className="flex items-center justify-center px-4 md:px-6 py-3 md:py-4 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                onClick={handleSearch}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <MagnifyingGlassIcon className="h-5 w-5 mr-2" />
                <span className="hidden sm:inline">Search</span>
              </motion.button>
              
              <motion.button
                className="flex items-center justify-center px-4 md:px-6 py-3 md:py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                onClick={() => setShowFilters(!showFilters)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FunnelIcon className="h-5 w-5 mr-2" />
                <span className="hidden sm:inline">Filters</span>
              </motion.button>
              
              <ModernDropdown
                className="w-full sm:w-auto sm:min-w-[180px]"
                options={[
                  { value: 'newest', label: 'Newest' },
                  { value: 'price-low', label: 'Price: Low to High' },
                  { value: 'price-high', label: 'Price: High to Low' },
                  { value: 'rating', label: 'Rating' }
                ]}
                value={sortBy}
                onChange={setSortBy}
                placeholder="Sort by"
              />
            </div>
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
                      { value: '', label: 'All Locations' },
                      { value: 'sevoke', label: 'Sevoke Road' },
                      { value: 'hillcart', label: 'Hill Cart Road' },
                      { value: 'pradhan', label: 'Pradhan Nagar' }
                    ]}
                    value={filters.location}
                    onChange={(value) => handleFilterChange('location', value)}
                    placeholder="All Locations"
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
          className="text-center py-16"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Error loading properties
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {error}
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-all duration-200"
          >
            Try Again
          </button>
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
          {properties.map((property, index) => (
            <PropertyCard
              key={`${property.id}-${index}`}
              property={property}
              index={index}
              wishlist={Array.from(favorites)}
              onToggleWishlist={toggleFavorite}
              variants={itemVariants}
              whileHover={{ y: -8 }}
            />
          ))}
        </motion.div>
      )}
      {/* No Results */}
      {!isLoading && !error && properties.length === 0 && (
        <motion.div 
          className="text-center py-16"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-6xl mb-4">🏠</div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            No properties found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Try adjusting your search criteria
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default PropertyListings;