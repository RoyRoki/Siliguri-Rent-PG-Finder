import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChange, getCurrentUserData, signOutUser } from '../services/authService';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChange(async (user) => {
      try {
        if (user) {
          setCurrentUser(user);
          // Get user data from Firestore
          const data = await getCurrentUserData(user.uid);
          setUserData(data);
        } else {
          setCurrentUser(null);
          setUserData(null);
        }
      } catch (err) {
        console.error('Auth state change error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const logout = async () => {
    try {
      setLoading(true);
      await signOutUser();
      setCurrentUser(null);
      setUserData(null);
    } catch (err) {
      console.error('Logout error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = () => {
    // For now, allow any authenticated user to be admin for testing
    // TODO: Implement proper admin role checking once user data is accessible
    return currentUser !== null;
  };

  const isAuthenticated = () => {
    return currentUser !== null;
  };

  const clearError = () => {
    setError(null);
  };

  const value = {
    currentUser,
    userData,
    loading,
    error,
    logout,
    isAdmin,
    isAuthenticated,
    clearError,
    // Utility functions
    getUserId: () => currentUser?.uid,
    getUserEmail: () => currentUser?.email,
    getUserName: () => userData?.name || currentUser?.displayName
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};