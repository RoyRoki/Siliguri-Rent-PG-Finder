import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChange, getCurrentUserData, signOutUser } from '../services/authService';
import { saveAdminUserData, getAdminUserData, saveLastLogin, clearAllStorage } from '../utils/storage';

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

  // Check for stored admin data on app startup
  useEffect(() => {
    const storedAdminData = getAdminUserData();
    if (storedAdminData && storedAdminData.isAdmin) {
      console.log('💾 [STORAGE] Found stored admin data:', storedAdminData);
      console.log('🔐 [PERSISTENCE] Admin user data found in localStorage');
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChange(async (user) => {
      try {
        if (user) {
          console.log('🔍 [DEBUG] Auth state changed: User logged in');
          console.log('🔐 [PERSISTENCE] User automatically logged in from saved credentials');
          console.log('🔍 [DEBUG] User details:', {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName
          });
          setCurrentUser(user);
          
          // Get user data from Firestore
          console.log('🔍 [DEBUG] Fetching user data from Firestore...');
          const data = await getCurrentUserData(user.uid);
          console.log('🔍 [DEBUG] User data from Firestore:', data);
          setUserData(data);
          
          // Save admin user data to localStorage for quick access
          if (data && data.role === 'admin') {
            const adminData = {
              uid: user.uid,
              email: user.email,
              name: data.name || user.displayName,
              role: data.role,
              photoURL: user.photoURL,
              isAdmin: true
            };
            saveAdminUserData(adminData);
            saveLastLogin();
            console.log('💾 [STORAGE] Admin user data saved to localStorage');
            console.log('🎉 [ADMIN] Admin user automatically logged in - no need to re-authenticate!');
          }
        } else {
          console.log('🔍 [DEBUG] Auth state changed: User logged out');
          console.log('🔐 [PERSISTENCE] No saved credentials found');
          setCurrentUser(null);
          setUserData(null);
        }
      } catch (err) {
        console.error('🔍 [DEBUG] Auth state change error:', err);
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
      
      // Clear all stored data from localStorage
      clearAllStorage();
      console.log('🗑️ [STORAGE] All stored data cleared on logout');
    } catch (err) {
      console.error('Logout error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = () => {
    // Check if user is authenticated and has admin role
    const isAuthenticated = currentUser !== null;
    const hasAdminRole = userData?.role === 'admin';
    const result = isAuthenticated && hasAdminRole;
    
    console.log('🔍 [DEBUG] isAdmin check:', {
      isAuthenticated,
      hasAdminRole,
      userRole: userData?.role,
      result
    });
    
    return result;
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