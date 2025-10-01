import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlassIcon, ShieldCheckIcon, PhoneIcon, MapPinIcon, HeartIcon, EyeIcon, HomeIcon, BuildingOfficeIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { Link, useNavigate } from 'react-router-dom';
import ModernDropdown from '../../components/ui/ModernDropdown';
import SearchableDropdown from '../../components/ui/SearchableDropdown';
import PropertyCard from '../../components/ui/PropertyCard';
import BrokerCard from '../../components/ui/BrokerCard';
import { useWishlist } from '../../contexts/WishlistContext';
import { dataService, brokersService } from '../../services/dataService';
import { SILIGURI_LOCATIONS } from '../../constants';
import SubscriptionPopup from '../../components/ui/SubscriptionPopup';
import useSubscriptionPopup from '../../hooks/useSubscriptionPopup';

// Banner data with images and corresponding text
const bannerData = [
  {
    image: 'https://housing-images.n7net.in/01c16c28/2a792e0fc2cea91f218c47ecd6ea55c0/v0/medium/1_bhk_apartment-for-rent-malviya_nagar_jaipur-Jaipur-bedroom.jpg',
    title: 'Find Your Perfect Home in Siliguri',
    subtitle: 'Discover quality rental rooms and PG accommodations with verified listings and direct owner contact'
  },
  {
    image: 'https://is1-3.housingcdn.com/01c16c28/78544b1bda4fdfd8b4d1c3f9eb86aaff/v0/fs/1_rk_apartment-for-rent-chanpora-Srinagar-bedroom.jpg',
    title: 'Premium Properties Await You',
    subtitle: 'Explore our curated selection of verified properties in prime locations across Siliguri'
  },
  {
    image: 'https://cupliv.com/images/bangalore/Settl-Siena/1.jpg',
    title: 'Modern Living Spaces',
    subtitle: 'Experience contemporary living with our modern apartments and well-furnished rooms'
  },
  {
    image: 'https://imagecdn.99acres.com/media1/31363/13/627273567M-1754127399075.jpg',
    title: 'Your Dream Home is Here',
    subtitle: 'Connect directly with property owners and find your ideal accommodation today'
  },
  {
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5hZUIHwn8n5HI1CN0FhpWGMqHC0ivuz7KSw&s',
    title: 'Quality Assured Rentals',
    subtitle: 'All our properties are thoroughly verified for your peace of mind and comfort'
  }
];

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
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  
  // Subscription popup hook
  const { showPopup, closePopup } = useSubscriptionPopup();
  const [showBrokerCard, setShowBrokerCard] = useState(false);
  const [broker, setBroker] = useState(null);
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locationOptions, setLocationOptions] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(false);
  const navigate = useNavigate();
  const { pgFavorites, rentFavorites, toggleFavorite, setAllProperties, allProperties, isInitialized } = useWishlist();
  
  // Dropdown options
  const propertyTypeOptions = [
    { value: '', label: 'Property Type' },
    { value: 'rent', label: 'Rent' },
    { value: 'pg', label: 'PG' }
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
    { value: 'price-high-low', label: 'Price: High to Low' }
  ];
  
  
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

  const handleSearch = async () => {
    setIsSearching(true);
    setError(null);
    
    try {
      const filters = {
        type: searchFilters.propertyType || 'both',
        location: searchFilters.location,
        minPrice: searchFilters.priceRange?.includes('Under') ? 0 : 
                 searchFilters.priceRange?.split('-')[0]?.replace(/[^\d]/g, ''),
        maxPrice: searchFilters.priceRange?.includes('Above') ? 999999 : 
                 searchFilters.priceRange?.split('-')[1]?.replace(/[^\d]/g, '')
      };

      const results = await dataService.searchProperties('', filters);
      
      // Apply sorting
      let sortedResults = [...results];
      switch (sortBy) {
        case 'price-low-high':
          sortedResults = sortedResults.sort((a, b) => {
            const aPrice = a.type === 'rent' ? a.rent : a.minPrice;
            const bPrice = b.type === 'rent' ? b.rent : b.minPrice;
            return aPrice - bPrice;
          });
          break;
        case 'price-high-low':
          sortedResults = sortedResults.sort((a, b) => {
            const aPrice = a.type === 'rent' ? a.rent : a.minPrice;
            const bPrice = b.type === 'rent' ? b.rent : b.minPrice;
            return bPrice - aPrice;
          });
          break;
        case 'newest':
        default:
          // Already sorted by creation date in the service
          break;
      }
      
      setSearchResults(sortedResults);
      setShowResults(true);
    } catch (error) {
      console.error('Search error:', error);
      setError('Failed to search properties. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };
  
  // Load featured properties and locations
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        console.log('🔄 Loading featured properties...');
        
        const properties = await dataService.getAllProperties({ limit: 6 });
        
        console.log('✅ Properties loaded:', properties.length);
        console.log('📋 Properties data:', properties);
        
        setFeaturedProperties(properties);
        
        // Set location options from constants
        const locationOptions = [
          { value: '', label: 'Location' },
          ...SILIGURI_LOCATIONS.map(location => ({
            value: location,
            label: location
          }))
        ];
        setLocationOptions(locationOptions);
        
        if (isInitialized && allProperties.length === 0) {
          setAllProperties(properties);
        }
      } catch (error) {
        console.error('❌ Error loading data:', error);
        setError('Failed to load data. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isInitialized, setAllProperties, allProperties.length]);

  // Auto-rotate banner images and text
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBannerIndex((prevIndex) => 
        (prevIndex + 1) % bannerData.length
      );
    }, 5000); // Change every 5 seconds

    return () => clearInterval(interval);
  }, []);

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
      {/* Dynamic Banner Section */}
      <section className="relative h-screen text-white overflow-hidden">
        {/* Banner Image Background with Auto-rotation */}
        <div className="absolute inset-0">
          <AnimatePresence mode="wait">
            <motion.img 
              key={currentBannerIndex}
              src={bannerData[currentBannerIndex].image}
              alt={`Siliguri Rentals Banner ${currentBannerIndex + 1}`}
              className="w-full h-full object-cover"
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 via-blue-800/70 to-blue-900/80"></div>
        </div>
        
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-hero-pattern opacity-10"></div>
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-20 w-32 h-32 bg-white/5 rounded-full blur-2xl animate-bounce-soft"></div>
        <div className="absolute bottom-20 left-1/4 w-16 h-16 bg-white/10 rounded-full blur-lg animate-pulse-slow"></div>
        
        {/* Banner Navigation Dots */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
          {bannerData.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentBannerIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentBannerIndex 
                  ? 'bg-white scale-125' 
                  : 'bg-white/50 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
        
        <div className="container-custom relative z-10 h-full flex items-center">
          <motion.div 
            className="text-center w-full"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBannerIndex}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
              >
                <motion.h1 
                  className="text-4xl md:text-6xl lg:text-7xl font-black mb-6 text-gradient bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent tracking-tight leading-tight"
                  style={{ fontFamily: "'Inter', 'SF Pro Display', 'Segoe UI', 'Roboto', 'Helvetica Neue', sans-serif" }}
                >
                  {bannerData[currentBannerIndex].title}
                </motion.h1>
                <motion.p 
                  className="text-xl md:text-2xl mb-12 text-blue-100 max-w-3xl mx-auto leading-relaxed"
                >
                  {bannerData[currentBannerIndex].subtitle}
                </motion.p>
              </motion.div>
            </AnimatePresence>
            
            {/* Search Bar */}
            <motion.div 
              className="max-w-5xl mx-auto relative z-30"
              variants={itemVariants}
            >
              <div className="bg-white/5 backdrop-blur-xl p-4 md:p-6 shadow-2xl border border-white/10 rounded-2xl relative overflow-visible" data-tour="search-bar">
                <div className="flex flex-col md:grid md:grid-cols-4 gap-3 md:gap-4">
                  {/* Mobile: Single row, Desktop: Grid */}
                  <div className="flex gap-2 md:contents relative z-20">
                    <div className="flex-1 md:contents relative">
                      <ModernDropdown
                        options={propertyTypeOptions}
                        value={searchFilters.propertyType}
                        onChange={(value) => setSearchFilters(prev => ({ ...prev, propertyType: value }))}
                        className="backdrop-blur-sm shadow-sm"
                      />
                    </div>
                    
                    <div className="flex-1 md:contents relative">
                      <SearchableDropdown
                        options={locationOptions}
                        value={searchFilters.location}
                        onChange={(value) => setSearchFilters(prev => ({ ...prev, location: value }))}
                        className="backdrop-blur-sm shadow-sm"
                        placeholder="Location"
                        searchPlaceholder="Search locations..."
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-2 md:contents relative z-10">
                    <div className="flex-1 md:contents relative">
                      <ModernDropdown
                        options={priceRangeOptions}
                        value={searchFilters.priceRange}
                        onChange={(value) => setSearchFilters(prev => ({ ...prev, priceRange: value }))}
                        className="backdrop-blur-sm shadow-sm"
                      />
                    </div>
                    
                    <motion.button 
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-200 shadow-lg hover:shadow-xl group relative disabled:opacity-50 disabled:cursor-not-allowed"
                      data-tour="search-button"
                      whileHover={{ scale: isSearching ? 1 : 1.02 }}
                      whileTap={{ scale: isSearching ? 1 : 0.98 }}
                      onClick={handleSearch}
                      disabled={isSearching}
                    >
                      {isSearching ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          <span className="hidden sm:inline">Searching...</span>
                        </>
                      ) : (
                        <>
                          <MagnifyingGlassIcon className="h-5 w-5" />
                          <span className="hidden sm:inline">Search</span>
                        </>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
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
                  {searchResults.map((property, index) => {
                    const allFavorites = Array.from(pgFavorites).concat(Array.from(rentFavorites));
                    return (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        index={index}
                        wishlist={allFavorites}
                        onToggleWishlist={toggleFavorite}
                        onBrokerCardOpen={handleBrokerCardOpen}
                      />
                    );
                  })}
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
              
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, index) => (
                    <div key={index} className="animate-pulse">
                      <div className="bg-gray-200 dark:bg-gray-700 rounded-xl h-64 mb-4"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-20">
                  <div className="text-6xl mb-4">⚠️</div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Error Loading Properties
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    {error}
                  </p>
                  <button
                    onClick={() => window.location.reload()}
                    className="btn btn-primary"
                  >
                    Try Again
                  </button>
                </div>
              ) : (
                <div className="property-grid">
                  {featuredProperties.map((property, index) => {
                    const allFavorites = Array.from(pgFavorites).concat(Array.from(rentFavorites));
                    return (
                      <PropertyCard
                        key={property.id}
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
                </div>
              )}
            </motion.div>
          </div>
        </section>
      )}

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
                onClick={() => navigate('/contact')}
              >
                Get Started Today
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Broker Card Modal */}
      <BrokerCard 
        isOpen={showBrokerCard}
        onClose={handleBrokerCardClose}
        broker={broker}
      />

      {/* Subscription Popup */}
      <SubscriptionPopup 
        isOpen={showPopup}
        onClose={closePopup}
      />
    </div>
  );
};

export default HomePage;