import { createAdminUser } from '../services/authService';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

// Utility function to create the first admin user
export const createFirstAdmin = async () => {
  try {
    const adminData = {
      name: 'Admin User',
      email: 'admin@siligurirents.com',
      password: 'admin123',
      phone: '9876543210'
    };

    const admin = await createAdminUser(
      adminData.email,
      adminData.password,
      {
        name: adminData.name,
        phone: adminData.phone
      }
    );

    console.log('Admin user created successfully:', admin);
    return admin;
  } catch (error) {
    console.error('Error creating admin user:', error);
    throw error;
  }
};

// Utility function to set admin role for a Google user
export const setAdminRoleForGoogleUser = async (userEmail) => {
  try {
    // Note: This is a helper function for demonstration
    // In practice, you would need the user's UID from Firebase Console
    console.log(`
      To set admin role for Google user ${userEmail}:
      
      1. Go to Firebase Console > Authentication > Users
      2. Find the user with email: ${userEmail}
      3. Copy the User UID
      4. Go to Firestore Database > users collection
      5. Find the document with that UID
      6. Edit the document and change 'role' field from 'user' to 'admin'
      
      Or use Firebase Admin SDK programmatically (server-side only)
    `);
  } catch (error) {
    console.error('Error setting admin role:', error);
    throw error;
  }
};

// Helper function to update user role (requires user UID)
export const updateUserRole = async (uid, role) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      role: role,
      updatedAt: new Date()
    });
    console.log(`User ${uid} role updated to: ${role}`);
    return true;
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
};

// Development helper - only use in dev mode
export const setupDevEnvironment = async () => {
  if (import.meta.env.DEV) {
    try {
      // You can uncomment this line to create admin user programmatically
      // await createFirstAdmin();
      console.log('Development environment ready');
    } catch (error) {
      console.warn('Dev setup warning:', error.message);
    }
  }
};