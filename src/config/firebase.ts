/**
 * Firebase Configuration
 * 
 * 🔥 WHAT IS FIREBASE?
 * Firebase is Google's backend-as-a-service (BaaS) platform.
 * Instead of building your own server, Firebase provides:
 * - Database (Firestore) - stores your data in the cloud
 * - Authentication - user login/signup
 * - Storage - store files/images
 * - And more!
 * 
 * 📱 WHY USE IT?
 * - Your data syncs across ALL your devices
 * - Data is backed up (won't lose if phone breaks)
 * - Can add user accounts later
 * - Free tier is generous (50k reads/day, 20k writes/day)
 */

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  Firestore,
  initializeFirestore,
  memoryLocalCache
} from 'firebase/firestore';
import {
  getAuth,
  Auth,
  initializeAuth,
  Persistence
} from 'firebase/auth';
import * as firebaseAuthReactNative from '@firebase/auth';
import {
  getStorage,
  FirebaseStorage
} from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const getReactNativePersistenceCompat = (): Persistence => {
  const factory = (firebaseAuthReactNative as {
    getReactNativePersistence?: (storage: typeof AsyncStorage) => Persistence;
  }).getReactNativePersistence;

  if (!factory) {
    throw new Error('Firebase Auth React Native persistence is unavailable in this build.');
  }

  return factory(AsyncStorage);
};

// Get Firebase config from environment variables (via app.config.js)
const extra = Constants.expoConfig?.extra;

const resolveStorageBucket = (): string | undefined => {
  const projectId = extra?.firebaseProjectId?.trim();
  const configuredBucket = extra?.firebaseStorageBucket?.trim();

  if (!configuredBucket && projectId) {
    // Firebase now commonly uses the <projectId>.firebasestorage.app bucket format.
    return `${projectId}.firebasestorage.app`;
  }

  if (
    configuredBucket &&
    projectId &&
    configuredBucket === `${projectId}.appspot.com`
  ) {
    // Normalize legacy bucket format to avoid 404s on newer Firebase projects.
    return `${projectId}.firebasestorage.app`;
  }

  return configuredBucket;
};

const resolvedStorageBucket = resolveStorageBucket();

// Your web app's Firebase configuration
// Values are loaded from .env file via app.config.js
const firebaseConfig = {
  apiKey: extra?.firebaseApiKey,
  authDomain: extra?.firebaseAuthDomain,
  projectId: extra?.firebaseProjectId,
  storageBucket: resolvedStorageBucket,
  messagingSenderId: extra?.firebaseMessagingSenderId,
  appId: extra?.firebaseAppId,
  measurementId: extra?.firebaseMeasurementId
};


/**
 * 📋 HOW TO GET YOUR FIREBASE CONFIG:
 * 
 * 1. Go to https://console.firebase.google.com/
 * 2. Click "Create a project" (or "Add project")
 * 3. Name it "Delaynt" (or any name you like)
 * 4. Disable Google Analytics (optional, not needed)
 * 5. Click "Create project"
 * 6. Once created, click the web icon </> to add a web app
 * 7. Register app name as "Delaynt"
 * 8. Copy the firebaseConfig object and paste above
 * 9. In left sidebar, click "Build" → "Firestore Database"
 * 10. Click "Create database"
 * 11. Choose "Start in test mode" (for development)
 * 12. Select your region (closest to you)
 * 13. Click "Done"
 * 
 * ✅ That's it! Your Firebase is ready.
 */

// Initialize Firebase (only once)
let app: FirebaseApp;
let db: Firestore;
let auth: Auth;
let storage: FirebaseStorage;

export const initializeFirebase = (): { app: FirebaseApp; db: Firestore; auth: Auth } => {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);

    // Initialize Firestore with memory cache (React Native compatible)
    // Note: Data won't persist offline, but syncs when online
    db = initializeFirestore(app, {
      localCache: memoryLocalCache()
    });

    // Initialize Auth with persistence (stays logged in)
    auth = initializeAuth(app, {
      persistence: getReactNativePersistenceCompat()
    });

    // Initialize Storage with explicit bucket when available.
    storage = resolvedStorageBucket
      ? getStorage(app, `gs://${resolvedStorageBucket}`)
      : getStorage(app);

    if (!extra?.firebaseStorageBucket && resolvedStorageBucket) {
      console.warn(
        `⚠️ FIREBASE_STORAGE_BUCKET is missing. Falling back to ${resolvedStorageBucket}.`
      );
    }

    console.log('🔥 Firebase initialized successfully!');
  } else {
    app = getApps()[0];
    db = getFirestore(app);
    auth = getAuth(app);
    storage = resolvedStorageBucket
      ? getStorage(app, `gs://${resolvedStorageBucket}`)
      : getStorage(app);
  }

  return { app, db, auth };
};

// Get Firestore instance
export const getDb = (): Firestore => {
  if (!db) {
    initializeFirebase();
  }
  return db;
};

// Get Auth instance
export const getAuthInstance = (): Auth => {
  if (!auth) {
    initializeFirebase();
  }
  return auth;
};

// Get Storage instance
export const getStorageInstance = (): FirebaseStorage => {
  if (!storage) {
    initializeFirebase();
  }
  return storage;
};

export const getConfiguredStorageBucket = (): string | undefined => resolvedStorageBucket;

// Export for use in other files
export { app, db, auth, storage };
