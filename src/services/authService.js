import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { 
  doc,
  setDoc,
  getDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';

// User roles
export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user'
};

// Google OAuth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');

// Admin authentication with email/password
export const signInAdmin = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Check if user is admin
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const userData = userDoc.data();
    
    if (userData?.role !== USER_ROLES.ADMIN) {
      await signOut(auth);
      throw new Error('Unauthorized: Admin access required');
    }
    
    return { user, userData };
  } catch (error) {
    console.error('Admin sign in error:', error);
    throw error;
  }
};

// Admin authentication with Google OAuth (Popup method)
export const signInAdminWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Check if user exists in our database
    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);
    
    let userData = userDoc.data();
    
    if (!userData) {
      // Create user document if it doesn't exist
      // Note: You need to manually set admin role for the first time
      userData = {
        name: user.displayName,
        email: user.email,
        phone: '',
        role: USER_ROLES.USER, // Default role - change to ADMIN in Firebase console
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        provider: 'google',
        photoURL: user.photoURL
      };
      
      await setDoc(userDocRef, userData);
      console.warn('New Google user created. Please set admin role in Firebase console.');
    }
    
    // Check if user is admin
    if (userData.role !== USER_ROLES.ADMIN) {
      await signOut(auth);
      throw new Error('Unauthorized: Admin access required. Please contact administrator to set admin role for your Google account.');
    }
    
    return { user, userData };
  } catch (error) {
    console.error('Google admin sign in error:', error);
    if (error.code === 'auth/popup-closed-by-user') {
      throw new Error('Sign-in cancelled by user');
    } else if (error.code === 'auth/popup-blocked') {
      throw new Error('Popup blocked by browser. Please allow popups and try again.');
    }
    throw error;
  }
};

// Admin authentication with Google OAuth (Redirect method - more reliable)
export const signInAdminWithGoogleRedirect = async () => {
  try {
    await signInWithRedirect(auth, googleProvider);
  } catch (error) {
    console.error('Google redirect sign in error:', error);
    throw error;
  }
};

// Handle redirect result after Google sign-in
export const handleGoogleRedirectResult = async () => {
  try {
    console.log('🔍 [DEBUG] Starting Google redirect result handling...');
    const result = await getRedirectResult(auth);
    console.log('🔍 [DEBUG] Redirect result:', result);
    
    if (!result) {
      console.log('🔍 [DEBUG] No redirect result found');
      return null;
    }
    
    const user = result.user;
    console.log('🔍 [DEBUG] User from redirect:', {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL
    });
    
    // Check if user exists in our database
    const userDocRef = doc(db, 'users', user.uid);
    console.log('🔍 [DEBUG] Checking user document in Firestore...');
    const userDoc = await getDoc(userDocRef);
    console.log('🔍 [DEBUG] User document exists:', userDoc.exists());
    
    let userData = userDoc.data();
    console.log('🔍 [DEBUG] Current user data:', userData);
    
    if (!userData) {
      console.log('🔍 [DEBUG] Creating new user document...');
      // Create user document if it doesn't exist
      userData = {
        name: user.displayName,
        email: user.email,
        phone: '',
        role: USER_ROLES.USER, // Default role - change to ADMIN in Firebase console
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        provider: 'google',
        photoURL: user.photoURL
      };
      
      await setDoc(userDocRef, userData);
      console.warn('🔍 [DEBUG] New Google user created. Please set admin role in Firebase console.');
      console.log('🔍 [DEBUG] Created user data:', userData);
    }
    
    // Check if user is admin
    console.log('🔍 [DEBUG] Checking admin role...');
    console.log('🔍 [DEBUG] User role:', userData.role);
    console.log('🔍 [DEBUG] Required role:', USER_ROLES.ADMIN);
    console.log('🔍 [DEBUG] Is admin?', userData.role === USER_ROLES.ADMIN);
    
    if (userData.role !== USER_ROLES.ADMIN) {
      console.log('🔍 [DEBUG] User is not admin, signing out...');
      await signOut(auth);
      throw new Error('Unauthorized: Admin access required. Please contact administrator to set admin role for your Google account.');
    }
    
    console.log('🔍 [DEBUG] User is admin, returning user data');
    return { user, userData };
  } catch (error) {
    console.error('🔍 [DEBUG] Handle redirect result error:', error);
    throw error;
  }
};

// User registration
export const registerUser = async (email, password, userData) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update user profile
    await updateProfile(user, {
      displayName: userData.name
    });

    // Create user document in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      name: userData.name,
      email: email,
      phone: userData.phone || '',
      role: USER_ROLES.USER,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      preferences: {
        location: userData.preferredLocation || '',
        budgetRange: userData.budgetRange || { min: 0, max: 50000 },
        propertyType: userData.propertyType || 'both'
      }
    });

    return user;
  } catch (error) {
    console.error('User registration error:', error);
    throw error;
  }
};

// User sign in
export const signInUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error('User sign in error:', error);
    throw error;
  }
};

// Sign out
export const signOutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
};

// Password reset
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error('Password reset error:', error);
    throw error;
  }
};

// Auth state listener
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};

// Get current user data
export const getCurrentUserData = async (uid) => {
  try {
    console.log('🔍 [DEBUG] getCurrentUserData - fetching data for UID:', uid);
    const userDoc = await getDoc(doc(db, 'users', uid));
    console.log('🔍 [DEBUG] getCurrentUserData - document exists:', userDoc.exists());
    
    if (userDoc.exists()) {
      const data = userDoc.data();
      console.log('🔍 [DEBUG] getCurrentUserData - user data:', data);
      return data;
    } else {
      console.log('🔍 [DEBUG] getCurrentUserData - no document found');
      return null;
    }
  } catch (error) {
    console.error('🔍 [DEBUG] getCurrentUserData error:', error);
    // Return null if there's an error - don't default to admin
    return null;
  }
};

// Create admin user (for initial setup)
export const createAdminUser = async (email, password, adminData) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    await updateProfile(user, {
      displayName: adminData.name
    });

    await setDoc(doc(db, 'users', user.uid), {
      name: adminData.name,
      email: email,
      phone: adminData.phone || '',
      role: USER_ROLES.ADMIN,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    return user;
  } catch (error) {
    console.error('Admin creation error:', error);
    throw error;
  }
};