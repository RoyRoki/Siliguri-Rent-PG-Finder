import React, { createContext, useContext, useReducer } from 'react';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

// Initial state
const initialState = {
  // UI state
  loading: false,
  notifications: [],
  searchFilters: {
    type: 'both', // 'rent', 'pg', 'both'
    location: '',
    priceRange: { min: 0, max: 50000 },
    amenities: [],
    furnished: null,
    pgType: null
  },
  
  // Data state
  properties: [],
  searchResults: [],
  featuredProperties: [],
  
  // Modal/Dialog state
  modals: {
    authModal: false,
    contactModal: false,
    filterModal: false
  }
};

// Actions
const actionTypes = {
  SET_LOADING: 'SET_LOADING',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  CLEAR_ALL_NOTIFICATIONS: 'CLEAR_ALL_NOTIFICATIONS',
  UPDATE_SEARCH_FILTERS: 'UPDATE_SEARCH_FILTERS',
  SET_PROPERTIES: 'SET_PROPERTIES',
  SET_SEARCH_RESULTS: 'SET_SEARCH_RESULTS',
  SET_FEATURED_PROPERTIES: 'SET_FEATURED_PROPERTIES',
  TOGGLE_MODAL: 'TOGGLE_MODAL',
  RESET_FILTERS: 'RESET_FILTERS'
};

// Reducer
const appReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.SET_LOADING:
      return { ...state, loading: action.payload };

    case actionTypes.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [...state.notifications, action.payload]
      };

    case actionTypes.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(
          notification => notification.id !== action.payload
        )
      };

    case actionTypes.CLEAR_ALL_NOTIFICATIONS:
      return {
        ...state,
        notifications: []
      };

    case actionTypes.UPDATE_SEARCH_FILTERS:
      return {
        ...state,
        searchFilters: { ...state.searchFilters, ...action.payload }
      };

    case actionTypes.SET_PROPERTIES:
      return { ...state, properties: action.payload };

    case actionTypes.SET_SEARCH_RESULTS:
      return { ...state, searchResults: action.payload };

    case actionTypes.SET_FEATURED_PROPERTIES:
      return { ...state, featuredProperties: action.payload };

    case actionTypes.TOGGLE_MODAL:
      return {
        ...state,
        modals: { ...state.modals, [action.payload]: !state.modals[action.payload] }
      };

    case actionTypes.RESET_FILTERS:
      return { ...state, searchFilters: initialState.searchFilters };

    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Action creators
  const setLoading = (loading) => {
    dispatch({ type: actionTypes.SET_LOADING, payload: loading });
  };

  const addNotification = (notification) => {
    const notificationWithId = {
      ...notification,
      id: notification.id || `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    
    dispatch({ type: actionTypes.ADD_NOTIFICATION, payload: notificationWithId });
    
    // Auto-remove notification after 5 seconds
    if (notification.autoRemove !== false) {
      setTimeout(() => {
        removeNotification(notificationWithId.id);
      }, 5000);
    }
  };

  const removeNotification = (id) => {
    dispatch({ type: actionTypes.REMOVE_NOTIFICATION, payload: id });
  };

  const clearAllNotifications = () => {
    dispatch({ type: actionTypes.CLEAR_ALL_NOTIFICATIONS });
  };

  const updateSearchFilters = (filters) => {
    dispatch({ type: actionTypes.UPDATE_SEARCH_FILTERS, payload: filters });
  };

  const setProperties = (properties) => {
    dispatch({ type: actionTypes.SET_PROPERTIES, payload: properties });
  };

  const setSearchResults = (results) => {
    dispatch({ type: actionTypes.SET_SEARCH_RESULTS, payload: results });
  };

  const setFeaturedProperties = (properties) => {
    dispatch({ type: actionTypes.SET_FEATURED_PROPERTIES, payload: properties });
  };

  const toggleModal = (modalName) => {
    dispatch({ type: actionTypes.TOGGLE_MODAL, payload: modalName });
  };

  const resetFilters = () => {
    dispatch({ type: actionTypes.RESET_FILTERS });
  };

  // Utility functions
  const showSuccess = (message) => {
    addNotification({ type: 'success', message });
  };

  const showError = (message) => {
    addNotification({ type: 'error', message });
  };

  const showInfo = (message) => {
    addNotification({ type: 'info', message });
  };

  const showWarning = (message) => {
    addNotification({ type: 'warning', message });
  };

  const value = {
    // State
    ...state,
    
    // Actions
    setLoading,
    addNotification,
    removeNotification,
    clearAllNotifications,
    updateSearchFilters,
    setProperties,
    setSearchResults,
    setFeaturedProperties,
    toggleModal,
    resetFilters,
    
    // Utility functions
    showSuccess,
    showError,
    showInfo,
    showWarning
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook for notifications
export const useNotification = () => {
  const { addNotification, removeNotification, clearAllNotifications, showSuccess, showError, showInfo, showWarning } = useApp();
  
  return {
    showNotification: (message, type = 'info') => {
      addNotification({ message, type });
    },
    removeNotification,
    clearAllNotifications,
    showSuccess,
    showError,
    showInfo,
    showWarning
  };
};