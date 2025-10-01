import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Enhanced theme colors and utilities
const themeColors = {
  light: {
    primary: {
      bg: 'bg-white',
      surface: 'bg-gray-50',
      card: 'bg-white',
      text: 'text-gray-900',
      textSecondary: 'text-gray-600',
      textMuted: 'text-gray-500',
      border: 'border-gray-200',
      borderMuted: 'border-gray-100',
      shadow: 'shadow-lg',
      backdrop: 'bg-white/95',
      input: 'bg-white',
      inputBorder: 'border-gray-300',
      hover: 'hover:bg-gray-100',
      active: 'bg-gray-100'
    }
  },
  dark: {
    primary: {
      bg: 'bg-gray-900',
      surface: 'bg-gray-800',
      card: 'bg-gray-800',
      text: 'text-gray-100',
      textSecondary: 'text-gray-300',
      textMuted: 'text-gray-400',
      border: 'border-gray-700',
      borderMuted: 'border-gray-600',
      shadow: 'shadow-2xl',
      backdrop: 'bg-gray-900/95',
      input: 'bg-gray-800',
      inputBorder: 'border-gray-600',
      hover: 'hover:bg-gray-700',
      active: 'bg-gray-700'
    }
  }
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSystemPreference, setIsSystemPreference] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // Check for saved theme preference or default to system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
      setIsSystemPreference(false);
      setIsDarkMode(savedTheme === 'dark');
    } else {
      setIsDarkMode(systemPrefersDark);
    }
    setIsInitialized(true);
  }, []);

  // Listen for system theme changes
  useEffect(() => {
    if (isSystemPreference) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e) => setIsDarkMode(e.matches);
      
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [isSystemPreference]);

  // Apply theme to document
  useEffect(() => {
    if (isInitialized) {
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.setAttribute('data-theme', 'light');
      }
    }
  }, [isDarkMode, isInitialized]);

  const toggleTheme = () => {
    const newIsDarkMode = !isDarkMode;
    setIsDarkMode(newIsDarkMode);
    setIsSystemPreference(false);
    localStorage.setItem('theme', newIsDarkMode ? 'dark' : 'light');
  };

  const setSystemPreference = () => {
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDarkMode(systemPrefersDark);
    setIsSystemPreference(true);
    localStorage.removeItem('theme');
  };

  const setLightMode = () => {
    setIsDarkMode(false);
    setIsSystemPreference(false);
    localStorage.setItem('theme', 'light');
  };

  const setDarkMode = () => {
    setIsDarkMode(true);
    setIsSystemPreference(false);
    localStorage.setItem('theme', 'dark');
  };

  // Get current theme colors
  const getThemeColors = () => {
    return isDarkMode ? themeColors.dark : themeColors.light;
  };

  // Utility function to get theme-aware classes
  const getThemeClasses = (baseClasses, darkClasses) => {
    return `${baseClasses} ${isDarkMode ? darkClasses : ''}`;
  };

  const value = {
    isDarkMode,
    isSystemPreference,
    isInitialized,
    toggleTheme,
    setSystemPreference,
    setLightMode,
    setDarkMode,
    theme: isDarkMode ? 'dark' : 'light',
    colors: getThemeColors(),
    getThemeClasses,
    // Theme-aware class generators
    classes: {
      bg: isDarkMode ? 'bg-gray-900' : 'bg-white',
      surface: isDarkMode ? 'bg-gray-800' : 'bg-gray-50',
      card: isDarkMode ? 'bg-gray-800' : 'bg-white',
      text: isDarkMode ? 'text-gray-100' : 'text-gray-900',
      textSecondary: isDarkMode ? 'text-gray-300' : 'text-gray-600',
      textMuted: isDarkMode ? 'text-gray-400' : 'text-gray-500',
      border: isDarkMode ? 'border-gray-700' : 'border-gray-200',
      borderMuted: isDarkMode ? 'border-gray-600' : 'border-gray-100',
      input: isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-white border-gray-300',
      hover: isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100',
      active: isDarkMode ? 'bg-gray-700' : 'bg-gray-100'
    }
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};