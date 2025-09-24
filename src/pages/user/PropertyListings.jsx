import React from 'react';

const PropertyListings = ({ type = 'both' }) => {
  return (
    <div className="container-custom py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {type === 'rent' ? 'Rental Properties' : 
           type === 'pg' ? 'PG Accommodations' : 'All Properties'}
        </h1>
        <p className="text-gray-600">
          Find the perfect accommodation in Siliguri
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select className="input">
            <option>All Locations</option>
            <option>Sevoke Road</option>
            <option>Hill Cart Road</option>
          </select>
          <select className="input">
            <option>Price Range</option>
            <option>Under ₹5,000</option>
            <option>₹5,000 - ₹10,000</option>
          </select>
          <select className="input">
            <option>Amenities</option>
            <option>Furnished</option>
            <option>AC</option>
          </select>
          <button className="btn btn-primary">
            Apply Filters
          </button>
        </div>
      </div>

      {/* Property Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Sample Property Cards */}
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="card hover:shadow-lg transition-shadow">
            <div className="aspect-video bg-gray-200 rounded-lg mb-4">
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                Property Image
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-1 bg-primary-100 text-primary-800 text-xs rounded-full">
                  {type === 'rent' ? 'Rent' : 'PG'}
                </span>
                <span className="font-semibold text-primary-600">₹8,000/month</span>
              </div>
              
              <h3 className="font-semibold text-gray-900">
                2BHK Apartment in Sevoke Road
              </h3>
              
              <p className="text-sm text-gray-600">
                Sevoke Road Area
              </p>
              
              <div className="flex flex-wrap gap-1">
                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                  Furnished
                </span>
                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                  Balcony
                </span>
              </div>
              
              <button className="btn btn-primary btn-sm w-full mt-3">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PropertyListings;