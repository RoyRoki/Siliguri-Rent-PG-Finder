import React from 'react';

const HomePage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="container-custom">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Find Your Perfect Home in Siliguri
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100">
              Discover quality rental rooms and PG accommodations
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto bg-white rounded-lg p-6 shadow-xl">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <select className="input text-gray-900">
                  <option>Property Type</option>
                  <option>Rent</option>
                  <option>PG</option>
                </select>
                <select className="input text-gray-900">
                  <option>Location</option>
                  <option>Sevoke Road</option>
                  <option>Hill Cart Road</option>
                  <option>Pradhan Nagar</option>
                </select>
                <button className="btn btn-primary">
                  Search Properties
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container-custom">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Choose Siliguri Rentals?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-primary-600 text-2xl">🏠</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Verified Properties</h3>
              <p className="text-gray-600">All listings are verified for authenticity and quality</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-primary-600 text-2xl">📞</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Direct Contact</h3>
              <p className="text-gray-600">Connect directly with property owners</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-primary-600 text-2xl">🎯</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Best Locations</h3>
              <p className="text-gray-600">Properties in prime locations across Siliguri</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gray-100">
        <div className="container-custom text-center">
          <h2 className="text-3xl font-bold mb-4">
            List Your Property
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Reach thousands of potential tenants
          </p>
          <button className="btn btn-primary btn-lg">
            Get Started Today
          </button>
        </div>
      </section>
    </div>
  );
};

export default HomePage;