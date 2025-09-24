import React from 'react';

const AboutPage = () => {
  return (
    <div className="container-custom py-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">About Siliguri Rentals</h1>
        
        <div className="prose max-w-none">
          <p className="text-lg text-gray-700 mb-6">
            Welcome to Siliguri Rentals, your trusted platform for finding quality rental accommodations 
            and PG facilities in Siliguri, West Bengal.
          </p>
          
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Our Mission</h2>
          <p className="text-gray-700 mb-6">
            We aim to simplify the process of finding affordable and comfortable housing solutions 
            for students, working professionals, and families in Siliguri.
          </p>
          
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Why Choose Us?</h2>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Verified property listings</li>
            <li>Direct contact with property owners</li>
            <li>No hidden charges</li>
            <li>Local expertise</li>
            <li>24/7 customer support</li>
          </ul>
          
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Contact Us</h2>
          <p className="text-gray-700">
            Have questions? We're here to help you find your perfect home in Siliguri.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;