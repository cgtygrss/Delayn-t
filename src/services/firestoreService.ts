/**
 * Firestore Service - Cloud Data Sync
 * 
 * 🔥 WHAT THIS FILE DOES:
 * This service syncs your local data to Firebase Firestore (cloud database).
 * 
 * 📊 HOW IT WORKS:
 * 1. You use the app normally (data saves locally first)
 * 2. When online, data syncs to Firebase automatically
 * 3. On another device, you can load from Firebase
 * 
 * 💡 BENEFITS:
 * - Access your goals from any device
 * - Backup data in the cloud
 * - Never lose your progress
 */

import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { getDb, initializeFirebase, getAuthInstance } from '../config/firebase';
import { Goal, StreakData, Achievement, UserProfile, DailyCheckIn } from './storage';

// Collection names in Firestore
const COLLECTIONS = {
  USERS: 'users',
  GOALS: 'goals',
  ACHIEVEMENTS: 'achievements',
  STREAKS: 'streaks',
  CHECKINS: 'checkins',
};

/**
 * Get current user ID
 * Uses Firebase Auth user ID if logged in, otherwise 'guest_user'
 */
const getUserId = (): string => {
  try {
    const auth = getAuthInstance();
    if (auth.currentUser) {
      return auth.currentUser.uid;
    }
  } catch (error) {
    console.log('Auth not initialized yet');
  }
  return 'guest_user';
};

/**
 * 🔥 Firestore Service
 * Handles all cloud database operations
 */
export const FirestoreService = {
  /**
   * Initialize Firebase connection
   * Call this once when app starts
   */
  initialize(): void {
    try {
      initializeFirebase();
      console.log('✅ Firestore ready!');
    } catch (error) {
      console.error('❌ Firestore init failed:', error);
    }
  },

  // ==========================================
  // 📋 GOALS
  // ==========================================

  /**
   * Save all goals to Firestore
   */
  async syncGoals(goals: Goal[]): Promise<void> {
    try {
      const auth = getAuthInstance();
      if (!auth.currentUser) {
        console.log('User not authenticated, skipping goals sync');
        return;
      }
      const db = getDb();
      const userId = getUserId();
      const userGoalsRef = doc(db, COLLECTIONS.USERS, userId);
      
      await setDoc(userGoalsRef, {
        goals: goals,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      
      console.log('☁️ Goals synced to cloud!');
    } catch (error) {
      console.error('Error syncing goals:', error);
    }
  },

  /**
   * Load goals from Firestore
   */
  async loadGoals(): Promise<Goal[] | null> {
    try {
      const db = getDb();
      const userId = getUserId();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      const snapshot = await getDoc(userRef);
      
      if (snapshot.exists()) {
        const data = snapshot.data();
        console.log('☁️ Goals loaded from cloud!');
        return data.goals || [];
      }
      return null;
    } catch (error) {
      console.error('Error loading goals from Firestore:', error);
      return null;
    }
  },

  // ==========================================
  // 🔥 STREAKS
  // ==========================================

  /**
   * Save streak data to Firestore
   */
  async syncStreakData(streak: StreakData): Promise<void> {
    try {
      const auth = getAuthInstance();
      if (!auth.currentUser) {
        console.log('User not authenticated, skipping streak sync');
        return;
      }
      const db = getDb();
      const userId = getUserId();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      
      await setDoc(userRef, {
        streak: streak,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      
      console.log('☁️ Streak synced to cloud!');
    } catch (error) {
      console.error('Error syncing streak:', error);
    }
  },

  /**
   * Load streak data from Firestore
   */
  async loadStreakData(): Promise<StreakData | null> {
    try {
      const db = getDb();
      const userId = getUserId();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      const snapshot = await getDoc(userRef);
      
      if (snapshot.exists()) {
        const data = snapshot.data();
        return data.streak || null;
      }
      return null;
    } catch (error) {
      console.error('Error loading streak from Firestore:', error);
      return null;
    }
  },

  // ==========================================
  // 🏆 ACHIEVEMENTS
  // ==========================================

  /**
   * Save achievements to Firestore
   */
  async syncAchievements(achievements: Achievement[]): Promise<void> {
    try {
      const auth = getAuthInstance();
      if (!auth.currentUser) {
        console.log('User not authenticated, skipping achievements sync');
        return;
      }
      const db = getDb();
      const userId = getUserId();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      
      await setDoc(userRef, {
        achievements: achievements,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      
      console.log('☁️ Achievements synced to cloud!');
    } catch (error) {
      console.error('Error syncing achievements:', error);
    }
  },

  /**
   * Load achievements from Firestore
   */
  async loadAchievements(): Promise<Achievement[] | null> {
    try {
      const db = getDb();
      const userId = getUserId();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      const snapshot = await getDoc(userRef);
      
      if (snapshot.exists()) {
        const data = snapshot.data();
        return data.achievements || null;
      }
      return null;
    } catch (error) {
      console.error('Error loading achievements from Firestore:', error);
      return null;
    }
  },

  // ==========================================
  // 👤 USER PROFILE
  // ==========================================

  /**
   * Save user profile to Firestore
   */
  async syncProfile(profile: UserProfile): Promise<void> {
    try {
      const auth = getAuthInstance();
      if (!auth.currentUser) {
        console.log('User not authenticated, skipping profile sync');
        return;
      }
      const db = getDb();
      const userId = getUserId();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      
      await setDoc(userRef, {
        profile: profile,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      
      console.log('☁️ Profile synced to cloud!');
    } catch (error) {
      console.error('Error syncing profile:', error);
    }
  },

  /**
   * Load user profile from Firestore
   */
  async loadProfile(): Promise<UserProfile | null> {
    try {
      const db = getDb();
      const userId = getUserId();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      const snapshot = await getDoc(userRef);
      
      if (snapshot.exists()) {
        const data = snapshot.data();
        return data.profile || null;
      }
      return null;
    } catch (error) {
      console.error('Error loading profile from Firestore:', error);
      return null;
    }
  },

  // ==========================================
  // 🔄 FULL SYNC
  // ==========================================

  /**
   * Sync ALL local data to Firestore
   * Call this periodically or when app goes to background
   */
  async syncAllData(data: {
    goals: Goal[];
    streak: StreakData;
    achievements: Achievement[];
    profile: UserProfile;
  }): Promise<void> {
    try {
      const auth = getAuthInstance();
      if (!auth.currentUser) {
        console.log('User not authenticated, skipping full data sync');
        return;
      }
      const db = getDb();
      const userId = getUserId();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      
      await setDoc(userRef, {
        goals: data.goals,
        streak: data.streak,
        achievements: data.achievements,
        profile: data.profile,
        updatedAt: serverTimestamp(),
        lastSyncedAt: new Date().toISOString(),
      }, { merge: true });
      
      console.log('☁️ All data synced to cloud!');
    } catch (error) {
      console.error('Error syncing all data:', error);
    }
  },

  /**
   * Load ALL data from Firestore
   * Call this when app starts to get latest cloud data
   */
  async loadAllData(): Promise<{
    goals: Goal[] | null;
    streak: StreakData | null;
    achievements: Achievement[] | null;
    profile: UserProfile | null;
  } | null> {
    try {
      const db = getDb();
      const userId = getUserId();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      const snapshot = await getDoc(userRef);
      
      if (snapshot.exists()) {
        const data = snapshot.data();
        console.log('☁️ All data loaded from cloud!');
        return {
          goals: data.goals || null,
          streak: data.streak || null,
          achievements: data.achievements || null,
          profile: data.profile || null,
        };
      }
      return null;
    } catch (error) {
      console.error('Error loading all data from Firestore:', error);
      return null;
    }
  },
};

export default FirestoreService;
