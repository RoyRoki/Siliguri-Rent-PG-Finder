import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  HomeIcon, 
  MapPinIcon, 
  CurrencyRupeeIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  PhotoIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';

const PropertyListingForm = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    propertyType: '',
    title: '',
    description: '',
    price: '',
    location: '',
    area: '',
    bedrooms: '',
    bathrooms: '',
    amenities: [],
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    images: []
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const propertyTypes = [
    { value: 'rent', label: 'Rental Property' },
    { value: 'pg', label: 'PG/Hostel' },
    { value: 'commercial', label: 'Commercial Space' }
  ];

  const amenities = [
    'WiFi', 'Parking', 'Security', 'Lift', 'Garden', 'Gym', 
    'Swimming Pool', 'Power Backup', 'Furnished', 'AC', 'Geyser'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleAmenityChange = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.propertyType) newErrors.propertyType = 'Property type is required';
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.price.trim()) newErrors.price = 'Price is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.ownerName.trim()) newErrors.ownerName = 'Owner name is required';
    if (!formData.ownerPhone.trim()) newErrors.ownerPhone = 'Phone number is required';
    if (!formData.ownerEmail.trim()) newErrors.ownerEmail = 'Email is required';

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.ownerEmail && !emailRegex.test(formData.ownerEmail)) {
      newErrors.ownerEmail = 'Please enter a valid email address';
    }

    // Phone validation
    const phoneRegex = /^[6-9]\d{9}$/;
    if (formData.ownerPhone && !phoneRegex.test(formData.ownerPhone)) {
      newErrors.ownerPhone = 'Please enter a valid 10-digit phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Here you would typically send the data to your backend
      console.log('Property listing data:', formData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Show success message and close modal
      alert('Property listed successfully! We will contact you soon.');
      onClose();
      
      // Reset form
      setFormData({
        propertyType: '',
        title: '',
        description: '',
        price: '',
        location: '',
        area: '',
        bedrooms: '',
        bathrooms: '',
        amenities: [],
        ownerName: '',
        ownerPhone: '',
        ownerEmail: '',
        images: []
      });
      
    } catch (error) {
      console.error('Error listing property:', error);
      alert('Failed to list property. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    // Here you would typically upload images to your storage service
    console.log('Images to upload:', files);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="List Your Property"
      size="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Property Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Property Type *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {propertyTypes.map((type) => (
              <motion.label
                key={type.value}
                className={`
                  flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200
                  ${formData.propertyType === type.value
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }
                `}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <input
                  type="radio"
                  name="propertyType"
                  value={type.value}
                  checked={formData.propertyType === type.value}
                  onChange={handleInputChange}
                  className="sr-only"
                />
                <BuildingOfficeIcon className="h-5 w-5 mr-2 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium">{type.label}</span>
              </motion.label>
            ))}
          </div>
          {errors.propertyType && (
            <p className="mt-1 text-sm text-red-600">{errors.propertyType}</p>
          )}
        </div>

        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Input
              label="Property Title *"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g., Spacious 2BHK Apartment"
              error={errors.title}
              icon={HomeIcon}
            />
          </div>
          <div>
            <Input
              label="Price (₹) *"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleInputChange}
              placeholder="e.g., 15000"
              error={errors.price}
              icon={CurrencyRupeeIcon}
            />
          </div>
        </div>

        <div>
          <Input
            label="Location *"
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            placeholder="e.g., Pradhan Nagar, Siliguri"
            error={errors.location}
            icon={MapPinIcon}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Description *
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe your property in detail..."
            rows={4}
            className={`
              w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors
              ${errors.description 
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                : 'border-gray-300 dark:border-gray-600'
              }
              bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
            `}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description}</p>
          )}
        </div>

        {/* Property Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Area (sq ft)"
            name="area"
            type="number"
            value={formData.area}
            onChange={handleInputChange}
            placeholder="e.g., 1200"
          />
          <Input
            label="Bedrooms"
            name="bedrooms"
            type="number"
            value={formData.bedrooms}
            onChange={handleInputChange}
            placeholder="e.g., 2"
          />
          <Input
            label="Bathrooms"
            name="bathrooms"
            type="number"
            value={formData.bathrooms}
            onChange={handleInputChange}
            placeholder="e.g., 2"
          />
        </div>

        {/* Amenities */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Amenities
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {amenities.map((amenity) => (
              <motion.label
                key={amenity}
                className={`
                  flex items-center p-2 rounded-lg border cursor-pointer transition-all duration-200
                  ${formData.amenities.includes(amenity)
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }
                `}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <input
                  type="checkbox"
                  checked={formData.amenities.includes(amenity)}
                  onChange={() => handleAmenityChange(amenity)}
                  className="sr-only"
                />
                <span className="text-sm">{amenity}</span>
              </motion.label>
            ))}
          </div>
        </div>

        {/* Owner Information */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Contact Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Owner Name *"
              name="ownerName"
              value={formData.ownerName}
              onChange={handleInputChange}
              placeholder="Your full name"
              error={errors.ownerName}
              icon={UserIcon}
            />
            <Input
              label="Phone Number *"
              name="ownerPhone"
              type="tel"
              value={formData.ownerPhone}
              onChange={handleInputChange}
              placeholder="9876543210"
              error={errors.ownerPhone}
              icon={PhoneIcon}
            />
          </div>
          <div className="mt-4">
            <Input
              label="Email Address *"
              name="ownerEmail"
              type="email"
              value={formData.ownerEmail}
              onChange={handleInputChange}
              placeholder="your.email@example.com"
              error={errors.ownerEmail}
              icon={EnvelopeIcon}
            />
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Property Images
          </label>
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
            <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
            <div className="mt-2">
              <label className="cursor-pointer">
                <span className="text-sm text-primary-600 hover:text-primary-500 font-medium">
                  Upload images
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-gray-500 mt-1">
                PNG, JPG up to 10MB each
              </p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-3 pt-6 border-t">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="min-w-[120px]"
          >
            {isSubmitting ? 'Listing...' : 'List Property'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default PropertyListingForm;
