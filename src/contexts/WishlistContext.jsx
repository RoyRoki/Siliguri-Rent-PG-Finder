import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

const WishlistContext = createContext();

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};

// Initial state
const initialState = {
  pgFavorites: new Set(),
  rentFavorites: new Set(),
  compareList: [],
  recentlyViewed: [],
  savedSearches: [],
  allProperties: [],
  isInitialized: false
};

// Action types
const actionTypes = {
  ADD_TO_PG_FAVORITES: 'ADD_TO_PG_FAVORITES',
  REMOVE_FROM_PG_FAVORITES: 'REMOVE_FROM_PG_FAVORITES',
  ADD_TO_RENT_FAVORITES: 'ADD_TO_RENT_FAVORITES',
  REMOVE_FROM_RENT_FAVORITES: 'REMOVE_FROM_RENT_FAVORITES',
  TOGGLE_FAVORITE: 'TOGGLE_FAVORITE',
  ADD_TO_COMPARE: 'ADD_TO_COMPARE',
  REMOVE_FROM_COMPARE: 'REMOVE_FROM_COMPARE',
  CLEAR_COMPARE: 'CLEAR_COMPARE',
  ADD_TO_RECENTLY_VIEWED: 'ADD_TO_RECENTLY_VIEWED',
  SAVE_SEARCH: 'SAVE_SEARCH',
  REMOVE_SAVED_SEARCH: 'REMOVE_SAVED_SEARCH',
  LOAD_FROM_STORAGE: 'LOAD_FROM_STORAGE',
  SET_ALL_PROPERTIES: 'SET_ALL_PROPERTIES',
  INITIALIZE: 'INITIALIZE'
};

// Reducer
const wishlistReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.ADD_TO_PG_FAVORITES:
      return {
        ...state,
        pgFavorites: new Set([...state.pgFavorites, action.payload])
      };

    case actionTypes.REMOVE_FROM_PG_FAVORITES: {
      const newPgFavorites = new Set(state.pgFavorites);
      newPgFavorites.delete(action.payload);
      return {
        ...state,
        pgFavorites: newPgFavorites
      };
    }

    case actionTypes.ADD_TO_RENT_FAVORITES:
      return {
        ...state,
        rentFavorites: new Set([...state.rentFavorites, action.payload])
      };

    case actionTypes.REMOVE_FROM_RENT_FAVORITES: {
      const newRentFavorites = new Set(state.rentFavorites);
      newRentFavorites.delete(action.payload);
      return {
        ...state,
        rentFavorites: newRentFavorites
      };
    }

    case actionTypes.TOGGLE_FAVORITE: {
      const { propertyId, propertyType } = action.payload;
      if (propertyType === 'pg') {
        const pgFavorites = new Set(state.pgFavorites);
        if (pgFavorites.has(propertyId)) {
          pgFavorites.delete(propertyId);
        } else {
          pgFavorites.add(propertyId);
        }
        return {
          ...state,
          pgFavorites
        };
      } else if (propertyType === 'rent') {
        const rentFavorites = new Set(state.rentFavorites);
        if (rentFavorites.has(propertyId)) {
          rentFavorites.delete(propertyId);
        } else {
          rentFavorites.add(propertyId);
        }
        return {
          ...state,
          rentFavorites
        };
      }
      return state;
    }

    case actionTypes.ADD_TO_COMPARE: {
      if (state.compareList.length >= 3) {
        return state; // Max 3 items for comparison
      }
      const isAlreadyInCompare = state.compareList.some(item => item.id === action.payload.id);
      if (isAlreadyInCompare) {
        return state;
      }
      return {
        ...state,
        compareList: [...state.compareList, action.payload]
      };
    }

    case actionTypes.REMOVE_FROM_COMPARE:
      return {
        ...state,
        compareList: state.compareList.filter(item => item.id !== action.payload)
      };

    case actionTypes.CLEAR_COMPARE:
      return {
        ...state,
        compareList: []
      };

    case actionTypes.ADD_TO_RECENTLY_VIEWED: {
      const filteredRecent = state.recentlyViewed.filter(item => item.id !== action.payload.id);
      return {
        ...state,
        recentlyViewed: [action.payload, ...filteredRecent].slice(0, 10) // Keep last 10
      };
    }

    case actionTypes.SAVE_SEARCH: {
      const existingSearch = state.savedSearches.find(search => 
        JSON.stringify(search.filters) === JSON.stringify(action.payload.filters)
      );
      if (existingSearch) {
        return state;
      }
      return {
        ...state,
        savedSearches: [action.payload, ...state.savedSearches].slice(0, 5) // Keep last 5
      };
    }

    case actionTypes.REMOVE_SAVED_SEARCH:
      return {
        ...state,
        savedSearches: state.savedSearches.filter((_, index) => index !== action.payload)
      };

    case actionTypes.LOAD_FROM_STORAGE:
      return {
        ...state,
        ...action.payload,
        pgFavorites: new Set(action.payload.pgFavorites || []),
        rentFavorites: new Set(action.payload.rentFavorites || []),
        allProperties: action.payload.allProperties || []
      };

    case actionTypes.SET_ALL_PROPERTIES:
      return {
        ...state,
        allProperties: action.payload
      };

    case actionTypes.INITIALIZE:
      return {
        ...state,
        isInitialized: true
      };

    default:
      return state;
  }
};

export const WishlistProvider = ({ children }) => {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedData = localStorage.getItem('siliguri-rentals-wishlist');
      if (savedData) {
        const parsed = JSON.parse(savedData);
        dispatch({ 
          type: actionTypes.LOAD_FROM_STORAGE, 
          payload: {
            pgFavorites: parsed.pgFavorites || [],
            rentFavorites: parsed.rentFavorites || [],
            compareList: parsed.compareList || [],
            recentlyViewed: parsed.recentlyViewed || [],
            savedSearches: parsed.savedSearches || [],
            allProperties: parsed.allProperties || []
          }
        });
      }
      // Mark as initialized whether data was loaded or not
      dispatch({ type: actionTypes.INITIALIZE });
    } catch (error) {
      console.error('Error loading wishlist from localStorage:', error);
      // Still mark as initialized even if there was an error
      dispatch({ type: actionTypes.INITIALIZE });
    }
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    try {
      const dataToSave = {
        pgFavorites: Array.from(state.pgFavorites),
        rentFavorites: Array.from(state.rentFavorites),
        compareList: state.compareList,
        recentlyViewed: state.recentlyViewed,
        savedSearches: state.savedSearches,
        allProperties: state.allProperties
      };
      localStorage.setItem('siliguri-rentals-wishlist', JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Error saving wishlist to localStorage:', error);
    }
  }, [state]);

  // Action creators
  const addToPgFavorites = (propertyId) => {
    dispatch({ type: actionTypes.ADD_TO_PG_FAVORITES, payload: propertyId });
  };

  const removeFromPgFavorites = (propertyId) => {
    dispatch({ type: actionTypes.REMOVE_FROM_PG_FAVORITES, payload: propertyId });
  };

  const addToRentFavorites = (propertyId) => {
    dispatch({ type: actionTypes.ADD_TO_RENT_FAVORITES, payload: propertyId });
  };

  const removeFromRentFavorites = (propertyId) => {
    dispatch({ type: actionTypes.REMOVE_FROM_RENT_FAVORITES, payload: propertyId });
  };

  const toggleFavorite = (propertyId, propertyType) => {
    dispatch({ type: actionTypes.TOGGLE_FAVORITE, payload: { propertyId, propertyType } });
  };

  const addToCompare = (property) => {
    if (state.compareList.length >= 3) {
      throw new Error('Maximum 3 properties can be compared at once');
    }
    dispatch({ type: actionTypes.ADD_TO_COMPARE, payload: property });
  };

  const removeFromCompare = (propertyId) => {
    dispatch({ type: actionTypes.REMOVE_FROM_COMPARE, payload: propertyId });
  };

  const clearCompare = () => {
    dispatch({ type: actionTypes.CLEAR_COMPARE });
  };

  const addToRecentlyViewed = (property) => {
    dispatch({ type: actionTypes.ADD_TO_RECENTLY_VIEWED, payload: property });
  };

  const saveSearch = (searchData) => {
    const searchToSave = {
      ...searchData,
      id: Date.now().toString(),
      savedAt: new Date().toISOString()
    };
    dispatch({ type: actionTypes.SAVE_SEARCH, payload: searchToSave });
  };

  const removeSavedSearch = (index) => {
    dispatch({ type: actionTypes.REMOVE_SAVED_SEARCH, payload: index });
  };

  const setAllProperties = useCallback((properties) => {
    dispatch({ type: actionTypes.SET_ALL_PROPERTIES, payload: properties });
  }, []);

  // Utility functions
  const isPgFavorite = (propertyId) => {
    return state.pgFavorites.has(propertyId);
  };

  const isRentFavorite = (propertyId) => {
    return state.rentFavorites.has(propertyId);
  };

  const isFavorite = (propertyId, propertyType) => {
    if (propertyType === 'pg') return state.pgFavorites.has(propertyId);
    if (propertyType === 'rent') return state.rentFavorites.has(propertyId);
    return false;
  };

  const isInCompare = (propertyId) => {
    return state.compareList.some(item => item.id === propertyId);
  };

  const canAddToCompare = () => {
    return state.compareList.length < 3;
  };

  const getPgFavoriteCount = () => {
    return state.pgFavorites.size;
  };

  const getRentFavoriteCount = () => {
    return state.rentFavorites.size;
  };

  const getTotalFavoriteCount = () => {
    return state.pgFavorites.size + state.rentFavorites.size;
  };

  const getCompareCount = () => {
    return state.compareList.length;
  };

  const value = {
    // State
    pgFavorites: state.pgFavorites,
    rentFavorites: state.rentFavorites,
    compareList: state.compareList,
    recentlyViewed: state.recentlyViewed,
    savedSearches: state.savedSearches,
    allProperties: state.allProperties,
    isInitialized: state.isInitialized,
    
    // Actions
    addToPgFavorites,
    removeFromPgFavorites,
    addToRentFavorites,
    removeFromRentFavorites,
    toggleFavorite,
    addToCompare,
    removeFromCompare,
    clearCompare,
    addToRecentlyViewed,
    saveSearch,
    removeSavedSearch,
    setAllProperties,
    
    // Utilities
    isPgFavorite,
    isRentFavorite,
    isFavorite,
    isInCompare,
    canAddToCompare,
    getPgFavoriteCount,
    getRentFavoriteCount,
    getTotalFavoriteCount,
    getCompareCount
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};