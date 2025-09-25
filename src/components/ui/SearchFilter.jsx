import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MagnifyingGlassIcon, 
  XMarkIcon, 
  MapPinIcon, 
  FunnelIcon,
  HomeIcon,
  SparklesIcon,
  CurrencyRupeeIcon
} from '@heroicons/react/24/outline';
import Card from './Card';
import Button from './Button';
import { useApp } from '../../contexts/AppContext';

const SearchFilter = ({ 
  onSearch, 
  onFilterChange, 
  initialFilters = {},
  className = ""
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [activeFilters, setActiveFilters] = useState({
    type: '',
    location: '',
    furnished: '',
    priceRange: { min: 0, max: 50000 },
    amenities: [],
    ...initialFilters
  });

  const searchInputRef = useRef(null);
  const { showSuccess } = useApp();

  // Mock suggestions - replace with actual data
  const locationSuggestions = [
    'Sevoke Road',
    'Hill Cart Road', 
    'Pradhan Nagar',
    'NJP Area',
    'Bidhan Nagar',
    'Siliguri Main'
  ];

  const amenitiesList = [
    'WiFi',
    'AC',
    'Parking',
    'Security',
    'Lift',
    'Gym',
    'Swimming Pool',
    'Garden',
    'Balcony',
    'Furnished',
    'Meals',
    'Laundry',
    'Housekeeping'
  ];

  // Generate search suggestions
  useEffect(() => {
    if (searchTerm.length > 1) {
      const filteredSuggestions = locationSuggestions.filter(location =>
        location.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setSuggestions(filteredSuggestions);
    } else {
      setSuggestions([]);
    }
  }, [searchTerm]);

  const handleSearch = () => {
    onSearch(searchTerm, activeFilters);
    setShowSuggestions(false);
    searchInputRef.current?.blur();
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...activeFilters, [key]: value };
    setActiveFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleAmenityToggle = (amenity) => {
    const newAmenities = activeFilters.amenities.includes(amenity)
      ? activeFilters.amenities.filter(a => a !== amenity)
      : [...activeFilters.amenities, amenity];
    
    handleFilterChange('amenities', newAmenities);
  };

  const selectSuggestion = (suggestion) => {
    setSearchTerm(suggestion);
    setShowSuggestions(false);
    handleFilterChange('location', suggestion.toLowerCase().replace(' ', '-'));
  };

  const clearAllFilters = () => {
    const clearedFilters = {
      type: '',
      location: '',
      furnished: '',
      priceRange: { min: 0, max: 50000 },
      amenities: []
    };
    setActiveFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (activeFilters.type) count++;
    if (activeFilters.location) count++;
    if (activeFilters.furnished) count++;
    if (activeFilters.priceRange.min > 0 || activeFilters.priceRange.max < 50000) count++;
    if (activeFilters.amenities.length > 0) count++;
    return count;
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    selectSuggestion(suggestion);
    handleSearch();
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Main Search Bar */}
      <Card glass className="p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search by location, property type, or keywords..."
                className="input-glass pl-12 pr-4 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => searchTerm && setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                onKeyPress={handleKeyPress}
              />
              
              {searchTerm && (
                <motion.button
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  onClick={() => {
                    setSearchTerm('');
                    setSuggestions([]);
                    setShowSuggestions(false);
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <XMarkIcon className="h-5 w-5" />
                </motion.button>
              )}
            </div>

            {/* Search Suggestions */}
            <AnimatePresence>
              {showSuggestions && suggestions.length > 0 && (
                <motion.div
                  className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {suggestions.map((suggestion, index) => (
                    <motion.button
                      key={suggestion}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center space-x-3"
                      onClick={() => handleSuggestionClick(suggestion)}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <MapPinIcon className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-900 dark:text-gray-100">{suggestion}</span>
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex flex-wrap lg:flex-nowrap gap-2">
            <motion.button
              className={`btn ${
                activeFilters.type === 'rent' 
                  ? 'btn-primary' 
                  : 'btn-ghost border border-gray-300 dark:border-gray-600'
              }`}
              onClick={() => handleFilterChange('type', activeFilters.type === 'rent' ? '' : 'rent')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <HomeIcon className="h-4 w-4 mr-2" />
              Rent
            </motion.button>
            
            <motion.button
              className={`btn ${
                activeFilters.type === 'pg' 
                  ? 'btn-primary' 
                  : 'btn-ghost border border-gray-300 dark:border-gray-600'
              }`}
              onClick={() => handleFilterChange('type', activeFilters.type === 'pg' ? '' : 'pg')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <SparklesIcon className="h-4 w-4 mr-2" />
              PG
            </motion.button>

            <motion.button
              className="btn btn-outline relative"
              onClick={() => setShowFilters(!showFilters)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FunnelIcon className="h-4 w-4 mr-2" />
              More Filters
              {getActiveFilterCount() > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {getActiveFilterCount()}
                </span>
              )}
            </motion.button>
          </div>
        </div>
      </Card>

      {/* Advanced Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <Card glass className="p-6">
              <div className="space-y-6">
                {/* Location and Price */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Location
                    </label>
                    <select 
                      className="input-glass w-full"
                      value={activeFilters.location}
                      onChange={(e) => handleFilterChange('location', e.target.value)}
                    >
                      <option value="">All Locations</option>
                      {locationSuggestions.map(location => (
                        <option key={location} value={location.toLowerCase().replace(' ', '-')}>
                          {location}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Furnished
                    </label>
                    <select 
                      className="input-glass w-full"
                      value={activeFilters.furnished}
                      onChange={(e) => handleFilterChange('furnished', e.target.value)}
                    >
                      <option value="">Any</option>
                      <option value="furnished">Furnished</option>
                      <option value="semi-furnished">Semi-furnished</option>
                      <option value="unfurnished">Unfurnished</option>
                    </select>
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Price Range (₹/month)
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <CurrencyRupeeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="number"
                        placeholder="Min"
                        className="input-glass pl-10"
                        value={activeFilters.priceRange.min || ''}
                        onChange={(e) => handleFilterChange('priceRange', { 
                          ...activeFilters.priceRange, 
                          min: parseInt(e.target.value) || 0 
                        })}
                      />
                    </div>
                    <div className="relative">
                      <CurrencyRupeeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="number"
                        placeholder="Max"
                        className="input-glass pl-10"
                        value={activeFilters.priceRange.max === 50000 ? '' : activeFilters.priceRange.max}
                        onChange={(e) => handleFilterChange('priceRange', { 
                          ...activeFilters.priceRange, 
                          max: parseInt(e.target.value) || 50000 
                        })}
                      />
                    </div>
                  </div>
                </div>

                {/* Amenities */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Amenities
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {amenitiesList.map(amenity => (
                      <motion.button
                        key={amenity}
                        className={`px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                          activeFilters.amenities.includes(amenity)
                            ? 'bg-primary-600 text-white shadow-md'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                        onClick={() => handleAmenityToggle(amenity)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {amenity}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Filter Actions */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Button 
                    variant="ghost" 
                    onClick={clearAllFilters}
                    disabled={getActiveFilterCount() === 0}
                  >
                    Clear All Filters
                  </Button>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setShowFilters(false)}
                    >
                      Close
                    </Button>
                    <Button 
                      variant="primary"
                      onClick={() => {
                        setShowFilters(false);
                        showSuccess('Filters applied successfully!');
                      }}
                    >
                      Apply Filters ({getActiveFilterCount()})
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchFilter;