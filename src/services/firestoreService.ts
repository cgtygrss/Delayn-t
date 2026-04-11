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
  Timestamp,
  increment,
  orderBy,
  limit
} from 'firebase/firestore';
import { getDb, initializeFirebase, getAuthInstance } from '../config/firebase';
import { Goal, StreakData, Achievement, UserProfile, DailyCheckIn, OnboardingProfile } from './storage';

// Collection names in Firestore
const COLLECTIONS = {
  USERS: 'users',
  GOALS: 'goals',
  ACHIEVEMENTS: 'achievements',
  STREAKS: 'streaks',
  CHECKINS: 'checkins',
  CONTENT: 'content',
  GOAL_STATS: 'goal_popularity',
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

      // Strip undefined values that Firestore rejects
      const cleanGoals = JSON.parse(JSON.stringify(goals));

      await setDoc(userGoalsRef, {
        goals: cleanGoals,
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
        // Keep searchable profile fields at top level for friends/search screens.
        displayName: profile.name,
        avatarEmoji: profile.avatarEmoji,
        level: profile.level,
        photoUrl: profile.photoUrl || null,
        bannerUrl: profile.bannerUrl || null,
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
        if (data.profile) {
          return data.profile || null;
        }

        // Backward compatibility for older documents with top-level profile fields only.
        if (data.displayName || data.avatarEmoji || data.photoUrl || data.bannerUrl) {
          return {
            name: data.displayName || 'Achiever',
            level: data.level || 1,
            xp: 0,
            totalGoalsCompleted: 0,
            totalGoalsCreated: 0,
            joinedAt: new Date().toISOString(),
            avatarEmoji: data.avatarEmoji || '🪄',
            photoUrl: data.photoUrl || undefined,
            bannerUrl: data.bannerUrl || undefined,
          } as UserProfile;
        }

        return null;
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
        // Mirror searchable fields at top level for consistent reads.
        displayName: data.profile.name,
        avatarEmoji: data.profile.avatarEmoji,
        level: data.profile.level,
        photoUrl: data.profile.photoUrl || null,
        bannerUrl: data.profile.bannerUrl || null,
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

  // ==========================================
  // 🌟 DYNAMIC CONTENT & STATS
  // ==========================================

  /**
   * Increment the selection count for a goal template
   */
  async incrementGoalSelection(templateId: string): Promise<void> {
    try {
      const db = getDb();
      const statsRef = doc(db, COLLECTIONS.GOAL_STATS, templateId);

      await setDoc(statsRef, {
        count: increment(1),
        lastSelectedAt: serverTimestamp(),
      }, { merge: true });

      console.log(`📈 Popularity updated for: ${templateId}`);
    } catch (error) {
      console.error('Error incrementing goal selection:', error);
    }
  },

  /**
   * Fetch the most popular goal IDs
   */
  async getPopularGoals(limitCount: number = 10): Promise<string[]> {
    try {
      const db = getDb();
      const statsRef = collection(db, COLLECTIONS.GOAL_STATS);
      const q = query(statsRef, orderBy('count', 'desc'), limit(limitCount));
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => doc.id);
    } catch (error) {
      console.error('Error fetching popular goals:', error);
      return [];
    }
  },

  async saveOnboardingProfile(profile: OnboardingProfile): Promise<void> {
    try {
      const userId = getUserId();
      if (userId === 'guest_user') return;
      const db = getDb();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      await updateDoc(userRef, { onboardingProfile: profile });
    } catch (error) {
      console.error('Error saving onboarding profile to Firestore:', error);
    }
  },

  /**
   * Fetch dynamic quotes from database
   */
  async fetchDynamicQuotes(): Promise<Array<{ text: string; author: string }>> {
    try {
      const db = getDb();
      const contentRef = doc(db, COLLECTIONS.CONTENT, 'quotes');
      const snapshot = await getDoc(contentRef);

      if (snapshot.exists()) {
        const data = snapshot.data();
        return data.items || [];
      }
      return [];
    } catch (error) {
      console.error('Error fetching dynamic quotes:', error);
      return [];
    }
  },
};

export async function deleteUserData(uid: string): Promise<void> {
  try {
    const db = getDb();
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    console.error('Error deleting user data:', error);
  }
}

export default FirestoreService;
