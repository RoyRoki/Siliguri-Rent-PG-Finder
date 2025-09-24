#!/usr/bin/env node

/**
 * Cleanup Duplicate PG Properties
 * This script helps identify and clean up duplicate entries in the database
 */

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, doc, deleteDoc, query, orderBy } = require('firebase/firestore');

// Load environment variables
require('dotenv').config();

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

async function cleanupDuplicates() {
  console.log('🧹 Starting duplicate cleanup...\n');

  try {
    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    
    // Get all PG properties
    const pgsRef = collection(db, 'pgs');
    const q = query(pgsRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    const allPGs = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    console.log(`📊 Found ${allPGs.length} total PG properties`);
    
    // Find duplicates
    const seen = new Map();
    const duplicates = [];
    const unique = [];
    
    allPGs.forEach(pg => {
      if (seen.has(pg.id)) {
        duplicates.push(pg);
      } else {
        seen.set(pg.id, pg);
        unique.push(pg);
      }
    });
    
    console.log(`✅ Found ${unique.length} unique properties`);
    console.log(`⚠️  Found ${duplicates.length} duplicate properties`);
    
    if (duplicates.length > 0) {
      console.log('\n📋 Duplicate entries:');
      duplicates.forEach((pg, index) => {
        console.log(`${index + 1}. ${pg.id} - ${pg.title}`);
      });
      
      console.log('\n🔧 To clean up duplicates:');
      console.log('1. Go to Firebase Console');
      console.log('2. Navigate to Firestore Database');
      console.log('3. Go to "pgs" collection');
      console.log('4. Delete the duplicate entries listed above');
      console.log('5. Keep only the first occurrence of each ID');
      
      console.log('\n⚠️  WARNING: This will permanently delete duplicate entries!');
      console.log('Make sure to backup your data before proceeding.');
    } else {
      console.log('✅ No duplicates found! Database is clean.');
    }
    
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  }
}

// Run the cleanup
cleanupDuplicates();
