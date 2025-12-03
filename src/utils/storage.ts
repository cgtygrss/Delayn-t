/**
 * Delayn't - Storage Utilities
 * 
 * AsyncStorage helpers for persisting data
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Goal } from '../components';

const STORAGE_KEYS = {
  GOALS: '@delaynt_goals',
  USER_STATS: '@delaynt_user_stats',
  STREAK: '@delaynt_streak',
  LAST_OPEN: '@delaynt_last_open',
  ACHIEVEMENTS: '@delaynt_achievements',
  SETTINGS: '@delaynt_settings',
};

export interface UserStats {
  totalGoals: number;
  completedGoals: number;
  currentStreak: number;
  longestStreak: number;
  totalDaysActive: number;
  lastActiveDate: string;
}

export interface Achievement {
  id: string;
  unlockedAt: Date;
}

export interface AppSettings {
  notificationsEnabled: boolean;
  reminderTime: string; // HH:MM format
  darkMode: boolean;
  hapticFeedback: boolean;
}

// Goals
export const saveGoals = async (goals: Goal[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  } catch (error) {
    console.error('Error saving goals:', error);
  }
};

export const loadGoals = async (): Promise<Goal[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.GOALS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading goals:', error);
    return [];
  }
};

// User Stats
export const saveUserStats = async (stats: UserStats): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_STATS, JSON.stringify(stats));
  } catch (error) {
    console.error('Error saving user stats:', error);
  }
};

export const loadUserStats = async (): Promise<UserStats | null> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_STATS);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading user stats:', error);
    return null;
  }
};

// Streak Management
export const updateStreak = async (): Promise<number> => {
  try {
    const lastOpen = await AsyncStorage.getItem(STORAGE_KEYS.LAST_OPEN);
    const today = new Date().toDateString();
    
    let currentStreak = 1;
    
    if (lastOpen) {
      const lastOpenDate = new Date(lastOpen);
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (lastOpenDate.toDateString() === yesterday.toDateString()) {
        // Continuing streak
        const savedStreak = await AsyncStorage.getItem(STORAGE_KEYS.STREAK);
        currentStreak = savedStreak ? parseInt(savedStreak) + 1 : 1;
      } else if (lastOpenDate.toDateString() !== today) {
        // Streak broken
        currentStreak = 1;
      } else {
        // Same day
        const savedStreak = await AsyncStorage.getItem(STORAGE_KEYS.STREAK);
        currentStreak = savedStreak ? parseInt(savedStreak) : 1;
      }
    }
    
    await AsyncStorage.setItem(STORAGE_KEYS.STREAK, currentStreak.toString());
    await AsyncStorage.setItem(STORAGE_KEYS.LAST_OPEN, today);
    
    return currentStreak;
  } catch (error) {
    console.error('Error updating streak:', error);
    return 1;
  }
};

// Achievements
export const saveAchievement = async (achievementId: string): Promise<void> => {
  try {
    const existing = await loadAchievements();
    if (!existing.find(a => a.id === achievementId)) {
      const newAchievement: Achievement = {
        id: achievementId,
        unlockedAt: new Date(),
      };
      await AsyncStorage.setItem(
        STORAGE_KEYS.ACHIEVEMENTS,
        JSON.stringify([...existing, newAchievement])
      );
    }
  } catch (error) {
    console.error('Error saving achievement:', error);
  }
};

export const loadAchievements = async (): Promise<Achievement[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading achievements:', error);
    return [];
  }
};

// Settings
export const saveSettings = async (settings: AppSettings): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
};

export const loadSettings = async (): Promise<AppSettings> => {
  const defaultSettings: AppSettings = {
    notificationsEnabled: true,
    reminderTime: '09:00',
    darkMode: false,
    hapticFeedback: true,
  };
  
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? { ...defaultSettings, ...JSON.parse(data) } : defaultSettings;
  } catch (error) {
    console.error('Error loading settings:', error);
    return defaultSettings;
  }
};

// Clear all data (for debugging/reset)
export const clearAllData = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};

export default {
  saveGoals,
  loadGoals,
  saveUserStats,
  loadUserStats,
  updateStreak,
  saveAchievement,
  loadAchievements,
  saveSettings,
  loadSettings,
  clearAllData,
};
