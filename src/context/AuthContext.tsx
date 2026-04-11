/**
 * Authentication Context
 *
 * Manages user authentication state across the entire app.
 * - Tracks if user is logged in
 * - Provides login, signup, logout functions
 * - Stores user info (email, name, etc.)
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithCredential,
  deleteUser,
} from 'firebase/auth';
import { doc, deleteDoc, getFirestore } from 'firebase/firestore';
import { getAuthInstance, initializeFirebase } from '../config/firebase';
import { getFunctions, httpsCallable } from 'firebase/functions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageService } from '../services/storage';
import { saveUserProfile } from '../services/friendsService';

// Types
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  dataVersion: number; // Increments when user data changes, screens should reload
  // Email/Password
  signUp: (email: string, password: string, displayName: string) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logOut: () => Promise<void>;
  deleteAccount: () => Promise<{ success: boolean; error?: string }>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  // Google Sign-In
  signInWithGoogle: (idToken: string) => Promise<{ success: boolean; error?: string }>;
  // Skip auth (use locally)
  continueAsGuest: () => Promise<void>;
  isGuest: boolean;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Guest mode key
const GUEST_MODE_KEY = '@delaynt_guest_mode';
const LAST_LOGIN_KEY = '@delaynt_last_login';
const SESSION_EXPIRY_DAYS = 20; // Session expires after 20 days of inactivity

/**
 * Auth Provider Component
 * Wrap your app with this to enable authentication
 */
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const [dataVersion, setDataVersion] = useState(0); // Used to trigger screen refreshes

  // Initialize Firebase and listen for auth changes
  useEffect(() => {
    initializeFirebase();
    const auth = getAuthInstance();

    // Check if session is expired (more than 20 days since last activity)
    const checkSessionExpiry = async (): Promise<boolean> => {
      try {
        const lastLogin = await AsyncStorage.getItem(LAST_LOGIN_KEY);
        if (lastLogin) {
          const lastLoginDate = new Date(lastLogin);
          const now = new Date();
          const diffTime = Math.abs(now.getTime() - lastLoginDate.getTime());
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays >= SESSION_EXPIRY_DAYS) {
            console.log(`Session expired: ${diffDays} days since last login`);
            // Force logout - session expired
            await signOut(auth);
            await AsyncStorage.removeItem(GUEST_MODE_KEY);
            await AsyncStorage.removeItem(LAST_LOGIN_KEY);
            return true; // Session expired
          }
        }
        return false; // Session still valid
      } catch (error) {
        console.error('Error checking session expiry:', error);
        return false;
      }
    };

    // Update last activity timestamp (call this on each app open)
    const updateLastActivity = async () => {
      try {
        await AsyncStorage.setItem(LAST_LOGIN_KEY, new Date().toISOString());
      } catch (error) {
        console.error('Error updating last activity:', error);
      }
    };

    // Check if using guest mode
    const checkGuestMode = async () => {
      const guestMode = await AsyncStorage.getItem(GUEST_MODE_KEY);
      if (guestMode === 'true') {
        // Update activity for guest users too
        await updateLastActivity();
        setIsGuest(true);
        setIsLoading(false);
        return true;
      }
      return false;
    };

    // Main initialization
    const initialize = async () => {
      // Check if session expired first
      const sessionExpired = await checkSessionExpiry();
      if (sessionExpired) {
        setIsLoading(false);
        return;
      }

      const isGuestMode = await checkGuestMode();
      if (!isGuestMode) {
        // Listen for auth state changes
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          setUser(firebaseUser);
          
          // Update last activity when user is logged in
          if (firebaseUser) {
            await updateLastActivity();
            // Ensure user profile exists in Firestore for friend search
            await saveUserProfile();
          }
          
          setIsLoading(false);
        });

        return unsubscribe;
      }
    };

    initialize();
  }, []);

  /**
   * Sign up with email and password
   * For NEW users - reset all local data and start fresh
   */
  const signUp = async (email: string, password: string, displayName: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const auth = getAuthInstance();
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update display name in Firebase
      if (result.user) {
        await updateProfile(result.user, { displayName });
      }
      
      // 🆕 NEW USER: Reset ALL local data and create fresh profile
      await StorageService.resetAll();
      
      // Create fresh profile with the new user's name
      const freshProfile = {
        name: displayName,
        level: 1,
        xp: 0,
        totalGoalsCompleted: 0,
        totalGoalsCreated: 0,
        joinedAt: new Date().toISOString(),
        avatarEmoji: '🪄',
      };
      await StorageService.saveProfile(freshProfile);
      
      // Clear guest mode
      await AsyncStorage.removeItem(GUEST_MODE_KEY);
      setIsGuest(false);
      
      // � Save login timestamp for session expiry tracking
      await AsyncStorage.setItem(LAST_LOGIN_KEY, new Date().toISOString());
      
      // �🔄 Trigger screen refresh
      setDataVersion(v => v + 1);
      
      return { success: true };
    } catch (error: any) {
      console.error('Sign up error:', error);
      return { success: false, error: getErrorMessage(error.code) };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Sign in with email and password
   * For EXISTING users - load their data from Firebase
   */
  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const auth = getAuthInstance();
      const result = await signInWithEmailAndPassword(auth, email, password);
      
      // 🔄 EXISTING USER: Clear local data and load from cloud
      await StorageService.resetAll();
      
      // Try to load user's data from Firebase
      const loadedFromCloud = await StorageService.loadFromCloud();
      
      // If no cloud data, create fresh profile with Firebase display name
      if (!loadedFromCloud && result.user?.displayName) {
        const freshProfile = {
          name: result.user.displayName,
          level: 1,
          xp: 0,
          totalGoalsCompleted: 0,
          totalGoalsCreated: 0,
          joinedAt: new Date().toISOString(),
          avatarEmoji: '🪄',
        };
        await StorageService.saveProfile(freshProfile);
      }
      
      // Clear guest mode
      await AsyncStorage.removeItem(GUEST_MODE_KEY);
      setIsGuest(false);
      
      // � Save login timestamp for session expiry tracking
      await AsyncStorage.setItem(LAST_LOGIN_KEY, new Date().toISOString());
      
      // �🔄 Trigger screen refresh
      setDataVersion(v => v + 1);
      
      return { success: true };
    } catch (error: any) {
      console.error('Sign in error:', error);
      return { success: false, error: getErrorMessage(error.code) };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Sign in with Google
   * Note: You need to get the idToken from expo-auth-session or similar
   */
  const signInWithGoogle = async (idToken: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const auth = getAuthInstance();
      const credential = GoogleAuthProvider.credential(idToken);
      const result = await signInWithCredential(auth, credential);
      
      // 🔄 Check if this is an existing user or new user
      await StorageService.resetAll();
      
      // Try to load user's data from Firebase
      const loadedFromCloud = await StorageService.loadFromCloud();
      
      // If no cloud data, create fresh profile with Google display name
      if (!loadedFromCloud && result.user?.displayName) {
        const freshProfile = {
          name: result.user.displayName,
          level: 1,
          xp: 0,
          totalGoalsCompleted: 0,
          totalGoalsCreated: 0,
          joinedAt: new Date().toISOString(),
          avatarEmoji: '🪄',
        };
        await StorageService.saveProfile(freshProfile);
      }
      
      // Clear guest mode
      await AsyncStorage.removeItem(GUEST_MODE_KEY);
      setIsGuest(false);
      
      // 📅 Save login timestamp for session expiry tracking
      await AsyncStorage.setItem(LAST_LOGIN_KEY, new Date().toISOString());
      
      // 👤 Save user profile to Firestore for friend search
      await saveUserProfile();
      
      // 🔄 Trigger screen refresh
      setDataVersion(v => v + 1);
      
      return { success: true };
    } catch (error: any) {
      console.error('Google sign in error:', error);
      return { success: false, error: getErrorMessage(error.code) };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Log out - Clear all local data so next user starts fresh
   */
  const logOut = async (): Promise<void> => {
    try {
      const auth = getAuthInstance();
      await signOut(auth);
      
      // 🧹 Clear ALL local data when logging out
      await StorageService.resetAll();
      
      await AsyncStorage.removeItem(GUEST_MODE_KEY);
      await AsyncStorage.removeItem(LAST_LOGIN_KEY);
      setIsGuest(false);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  /**
   * Delete account — tries cloud function first (no re-auth needed),
   * falls back to client-side deletion if function not deployed.
   */
  const deleteAccount = async (): Promise<{ success: boolean; error?: string }> => {
    const auth = getAuthInstance();
    const currentUser = auth.currentUser;
    if (!currentUser) {
      return { success: false, error: 'No user signed in.' };
    }

    const clearLocal = async () => {
      await StorageService.resetAll();
      await AsyncStorage.removeItem(GUEST_MODE_KEY);
      await AsyncStorage.removeItem(LAST_LOGIN_KEY);
      setIsGuest(false);
      setUser(null);
    };

    // Try cloud function first (bypasses Firestore rules + re-auth)
    try {
      const { app } = initializeFirebase();
      const fns = getFunctions(app);
      const callable = httpsCallable(fns, 'deleteAccount');
      await callable({});
      await clearLocal();
      await signOut(auth).catch(() => {});
      return { success: true };
    } catch (fnError: any) {
      // If function not found (not deployed yet), fall back to client-side
      if (fnError?.code !== 'functions/not-found') {
        console.error('Delete account cloud function error:', fnError);
        return { success: false, error: fnError.message || 'Failed to delete account.' };
      }
    }

    // Client-side fallback: delete Firestore doc + Firebase Auth user
    try {
      const { app } = initializeFirebase();
      const db = getFirestore(app);
      await deleteDoc(doc(db, 'users', currentUser.uid)).catch(() => {});
      await deleteUser(currentUser);
      await clearLocal();
      return { success: true };
    } catch (error: any) {
      console.error('Delete account error:', error);
      if (error.code === 'auth/requires-recent-login') {
        // Sign out so user has to log back in, then they can delete
        await signOut(auth).catch(() => {});
        await clearLocal();
        return {
          success: false,
          error: 'For security, please log back in and try again.',
        };
      }
      return { success: false, error: error.message || 'Failed to delete account.' };
    }
  };

  /**
   * Reset password
   */
  const resetPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const auth = getAuthInstance();
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error: any) {
      console.error('Password reset error:', error);
      return { success: false, error: getErrorMessage(error.code) };
    }
  };

  /**
   * Continue as guest (use app without account)
   */
  const continueAsGuest = async (): Promise<void> => {
    await AsyncStorage.setItem(GUEST_MODE_KEY, 'true');
    await AsyncStorage.setItem(LAST_LOGIN_KEY, new Date().toISOString());
    setIsGuest(true);
    setIsLoading(false);
    setDataVersion(v => v + 1); // Trigger screen refresh
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user || isGuest,
    dataVersion,
    signUp,
    signIn,
    logOut,
    deleteAccount,
    resetPassword,
    signInWithGoogle,
    continueAsGuest,
    isGuest,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook to use auth context
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * Convert Firebase error codes to user-friendly messages
 */
const getErrorMessage = (errorCode: string): string => {
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return 'This email is already registered. Try signing in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is not enabled.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 6 characters.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/user-not-found':
      return 'No account found with this email.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/invalid-credential':
      return 'Invalid email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Check your internet connection.';
    default:
      return 'An error occurred. Please try again.';
  }
};

export default AuthContext;
