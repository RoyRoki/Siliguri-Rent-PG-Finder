import React from 'react';
import { useParams } from 'react-router-dom';

const PropertyDetails = () => {
  const { type, id } = useParams();

  return (
    <div className="container-custom py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Images */}
        <div className="lg:col-span-2">
          <div className="aspect-video bg-gray-200 rounded-lg mb-4">
            <div className="w-full h-full flex items-center justify-center text-gray-500">
              Property Images
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-square bg-gray-200 rounded">
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                  Img {i}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            <span className="px-2 py-1 bg-primary-100 text-primary-800 text-sm rounded-full">
              {type === 'rent' ? 'Rent' : 'PG'}
            </span>
            <h1 className="text-2xl font-bold mt-2 mb-1">
              2BHK Apartment in Sevoke Road
            </h1>
            <p className="text-gray-600">Sevoke Road Area</p>
          </div>

          <div className="card">
            <div className="text-center py-4">
              <div className="text-3xl font-bold text-primary-600 mb-1">
                ₹8,000
              </div>
              <div className="text-sm text-gray-600">per month</div>
              <div className="text-sm text-gray-600">
                Security: ₹16,000
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {['Furnished', 'AC', 'Balcony', 'Parking'].map((amenity) => (
                <span key={amenity} className="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded">
                  {amenity}
                </span>
              ))}
            </div>
          </div>

          <div className="card bg-yellow-50 border-yellow-200">
            <div className="text-center">
              <p className="text-sm text-yellow-800 mb-3">
                Register to get contact details
              </p>
              <button className="btn btn-primary btn-sm">
                Register for Details
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-4">Description</h3>
        <div className="prose max-w-none">
          <p className="text-gray-700">
            Beautiful 2BHK apartment available for rent in prime Sevoke Road location. 
            The property features modern amenities and is perfect for families or working professionals.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;