import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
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
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showGallery, setShowGallery] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [selectedTour, setSelectedTour] = useState('');
  // const [reviews, setReviews] = useState([]);
  // const [showAllReviews, setShowAllReviews] = useState(false);

  // Mock property data (in real app, this would come from API)
  const property = {
    id: 1,
    title: 'Spacious 2BHK Apartment in Sevoke Road',
    location: 'Sevoke Road, Siliguri',
    price: 8000,
    type: 'rent',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2058&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2080&q=80',
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2069&q=80'
    ],
    description: 'Beautiful and spacious 2BHK apartment located in the heart of Sevoke Road. This fully furnished apartment offers modern amenities and is perfect for families or working professionals. The property features excellent connectivity to major landmarks and commercial areas.',
    amenities: [
      { name: 'WiFi', icon: WifiIcon, included: true },
      { name: 'Parking', icon: TruckIcon, included: true },
      { name: 'Security', icon: ShieldCheckIcon, included: true },
      { name: 'Furnished', icon: HomeIcon, included: true },
      { name: 'Gym', icon: BuildingOfficeIcon, included: false },
      { name: 'Swimming Pool', icon: BuildingOfficeIcon, included: false }
    ],
    specifications: {
      bedrooms: 2,
      bathrooms: 2,
      area: '1200 sq ft',
      floor: '3rd Floor',
      facing: 'East',
      age: '2 years',
      furnishing: 'Fully Furnished'
    },
    rating: 4.5,
    reviewCount: 28,
    verified: true,
    availability: 'Available Now',
    deposit: 16000,
    broker: {
      name: 'Siliguri Easy Broker',
      phone: '+91 98765 43210',
      whatsapp: '+91 98765 43210',
      email: 'info@siligurieasybroker.com',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80',
      verified: true,
      responseTime: '1 hour',
      joinedDate: 'Jan 2020',
      rating: 4.8,
      propertiesListed: 150
    },
    nearbyPlaces: [
      { name: 'Siliguri Junction', distance: '2.5 km', type: 'Railway Station' },
      { name: 'Cosmos Mall', distance: '1.2 km', type: 'Shopping' },
      { name: 'North Bengal Medical College', distance: '3.8 km', type: 'Hospital' },
      { name: 'Kanchenjunga Stadium', distance: '1.8 km', type: 'Recreation' },
    ]
  };

  const mockReviews = [
    {
      id: 1,
      user: 'Priya Sharma',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5bc?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1587&q=80',
      rating: 5,
      date: '2 weeks ago',
      comment: 'Excellent property with great amenities. The owner is very responsive and the location is perfect for my office commute. Highly recommended!'
    },
    {
      id: 2,
      user: 'Amit Das',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1587&q=80',
      rating: 4,
      date: '1 month ago',
      comment: 'Good property overall. The apartment is well-maintained and spacious. Only minor issue is parking can be tight during peak hours.'
    },
    {
      id: 3,
      user: 'Sneha Roy',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80',
      rating: 5,
      date: '2 months ago',
      comment: 'Beautiful apartment with modern fixtures. The neighborhood is safe and well-connected. Perfect for families!'
    }
  ];

  useEffect(() => {
    // setReviews(mockReviews);
    // Check if property is wishlisted
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    setIsWishlisted(wishlist.includes(parseInt(id)));
  }, [id]);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % property.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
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
                <img
                  src={property.images[currentImageIndex]}
                  alt={property.title}
                  className="w-full h-96 object-cover"
                />
                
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
                  {currentImageIndex + 1} / {property.images.length}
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
                {property.images.map((image, index) => (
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
                    <img src={image} alt="" className="w-full h-full object-cover" />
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
                  
                  {/* Rating */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <StarSolidIcon 
                            key={i} 
                            className={`h-5 w-5 ${
                              i < Math.floor(property.rating) 
                                ? 'text-yellow-400' 
                                : 'text-gray-300 dark:text-gray-600'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                        {property.rating}
                      </span>
                      <span className="ml-1 text-sm text-gray-600 dark:text-gray-400">
                        ({property.reviewCount} reviews)
                      </span>
                    </div>
                    
                    <div className="text-sm text-success-600 dark:text-success-400 font-medium">
                      {property.availability}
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
                <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                  ₹{property.price.toLocaleString()}
                </span>
                <span className="text-gray-600 dark:text-gray-400">/ month</span>
                <span className="text-sm text-gray-500 dark:text-gray-400 ml-4">
                  + ₹{property.deposit.toLocaleString()} deposit
                </span>
              </div>

              {/* Specifications */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div className="text-center">
                  <div className="font-semibold text-gray-900 dark:text-gray-100">{property.specifications.bedrooms}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Bedrooms</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-900 dark:text-gray-100">{property.specifications.bathrooms}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Bathrooms</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-900 dark:text-gray-100">{property.specifications.area}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Area</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-900 dark:text-gray-100">{property.specifications.floor}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Floor</div>
                </div>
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
                Amenities
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.amenities.map((amenity, index) => (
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
                ))}
              </div>
            </motion.div>

            {/* Nearby Places */}
            <motion.div variants={itemVariants} className="card">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                Nearby Places
              </h2>
              <div className="space-y-3">
                {property.nearbyPlaces.map((place, index) => (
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
                ))}
              </div>
            </motion.div>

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
                  <img 
                    src={property.broker.image} 
                    alt={property.broker.name}
                    className="w-20 h-20 rounded-full object-cover mx-auto mb-4"
                  />
                  <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-1">
                    {property.broker.name}
                  </h3>
                  {property.broker.verified && (
                    <div className="inline-flex items-center bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-300 px-3 py-1 rounded-full text-xs font-medium mb-3">
                      <ShieldCheckIcon className="h-3 w-3 mr-1" />
                      Verified Broker
                    </div>
                  )}
                  
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                    <div className="flex items-center justify-center">
                      <ClockIcon className="h-4 w-4 mr-2" />
                      Responds in {property.broker.responseTime}
                    </div>
                    <div className="flex items-center justify-center">
                      <CalendarDaysIcon className="h-4 w-4 mr-2" />
                      Joined {property.broker.joinedDate}
                    </div>
                    <div className="flex items-center justify-center">
                      <StarIcon className="h-4 w-4 mr-2" />
                      {property.broker.rating} rating • {property.broker.propertiesListed} properties
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <motion.button
                      className="btn btn-primary w-full"
                      onClick={() => setShowContactForm(true)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <PhoneIcon className="h-5 w-5 mr-2" />
                      Contact Broker
                    </motion.button>
                    
                    <motion.button
                      className="btn btn-outline w-full"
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
              <motion.img
                src={property.images[currentImageIndex]}
                alt=""
                className="max-w-full max-h-full object-contain"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
              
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
                {currentImageIndex + 1} of {property.images.length}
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
                  Contact Broker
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
    </div>
  );
};

export default PropertyDetails;