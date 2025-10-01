import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  QuestionMarkCircleIcon,
  XMarkIcon,
  PhoneIcon
} from '@heroicons/react/24/outline';
import { ChatBubbleLeftRightIcon as WhatsAppIcon } from '@heroicons/react/24/solid';
import { useOnboarding } from '../../contexts/OnboardingContext';
import Button from './Button';
import Card from './Card';

const HelpWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { startOnboarding, startFeatureTour, hasCompletedOnboarding } = useOnboarding();

  const helpOptions = [
    {
      id: 'whatsapp',
      title: 'WhatsApp Support',
      description: 'Chat with us for general inquiries',
      icon: WhatsAppIcon,
      action: () => {
        // Open WhatsApp with a pre-filled message
        const phoneNumber = '919876543210'; // Replace with actual WhatsApp number
        const message = 'Hi! I need help with Siliguri Rentals.';
        window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
        setIsOpen(false);
      },
      color: 'text-green-600 dark:text-green-400'
    },
    {
      id: 'emergency',
      title: 'Emergency Rent Booking',
      description: 'Call us for urgent rental assistance',
      icon: PhoneIcon,
      action: () => {
        // Open phone dialer with emergency number
        const phoneNumber = '919876543210'; // Replace with actual emergency number
        window.open(`tel:${phoneNumber}`, '_self');
        setIsOpen(false);
      },
      color: 'text-red-600 dark:text-red-400'
    }
  ];

  const toggleHelp = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Help Button */}
      <motion.button
        className="fixed bottom-6 right-6 z-40 p-4 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 group overflow-visible"
        onClick={toggleHelp}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.9 }}
        data-tour="help-button"
        animate={{
          scale: [1, 1.08, 1],
          rotate: [0, 3, -3, 0],
          y: [0, -2, 0],
          boxShadow: [
            "0 10px 25px rgba(34, 197, 94, 0.3)",
            "0 15px 35px rgba(34, 197, 94, 0.5)",
            "0 10px 25px rgba(34, 197, 94, 0.3)"
          ]
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        style={{
          filter: "drop-shadow(0 0 10px rgba(34, 197, 94, 0.4))"
        }}
      >
        {/* Pulsing Ring Animation */}
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-green-400"
          animate={{
            scale: [1, 1.4, 1],
            opacity: [0.7, 0, 0.7]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeOut"
          }}
        />
        
        {/* Secondary Ring Animation */}
        <motion.div
          className="absolute inset-0 rounded-full border border-green-300"
          animate={{
            scale: [1, 1.6, 1],
            opacity: [0.5, 0, 0.5]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeOut",
            delay: 0.5
          }}
        />
        
        {/* Floating Particles */}
        <motion.div
          className="absolute -top-2 -right-2 w-2 h-2 bg-yellow-400 rounded-full"
          animate={{
            y: [0, -10, 0],
            opacity: [0, 1, 0],
            scale: [0.5, 1, 0.5]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.3
          }}
        />
        
        <motion.div
          className="absolute -top-1 -left-2 w-1.5 h-1.5 bg-yellow-300 rounded-full"
          animate={{
            y: [0, -8, 0],
            opacity: [0, 1, 0],
            scale: [0.3, 0.8, 0.3]
          }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.8
          }}
        />
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <XMarkIcon className="h-6 w-6" />
            </motion.div>
          ) : (
            <motion.div
              key="help"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <WhatsAppIcon className="h-6 w-6" />
            </motion.div>
          )}
        </AnimatePresence>
        
        
        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <div className="bg-gray-900 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
            Chat with us on WhatsApp
            <div className="absolute top-full right-4 w-2 h-2 bg-gray-900 transform rotate-45 -mt-1"></div>
          </div>
        </div>
      </motion.button>

      {/* Help Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop for mobile */}
            <motion.div
              className="fixed inset-0 bg-black/30 backdrop-blur-sm z-30 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />

            {/* Help Panel */}
            <motion.div
              className="fixed bottom-24 right-6 z-40 w-80 max-w-[calc(100vw-3rem)]"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="shadow-2xl border border-gray-200 dark:border-gray-700">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                        <WhatsAppIcon className="h-5 w-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                          Need Help?
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Contact us for support
                        </p>
                      </div>
                    </div>
                    
                    <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                      <XMarkIcon className="h-5 w-5" />
                    </Button>
                  </div>

                  {/* Help Options */}
                  <div className="space-y-3">
                    {helpOptions.map((option, index) => (
                      <motion.button
                        key={option.id}
                        className="w-full flex items-start space-x-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-left group"
                        onClick={option.action}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className={`p-2 rounded-lg bg-gray-100 dark:bg-gray-800 group-hover:bg-white dark:group-hover:bg-gray-700 transition-colors`}>
                          <option.icon className={`h-4 w-4 ${option.color}`} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                            {option.title}
                          </h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {option.description}
                          </p>
                        </div>
                        
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="text-primary-600 dark:text-primary-400">
                            →
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="text-center text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        Available 24/7 for your rental needs
                      </span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default HelpWidget;