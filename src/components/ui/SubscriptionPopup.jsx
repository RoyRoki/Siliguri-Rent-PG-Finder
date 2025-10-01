import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  XMarkIcon, 
  EnvelopeIcon, 
  PhoneIcon, 
  CheckCircleIcon,
  ExclamationTriangleIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { userRegistrationService } from '../../services/crmService';

const SubscriptionPopup = ({ isOpen, onClose }) => {
  const [contactInfo, setContactInfo] = useState({
    email: '',
    phone: ''
  });
  const [contactType, setContactType] = useState('phone'); // 'email' or 'phone'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  // Reset form when popup opens
  useEffect(() => {
    if (isOpen) {
      setContactInfo({ email: '', phone: '' });
      setContactType('phone');
      setSubmitStatus(null);
    }
  }, [isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setContactInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      // Prepare subscription data
      const subscriptionData = {
        name: 'Anonymous',
        source: 'homepage_popup',
        preferredLocation: 'Siliguri',
        budgetRange: 'Not specified',
        propertyType: 'both'
      };

      // Add contact information based on selected type
      if (contactType === 'email') {
        subscriptionData.email = contactInfo.email;
      } else {
        subscriptionData.phone = contactInfo.phone;
        subscriptionData.whatsapp = contactInfo.phone;
      }

      // Save to Firebase
      await userRegistrationService.registerForUpdates(subscriptionData);

      // Save to localStorage to prevent showing again
      localStorage.setItem('subscription_popup_shown', 'true');
      localStorage.setItem('subscription_date', new Date().toISOString());

      setSubmitStatus('success');
      
      // Close popup after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);

    } catch (error) {
      console.error('Subscription error:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    // Save to localStorage that user dismissed popup
    localStorage.setItem('subscription_popup_shown', 'true');
    localStorage.setItem('subscription_dismissed', new Date().toISOString());
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Popup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden"
          >
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>

            {/* Content */}
            <div className="p-6 pt-8">
              {/* Header */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full mb-4">
                  <SparklesIcon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Stay Updated!
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Get notified about the latest properties and exclusive deals in Siliguri
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Contact type selector */}
                <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => setContactType('email')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                      contactType === 'email'
                        ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-sm'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                  >
                    <EnvelopeIcon className="h-4 w-4" />
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setContactType('phone')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                      contactType === 'phone'
                        ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-sm'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                  >
                    <PhoneIcon className="h-4 w-4" />
                    Phone
                  </button>
                </div>


                {/* Contact field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {contactType === 'email' ? 'Email Address' : 'Phone Number'} *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      {contactType === 'email' ? (
                        <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <PhoneIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </div>
                    <input
                      type={contactType === 'email' ? 'email' : 'tel'}
                      name={contactType}
                      value={contactInfo[contactType]}
                      onChange={handleInputChange}
                      placeholder={contactType === 'email' ? 'your@email.com' : 'Enter your mobile no'}
                      required
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isSubmitting || !contactInfo[contactType]}
                  className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:from-primary-600 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {isSubmitting ? 'Subscribing...' : 'Subscribe for Updates'}
                </button>
              </form>

              {/* Status messages */}
              {submitStatus === 'success' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
                >
                  <CheckCircleIcon className="h-5 w-5 text-green-600 dark:text-green-400" />
                  <p className="text-green-800 dark:text-green-200 text-sm">
                    Thank you! You'll receive updates about new properties.
                  </p>
                </motion.div>
              )}

              {submitStatus === 'error' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
                >
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-600 dark:text-red-400" />
                  <p className="text-red-800 dark:text-red-200 text-sm">
                    Something went wrong. Please try again.
                  </p>
                </motion.div>
              )}

              {/* Footer */}
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-4">
                We respect your privacy. Unsubscribe anytime.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SubscriptionPopup;
