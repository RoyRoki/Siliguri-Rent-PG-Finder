import React from 'react';
import { motion } from 'framer-motion';
import { SunIcon, MoonIcon, ComputerDesktopIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../../contexts/ThemeContext';

const ThemeToggle = ({ showLabel = false, variant = 'button' }) => {
  const { isDarkMode, isSystemPreference, toggleTheme, setSystemPreference } = useTheme();

  if (variant === 'dropdown') {
    return (
      <div className="relative group">
        <button className="p-2 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-gray-100 dark:hover:bg-gray-800 transition-all duration-200">
          {isSystemPreference ? (
            <ComputerDesktopIcon className="h-5 w-5" />
          ) : isDarkMode ? (
            <MoonIcon className="h-5 w-5" />
          ) : (
            <SunIcon className="h-5 w-5" />
          )}
        </button>
        
        {/* Dropdown Menu */}
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
          <div className="p-2">
            <button
              onClick={() => setSystemPreference()}
              className={`w-full flex items-center px-3 py-2 text-sm rounded-xl transition-colors duration-200 ${
                isSystemPreference
                  ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <ComputerDesktopIcon className="h-4 w-4 mr-3" />
              System
            </button>
            
            <button
              onClick={() => toggleTheme()}
              className={`w-full flex items-center px-3 py-2 text-sm rounded-xl transition-colors duration-200 ${
                !isSystemPreference && !isDarkMode
                  ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <SunIcon className="h-4 w-4 mr-3" />
              Light
            </button>
            
            <button
              onClick={() => toggleTheme()}
              className={`w-full flex items-center px-3 py-2 text-sm rounded-xl transition-colors duration-200 ${
                !isSystemPreference && isDarkMode
                  ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <MoonIcon className="h-4 w-4 mr-3" />
              Dark
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.button
      onClick={toggleTheme}
      className={`
        relative p-2.5 rounded-2xl border transition-all duration-300
        ${isDarkMode 
          ? 'bg-gray-800 border-gray-600 text-yellow-400 hover:bg-gray-700' 
          : 'bg-transparent border-gray-200 text-gray-600 hover:bg-gray-50'
        }
        ${showLabel ? 'px-4' : ''}
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
        shadow-sm hover:shadow-md
      `}
      whileTap={{ scale: 0.95 }}
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <div className="relative">
        <motion.div
          initial={false}
          animate={{ 
            rotate: isDarkMode ? 180 : 0,
            scale: isDarkMode ? 0 : 1 
          }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <SunIcon className="h-5 w-5" />
        </motion.div>
        
        <motion.div
          initial={false}
          animate={{ 
            rotate: isDarkMode ? 0 : -180,
            scale: isDarkMode ? 1 : 0 
          }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-center"
        >
          <MoonIcon className="h-5 w-5" />
        </motion.div>
      </div>
      
      {showLabel && (
        <motion.span 
          className="ml-2 text-sm font-medium"
          initial={false}
          animate={{ opacity: 1 }}
        >
          {isDarkMode ? 'Dark' : 'Light'}
        </motion.span>
      )}
    </motion.button>
  );
};

export default ThemeToggle;