import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  QuestionMarkCircleIcon,
  XMarkIcon,
  PlayIcon,
  BookOpenIcon,
  ChatBubbleLeftRightIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { useOnboarding } from '../../contexts/OnboardingContext';
import Button from './Button';
import Card from './Card';

const HelpWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { startOnboarding, startFeatureTour, hasCompletedOnboarding } = useOnboarding();

  const helpOptions = [
    {
      id: 'tour',
      title: 'Take the Tour',
      description: hasCompletedOnboarding 
        ? 'Revisit the guided tour of all features'
        : 'Get started with a guided tour',
      icon: PlayIcon,
      action: () => {
        startOnboarding('main');
        setIsOpen(false);
      },
      color: 'text-green-600 dark:text-green-400'
    },
    {
      id: 'search-help',
      title: 'Search Help',
      description: 'Learn how to use our smart search features',
      icon: SparklesIcon,
      action: () => {
        startFeatureTour('search');
        setIsOpen(false);
      },
      color: 'text-blue-600 dark:text-blue-400'
    },
    {
      id: 'favorites-help',
      title: 'Favorites & Compare',
      description: 'Manage your saved properties and comparisons',
      icon: BookOpenIcon,
      action: () => {
        startFeatureTour('favorites');
        setIsOpen(false);
      },
      color: 'text-purple-600 dark:text-purple-400'
    },
    {
      id: 'contact',
      title: 'Contact Support',
      description: 'Get in touch with our support team',
      icon: ChatBubbleLeftRightIcon,
      action: () => {
        // This would open a contact form or chat widget
        window.open('mailto:support@siliguri-rentals.com', '_blank');
      },
      color: 'text-orange-600 dark:text-orange-400'
    }
  ];

  const toggleHelp = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Help Button */}
      <motion.button
        className="fixed bottom-6 right-6 z-40 p-4 bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 group"
        onClick={toggleHelp}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        data-tour="help-button"
      >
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
              <QuestionMarkCircleIcon className="h-6 w-6" />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <div className="bg-gray-900 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
            Need help?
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
                      <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                        <QuestionMarkCircleIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                          How can we help?
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Get familiar with our features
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
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        Need more help?
                      </span>
                      <a 
                        href="mailto:support@siliguri-rentals.com"
                        className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
                      >
                        Contact us
                      </a>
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