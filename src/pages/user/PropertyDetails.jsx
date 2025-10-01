import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useProperty } from '../../hooks/useProperties';
import { reviewsService, brokersService } from '../../services/dataService';
import { DEFAULT_BROKER } from '../../constants';
import BrokerCard from '../../components/ui/BrokerCard';
import { 
  MapPinIcon, 
  PhoneIcon, 
  HeartIcon, 
  ShareIcon,
  XMarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  StarIcon,
  ShieldCheckIcon,
  WifiIcon,
  HomeIcon,
  BuildingOfficeIcon,
  TruckIcon,
  CameraIcon,
  ArrowLeftIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  UserIcon,
  ClockIcon,
  FireIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';

const PropertyDetails = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showGallery, setShowGallery] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [selectedTour, setSelectedTour] = useState('');
  const [reviews, setReviews] = useState([]);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [broker, setBroker] = useState(null);
  const [brokerLoading, setBrokerLoading] = useState(false);
  const [showBrokerCard, setShowBrokerCard] = useState(false);

  // Get property type from URL query parameter, default to 'rent'
  const propertyType = searchParams.get('type') || 'rent';
  
  // Use the useProperty hook to fetch property data
  const { property, loading: propertyLoading, error: propertyError } = useProperty(id, propertyType);

  // Debug: Log property data for PG properties
  useEffect(() => {
    if (property && propertyType === 'pg') {
      console.log('🔍 [DEBUG] PG Property Data:', property);
      console.log('🔍 [DEBUG] Room Options:', property.roomOptions);
      console.log('🔍 [DEBUG] Meal Plan:', property.mealPlan);
      console.log('🔍 [DEBUG] PG Type:', property.pgType);
      console.log('🔍 [DEBUG] Media:', property.media);
    }
  }, [property, propertyType]);

  // Load reviews and broker data
  useEffect(() => {
    const loadReviews = async () => {
      if (property && id) {
        try {
          const reviewsData = await reviewsService.getByPropertyId(id, propertyType);
          setReviews(reviewsData);
        } catch (error) {
          console.error('Error loading reviews:', error);
        }
      }
    };

    const loadBroker = async () => {
      if (property) {
        try {
          setBrokerLoading(true);
          // For users, always use default broker data
          // Admin can see actual broker data if needed
          setBroker(DEFAULT_BROKER);
        } catch (error) {
          console.error('Error loading broker:', error);
          // Fallback to default broker
          setBroker(DEFAULT_BROKER);
        } finally {
          setBrokerLoading(false);
        }
      }
    };

    loadReviews();
    loadBroker();
  }, [property, id, propertyType]);

  useEffect(() => {
    // Check if property is wishlisted
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    setIsWishlisted(wishlist.includes(parseInt(id)));
  }, [id]);

  const nextImage = () => {
    const images = property.media || property.images || [];
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    const images = property.media || property.images || [];
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const toggleWishlist = () => {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const propertyId = parseInt(id);
    
    if (isWishlisted) {
      const updated = wishlist.filter(id => id !== propertyId);
      localStorage.setItem('wishlist', JSON.stringify(updated));
      setIsWishlisted(false);
    } else {
      wishlist.push(propertyId);
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
      setIsWishlisted(true);
    }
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

  // Show loading state
  if (propertyLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="bg-white dark:bg-gray-800 shadow-soft dark:shadow-soft-dark">
          <div className="container-custom">
            <div className="py-4">
              <Link 
                to="/" 
                className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                Back to Search
              </Link>
            </div>
          </div>
        </div>
        <div className="container-custom py-8">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-gray-200 dark:bg-gray-700 rounded-2xl h-96"></div>
                <div className="bg-gray-200 dark:bg-gray-700 rounded-xl h-64"></div>
                <div className="bg-gray-200 dark:bg-gray-700 rounded-xl h-48"></div>
              </div>
              <div className="space-y-6">
                <div className="bg-gray-200 dark:bg-gray-700 rounded-xl h-64"></div>
                <div className="bg-gray-200 dark:bg-gray-700 rounded-xl h-32"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (propertyError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="bg-white dark:bg-gray-800 shadow-soft dark:shadow-soft-dark">
          <div className="container-custom">
            <div className="py-4">
              <Link 
                to="/" 
                className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                Back to Search
              </Link>
            </div>
          </div>
        </div>
        <div className="container-custom py-20">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Property Not Found
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              {propertyError}
            </p>
            <Link
              to="/"
              className="btn btn-primary"
            >
              Back to Search
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Show not found if no property
  if (!property) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="bg-white dark:bg-gray-800 shadow-soft dark:shadow-soft-dark">
          <div className="container-custom">
            <div className="py-4">
              <Link 
                to="/" 
                className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                Back to Search
              </Link>
            </div>
          </div>
        </div>
        <div className="container-custom py-20">
          <div className="text-center">
            <div className="text-6xl mb-4">🏠</div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Property Not Found
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              The property you're looking for doesn't exist or has been removed.
            </p>
            <Link
              to="/"
              className="btn btn-primary"
            >
              Back to Search
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Back Button */}
      <div className="bg-white dark:bg-gray-800 shadow-soft dark:shadow-soft-dark">
        <div className="container-custom">
          <div className="py-4">
            <Link 
              to="/" 
              className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5 mr-2" />
              Back to Search
            </Link>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <motion.div variants={itemVariants} className="relative">
              <div className="relative overflow-hidden rounded-2xl">
                {(() => {
                  const images = property.media || property.images || [];
                  const currentImage = images[currentImageIndex];
                  return currentImage ? (
                    <img
                      src={typeof currentImage === 'string' ? currentImage : currentImage.url}
                      alt={property.title}
                      className="w-full h-96 object-cover"
                    />
                  ) : (
                    <div className="w-full h-96 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                      <span className="text-gray-400 dark:text-gray-500">No image available</span>
                    </div>
                  );
                })()}
                
                {/* Gallery Controls */}
                <div className="absolute inset-0 flex items-center justify-between p-4">
                  <motion.button
                    className="p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                    onClick={prevImage}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <ChevronLeftIcon className="h-6 w-6" />
                  </motion.button>
                  
                  <motion.button
                    className="p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                    onClick={nextImage}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <ChevronRightIcon className="h-6 w-6" />
                  </motion.button>
                </div>

                {/* Image Counter */}
                <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                  {currentImageIndex + 1} / {(property.media || property.images || []).length}
                </div>

                {/* View All Photos Button */}
                <motion.button
                  className="absolute bottom-4 right-4 bg-white text-gray-900 px-4 py-2 rounded-full text-sm font-medium shadow-lg hover:shadow-xl transition-all flex items-center"
                  onClick={() => setShowGallery(true)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <CameraIcon className="h-4 w-4 mr-2" />
                  View All Photos
                </motion.button>
              </div>

              {/* Thumbnail Navigation */}
              <div className="flex gap-2 mt-4 overflow-x-auto">
                {(property.media || property.images || []).map((image, index) => (
                  <motion.button
                    key={index}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      currentImageIndex === index 
                        ? 'border-primary-500' 
                        : 'border-transparent hover:border-gray-300'
                    }`}
                    onClick={() => setCurrentImageIndex(index)}
                    whileHover={{ scale: 1.05 }}
                  >
                    <img 
                      src={typeof image === 'string' ? image : image.url} 
                      alt="" 
                      className="w-full h-full object-cover" 
                    />
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Property Info */}
            <motion.div variants={itemVariants} className="card space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`badge text-sm px-3 py-1 rounded-full font-medium ${
                      property.type === 'rent' 
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' 
                        : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    }`}>
                      {property.type === 'rent' ? 'FOR RENT' : 'PG ACCOMMODATION'}
                    </span>
                    
                    {property.verified && (
                      <div className="bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-300 px-2 py-1 rounded-full text-xs font-medium flex items-center">
                        <ShieldCheckIcon className="h-3 w-3 mr-1" />
                        Verified
                      </div>
                    )}
                  </div>
                  
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                    {property.title}
                  </h1>
                  
                  <div className="flex items-center text-gray-600 dark:text-gray-400 mb-4">
                    <MapPinIcon className="h-5 w-5 mr-2 text-primary-500" />
                    {property.location}
                  </div>
                  
                  {/* Availability */}
                  <div className="flex items-center gap-4">
                    <div className="text-sm text-success-600 dark:text-success-400 font-medium">
                      {property.availability || (property.isActive ? 'Available' : 'Not Available')}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <motion.button
                    className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <ShareIcon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                  </motion.button>
                  
                  <motion.button
                    className={`p-3 rounded-xl transition-all ${
                      isWishlisted
                        ? 'bg-red-500 text-white'
                        : 'border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                    onClick={toggleWishlist}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {isWishlisted ? (
                      <HeartSolidIcon className="h-5 w-5" />
                    ) : (
                      <HeartIcon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-2">
                {property.type === 'pg' ? (
                  <>
                    <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                      ₹{property.minPrice?.toLocaleString() || property.price?.toLocaleString() || '0'}
                    </span>
                    {property.minPrice && property.maxPrice && property.minPrice !== property.maxPrice && (
                      <>
                        <span className="text-gray-600 dark:text-gray-400">-</span>
                        <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                          ₹{property.maxPrice?.toLocaleString() || '0'}
                        </span>
                      </>
                    )}
                    <span className="text-gray-600 dark:text-gray-400">/ month</span>
                    {(property.roomOptions?.[0]?.securityDeposit || property.securityDeposit) && (
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-4">
                        + ₹{(property.roomOptions?.[0]?.securityDeposit || property.securityDeposit)?.toLocaleString() || '0'} deposit
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                      ₹{property.price?.toLocaleString() || '0'}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">/ month</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 ml-4">
                      + ₹{property.deposit?.toLocaleString() || '0'} deposit
                    </span>
                  </>
                )}
              </div>

              {/* Specifications */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                {property.type === 'pg' ? (
                  <>
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-gray-100">
                        {Array.isArray(property.roomOptions) ? property.roomOptions.length : 0}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Room Types</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-gray-100">
                        {property.pgType || property.type || 'PG'}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">PG Type</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-gray-100">
                        {property.roomOptions?.[0]?.sharing || property.roomOptions?.[0]?.roomSharing || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Sharing</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-gray-100">
                        {property.roomOptions?.[0]?.toiletSharing || property.roomOptions?.[0]?.bathroomSharing || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Toilet Sharing</div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-gray-100">{property.specifications?.bedrooms || 'N/A'}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Bedrooms</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-gray-100">{property.specifications?.bathrooms || 'N/A'}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Bathrooms</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-gray-100">{property.specifications?.area || 'N/A'}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Area</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-gray-100">{property.specifications?.floor || 'N/A'}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Floor</div>
                    </div>
                  </>
                )}
              </div>
            </motion.div>

            {/* Description */}
            <motion.div variants={itemVariants} className="card">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                Description
              </h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {property.description}
              </p>
            </motion.div>

            {/* Amenities */}
            <motion.div variants={itemVariants} className="card">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                {property.type === 'pg' ? 'Room Facilities' : 'Amenities'}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.type === 'pg' ? (
                  // Show room facilities for PG
                  <>
                    {/* Show facilities from first room option */}
                    {property.roomOptions?.[0]?.facilities?.map((facility, index) => (
                      <motion.div
                        key={index}
                        className="flex items-center p-3 rounded-xl bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400"
                        whileHover={{ scale: 1.02 }}
                      >
                        <CheckCircleIcon className="h-5 w-5 mr-3" />
                        <span className="font-medium">{facility}</span>
                      </motion.div>
                    ))}
                    {/* Show general amenities if no room facilities */}
                    {(!property.roomOptions?.[0]?.facilities || property.roomOptions[0].facilities.length === 0) && 
                     property.amenities?.map((amenity, index) => (
                      <motion.div
                        key={`amenity-${index}`}
                        className="flex items-center p-3 rounded-xl bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400"
                        whileHover={{ scale: 1.02 }}
                      >
                        <CheckCircleIcon className="h-5 w-5 mr-3" />
                        <span className="font-medium">{amenity}</span>
                      </motion.div>
                    ))}
                    {/* Show message if no facilities or amenities */}
                    {(!property.roomOptions?.[0]?.facilities || property.roomOptions[0].facilities.length === 0) && 
                     (!property.amenities || property.amenities.length === 0) && (
                      <div className="col-span-full text-center text-gray-500 dark:text-gray-400 py-8">
                        No facilities listed
                      </div>
                    )}
                  </>
                ) : (
                  // Show amenities for rent properties
                  property.amenities?.map((amenity, index) => (
                    <motion.div
                      key={index}
                      className={`flex items-center p-3 rounded-xl transition-all ${
                        amenity.included
                          ? 'bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-500'
                      }`}
                      whileHover={{ scale: 1.02 }}
                    >
                      <amenity.icon className="h-5 w-5 mr-3" />
                      <span className="font-medium">{amenity.name}</span>
                      {amenity.included ? (
                        <CheckCircleIcon className="h-4 w-4 ml-auto" />
                      ) : (
                        <XMarkIcon className="h-4 w-4 ml-auto" />
                      )}
                    </motion.div>
                  )) || (
                    <div className="col-span-full text-center text-gray-500 dark:text-gray-400 py-8">
                      No amenities listed
                    </div>
                  )
                )}
              </div>
            </motion.div>

            {/* Nearby Places */}
            <motion.div variants={itemVariants} className="card">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                {property.type === 'pg' ? 'Location Details' : 'Nearby Places'}
              </h2>
              <div className="space-y-3">
                {property.type === 'pg' ? (
                  // Show location details for PG
                  <>
                    <div className="flex items-center justify-between py-2">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-gray-100">
                          Main Location
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {property.location}
                        </div>
                      </div>
                    </div>
                    {property.subLocation && (
                      <div className="flex items-center justify-between py-2">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">
                            Sub Location
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {property.subLocation}
                          </div>
                        </div>
                      </div>
                    )}
                    {property.mapLocation && (
                      <div className="flex items-center justify-between py-2">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">
                            Map Location
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {property.mapLocation}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  // Show nearby places for rent properties
                  property.nearbyPlaces?.map((place, index) => (
                    <div key={index} className="flex items-center justify-between py-2">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-gray-100">
                          {place.name}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {place.type}
                        </div>
                      </div>
                      <div className="text-sm font-medium text-primary-600 dark:text-primary-400">
                        {place.distance}
                      </div>
                    </div>
                  )) || (
                    <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                      No nearby places listed
                    </div>
                  )
                )}
              </div>
            </motion.div>

            {/* Room Options for PG */}
            {property.type === 'pg' && (
              <motion.div variants={itemVariants} className="card">
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                  Room Options
                </h2>
                <div className="space-y-4">
                  {Array.isArray(property.roomOptions) && property.roomOptions.length > 0 ? (
                    property.roomOptions.map((room, index) => (
                    <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                          {room.name}
                        </h3>
                        <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                          ₹{room.price?.toLocaleString() || '0'}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Sharing:</span>
                          <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">
                            {room.sharing || 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Toilet Sharing:</span>
                          <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">
                            {room.toiletSharing || 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Security Deposit:</span>
                          <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">
                            ₹{room.securityDeposit?.toLocaleString() || '0'}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Facilities:</span>
                          <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">
                            {room.facilities?.length || 0}
                          </span>
                        </div>
                      </div>
                      {room.facilities && room.facilities.length > 0 && (
                        <div className="mt-3">
                          <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Facilities:</div>
                          <div className="flex flex-wrap gap-2">
                            {room.facilities.map((facility, facilityIndex) => (
                              <span
                                key={facilityIndex}
                                className="px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-800 dark:text-primary-300 rounded-full text-xs"
                              >
                                {facility}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                      <div className="text-4xl mb-2">🏠</div>
                      <p>No room options available</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Meal Plan for PG */}
            {property.type === 'pg' && (
              <motion.div variants={itemVariants} className="card">
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                  Meal Plan
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {property.mealPlan && typeof property.mealPlan === 'object' ? (
                    Object.entries(property.mealPlan).map(([day, meals]) => (
                    <div key={day} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3 capitalize">
                        {day}
                      </h3>
                      <div className="space-y-2">
                        <div>
                          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Breakfast:</div>
                          <div className="text-sm text-gray-900 dark:text-gray-100">
                            {meals.breakfast?.join(', ') || 'Not specified'}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Lunch:</div>
                          <div className="text-sm text-gray-900 dark:text-gray-100">
                            {meals.lunch?.join(', ') || 'Not specified'}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Dinner:</div>
                          <div className="text-sm text-gray-900 dark:text-gray-100">
                            {meals.dinner?.join(', ') || 'Not specified'}
                          </div>
                        </div>
                      </div>
                    </div>
                    ))
                  ) : (
                    <div className="col-span-full text-center text-gray-500 dark:text-gray-400 py-8">
                      <div className="text-4xl mb-2">🍽️</div>
                      <p>No meal plan information available</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Reviews - Commented out for now */}
            {/* <motion.div variants={itemVariants} className="card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  Reviews ({reviews.length})
                </h2>
                <button 
                  className="text-primary-600 dark:text-primary-400 text-sm hover:underline"
                  onClick={() => setShowAllReviews(!showAllReviews)}
                >
                  {showAllReviews ? 'Show Less' : 'View All'}
                </button>
              </div>
              
              <div className="space-y-6">
                {(showAllReviews ? reviews : reviews.slice(0, 2)).map((review) => (
                  <motion.div 
                    key={review.id} 
                    className="border-b border-gray-200 dark:border-gray-700 last:border-0 pb-6 last:pb-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="flex items-start gap-4">
                      <img 
                        src={review.avatar} 
                        alt={review.user}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <div className="font-medium text-gray-900 dark:text-gray-100">
                              {review.user}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <StarSolidIcon 
                                    key={i} 
                                    className={`h-4 w-4 ${
                                      i < review.rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span>•</span>
                              <span>{review.date}</span>
                            </div>
                          </div>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                          {review.comment}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div> */}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              {/* Broker Info */}
              <motion.div variants={itemVariants} className="card">
                <div className="text-center">
                  {brokerLoading ? (
                    <div className="animate-pulse">
                      <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-4"></div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mx-auto mb-2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto mb-4"></div>
                    </div>
                  ) : broker ? (
                    <>
                      <img 
                        src={broker.image || '/default-broker.png'} 
                        alt={broker.name}
                        className="w-20 h-20 rounded-full object-cover mx-auto mb-4"
                      />
                      <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-1">
                        {broker.name}
                      </h3>
                      {broker.verified && (
                        <div className="inline-flex items-center bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-300 px-3 py-1 rounded-full text-xs font-medium mb-3">
                          <ShieldCheckIcon className="h-3 w-3 mr-1" />
                          Verified Broker
                        </div>
                      )}
                      
                      <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                        <div className="flex items-center justify-center">
                          <ClockIcon className="h-4 w-4 mr-2" />
                          Responds in {broker.responseTime || '24 hours'}
                        </div>
                        <div className="flex items-center justify-center">
                          <CalendarDaysIcon className="h-4 w-4 mr-2" />
                          Joined {broker.joinedDate || 'Recently'}
                        </div>
                        <div className="flex items-center justify-center">
                          {broker.propertiesListed || '0'} properties listed
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-gray-500 dark:text-gray-400">
                      <UserIcon className="h-12 w-12 mx-auto mb-2" />
                      <p>Broker information not available</p>
                    </div>
                  )}
                  
                  <div className="space-y-3">
                    <motion.button
                      className="btn btn-primary w-full"
                      onClick={() => setShowBrokerCard(true)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <PhoneIcon className="h-5 w-5 mr-2" />
                      Contact Broker
                    </motion.button>
                    
                    <motion.button
                      className="btn btn-outline w-full"
                      onClick={() => setShowContactForm(true)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <CalendarDaysIcon className="h-5 w-5 mr-2" />
                      Schedule Visit
                    </motion.button>
                  </div>
                </div>
              </motion.div>

              {/* Quick Actions */}
              <motion.div variants={itemVariants} className="card">
                <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-4">
                  Quick Actions
                </h3>
                <div className="space-y-3">
                  <button className="w-full text-left p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                    <div className="flex items-center">
                      <FireIcon className="h-5 w-5 text-orange-500 mr-3" />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-gray-100">Report Issue</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Found something wrong?</div>
                      </div>
                    </div>
                  </button>
                  
                  <button className="w-full text-left p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                    <div className="flex items-center">
                      <ShareIcon className="h-5 w-5 text-blue-500 mr-3" />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-gray-100">Share Property</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Share with friends</div>
                      </div>
                    </div>
                  </button>
                </div>
              </motion.div>

              {/* Safety Notice */}
              <motion.div variants={itemVariants} className="card bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <div className="flex items-start">
                  <ExclamationTriangleIcon className="h-5 w-5 text-amber-600 dark:text-amber-400 mr-3 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-amber-800 dark:text-amber-200 mb-1">
                      Safety First
                    </h4>
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                      Always verify property details and meet in person before making any payments.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Full Screen Gallery Modal */}
      <AnimatePresence>
        {showGallery && (
          <motion.div
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.button
              className="absolute top-4 right-4 text-white p-2 hover:bg-white/10 rounded-full transition-colors z-10"
              onClick={() => setShowGallery(false)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <XMarkIcon className="h-8 w-8" />
            </motion.button>
            
            <div className="relative w-full h-full flex items-center justify-center p-4">
              {(() => {
                const images = property.media || property.images || [];
                const currentImage = images[currentImageIndex];
                return currentImage ? (
                  <motion.img
                    src={typeof currentImage === 'string' ? currentImage : currentImage.url}
                    alt=""
                    className="max-w-full max-h-full object-contain"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                ) : (
                  <div className="text-white text-center">
                    <div className="text-6xl mb-4">📷</div>
                    <p>No image available</p>
                  </div>
                );
              })()}
              
              {/* Gallery Navigation */}
              <button
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white p-3 hover:bg-white/10 rounded-full transition-colors"
                onClick={prevImage}
              >
                <ChevronLeftIcon className="h-8 w-8" />
              </button>
              
              <button
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white p-3 hover:bg-white/10 rounded-full transition-colors"
                onClick={nextImage}
              >
                <ChevronRightIcon className="h-8 w-8" />
              </button>
              
              {/* Image Counter */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full">
                {currentImageIndex + 1} of {(property.media || property.images || []).length}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contact Form Modal */}
      <AnimatePresence>
        {showContactForm && (
          <motion.div
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  {property.type === 'pg' ? 'Contact Owner' : 'Contact Broker'}
                </h3>
                <button
                  onClick={() => setShowContactForm(false)}
                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Enter your name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="Enter your phone number"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Message (Optional)
                  </label>
                  <textarea
                    rows={3}
                    className="input"
                    placeholder="Any specific questions or requirements?"
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button
                    className="btn btn-outline flex-1"
                    onClick={() => setShowContactForm(false)}
                  >
                    Cancel
                  </button>
                  <button className="btn btn-primary flex-1">
                    Send Message
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Broker Card Modal */}
      <BrokerCard 
        isOpen={showBrokerCard}
        onClose={() => setShowBrokerCard(false)}
        broker={broker || DEFAULT_BROKER}
      />
    </div>
  );
};

export default PropertyDetails;