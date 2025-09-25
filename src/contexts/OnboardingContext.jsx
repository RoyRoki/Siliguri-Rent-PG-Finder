import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  HomeIcon, 
  MagnifyingGlassIcon, 
  HeartIcon, 
  ScaleIcon,
  AdjustmentsHorizontalIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

const OnboardingContext = createContext();

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
};

const ONBOARDING_STORAGE_KEY = 'siliguri-rentals-onboarding';

// Default onboarding steps
const defaultSteps = [
  {
    target: '[data-tour="search-bar"]',
    title: 'Welcome to Siliguri Rentals!',
    content: 'Start your property search here. Use our smart search to find exactly what you\'re looking for with real-time suggestions.',
    icon: MagnifyingGlassIcon,
    placement: 'bottom'
  },
  {
    target: '[data-tour="property-filters"]',
    title: 'Advanced Filters',
    content: 'Narrow down your search with detailed filters. Set your price range, preferred location, amenities, and more.',
    icon: AdjustmentsHorizontalIcon,
    placement: 'left'
  },
  {
    target: '[data-tour="property-card"]',
    title: 'Property Cards',
    content: 'Each property card shows key information at a glance. Click the heart icon to add to favorites or the scale icon to compare properties.',
    icon: HomeIcon,
    placement: 'top'
  },
  {
    target: '[data-tour="favorite-button"]',
    title: 'Save Favorites',
    content: 'Found something you like? Click the heart icon to save it to your favorites list for easy access later.',
    icon: HeartIcon,
    placement: 'bottom'
  },
  {
    target: '[data-tour="compare-button"]',
    title: 'Compare Properties',
    content: 'Add up to 3 properties to compare them side by side. Perfect for making informed decisions.',
    icon: ScaleIcon,
    placement: 'bottom'
  },
  {
    target: '[data-tour="theme-toggle"]',
    title: 'Personalize Your Experience',
    content: 'Switch between light and dark themes to suit your preference. Your choice will be remembered for future visits.',
    icon: SparklesIcon,
    placement: 'bottom'
  }
];

export const OnboardingProvider = ({ children }) => {
  const [isOnboardingActive, setIsOnboardingActive] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [currentTour, setCurrentTour] = useState('main');
  const [customSteps, setCustomSteps] = useState([]);

  // Check if user has completed onboarding
  useEffect(() => {
    try {
      const onboardingData = localStorage.getItem(ONBOARDING_STORAGE_KEY);
      if (onboardingData) {
        const parsed = JSON.parse(onboardingData);
        setHasCompletedOnboarding(parsed.completed || false);
      }
    } catch (error) {
      console.error('Error loading onboarding data:', error);
    }
  }, []);

  // Auto-start onboarding for new users
  useEffect(() => {
    if (!hasCompletedOnboarding && window.location.pathname === '/') {
      const timer = setTimeout(() => {
        startOnboarding();
      }, 2000); // Wait 2 seconds after page load
      
      return () => clearTimeout(timer);
    }
  }, [hasCompletedOnboarding]);

  const saveOnboardingState = (completed = false, tourData = {}) => {
    try {
      const onboardingData = {
        completed,
        completedAt: completed ? new Date().toISOString() : null,
        tours: tourData
      };
      localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(onboardingData));
    } catch (error) {
      console.error('Error saving onboarding data:', error);
    }
  };

  const startOnboarding = (tourType = 'main', steps = null) => {
    setCurrentTour(tourType);
    if (steps) {
      setCustomSteps(steps);
    }
    setIsOnboardingActive(true);
  };

  const completeOnboarding = () => {
    setIsOnboardingActive(false);
    setHasCompletedOnboarding(true);
    setCustomSteps([]);
    saveOnboardingState(true);
  };

  const skipOnboarding = () => {
    setIsOnboardingActive(false);
    setCustomSteps([]);
    // Don't mark as completed if skipped, so it can be shown again
  };

  const resetOnboarding = () => {
    setHasCompletedOnboarding(false);
    setIsOnboardingActive(false);
    setCustomSteps([]);
    localStorage.removeItem(ONBOARDING_STORAGE_KEY);
  };

  const getStepsForTour = (tourType = 'main') => {
    switch (tourType) {
      case 'main':
        return customSteps.length > 0 ? customSteps : defaultSteps;
      case 'search':
        return [
          {
            target: '[data-tour="search-bar"]',
            title: 'Smart Search',
            content: 'Our search understands natural language. Try typing "2BHK near Sevoke Road under 10000" for better results.',
            icon: MagnifyingGlassIcon,
            placement: 'bottom'
          },
          {
            target: '[data-tour="search-suggestions"]',
            title: 'Instant Suggestions',
            content: 'As you type, we\'ll show relevant suggestions to help you find what you\'re looking for faster.',
            icon: SparklesIcon,
            placement: 'bottom'
          }
        ];
      case 'favorites':
        return [
          {
            target: '[data-tour="favorites-panel"]',
            title: 'Your Favorites',
            content: 'All your liked properties are saved here. Access them anytime and compare your top choices.',
            icon: HeartIcon,
            placement: 'left'
          }
        ];
      default:
        return defaultSteps;
    }
  };

  const startFeatureTour = (feature) => {
    const featureTours = {
      search: 'search',
      favorites: 'favorites',
      compare: 'compare'
    };
    
    const tourType = featureTours[feature] || 'main';
    startOnboarding(tourType);
  };

  const showTooltip = (target, content, options = {}) => {
    // This could be used for contextual help tooltips
    const tooltipData = {
      target,
      content,
      ...options
    };
    
    // For now, we'll use this as a simple one-step tour
    const tooltipSteps = [{
      target,
      title: options.title || 'Tip',
      content,
      icon: options.icon || SparklesIcon,
      placement: options.placement || 'top'
    }];
    
    startOnboarding('tooltip', tooltipSteps);
  };

  const value = {
    // State
    isOnboardingActive,
    hasCompletedOnboarding,
    currentTour,
    
    // Actions
    startOnboarding,
    completeOnboarding,
    skipOnboarding,
    resetOnboarding,
    startFeatureTour,
    showTooltip,
    
    // Utilities
    getStepsForTour
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
};