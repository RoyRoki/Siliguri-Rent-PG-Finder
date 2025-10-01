import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, initializeFirestore } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);

// Initialize Firestore with proper settings
let db;
try {
  // Try to initialize Firestore with the correct region
  db = initializeFirestore(app, {
    // Note: The region is automatically detected from the project
  });
  console.log('🔧 [FIREBASE] Firestore initialized successfully');
} catch (error) {
  console.warn('⚠️ [FIREBASE] Failed to initialize Firestore with settings, falling back to default:', error);
  db = getFirestore(app);
}

export { db };
export const storage = getStorage(app);

// Set persistence to local storage (ensures user stays logged in)
setPersistence(auth, browserLocalPersistence)
  .then(() => {
    console.log('🔐 Firebase Auth persistence set to local storage');
  })
  .catch((error) => {
    console.error('❌ Error setting Firebase Auth persistence:', error);
  });

// Connect to emulators in development
if (import.meta.env.DEV) {
  // Uncomment these lines to use Firebase emulators
  // connectAuthEmulator(auth, 'http://localhost:9099');
  // connectFirestoreEmulator(db, 'localhost', 8080);
  // connectStorageEmulator(storage, 'localhost', 9199);
}

export default app;