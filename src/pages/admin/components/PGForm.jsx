import React, { useState, useEffect } from 'react';
import { PG_TYPES, PG_AMENITIES, ROOM_FACILITIES, validatePGProperty, createDefaultMealPlan, createDefaultRoomOption } from '../../../utils/pgValidation';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Card from '../../../components/ui/Card';
import MediaUpload from './MediaUpload';

const PGForm = ({ pg, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    subLocation: '',
    pgType: PG_TYPES.BOYS,
    description: '',
    ownerName: '',
    ownerPhone: '',
    mapLocation: '',
    amenities: [],
    roomOptions: [createDefaultRoomOption()],
    mealPlan: createDefaultMealPlan(),
    media: []
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    if (pg) {
      setFormData({
        title: pg.title || '',
        location: pg.location || '',
        subLocation: pg.subLocation || '',
        pgType: pg.pgType || PG_TYPES.BOYS,
        description: pg.description || '',
        ownerName: pg.ownerName || '',
        ownerPhone: pg.ownerPhone || '',
        mapLocation: pg.mapLocation || '',
        amenities: pg.amenities || [],
        roomOptions: pg.roomOptions || [createDefaultRoomOption()],
        mealPlan: pg.mealPlan || createDefaultMealPlan(),
        media: pg.media || []
      });
    }
  }, [pg]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const handleAmenityToggle = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleRoomOptionChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      roomOptions: prev.roomOptions.map((room, i) => 
        i === index ? { ...room, [field]: value } : room
      )
    }));
  };

  const handleRoomFacilityToggle = (roomIndex, facility) => {
    setFormData(prev => ({
      ...prev,
      roomOptions: prev.roomOptions.map((room, i) => 
        i === roomIndex 
          ? {
              ...room,
              facilities: room.facilities.includes(facility)
                ? room.facilities.filter(f => f !== facility)
                : [...room.facilities, facility]
            }
          : room
      )
    }));
  };

  const addRoomOption = () => {
    setFormData(prev => ({
      ...prev,
      roomOptions: [...prev.roomOptions, createDefaultRoomOption()]
    }));
  };

  const removeRoomOption = (index) => {
    if (formData.roomOptions.length > 1) {
      setFormData(prev => ({
        ...prev,
        roomOptions: prev.roomOptions.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validation = validatePGProperty(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'basic', label: 'Basic Info' },
    { id: 'rooms', label: 'Room Options' },
    { id: 'meals', label: 'Meal Plan' },
    { id: 'amenities', label: 'Amenities' },
    { id: 'media', label: 'Media' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Basic Info Tab */}
      {activeTab === 'basic' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="PG Title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              error={errors.title}
              placeholder="e.g., Premium Boys PG in Pradhan Nagar"
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                PG Type
              </label>
              <select
                value={formData.pgType}
                onChange={(e) => handleInputChange('pgType', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={PG_TYPES.BOYS}>Boys</option>
                <option value={PG_TYPES.GIRLS}>Girls</option>
                <option value={PG_TYPES.CO_LIVING}>Co-living</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Location"
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              error={errors.location}
              placeholder="e.g., Pradhan Nagar"
              required
            />
            <Input
              label="Sub-location"
              value={formData.subLocation}
              onChange={(e) => handleInputChange('subLocation', e.target.value)}
              error={errors.subLocation}
              placeholder="e.g., Near University"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Owner Name"
              value={formData.ownerName}
              onChange={(e) => handleInputChange('ownerName', e.target.value)}
              error={errors.ownerName}
              placeholder="Property owner name"
              required
            />
            <Input
              label="Owner Phone"
              value={formData.ownerPhone}
              onChange={(e) => handleInputChange('ownerPhone', e.target.value)}
              error={errors.ownerPhone}
              placeholder="9876543210"
              required
            />
          </div>

          <Input
            label="Google Maps Location"
            value={formData.mapLocation}
            onChange={(e) => handleInputChange('mapLocation', e.target.value)}
            error={errors.mapLocation}
            placeholder="https://maps.google.com/?q=..."
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Describe the PG property..."
            />
          </div>
        </div>
      )}

      {/* Room Options Tab */}
      {activeTab === 'rooms' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Room Options</h3>
            <Button
              type="button"
              onClick={addRoomOption}
              variant="outline"
              size="sm"
            >
              Add Room Option
            </Button>
          </div>

          {formData.roomOptions.map((room, index) => (
            <Card key={index} className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-md font-medium text-gray-900">
                  Room Option {index + 1}
                </h4>
                {formData.roomOptions.length > 1 && (
                  <Button
                    type="button"
                    onClick={() => removeRoomOption(index)}
                    variant="danger"
                    size="sm"
                  >
                    Remove
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Room Name"
                  value={room.name}
                  onChange={(e) => handleRoomOptionChange(index, 'name', e.target.value)}
                  placeholder="e.g., Standard Room, Deluxe Room"
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sharing
                  </label>
                  <select
                    value={room.sharing}
                    onChange={(e) => handleRoomOptionChange(index, 'sharing', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={1}>Single</option>
                    <option value={2}>Double</option>
                    <option value={3}>Triple</option>
                    <option value={4}>4 Sharing</option>
                    <option value={5}>5 Sharing</option>
                    <option value={6}>6 Sharing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Toilet Sharing
                  </label>
                  <select
                    value={room.toiletSharing}
                    onChange={(e) => handleRoomOptionChange(index, 'toiletSharing', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={1}>Attached</option>
                    <option value={2}>2 Sharing</option>
                    <option value={3}>3 Sharing</option>
                    <option value={4}>4 Sharing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    value={room.price}
                    onChange={(e) => handleRoomOptionChange(index, 'price', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Security Deposit (₹)
                  </label>
                  <input
                    type="number"
                    value={room.securityDeposit}
                    onChange={(e) => handleRoomOptionChange(index, 'securityDeposit', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                    required
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facilities
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {ROOM_FACILITIES.map((facility) => (
                    <label key={facility} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={room.facilities.includes(facility)}
                        onChange={() => handleRoomFacilityToggle(index, facility)}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">{facility}</span>
                    </label>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Meal Plan Tab */}
      {activeTab === 'meals' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Weekly Meal Plan</h3>
          <p className="text-sm text-gray-600">
            Set up the meal plan for each day of the week. You can add multiple items for each meal.
          </p>
          
          <div className="space-y-4">
            {Object.entries(formData.mealPlan).map(([day, meals]) => (
              <Card key={day} className="p-4">
                <h4 className="text-md font-medium text-gray-900 mb-3">{day}</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(meals).map(([mealType, items]) => (
                    <div key={mealType}>
                      <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">
                        {mealType}
                      </label>
                      <input
                        type="text"
                        value={Array.isArray(items) ? items.join(', ') : ''}
                        onChange={(e) => {
                          const newItems = e.target.value.split(',').map(item => item.trim()).filter(item => item);
                          setFormData(prev => ({
                            ...prev,
                            mealPlan: {
                              ...prev.mealPlan,
                              [day]: {
                                ...prev.mealPlan[day],
                                [mealType]: newItems
                              }
                            }
                          }));
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Rice, Dal, Sabzi"
                      />
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Amenities Tab */}
      {activeTab === 'amenities' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">PG Amenities</h3>
          <p className="text-sm text-gray-600">
            Select all amenities available at this PG property.
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {PG_AMENITIES.map((amenity) => (
              <label key={amenity} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.amenities.includes(amenity)}
                  onChange={() => handleAmenityToggle(amenity)}
                  className="mr-3"
                />
                <span className="text-sm text-gray-700">{amenity}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Media Tab */}
      {activeTab === 'media' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Images & Videos</h3>
          <p className="text-sm text-gray-600">
            Upload images and videos to showcase the PG property. You can upload up to 10 files.
          </p>
          
          <MediaUpload
            media={formData.media}
            onChange={(media) => handleInputChange('media', media)}
            maxFiles={10}
          />
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
        <Button
          type="button"
          onClick={onCancel}
          variant="outline"
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={loading}
        >
          {loading ? 'Saving...' : (pg ? 'Update PG' : 'Create PG')}
        </Button>
      </div>
    </form>
  );
};

export default PGForm;
