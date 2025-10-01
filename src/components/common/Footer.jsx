import React from 'react';
import { Link } from 'react-router-dom';
import { HomeIcon, PhoneIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import { CONTACT_INFO, SOCIAL_LINKS } from '../../constants';
import ThemeToggle from '../ui/ThemeToggle';

const Footer = () => {
  const quickLinks = [
    { name: 'Home', href: '/' },
    { name: 'Find Rent', href: '/rent' },
    { name: 'Find PG', href: '/pg' },
    { name: 'About Us', href: '/about' },
    { name: 'Contact', href: '/contact' }
  ];

  const locations = [
    'Sevoke Road',
    'Hill Cart Road',
    'Pradhan Nagar',
    'Matigara',
    'Jalpaiguri Road',
    'Sukanta Nagar'
  ];

  return (
    <footer className="bg-gray-900 text-white">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="bg-primary-600 p-2 rounded-lg">
                <HomeIcon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold">Siliguri Rentals</h3>
            </div>
            <p className="text-gray-400 mb-4">
              Your trusted platform for finding quality rental accommodations and PG facilities in Siliguri. 
              Connecting property owners with tenants since 2024.
            </p>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <PhoneIcon className="h-4 w-4" />
                <span>{CONTACT_INFO.PHONE}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <EnvelopeIcon className="h-4 w-4" />
                <span>{CONTACT_INFO.EMAIL}</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.href}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Locations */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Popular Areas</h4>
            <ul className="space-y-2">
              {locations.map((location) => (
                <li key={location}>
                  <Link 
                    to={`/properties?location=${encodeURIComponent(location)}`}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    {location}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Property Owners */}
          <div>
            <h4 className="text-lg font-semibold mb-4">For Property Owners</h4>
            <p className="text-gray-400 mb-4">
              List your property with us and reach thousands of potential tenants.
            </p>
            <div className="space-y-3">
              <Link 
                to="/contact"
                className="inline-block bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
              >
                List Your Property
              </Link>
              <div>
                <a 
                  href={`https://wa.me/91${CONTACT_INFO.WHATSAPP.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  WhatsApp Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="container-custom py-4">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">
              © 2024 Siliguri Rentals. All rights reserved.
            </p>
            <div className="flex flex-col md:flex-row items-center space-y-3 md:space-y-0 md:space-x-6">
              <div className="flex items-center space-x-4">
                <ThemeToggle variant="button" />
                <Link to="/admin/login" className="text-gray-400 hover:text-white text-sm transition-colors">
                  Admin Login
                </Link>
              </div>
              <div className="flex items-center space-x-6">
                <Link to="/privacy" className="text-gray-400 hover:text-white text-sm transition-colors">
                  Privacy Policy
                </Link>
                <Link to="/terms" className="text-gray-400 hover:text-white text-sm transition-colors">
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;