import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlassIcon, ShieldCheckIcon, PhoneIcon, MapPinIcon, HeartIcon, EyeIcon, HomeIcon, BuildingOfficeIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { Link } from 'react-router-dom';
import ModernDropdown from '../../components/ui/ModernDropdown';
import SearchableDropdown from '../../components/ui/SearchableDropdown';
import PropertyCard from '../../components/ui/PropertyCard';

const HomePage = () => {
  const [searchFilters, setSearchFilters] = useState({
    propertyType: '',
    location: '',
    priceRange: ''
  });
  const [sortBy, setSortBy] = useState('newest');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  
  // Dropdown options
  const propertyTypeOptions = [
    { value: '', label: 'Property Type' },
    { value: 'rent', label: 'Rent' },
    { value: 'pg', label: 'PG' }
  ];
  
  const locationOptions = [
    { value: '', label: 'Location' },
    { value: 'Sevoke Road', label: 'Sevoke Road' },
    { value: 'Hill Cart Road', label: 'Hill Cart Road' },
    { value: 'Pradhan Nagar', label: 'Pradhan Nagar' },
    { value: 'Matigara', label: 'Matigara' },
    { value: 'Bidhan Nagar', label: 'Bidhan Nagar' },
    { value: 'Sukna', label: 'Sukna' },
    { value: 'Bagdogra', label: 'Bagdogra' },
    { value: 'NJP Railway Station Area', label: 'NJP Railway Station Area' },
    { value: 'City Center', label: 'City Center' },
    { value: 'Salugara', label: 'Salugara' }
  ];
  
  const priceRangeOptions = [
    { value: '', label: 'Price Range' },
    { value: 'Under 5000', label: 'Under ₹5,000' },
    { value: '5000-10000', label: '₹5,000 - ₹10,000' },
    { value: 'Above 10000', label: 'Above ₹10,000' }
  ];
  
  const sortOptions = [
    { value: 'newest', label: 'Newest' },
    { value: 'price-low-high', label: 'Price: Low to High' },
    { value: 'price-high-low', label: 'Price: High to Low' },
    { value: 'rating', label: 'Rating' }
  ];
  
  // Mock property data
  const mockProperties = [
    {
      id: 1,
      title: 'Spacious 2BHK Apartment',
      location: 'Sevoke Road',
      price: 8000,
      type: 'rent',
      image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      amenities: ['Parking', 'WiFi', 'Security'],
      rating: 4.5,
      reviews: 28,
      verified: true
    },
    {
      id: 2,
      title: 'Modern PG for Boys',
      location: 'Hill Cart Road',
      price: 6500,
      type: 'pg',
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      amenities: ['AC', 'Meals', 'Laundry'],
      rating: 4.2,
      reviews: 15,
      verified: true
    },
    {
      id: 3,
      title: 'Cozy Studio Apartment',
      location: 'Pradhan Nagar',
      price: 7500,
      type: 'rent',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2080&q=80',
      amenities: ['Furnished', 'Balcony', 'Kitchen'],
      rating: 4.7,
      reviews: 32,
      verified: true
    },
    {
      id: 4,
      title: 'Luxury PG for Girls',
      location: 'Sevoke Road',
      price: 9000,
      type: 'pg',
      image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2069&q=80',
      amenities: ['AC', 'WiFi', 'Security', 'Gym'],
      rating: 4.8,
      reviews: 45,
      verified: true
    },
    {
      id: 5,
      title: '3BHK Family House',
      location: 'Hill Cart Road',
      price: 12000,
      type: 'rent',
      image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      amenities: ['Garden', 'Parking', 'Furnished'],
      rating: 4.6,
      reviews: 22,
      verified: true
    },
    {
      id: 6,
      title: 'Budget-Friendly Single Room',
      location: 'Pradhan Nagar',
      price: 4500,
      type: 'pg',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2058&q=80',
      amenities: ['WiFi', 'Meals', 'Laundry'],
      rating: 4.0,
      reviews: 18,
      verified: true
    },
    {
      id: 7,
      title: 'Comfortable 1BHK Near Airport',
      location: 'Bagdogra',
      price: 7000,
      type: 'rent',
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      amenities: ['Airport Shuttle', 'Parking', 'WiFi'],
      rating: 4.3,
      reviews: 12,
      verified: true
    },
    {
      id: 8,
      title: 'Premium PG in City Center',
      location: 'City Center',
      price: 8500,
      type: 'pg',
      image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2069&q=80',
      amenities: ['AC', 'WiFi', 'Gym', 'Cafeteria'],
      rating: 4.9,
      reviews: 38,
      verified: true
    },
    {
      id: 9,
      title: 'Spacious Room Near NJP',
      location: 'NJP Railway Station Area',
      price: 6000,
      type: 'pg',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2058&q=80',
      amenities: ['WiFi', 'Meals', 'Laundry', 'Transport'],
      rating: 4.1,
      reviews: 25,
      verified: true
    },
    {
      id: 10,
      title: 'Modern Apartment in Matigara',
      location: 'Matigara',
      price: 9500,
      type: 'rent',
      image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      amenities: ['Furnished', 'Balcony', 'Parking', 'Security'],
      rating: 4.4,
      reviews: 19,
      verified: true
    },
    {
      id: 11,
      title: 'Cozy Room in Bidhan Nagar',
      location: 'Bidhan Nagar',
      price: 5500,
      type: 'pg',
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      amenities: ['WiFi', 'Meals', 'Laundry'],
      rating: 4.0,
      reviews: 14,
      verified: true
    },
    {
      id: 12,
      title: 'Luxury Villa in Sukna',
      location: 'Sukna',
      price: 15000,
      type: 'rent',
      image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      amenities: ['Garden', 'Pool', 'Parking', 'Security', 'Furnished'],
      rating: 4.7,
      reviews: 31,
      verified: true
    },
    {
      id: 13,
      title: 'Budget PG in Salugara',
      location: 'Salugara',
      price: 4000,
      type: 'pg',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2058&q=80',
      amenities: ['WiFi', 'Meals'],
      rating: 3.8,
      reviews: 8,
      verified: true
    }
  ];
  
  const handleSearch = () => {
    setIsSearching(true);
    setTimeout(() => {
      let filtered = mockProperties;
      
      if (searchFilters.propertyType) {
        filtered = filtered.filter(property => 
          property.type.toLowerCase() === searchFilters.propertyType.toLowerCase()
        );
      }
      
      if (searchFilters.location) {
        filtered = filtered.filter(property => 
          property.location.toLowerCase().includes(searchFilters.location.toLowerCase())
        );
      }
      
      if (searchFilters.priceRange) {
        const [min, max] = searchFilters.priceRange.split('-').map(p => parseInt(p.replace(/[^\d]/g, '')));
        if (max) {
          filtered = filtered.filter(property => property.price >= min && property.price <= max);
        } else if (searchFilters.priceRange.includes('Under')) {
          filtered = filtered.filter(property => property.price < min);
        } else if (searchFilters.priceRange.includes('Above')) {
          filtered = filtered.filter(property => property.price > min);
        }
      }
      
      // Apply sorting
      switch (sortBy) {
        case 'price-low-high':
          filtered = filtered.sort((a, b) => a.price - b.price);
          break;
        case 'price-high-low':
          filtered = filtered.sort((a, b) => b.price - a.price);
          break;
        case 'rating':
          filtered = filtered.sort((a, b) => b.rating - a.rating);
          break;
        case 'newest':
        default:
          filtered = filtered.sort((a, b) => b.id - a.id);
          break;
      }
      
      setSearchResults(filtered);
      setShowResults(true);
      setIsSearching(false);
    }, 1000);
  };
  
  const toggleWishlist = (propertyId) => {
    setWishlist(prev => 
      prev.includes(propertyId) 
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId]
    );
  };
  
  useEffect(() => {
    // Load wishlist from localStorage
    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) {
      setWishlist(JSON.parse(savedWishlist));
    }
  }, []);
  
  useEffect(() => {
    // Save wishlist to localStorage
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);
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
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative gradient-hero text-white py-20 lg:py-32 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-hero-pattern opacity-10"></div>
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-20 w-32 h-32 bg-white/5 rounded-full blur-2xl animate-bounce-soft"></div>
        <div className="absolute bottom-20 left-1/4 w-16 h-16 bg-white/10 rounded-full blur-lg animate-pulse-slow"></div>
        
        <div className="container-custom relative z-10">
          <motion.div 
            className="text-center"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.h1 
              className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-gradient bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent"
              variants={itemVariants}
            >
              Find Your Perfect Home in Siliguri
            </motion.h1>
            <motion.p 
              className="text-xl md:text-2xl mb-12 text-blue-100 max-w-3xl mx-auto leading-relaxed"
              variants={itemVariants}
            >
              Discover quality rental rooms and PG accommodations with verified listings and direct owner contact
            </motion.p>
            
            {/* Search Bar */}
            <motion.div 
              className="max-w-5xl mx-auto"
              variants={itemVariants}
            >
              <div className="bg-white/5 backdrop-blur-xl p-6 shadow-2xl border border-white/10 rounded-2xl" data-tour="search-bar">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <ModernDropdown
                    options={propertyTypeOptions}
                    value={searchFilters.propertyType}
                    onChange={(value) => setSearchFilters(prev => ({ ...prev, propertyType: value }))}
                    className="backdrop-blur-sm shadow-sm"
                  />
                  
                  <SearchableDropdown
                    options={locationOptions}
                    value={searchFilters.location}
                    onChange={(value) => setSearchFilters(prev => ({ ...prev, location: value }))}
                    className="backdrop-blur-sm shadow-sm"
                    placeholder="Location"
                    searchPlaceholder="Search locations..."
                  />
                  
                  <ModernDropdown
                    options={priceRangeOptions}
                    value={searchFilters.priceRange}
                    onChange={(value) => setSearchFilters(prev => ({ ...prev, priceRange: value }))}
                    className=" backdrop-blur-sm shadow-sm"
                  />
                  
                  <motion.button 
                    className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-200 shadow-lg hover:shadow-xl group relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                    data-tour="search-button"
                    whileHover={{ scale: isSearching ? 1 : 1.02 }}
                    whileTap={{ scale: isSearching ? 1 : 0.98 }}
                    onClick={handleSearch}
                    disabled={isSearching}
                  >
                    {isSearching ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Searching...
                      </>
                    ) : (
                      <>
                        <MagnifyingGlassIcon className="h-5 w-5" />
                        Search
                      </>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                  </motion.button>
                </div>
                

              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="container-custom">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.h2 
              className="text-4xl md:text-5xl font-bold text-center mb-4 text-gradient"
              variants={itemVariants}
            >
              Why Choose Siliguri Rentals?
            </motion.h2>
            <motion.p 
              className="text-center text-gray-600 dark:text-gray-400 mb-16 text-lg max-w-2xl mx-auto"
              variants={itemVariants}
            >
              Experience the best in property rental services with our modern platform
            </motion.p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: ShieldCheckIcon,
                  title: 'Verified Properties',
                  description: 'All listings are thoroughly verified for authenticity and quality assurance',
                  color: 'from-green-500 to-emerald-600'
                },
                {
                  icon: PhoneIcon,
                  title: 'Direct Contact',
                  description: 'Connect directly with property owners without any middlemen',
                  color: 'from-blue-500 to-cyan-600'
                },
                {
                  icon: MapPinIcon,
                  title: 'Prime Locations',
                  description: 'Properties in the most sought-after locations across Siliguri',
                  color: 'from-purple-500 to-pink-600'
                }
              ].map((feature, index) => (
                <motion.div 
                  key={index}
                  className="text-center group"
                  variants={itemVariants}
                  whileHover={{ y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="card card-hover p-8">
                    <motion.div 
                      className={`bg-gradient-to-br ${feature.color} w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-xl`}
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <feature.icon className="h-8 w-8 text-white" />
                    </motion.div>
                    <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">{feature.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Search Results Section */}
      <AnimatePresence>
        {showResults && (
          <motion.section 
            className="py-20 bg-white dark:bg-gray-800"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.6 }}
          >
            <div className="container-custom">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-3xl md:text-4xl font-bold text-gradient">
                    {searchResults.length} Properties Found
                  </h2>
                  <motion.button
                    className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
                    onClick={() => setShowResults(false)}
                    whileHover={{ scale: 1.05 }}
                  >
                    Clear Results
                  </motion.button>
                </div>
                
                <div className="property-grid search-results">
                  {searchResults.map((property, index) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      index={index}
                      wishlist={wishlist}
                      onToggleWishlist={toggleWishlist}
                    />
                  ))}
                </div>
                
                {searchResults.length === 0 && (
                  <motion.div 
                    className="text-center py-20"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="text-6xl mb-4">🏠</div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                      No Properties Found
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                      Try adjusting your search criteria to find more properties.
                    </p>
                    <motion.button
                      className="btn btn-primary"
                      onClick={() => {
                        setSearchFilters({ propertyType: '', location: '', priceRange: '' });
                        setShowResults(false);
                      }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Reset Search
                    </motion.button>
                  </motion.div>
                )}
              </motion.div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Featured Properties Section */}
      {!showResults && (
        <section className="py-20 bg-white dark:bg-gray-800">
          <div className="container-custom">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <motion.h2 
                className="text-4xl md:text-5xl font-bold text-center mb-4 text-gradient"
                variants={itemVariants}
              >
                Featured Properties
              </motion.h2>
              <motion.p 
                className="text-center text-gray-600 dark:text-gray-400 mb-16 text-lg max-w-2xl mx-auto"
                variants={itemVariants}
              >
                Discover our handpicked selection of premium properties
              </motion.p>
              
              <div className="property-grid">
                {mockProperties.slice(0, 6).map((property, index) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    index={index}
                    wishlist={wishlist}
                    onToggleWishlist={toggleWishlist}
                    variants={itemVariants}
                    whileHover={{ y: -8 }}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-10 left-10 w-32 h-32 bg-white rounded-full blur-2xl animate-float"></div>
        </div>
        
        <div className="container-custom text-center relative z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.h2 
              className="text-4xl md:text-5xl font-bold mb-6"
              variants={itemVariants}
            >
              List Your Property
            </motion.h2>
            <motion.p 
              className="text-xl md:text-2xl text-blue-100 mb-10 max-w-2xl mx-auto leading-relaxed"
              variants={itemVariants}
            >
              Join thousands of property owners and reach quality tenants instantly
            </motion.p>
            <motion.div variants={itemVariants}>
              <motion.button 
                className="btn-glass btn-lg px-12 py-4 text-lg font-semibold shadow-2xl group relative overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Get Started Today
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;