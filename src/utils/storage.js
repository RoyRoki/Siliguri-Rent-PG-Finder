// Client-Side Storage Utilities
// This handles saving and retrieving user credentials and preferences

const STORAGE_KEYS = {
  ADMIN_USER: 'admin_user_data',
  USER_PREFERENCES: 'user_preferences',
  SESSION_DATA: 'session_data',
  LAST_LOGIN: 'last_login_time',
  REMEMBER_ME: 'remember_me'
};

// Save admin user data to localStorage
export const saveAdminUserData = (userData) => {
  try {
    const adminData = {
      uid: userData.uid,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      photoURL: userData.photoURL,
      lastLogin: new Date().toISOString(),
      isAdmin: userData.role === 'admin'
    };
    
    localStorage.setItem(STORAGE_KEYS.ADMIN_USER, JSON.stringify(adminData));
    console.log('💾 [STORAGE] Admin user data saved to localStorage:', adminData);
    return true;
  } catch (error) {
    console.error('❌ [STORAGE] Error saving admin user data:', error);
    return false;
  }
};

// Get admin user data from localStorage
export const getAdminUserData = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ADMIN_USER);
    if (data) {
      const adminData = JSON.parse(data);
      console.log('💾 [STORAGE] Admin user data retrieved from localStorage:', adminData);
      return adminData;
    }
    return null;
  } catch (error) {
    console.error('❌ [STORAGE] Error retrieving admin user data:', error);
    return null;
  }
};

// Save user preferences
export const saveUserPreferences = (preferences) => {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences));
    console.log('💾 [STORAGE] User preferences saved:', preferences);
    return true;
  } catch (error) {
    console.error('❌ [STORAGE] Error saving user preferences:', error);
    return false;
  }
};

// Get user preferences
export const getUserPreferences = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('❌ [STORAGE] Error retrieving user preferences:', error);
    return null;
  }
};

// Save session data
export const saveSessionData = (sessionData) => {
  try {
    const data = {
      ...sessionData,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.SESSION_DATA, JSON.stringify(data));
    console.log('💾 [STORAGE] Session data saved:', data);
    return true;
  } catch (error) {
    console.error('❌ [STORAGE] Error saving session data:', error);
    return false;
  }
};

// Get session data
export const getSessionData = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SESSION_DATA);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('❌ [STORAGE] Error retrieving session data:', error);
    return null;
  }
};

// Save last login time
export const saveLastLogin = () => {
  try {
    const loginTime = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.LAST_LOGIN, loginTime);
    console.log('💾 [STORAGE] Last login time saved:', loginTime);
    return true;
  } catch (error) {
    console.error('❌ [STORAGE] Error saving last login time:', error);
    return false;
  }
};

// Get last login time
export const getLastLogin = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.LAST_LOGIN);
  } catch (error) {
    console.error('❌ [STORAGE] Error retrieving last login time:', error);
    return null;
  }
};

// Check if user should be remembered
export const setRememberMe = (remember) => {
  try {
    localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, remember.toString());
    console.log('💾 [STORAGE] Remember me set to:', remember);
    return true;
  } catch (error) {
    console.error('❌ [STORAGE] Error setting remember me:', error);
    return false;
  }
};

// Get remember me setting
export const getRememberMe = () => {
  try {
    const remember = localStorage.getItem(STORAGE_KEYS.REMEMBER_ME);
    return remember === 'true';
  } catch (error) {
    console.error('❌ [STORAGE] Error retrieving remember me setting:', error);
    return false;
  }
};

// Clear all stored data
export const clearAllStorage = () => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    console.log('🗑️ [STORAGE] All stored data cleared');
    return true;
  } catch (error) {
    console.error('❌ [STORAGE] Error clearing storage:', error);
    return false;
  }
};

// Check if admin user is stored locally
export const isAdminStoredLocally = () => {
  const adminData = getAdminUserData();
  return adminData && adminData.isAdmin;
};

// Get stored admin info for quick access
export const getStoredAdminInfo = () => {
  const adminData = getAdminUserData();
  if (adminData && adminData.isAdmin) {
    return {
      name: adminData.name,
      email: adminData.email,
      lastLogin: adminData.lastLogin,
      photoURL: adminData.photoURL
    };
  }
  return null;
};
