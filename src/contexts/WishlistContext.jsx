import React, { createContext, useContext, useReducer, useEffect } from 'react';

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
  favorites: new Set(),
  compareList: [],
  recentlyViewed: [],
  savedSearches: []
};

// Action types
const actionTypes = {
  ADD_TO_FAVORITES: 'ADD_TO_FAVORITES',
  REMOVE_FROM_FAVORITES: 'REMOVE_FROM_FAVORITES',
  TOGGLE_FAVORITE: 'TOGGLE_FAVORITE',
  ADD_TO_COMPARE: 'ADD_TO_COMPARE',
  REMOVE_FROM_COMPARE: 'REMOVE_FROM_COMPARE',
  CLEAR_COMPARE: 'CLEAR_COMPARE',
  ADD_TO_RECENTLY_VIEWED: 'ADD_TO_RECENTLY_VIEWED',
  SAVE_SEARCH: 'SAVE_SEARCH',
  REMOVE_SAVED_SEARCH: 'REMOVE_SAVED_SEARCH',
  LOAD_FROM_STORAGE: 'LOAD_FROM_STORAGE'
};

// Reducer
const wishlistReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.ADD_TO_FAVORITES:
      return {
        ...state,
        favorites: new Set([...state.favorites, action.payload])
      };

    case actionTypes.REMOVE_FROM_FAVORITES: {
      const newFavorites = new Set(state.favorites);
      newFavorites.delete(action.payload);
      return {
        ...state,
        favorites: newFavorites
      };
    }

    case actionTypes.TOGGLE_FAVORITE: {
      const favorites = new Set(state.favorites);
      if (favorites.has(action.payload)) {
        favorites.delete(action.payload);
      } else {
        favorites.add(action.payload);
      }
      return {
        ...state,
        favorites
      };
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
        favorites: new Set(action.payload.favorites || [])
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
            ...parsed,
            favorites: parsed.favorites || []
          }
        });
      }
    } catch (error) {
      console.error('Error loading wishlist from localStorage:', error);
    }
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    try {
      const dataToSave = {
        favorites: Array.from(state.favorites),
        compareList: state.compareList,
        recentlyViewed: state.recentlyViewed,
        savedSearches: state.savedSearches
      };
      localStorage.setItem('siliguri-rentals-wishlist', JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Error saving wishlist to localStorage:', error);
    }
  }, [state]);

  // Action creators
  const addToFavorites = (propertyId) => {
    dispatch({ type: actionTypes.ADD_TO_FAVORITES, payload: propertyId });
  };

  const removeFromFavorites = (propertyId) => {
    dispatch({ type: actionTypes.REMOVE_FROM_FAVORITES, payload: propertyId });
  };

  const toggleFavorite = (propertyId) => {
    dispatch({ type: actionTypes.TOGGLE_FAVORITE, payload: propertyId });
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

  // Utility functions
  const isFavorite = (propertyId) => {
    return state.favorites.has(propertyId);
  };

  const isInCompare = (propertyId) => {
    return state.compareList.some(item => item.id === propertyId);
  };

  const canAddToCompare = () => {
    return state.compareList.length < 3;
  };

  const getFavoriteCount = () => {
    return state.favorites.size;
  };

  const getCompareCount = () => {
    return state.compareList.length;
  };

  const value = {
    // State
    favorites: state.favorites,
    compareList: state.compareList,
    recentlyViewed: state.recentlyViewed,
    savedSearches: state.savedSearches,
    
    // Actions
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    addToCompare,
    removeFromCompare,
    clearCompare,
    addToRecentlyViewed,
    saveSearch,
    removeSavedSearch,
    
    // Utilities
    isFavorite,
    isInCompare,
    canAddToCompare,
    getFavoriteCount,
    getCompareCount
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};