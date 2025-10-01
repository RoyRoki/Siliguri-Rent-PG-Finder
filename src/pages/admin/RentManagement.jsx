import React, { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  MagnifyingGlassIcon, 
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  MapPinIcon,
  CurrencyRupeeIcon,
  HomeIcon,
  CameraIcon,
  VideoCameraIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { adminDualService, dualRentService, fallbackAdminService } from '../../services/dualCollectionService';
import { useAdminDualProperties } from '../../hooks/useAdminDualProperties';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import CloudinaryUpload from '../../components/ui/CloudinaryUpload';
import CloudinaryMediaPreview from '../../components/ui/CloudinaryMediaPreview';
import Modal from '../../components/ui/Modal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import NotificationContainer from '../../components/ui/NotificationContainer';
import { useNotification } from '../../contexts/AppContext';

const RentManagement = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    location: '',
    minPrice: '',
    maxPrice: '',
    furnished: '',
    withBathroom: '',
    withBalcony: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add', 'edit', 'view'
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [formData, setFormData] = useState({
    location: '',
    subLocation: '',
    roomSize: '',
    roomSizeUnit: 'sqft',
    withBathroom: false,
    withBalcony: false,
    furnished: false,
    furnishedItems: [],
    floorNumber: '',
    nearRoad: false,
    rent: '',
    securityDeposit: '',
    ownerName: '',
    ownerMobile: '',
    ownerEmail: '',
    mapLink: '',
    description: '',
    amenities: [],
    media: []
  });
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { showNotification, removeNotification, clearAllNotifications } = useNotification();

  // Siliguri sub-locations
  const siliguriLocations = [
    'Sevoke Road', 'Hill Cart Road', 'Pradhan Nagar', 'Bidhan Nagar', 
    'Kadamtala', 'Panitanki', 'Matigara', 'Salugara', 'Sukna', 
    'Bagdogra', 'NJP', 'Siliguri Junction', 'City Center', 'Chandmari',
    'Kakarvitta', 'Mechi', 'Rangapani', 'Dabgram'
  ];

  const amenities = [
    'WiFi', 'Parking', 'Security', 'Lift', 'Power Backup', 
    'Water Supply', 'Garden', 'Gym', 'Swimming Pool', 'AC'
  ];

  const furnishedItems = [
    'Bed', 'Wardrobe', 'Study Table', 'Chair', 'Sofa', 
    'TV', 'Refrigerator', 'Washing Machine', 'AC', 'Fan'
  ];

  useEffect(() => {
    // Clear any existing notifications to prevent duplicate key errors
    clearAllNotifications();
    loadProperties();
  }, []);

  // No cleanup needed for Cloudinary URLs as they're external

  const loadProperties = async () => {
    try {
      setLoading(true);
      
      let data;
      try {
        // Try dual collection method first
        data = await adminDualService.getAllRentWithOwners(filters);
        console.log('Loaded rent properties using dual collection method');
      } catch (dualError) {
        console.warn('Dual collection method failed, trying fallback:', dualError.message);
        // Fallback to existing data structure
        data = await fallbackAdminService.getAllRents(filters);
        console.log('Loaded rent properties using fallback method');
      }
      
      setProperties(data);
    } catch (error) {
      console.error('Error loading properties:', error);
      showNotification(`Failed to load properties: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    // Implement search logic here
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    loadProperties();
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({
      location: '',
      minPrice: '',
      maxPrice: '',
      furnished: '',
      withBathroom: '',
      withBalcony: ''
    });
    setSearchTerm('');
  };

  const openModal = (mode, property = null) => {
    setModalMode(mode);
    setSelectedProperty(property);
    
    if (mode === 'add') {
      setFormData({
        location: '',
        subLocation: '',
        roomSize: '',
        roomSizeUnit: 'sqft',
        withBathroom: false,
        withBalcony: false,
        furnished: false,
        furnishedItems: [],
        floorNumber: '',
        nearRoad: false,
        rent: '',
        securityDeposit: '',
        ownerName: '',
        ownerMobile: '',
        ownerEmail: '',
        mapLink: '',
        description: '',
        amenities: [],
        media: []
      });
    } else if (property) {
      setFormData({
        ...property,
        furnishedItems: property.furnishedItems || [],
        amenities: property.amenities || []
      });
    }
    
    setSelectedMedia([]);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedProperty(null);
    setSelectedMedia([]);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleArrayChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const handleMediaChange = (mediaArray) => {
    setSelectedMedia(mediaArray);
  };

  const removeMedia = (index) => {
    setSelectedMedia(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setUploadingFiles(true);
      
      if (modalMode === 'add') {
        await dualRentService.add(formData, selectedMedia);
        showNotification('Property added successfully', 'success');
      } else {
        try {
          await adminDualService.updateRentWithOwner(selectedProperty.id, formData, selectedMedia);
          console.log('Updated rent property using dual collection method');
          showNotification('Property updated successfully', 'success');
        } catch (dualError) {
          console.warn('Dual collection update failed, using fallback:', dualError.message);
          await fallbackAdminService.updateRent(selectedProperty.id, formData, selectedMedia);
          console.log('Updated rent property using fallback method');
          showNotification('Property updated successfully', 'success');
        }
      }
      
      closeModal();
      loadProperties();
    } catch (error) {
      console.error('Error saving property:', error);
      const errorMessage = error.message || 'Failed to save property';
      showNotification(errorMessage, 'error');
    } finally {
      setUploadingFiles(false);
    }
  };

  // Handle delete property - show confirmation modal
  const handleDelete = (property) => {
    setPropertyToDelete(property);
    setShowDeleteModal(true);
  };

  // Confirm delete property
  const confirmDelete = async () => {
    if (!propertyToDelete) return;

    try {
      setIsDeleting(true);
      try {
        await adminDualService.deleteRentWithOwner(propertyToDelete.id);
        console.log('Deleted rent property using dual collection method');
        showNotification('Property deleted successfully', 'success');
      } catch (dualError) {
        console.warn('Dual collection delete failed, using fallback:', dualError.message);
        await fallbackAdminService.deleteRent(propertyToDelete.id);
        console.log('Deleted rent property using fallback method');
        showNotification('Property deleted successfully', 'success');
      }
      loadProperties();
      setShowDeleteModal(false);
      setPropertyToDelete(null);
    } catch (error) {
      console.error('Error deleting property:', error);
      showNotification('Failed to delete property', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Cancel delete
  const cancelDelete = () => {
    setShowDeleteModal(false);
    setPropertyToDelete(null);
    setIsDeleting(false);
  };

  const filteredProperties = properties.filter(property => {
    const matchesSearch = !searchTerm || 
      property.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.ownerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      <NotificationContainer />
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rent Properties</h1>
          <p className="text-gray-600">Manage rental property listings</p>
        </div>
        <Button
          onClick={() => openModal('add')}
          icon={<PlusIcon className="h-5 w-5" />}
        >
          Add New Property
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <div className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Search properties..."
                value={searchTerm}
                onChange={handleSearch}
                icon={<MagnifyingGlassIcon className="h-5 w-5" />}
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              icon={<FunnelIcon className="h-5 w-5" />}
            >
              Filters
            </Button>
            <Button
              variant="outline"
              onClick={clearFilters}
            >
              Clear
            </Button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <select
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">All Locations</option>
                    {siliguriLocations.map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min Price (₹)
                  </label>
                  <Input
                    type="number"
                    placeholder="Min price"
                    value={filters.minPrice}
                    onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Price (₹)
                  </label>
                  <Input
                    type="number"
                    placeholder="Max price"
                    value={filters.maxPrice}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Furnished
                  </label>
                  <select
                    value={filters.furnished}
                    onChange={(e) => handleFilterChange('furnished', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">All</option>
                    <option value="true">Furnished</option>
                    <option value="false">Unfurnished</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    With Bathroom
                  </label>
                  <select
                    value={filters.withBathroom}
                    onChange={(e) => handleFilterChange('withBathroom', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">All</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    With Balcony
                  </label>
                  <select
                    value={filters.withBalcony}
                    onChange={(e) => handleFilterChange('withBalcony', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">All</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <Button onClick={applyFilters}>
                  Apply Filters
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Properties List */}
      <Card>
        <div className="p-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="text-center py-12">
              <HomeIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No properties found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || Object.values(filters).some(f => f) 
                  ? 'Try adjusting your search or filters'
                  : 'Get started by adding a new property'
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Property
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Owner
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Features
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredProperties.map((property) => (
                    <tr key={property.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12">
                            {property.media && property.media.length > 0 ? (
                              <img
                                className="h-12 w-12 rounded-lg object-cover"
                                src={property.media[0].url}
                                alt="Property"
                              />
                            ) : (
                              <div className="h-12 w-12 bg-gray-200 rounded-lg flex items-center justify-center">
                                <HomeIcon className="h-6 w-6 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {property.roomSize} {property.roomSizeUnit}
                            </div>
                            <div className="text-sm text-gray-500">
                              Floor {property.floorNumber}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <MapPinIcon className="h-4 w-4 text-gray-400 mr-1" />
                          <div>
                            <div className="text-sm text-gray-900">{property.location}</div>
                            <div className="text-sm text-gray-500">{property.subLocation}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <CurrencyRupeeIcon className="h-4 w-4 text-gray-400 mr-1" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              ₹{property.rent?.toLocaleString()}/month
                            </div>
                            <div className="text-sm text-gray-500">
                              Deposit: ₹{property.securityDeposit?.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {property.ownerName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {property.ownerMobile}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-wrap gap-1">
                          {property.withBathroom && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Bathroom
                            </span>
                          )}
                          {property.withBalcony && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Balcony
                            </span>
                          )}
                          {property.furnished && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                              Furnished
                            </span>
                          )}
                          {property.nearRoad && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              Near Road
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openModal('view', property)}
                            icon={<EyeIcon className="h-4 w-4" />}
                          >
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openModal('edit', property)}
                            icon={<PencilIcon className="h-4 w-4" />}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(property)}
                            icon={<TrashIcon className="h-4 w-4" />}
                            className="text-red-600 hover:text-red-700"
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>

      {/* Property Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={`${modalMode === 'add' ? 'Add' : modalMode === 'edit' ? 'Edit' : 'View'} Property`}
        size="4xl"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Location Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Location Details</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location *
                </label>
                <select
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                  disabled={modalMode === 'view'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select Location</option>
                  {siliguriLocations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sub-location
                </label>
                <Input
                  name="subLocation"
                  value={formData.subLocation}
                  onChange={handleInputChange}
                  placeholder="Enter sub-location"
                  disabled={modalMode === 'view'}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Google Map Link
                </label>
                <Input
                  name="mapLink"
                  value={formData.mapLink}
                  onChange={handleInputChange}
                  placeholder="https://maps.google.com/..."
                  disabled={modalMode === 'view'}
                />
              </div>
            </div>

            {/* Property Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Property Details</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Room Size *
                  </label>
                  <Input
                    name="roomSize"
                    type="number"
                    value={formData.roomSize}
                    onChange={handleInputChange}
                    placeholder="Size"
                    required
                    disabled={modalMode === 'view'}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unit
                  </label>
                  <select
                    name="roomSizeUnit"
                    value={formData.roomSizeUnit}
                    onChange={handleInputChange}
                    disabled={modalMode === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="sqft">Sq Ft</option>
                    <option value="sqm">Sq M</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Floor Number
                </label>
                <Input
                  name="floorNumber"
                  value={formData.floorNumber}
                  onChange={handleInputChange}
                  placeholder="Floor number"
                  disabled={modalMode === 'view'}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rent (₹) *
                  </label>
                  <Input
                    name="rent"
                    type="number"
                    value={formData.rent}
                    onChange={handleInputChange}
                    placeholder="Monthly rent"
                    required
                    disabled={modalMode === 'view'}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Security Deposit (₹)
                  </label>
                  <Input
                    name="securityDeposit"
                    type="number"
                    value={formData.securityDeposit}
                    onChange={handleInputChange}
                    placeholder="Security deposit"
                    disabled={modalMode === 'view'}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Features</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="withBathroom"
                  checked={formData.withBathroom}
                  onChange={handleInputChange}
                  disabled={modalMode === 'view'}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">With Bathroom</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="withBalcony"
                  checked={formData.withBalcony}
                  onChange={handleInputChange}
                  disabled={modalMode === 'view'}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">With Balcony</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="furnished"
                  checked={formData.furnished}
                  onChange={handleInputChange}
                  disabled={modalMode === 'view'}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Furnished</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="nearRoad"
                  checked={formData.nearRoad}
                  onChange={handleInputChange}
                  disabled={modalMode === 'view'}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Near Road</span>
              </label>
            </div>

            {/* Furnished Items */}
            {formData.furnished && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Furnished Items
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {furnishedItems.map(item => (
                    <label key={item} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.furnishedItems.includes(item)}
                        onChange={() => handleArrayChange('furnishedItems', item)}
                        disabled={modalMode === 'view'}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Amenities */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amenities
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {amenities.map(amenity => (
                  <label key={amenity} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.amenities.includes(amenity)}
                      onChange={() => handleArrayChange('amenities', amenity)}
                      disabled={modalMode === 'view'}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">{amenity}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Owner Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Owner Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Owner Name *
                </label>
                <Input
                  name="ownerName"
                  value={formData.ownerName}
                  onChange={handleInputChange}
                  placeholder="Owner name"
                  required
                  disabled={modalMode === 'view'}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mobile Number *
                </label>
                <Input
                  name="ownerMobile"
                  value={formData.ownerMobile}
                  onChange={handleInputChange}
                  placeholder="Mobile number"
                  required
                  disabled={modalMode === 'view'}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <Input
                  name="ownerEmail"
                  type="email"
                  value={formData.ownerEmail}
                  onChange={handleInputChange}
                  placeholder="Email address"
                  disabled={modalMode === 'view'}
                />
              </div>
            </div>
          </div>

          {/* Media Upload */}
          {modalMode !== 'view' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Photos & Videos</h3>
              
              <CloudinaryUpload
                onUpload={handleMediaChange}
                maxFiles={10}
                acceptedTypes={['image/*', 'video/*']}
                folder="rent-pg-media"
                existingMedia={formData.media || []}
              />
            </div>
          )}

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              placeholder="Additional details about the property..."
              disabled={modalMode === 'view'}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={closeModal}
            >
              {modalMode === 'view' ? 'Close' : 'Cancel'}
            </Button>
            {modalMode !== 'view' && (
              <Button
                type="submit"
                disabled={uploadingFiles}
                icon={uploadingFiles ? <LoadingSpinner size="sm" /> : null}
              >
                {uploadingFiles ? 'Saving...' : modalMode === 'add' ? 'Add Property' : 'Update Property'}
              </Button>
            )}
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Property"
        message={propertyToDelete ? `Are you sure you want to permanently delete this property at "${propertyToDelete.location}"? This action cannot be undone.` : ''}
        confirmText="Delete Permanently"
        cancelText="Cancel"
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default RentManagement;