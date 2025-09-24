import React from 'react';
import { formatPrice, getSharingText, getToiletSharingText, DAYS_OF_WEEK, MEAL_TYPES } from '../../../utils/pgValidation';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import Card from '../../../components/ui/Card';

const PGDetailsModal = ({ pg, isOpen, onClose, onEdit, onDelete }) => {
  if (!pg) return null;

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={pg.title}
      size="xl"
    >
      <div className="space-y-6">
        {/* Header Info */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Badge variant={pg.isActive ? 'success' : 'secondary'}>
                {pg.isActive ? 'Active' : 'Inactive'}
              </Badge>
              <Badge variant="outline" className="capitalize">
                {pg.pgType}
              </Badge>
            </div>
            <p className="text-gray-600">{pg.location}, {pg.subLocation}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">
              {formatPrice(pg.minPrice)} - {formatPrice(pg.maxPrice)}
            </p>
            <p className="text-sm text-gray-500">Price Range</p>
          </div>
        </div>

        {/* Images */}
        {pg.media && pg.media.length > 0 && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Images</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {pg.media.map((media, index) => (
                <div key={index} className="aspect-w-16 aspect-h-9">
                  <img
                    src={media.url || media}
                    alt={`${pg.title} - Image ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Description */}
        {pg.description && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600">{pg.description}</p>
          </div>
        )}

        {/* Room Options */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">Room Options</h3>
          <div className="space-y-4">
            {pg.roomOptions?.map((room, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="text-md font-semibold text-gray-900">{room.name}</h4>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">{formatPrice(room.price)}</p>
                    <p className="text-sm text-gray-500">per month</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                  <div>
                    <p className="text-sm text-gray-500">Sharing</p>
                    <p className="font-medium">{getSharingText(room.sharing)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Toilet</p>
                    <p className="font-medium">{getToiletSharingText(room.toiletSharing)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Security Deposit</p>
                    <p className="font-medium">{formatPrice(room.securityDeposit)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Facilities</p>
                    <p className="font-medium">{room.facilities?.length || 0} included</p>
                  </div>
                </div>

                {room.facilities && room.facilities.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Included Facilities:</p>
                    <div className="flex flex-wrap gap-1">
                      {room.facilities.map((facility, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {facility}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {room.excluded && room.excluded.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-500 mb-1">Not Included:</p>
                    <div className="flex flex-wrap gap-1">
                      {room.excluded.map((item, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>

        {/* Meal Plan */}
        {pg.mealPlan && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Weekly Meal Plan</h3>
            <div className="space-y-4">
              {DAYS_OF_WEEK.map((day) => (
                <Card key={day} className="p-4">
                  <h4 className="text-md font-semibold text-gray-900 mb-3">{day}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {Object.entries(MEAL_TYPES).map(([key, mealType]) => (
                      <div key={mealType}>
                        <p className="text-sm font-medium text-gray-700 capitalize mb-2">
                          {mealType}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {pg.mealPlan[day]?.[mealType]?.map((item, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {item}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Amenities */}
        {pg.amenities && pg.amenities.length > 0 && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {pg.amenities.map((amenity, index) => (
                <Badge key={index} variant="success" className="text-sm">
                  {amenity}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Owner Information */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">Owner Information</h3>
          <Card className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-medium">{pg.ownerName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">{pg.ownerPhone}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-gray-500">Location</p>
                <a
                  href={pg.mapLocation}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  View on Google Maps
                </a>
              </div>
            </div>
          </Card>
        </div>

        {/* Timestamps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-500">
          <div>
            <p>Created: {formatDate(pg.createdAt)}</p>
          </div>
          <div>
            <p>Updated: {formatDate(pg.updatedAt)}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
          <Button onClick={onEdit} variant="primary">
            Edit PG
          </Button>
          <Button onClick={onDelete} variant="danger">
            Delete PG
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default PGDetailsModal;
