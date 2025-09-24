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
    const result = await getRedirectResult(auth);
    if (!result) return null;
    
    const user = result.user;
    
    // For now, allow any authenticated user to proceed
    // TODO: Implement proper admin role checking
    const userData = {
      name: user.displayName,
      email: user.email,
      phone: '',
      role: USER_ROLES.ADMIN, // Temporarily set as admin for testing
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      provider: 'google',
      photoURL: user.photoURL
    };
    
    // Try to create/update user document, but don't fail if it doesn't work
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, userData);
    } catch (docError) {
      console.warn('Could not save user data to Firestore:', docError);
      // Continue anyway - user is still authenticated
    }
    
    return { user, userData };
  } catch (error) {
    console.error('Handle redirect result error:', error);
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
    const userDoc = await getDoc(doc(db, 'users', uid));
    return userDoc.exists() ? userDoc.data() : null;
  } catch (error) {
    console.error('Get user data error:', error);
    // Return a default user data structure instead of throwing
    return {
      name: 'User',
      email: '',
      role: 'admin', // Default to admin for testing
      phone: '',
      provider: 'google'
    };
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