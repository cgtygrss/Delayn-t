/**
 * Delayn't - Storage Service
 * Handles all data persistence using AsyncStorage + Firebase Cloud Sync
 * 
 * 🔄 HOW SYNC WORKS:
 * 1. Data is ALWAYS saved locally first (AsyncStorage) - fast & works offline
 * 2. Data is THEN synced to cloud (Firebase) - backup & cross-device sync
 * 3. On app start, we can load from cloud if newer data exists
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirestoreService } from './firestoreService';

// Cloud sync enabled flag - Firebase is configured!
export const CLOUD_SYNC_ENABLED = true; // ✅ Cloud sync is ON!

// Free user limits
export const FREE_SURPRISE_ME_LIMIT = 5;
export const PREMIUM_SURPRISE_ME_LIMIT = 20;
export const FREE_ACTIVE_GOALS_LIMIT = 3;

// Storage Keys
const KEYS = {
  GOALS: '@delaynnt_goals',
  STREAKS: '@delaynnt_streaks',
  ACHIEVEMENTS: '@delaynnt_achievements',
  USER_PROFILE: '@delaynnt_user_profile', 
  ONBOARDING_COMPLETE: '@delaynnt_onboarding',
  DAILY_CHECKINS: '@delaynnt_checkins',
  NOTIFICATIONS_ENABLED: '@delaynnt_notifications_enabled',
  SURPRISE_ME_USES: '@delaynnt_surprise_me_uses',
  SURPRISE_ME_LAST_RESET: '@delaynnt_surprise_me_last_reset',
  ADDED_DISCOVER_ITEMS: '@delaynnt_added_discover_items',
  ONBOARDING_PROFILE: '@delayn_onboarding_profile',
};

const getTodayStorageKey = (): string => {
  const today = new Date();
  const y = today.getFullYear();
  const m = `${today.getMonth() + 1}`.padStart(2, '0');
  const d = `${today.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Types
export interface Goal {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  progress: number;
  isCompleted: boolean;
  createdAt: string;
  completedAt?: string;
  milestones: Milestone[];
  lastProgressUpdate: string; // ISO date string of last +10% button press
  templateId?: string; // ID of the template this goal was created from
  aiPlan?: AIGoalPlan;
}

// Helper function to calculate days delayed since last progress update
export const calculateDaysDelayed = (lastProgressUpdate: string | undefined): number => {
  if (!lastProgressUpdate) return 0;
  const last = new Date(lastProgressUpdate);
  if (isNaN(last.getTime())) return 0;
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - last.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export interface Milestone {
  id: string;
  title: string;
  isCompleted: boolean;
  completedAt?: string;
}

export interface PlanRecommendation {
  name: string;
  description: string;
  meta?: string;
  emoji?: string;
}

export interface PlanTask {
  title: string;
  emoji?: string;
  description: string;
  recommendations?: PlanRecommendation[];
  tips?: string[];
}

export interface AIGoalPlan {
  summary?: string;
  estimatedBudget?: string;
  bestTimeToGo?: string;
  tasks: PlanTask[];
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastCheckIn: string | null;
  totalCheckIns: number;
  weeklyCheckIns: boolean[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  unlockedAt: string | null;
  requirement: number;
  type: 'goals_completed' | 'streak' | 'check_ins' | 'milestones' | 'special';
}

export interface UserProfile {
  name: string;
  level: number;
  xp: number;
  totalGoalsCompleted: number;
  totalGoalsCreated: number;
  joinedAt: string;
  avatarEmoji: string;
  photoUrl?: string;
  bannerUrl?: string;
}

export interface DailyCheckIn {
  date: string;
  goalsWorkedOn: string[];
  mood: 'great' | 'good' | 'okay' | 'struggling';
  note?: string;
}

export interface OnboardingProfile {
  displayName: string;
  focusArea?: string;
  blocker?: string;
  dailyTime?: string;
  motivationStyle?: string;
  delayedDream?: string;
  completedAt?: string;
}

// Default Data
const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_goal', title: 'First Step', description: 'Create your first goal', emoji: '🎯', unlockedAt: null, requirement: 1, type: 'goals_completed' },
  { id: 'goal_crusher', title: 'Goal Crusher', description: 'Complete 5 goals', emoji: '💪', unlockedAt: null, requirement: 5, type: 'goals_completed' },
  { id: 'unstoppable', title: 'Unstoppable', description: 'Complete 10 goals', emoji: '🪄', unlockedAt: null, requirement: 10, type: 'goals_completed' },
  { id: 'legend', title: 'Living Legend', description: 'Complete 25 goals', emoji: '👑', unlockedAt: null, requirement: 25, type: 'goals_completed' },
  { id: 'streak_3', title: 'Getting Started', description: '3 day streak', emoji: '🔥', unlockedAt: null, requirement: 3, type: 'streak' },
  { id: 'streak_7', title: 'Week Warrior', description: '7 day streak', emoji: '⚡', unlockedAt: null, requirement: 7, type: 'streak' },
  { id: 'streak_14', title: 'Fortnight Fighter', description: '14 day streak', emoji: '🌟', unlockedAt: null, requirement: 14, type: 'streak' },
  { id: 'streak_30', title: 'Monthly Master', description: '30 day streak', emoji: '🏆', unlockedAt: null, requirement: 30, type: 'streak' },
  { id: 'streak_100', title: 'Century Champion', description: '100 day streak', emoji: '💎', unlockedAt: null, requirement: 100, type: 'streak' },
  { id: 'checkin_10', title: 'Consistent', description: '10 total check-ins', emoji: '📅', unlockedAt: null, requirement: 10, type: 'check_ins' },
  { id: 'checkin_50', title: 'Dedicated', description: '50 total check-ins', emoji: '📊', unlockedAt: null, requirement: 50, type: 'check_ins' },
  { id: 'milestone_10', title: 'Milestone Hunter', description: 'Complete 10 milestones', emoji: '🎖️', unlockedAt: null, requirement: 10, type: 'milestones' },
  { id: 'early_bird', title: 'Early Bird', description: 'Check in before 8 AM', emoji: '🌅', unlockedAt: null, requirement: 1, type: 'special' },
  { id: 'night_owl', title: 'Night Owl', description: 'Check in after 10 PM', emoji: '🦉', unlockedAt: null, requirement: 1, type: 'special' },
];

const DEFAULT_STREAK: StreakData = {
  currentStreak: 0,
  longestStreak: 0,
  lastCheckIn: null,
  totalCheckIns: 0,
  weeklyCheckIns: [false, false, false, false, false, false, false],
};

const DEFAULT_PROFILE: UserProfile = {
  name: 'Achiever',
  level: 1,
  xp: 0,
  totalGoalsCompleted: 0,
  totalGoalsCreated: 0,
  joinedAt: new Date().toISOString(),
  avatarEmoji: '🪄',
};

let goalMutationLock: Promise<void> = Promise.resolve();

async function withGoalMutationLock<T>(operation: () => Promise<T>): Promise<T> {
  const previousLock = goalMutationLock;
  let releaseCurrentLock: () => void = () => {};
  goalMutationLock = new Promise<void>(resolve => {
    releaseCurrentLock = resolve;
  });

  await previousLock;

  try {
    return await operation();
  } finally {
    releaseCurrentLock();
  }
}

// Storage Functions
export const StorageService = {
  async getActiveGoalsCount(): Promise<number> {
    const goals = await this.getGoals();
    return goals.filter(g => !g.isCompleted).length;
  },

  async canAddGoal(isPremium: boolean): Promise<{ allowed: boolean; remaining: number }> {
    if (isPremium) {
      return { allowed: true, remaining: -1 };
    }

    const activeCount = await this.getActiveGoalsCount();
    const remaining = FREE_ACTIVE_GOALS_LIMIT - activeCount;
    return { allowed: remaining > 0, remaining: Math.max(0, remaining) };
  },

  // Goals
  async getGoals(): Promise<Goal[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.GOALS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting goals:', error);
      return [];
    }
  },

  async saveGoals(goals: Goal[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
      // ☁️ Sync to cloud if enabled
      if (CLOUD_SYNC_ENABLED) {
        FirestoreService.syncGoals(goals);
      }
    } catch (error) {
      console.error('Error saving goals:', error);
    }
  },

  async addGoal(goal: Goal, isPremium: boolean): Promise<void> {
    await withGoalMutationLock(async () => {
      const canAdd = await this.canAddGoal(isPremium);
      if (!canAdd.allowed) {
        throw new Error(`FREE_ACTIVE_GOAL_LIMIT:${FREE_ACTIVE_GOALS_LIMIT}`);
      }

      const goals = await this.getGoals();
      goals.push(goal);
      await this.saveGoals(goals);

      // Update profile
      const profile = await this.getProfile();
      profile.totalGoalsCreated += 1;
      profile.xp += 10;
      await this.saveProfile(profile);
    });
  },

  async updateGoal(updatedGoal: Goal): Promise<void> {
    const goals = await this.getGoals();
    const index = goals.findIndex(g => g.id === updatedGoal.id);
    if (index !== -1) {
      goals[index] = updatedGoal;
      await this.saveGoals(goals);
    }
  },

  async deleteGoal(goalId: string): Promise<void> {
    const goals = await this.getGoals();
    const filtered = goals.filter(g => g.id !== goalId);
    await this.saveGoals(filtered);
  },

  async createRandomGoal(
    providedTemplate: { id?: string; title: string; description: string; category: string; priority: 'high' | 'medium' | 'low'; subtasks: string[]; aiPlan?: AIGoalPlan } | undefined,
    isPremium: boolean
  ): Promise<Goal> {
    // Use provided template or generate random one
    let template;
    if (providedTemplate) {
      template = providedTemplate;
    } else {
      const { getRandomGoal } = await import('../data/randomGoals');
      template = getRandomGoal();
    }

    // 📈 Increment goal selection popularity in global stats
    if (template.id && CLOUD_SYNC_ENABLED) {
      FirestoreService.incrementGoalSelection(template.id);
    }

    const now = new Date().toISOString();
    // Use plan task titles as milestones when a detailed plan is available
    const planData = providedTemplate?.aiPlan;
    const milestoneSource: string[] = planData?.tasks.length
      ? planData.tasks.map((t: PlanTask) => t.title)
      : template.subtasks;

    const newGoal: Goal = {
      id: Date.now().toString(),
      templateId: template.id,
      title: template.title,
      description: template.description,
      category: template.category,
      priority: template.priority,
      progress: 0,
      isCompleted: false,
      createdAt: now,
      lastProgressUpdate: now,
      milestones: milestoneSource.map((subtask: string, index: number) => ({
        id: `${Date.now()}-${index}`,
        title: subtask,
        isCompleted: false,
      })),
      aiPlan: planData,
    };

    await this.addGoal(newGoal, isPremium);
    return newGoal;
  },

  async completeGoal(goalId: string): Promise<Achievement | null> {
    const goals = await this.getGoals();
    const goal = goals.find(g => g.id === goalId);
    if (goal) {
      goal.isCompleted = true;
      goal.completedAt = new Date().toISOString();
      goal.progress = 100;
      await this.saveGoals(goals);

      // Update profile
      const profile = await this.getProfile();
      profile.totalGoalsCompleted += 1;
      profile.xp += 50;

      // Level up check (every 100 XP)
      const newLevel = Math.floor(profile.xp / 100) + 1;
      if (newLevel > profile.level) {
        profile.level = newLevel;
      }
      await this.saveProfile(profile);

      // Check for achievements
      return await this.checkGoalAchievements(profile.totalGoalsCompleted);
    }
    return null;
  },

  // Streaks
  async getStreakData(): Promise<StreakData> {
    try {
      const data = await AsyncStorage.getItem(KEYS.STREAKS);
      if (!data) {
        return DEFAULT_STREAK;
      }

      const parsed = JSON.parse(data) as StreakData;

      // Guard against legacy/inconsistent local data that starts at 1 before any check-in.
      if (parsed.lastCheckIn === null && parsed.totalCheckIns === 0 && parsed.currentStreak !== 0) {
        parsed.currentStreak = 0;
      }

      return parsed;
    } catch (error) {
      console.error('Error getting streak data:', error);
      return DEFAULT_STREAK;
    }
  },

  async saveStreakData(streak: StreakData): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.STREAKS, JSON.stringify(streak));
      // ☁️ Sync to cloud if enabled
      if (CLOUD_SYNC_ENABLED) {
        FirestoreService.syncStreakData(streak);
      }
    } catch (error) {
      console.error('Error saving streak data:', error);
    }
  },

  async checkIn(): Promise<{ streak: StreakData; newAchievement: Achievement | null }> {
    const streak = await this.getStreakData();

    // Use local date (not UTC) to avoid timezone issues
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const dayOfWeek = now.getDay();

    // Check if already checked in today
    if (streak.lastCheckIn === today) {
      return { streak, newAchievement: null };
    }

    // Calculate yesterday's date in local time
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

    console.log('Streak check - Today:', today, 'Yesterday:', yesterdayStr, 'Last check-in:', streak.lastCheckIn);

    if (streak.lastCheckIn === yesterdayStr) {
      // Streak continues!
      streak.currentStreak += 1;
      console.log('Streak continues! New streak:', streak.currentStreak);
    } else if (streak.lastCheckIn === null) {
      // First check-in
      streak.currentStreak = 1;
      console.log('First check-in, streak = 1');
    } else {
      // Check if the gap is more than 1 day
      const lastCheckInDate = new Date(streak.lastCheckIn);
      const daysDiff = Math.floor((now.getTime() - lastCheckInDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysDiff <= 1) {
        // Same day or consecutive day (edge case with timezone)
        streak.currentStreak += 1;
        console.log('Edge case - streak continues, new streak:', streak.currentStreak);
      } else {
        // Streak broken, start fresh
        streak.currentStreak = 1;
        console.log('Streak broken after', daysDiff, 'days, resetting to 1');
      }
    }

    // Update longest streak
    if (streak.currentStreak > streak.longestStreak) {
      streak.longestStreak = streak.currentStreak;
    }

    // Update weekly check-ins
    streak.weeklyCheckIns[dayOfWeek] = true;

    streak.lastCheckIn = today;
    streak.totalCheckIns += 1;

    await this.saveStreakData(streak);

    // Update profile XP
    const profile = await this.getProfile();
    profile.xp += 5;
    await this.saveProfile(profile);

    // Check for achievements
    const newAchievement = await this.checkStreakAchievements(streak);

    return { streak, newAchievement };
  },

  // Achievements
  async getAchievements(): Promise<Achievement[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ACHIEVEMENTS);
      return data ? JSON.parse(data) : DEFAULT_ACHIEVEMENTS;
    } catch (error) {
      console.error('Error getting achievements:', error);
      return DEFAULT_ACHIEVEMENTS;
    }
  },

  async saveAchievements(achievements: Achievement[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.ACHIEVEMENTS, JSON.stringify(achievements));
      // ☁️ Sync to cloud if enabled
      if (CLOUD_SYNC_ENABLED) {
        FirestoreService.syncAchievements(achievements);
      }
    } catch (error) {
      console.error('Error saving achievements:', error);
    }
  },

  async unlockAchievement(achievementId: string): Promise<Achievement | null> {
    const achievements = await this.getAchievements();
    const achievement = achievements.find(a => a.id === achievementId);
    if (achievement && !achievement.unlockedAt) {
      achievement.unlockedAt = new Date().toISOString();
      await this.saveAchievements(achievements);

      // Bonus XP for achievement
      const profile = await this.getProfile();
      profile.xp += 25;
      await this.saveProfile(profile);

      return achievement;
    }
    return null;
  },

  async checkGoalAchievements(totalCompleted: number): Promise<Achievement | null> {
    const achievements = await this.getAchievements();
    const goalAchievements = achievements.filter(a => a.type === 'goals_completed' && !a.unlockedAt);

    for (const achievement of goalAchievements) {
      if (totalCompleted >= achievement.requirement) {
        return await this.unlockAchievement(achievement.id);
      }
    }
    return null;
  },

  async checkStreakAchievements(streak: StreakData): Promise<Achievement | null> {
    const achievements = await this.getAchievements();

    // Check streak achievements
    const streakAchievements = achievements.filter(a => a.type === 'streak' && !a.unlockedAt);
    for (const achievement of streakAchievements) {
      if (streak.currentStreak >= achievement.requirement) {
        return await this.unlockAchievement(achievement.id);
      }
    }

    // Check check-in achievements
    const checkinAchievements = achievements.filter(a => a.type === 'check_ins' && !a.unlockedAt);
    for (const achievement of checkinAchievements) {
      if (streak.totalCheckIns >= achievement.requirement) {
        return await this.unlockAchievement(achievement.id);
      }
    }

    // Check time-based achievements
    const hour = new Date().getHours();
    if (hour < 8) {
      await this.unlockAchievement('early_bird');
    } else if (hour >= 22) {
      await this.unlockAchievement('night_owl');
    }

    return null;
  },

  // Profile
  async getProfile(): Promise<UserProfile> {
    try {
      const data = await AsyncStorage.getItem(KEYS.USER_PROFILE);
      return data ? JSON.parse(data) : DEFAULT_PROFILE;
    } catch (error) {
      console.error('Error getting profile:', error);
      return DEFAULT_PROFILE;
    }
  },

  async saveProfile(profile: UserProfile): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
      // ☁️ Sync to cloud if enabled
      if (CLOUD_SYNC_ENABLED) {
        await FirestoreService.syncProfile(profile);
      }
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  },

  async updateProfileName(name: string): Promise<void> {
    const profile = await this.getProfile();
    profile.name = name;
    await this.saveProfile(profile);
  },

  async updateProfileAvatar(emoji: string): Promise<void> {
    const profile = await this.getProfile();
    profile.avatarEmoji = emoji;
    await this.saveProfile(profile);
  },

  async updateProfilePhoto(url: string): Promise<void> {
    const profile = await this.getProfile();
    profile.photoUrl = url;
    await this.saveProfile(profile);
  },

  async updateProfileBanner(url: string): Promise<void> {
    const profile = await this.getProfile();
    profile.bannerUrl = url;
    await this.saveProfile(profile);
  },

  // Onboarding
  async isOnboardingComplete(): Promise<boolean> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
      if (data !== 'true') return false;
      // Old onboarding users who haven't done Dela chat should see it
      const profile = await AsyncStorage.getItem(KEYS.ONBOARDING_PROFILE);
      if (!profile) return false;
      const parsed = JSON.parse(profile);
      return !!parsed.completedAt;
    } catch (error) {
      return false;
    }
  },

  async completeOnboarding(): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, 'true');
    } catch (error) {
      console.error('Error saving onboarding status:', error);
    }
  },

  async saveOnboardingProfile(profile: Partial<OnboardingProfile>): Promise<void> {
    try {
      const existing = await this.getOnboardingProfile();
      const merged = { ...existing, ...profile };
      await AsyncStorage.setItem(KEYS.ONBOARDING_PROFILE, JSON.stringify(merged));
    } catch (error) {
      console.error('Error saving onboarding profile:', error);
    }
  },

  async getOnboardingProfile(): Promise<OnboardingProfile | null> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ONBOARDING_PROFILE);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting onboarding profile:', error);
      return null;
    }
  },

  // Daily Check-ins
  async getDailyCheckIns(): Promise<DailyCheckIn[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.DAILY_CHECKINS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  },

  async addDailyCheckIn(checkIn: DailyCheckIn): Promise<void> {
    const checkIns = await this.getDailyCheckIns();
    checkIns.push(checkIn);
    await AsyncStorage.setItem(KEYS.DAILY_CHECKINS, JSON.stringify(checkIns));
  },

  // Stats helpers
  async getStats() {
    const goals = await this.getGoals();
    const streak = await this.getStreakData();
    const profile = await this.getProfile();
    const achievements = await this.getAchievements();

    const completedGoals = goals.filter(g => g.isCompleted);
    const activeGoals = goals.filter(g => !g.isCompleted);
    const unlockedAchievements = achievements.filter(a => a.unlockedAt);

    const totalDaysDelayed = activeGoals.reduce((sum, g) => sum + calculateDaysDelayed(g.lastProgressUpdate), 0);
    const avgProgress = activeGoals.length > 0
      ? Math.round(activeGoals.reduce((sum, g) => sum + g.progress, 0) / activeGoals.length)
      : 0;

    return {
      totalGoals: goals.length,
      completedGoals: completedGoals.length,
      activeGoals: activeGoals.length,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      totalCheckIns: streak.totalCheckIns,
      level: profile.level,
      xp: profile.xp,
      xpToNextLevel: 100 - (profile.xp % 100),
      unlockedAchievements: unlockedAchievements.length,
      totalAchievements: achievements.length,
      totalDaysDelayed,
      avgProgress,
    };
  },

  // Reset all data (for testing)
  async resetAll(): Promise<void> {
    await AsyncStorage.multiRemove([
      KEYS.GOALS,
      KEYS.STREAKS,
      KEYS.ACHIEVEMENTS,
      KEYS.USER_PROFILE,
      KEYS.ONBOARDING_COMPLETE,
      KEYS.ONBOARDING_PROFILE,
      KEYS.DAILY_CHECKINS,
    ]);
  },

  // ==========================================
  // ☁️ CLOUD SYNC FUNCTIONS
  // ==========================================

  /**
   * Initialize Firebase and optionally sync from cloud
   * Call this once when app starts
   */
  async initializeCloudSync(): Promise<void> {
    if (!CLOUD_SYNC_ENABLED) {
      console.log('☁️ Cloud sync is disabled. Enable it in storage.ts');
      return;
    }

    try {
      FirestoreService.initialize();
      console.log('☁️ Cloud sync initialized!');
    } catch (error) {
      console.error('Error initializing cloud sync:', error);
    }
  },

  /**
   * Load all data from cloud and merge with local
   * Use this to restore data on a new device
   */
  async loadFromCloud(): Promise<boolean> {
    if (!CLOUD_SYNC_ENABLED) {
      console.log('☁️ Cloud sync is disabled');
      return false;
    }

    try {
      const cloudData = await FirestoreService.loadAllData();

      if (cloudData) {
        // Save cloud data to local storage
        if (cloudData.goals) {
          await AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(cloudData.goals));
        }
        if (cloudData.streak) {
          await AsyncStorage.setItem(KEYS.STREAKS, JSON.stringify(cloudData.streak));
        }
        if (cloudData.achievements) {
          await AsyncStorage.setItem(KEYS.ACHIEVEMENTS, JSON.stringify(cloudData.achievements));
        }
        if (cloudData.profile) {
          await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(cloudData.profile));
        }
        // Restore onboarding completion so existing users don't see Dela again
        if (cloudData.onboardingProfile?.completedAt) {
          await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, 'true');
          await AsyncStorage.setItem(KEYS.ONBOARDING_PROFILE, JSON.stringify(cloudData.onboardingProfile));
        }

        console.log('☁️ Data restored from cloud!');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error loading from cloud:', error);
      return false;
    }
  },

  /**
   * Force sync all local data to cloud
   * Use this for manual backup
   */
  async syncToCloud(): Promise<boolean> {
    if (!CLOUD_SYNC_ENABLED) {
      console.log('☁️ Cloud sync is disabled');
      return false;
    }

    try {
      const goals = await this.getGoals();
      const streak = await this.getStreakData();
      const achievements = await this.getAchievements();
      const profile = await this.getProfile();

      await FirestoreService.syncAllData({
        goals,
        streak,
        achievements,
        profile,
      });

      console.log('☁️ All data synced to cloud!');
      return true;
    } catch (error) {
      console.error('Error syncing to cloud:', error);
      return false;
    }
  },

  // Notification Settings
  async getNotificationsEnabled(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(KEYS.NOTIFICATIONS_ENABLED);
      // Default to null (not yet asked) if not set
      return value === 'true';
    } catch (error) {
      console.error('Error getting notification setting:', error);
      return false;
    }
  },

  async setNotificationsEnabled(enabled: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.NOTIFICATIONS_ENABLED, enabled ? 'true' : 'false');
    } catch (error) {
      console.error('Error saving notification setting:', error);
    }
  },

  async hasAskedForNotifications(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(KEYS.NOTIFICATIONS_ENABLED);
      return value !== null; // Returns true if we've ever set a value
    } catch (error) {
      console.error('Error checking notification prompt status:', error);
      return false;
    }
  },

  // Surprise Me! Usage Tracking
  async ensureSurpriseMeDailyReset(): Promise<void> {
    try {
      const todayKey = getTodayStorageKey();
      const lastReset = await AsyncStorage.getItem(KEYS.SURPRISE_ME_LAST_RESET);

      if (lastReset !== todayKey) {
        await AsyncStorage.multiSet([
          [KEYS.SURPRISE_ME_USES, '0'],
          [KEYS.SURPRISE_ME_LAST_RESET, todayKey],
        ]);
      }
    } catch (error) {
      console.error('Error resetting daily surprise me uses:', error);
    }
  },

  async getSurpriseMeUses(): Promise<number> {
    try {
      await this.ensureSurpriseMeDailyReset();
      const value = await AsyncStorage.getItem(KEYS.SURPRISE_ME_USES);
      return value ? parseInt(value, 10) : 0;
    } catch (error) {
      console.error('Error getting surprise me uses:', error);
      return 0;
    }
  },

  async incrementSurpriseMeUses(): Promise<number> {
    try {
      await this.ensureSurpriseMeDailyReset();
      const current = await this.getSurpriseMeUses();
      const newCount = current + 1;
      await AsyncStorage.setItem(KEYS.SURPRISE_ME_USES, newCount.toString());
      return newCount;
    } catch (error) {
      console.error('Error incrementing surprise me uses:', error);
      return 0;
    }
  },

  async canUseSurpriseMe(isPremium: boolean): Promise<{ allowed: boolean; remaining: number }> {
    const uses = await this.getSurpriseMeUses();
    const dailyLimit = isPremium ? PREMIUM_SURPRISE_ME_LIMIT : FREE_SURPRISE_ME_LIMIT;
    const remaining = dailyLimit - uses;
    return { allowed: remaining > 0, remaining: Math.max(0, remaining) };
  },

  // Discover Items Tracking - track items user has added as goals
  async getAddedDiscoverItems(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ADDED_DISCOVER_ITEMS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting added discover items:', error);
      return [];
    }
  },

  async addDiscoverItem(itemId: string): Promise<void> {
    try {
      const items = await this.getAddedDiscoverItems();
      if (!items.includes(itemId)) {
        items.push(itemId);
        await AsyncStorage.setItem(KEYS.ADDED_DISCOVER_ITEMS, JSON.stringify(items));
      }
    } catch (error) {
      console.error('Error adding discover item:', error);
    }
  },
};

export default StorageService;
