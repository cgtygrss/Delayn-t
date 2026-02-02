import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getDb, getAuthInstance } from '../config/firebase';

const USERS_COLLECTION = 'users';

/**
 * SubscriptionService
 * 
 * ⚠️ SECURITY NOTE: Premium status should ultimately be validated server-side
 * using Apple/Google receipt validation. This client-side flag is for UI purposes
 * only and should NOT be trusted for gating critical features.
 * 
 * For production, implement:
 * 1. Cloud Function to validate receipts with Apple/Google
 * 2. Store validated subscription status in Firestore with server timestamp
 * 3. Only allow Cloud Functions to write isPremium field (via security rules)
 */
export const SubscriptionService = {
  async checkPremiumStatus(uid?: string): Promise<boolean> {
    try {
      const auth = getAuthInstance();
      const userId = uid || (auth.currentUser ? auth.currentUser.uid : null);
      if (!userId) return false;
      const db = getDb();
      const userRef = doc(db, USERS_COLLECTION, userId);
      const snap = await getDoc(userRef);
      if (!snap.exists()) return false;
      const data = snap.data();
      // Only trust server-validated premium status
      return !!data.isPremium && !!data.premiumValidatedAt;
    } catch (error) {
      // Don't log error details that could leak info
      return false;
    }
  },

  /**
   * ⚠️ DEV ONLY: This method should be removed or disabled in production.
   * Premium status should only be set by server-side receipt validation.
   */
  async setPremiumStatus(isPremium: boolean): Promise<void> {
    // In production, this should call a Cloud Function that validates the receipt
    if (!__DEV__) {
      console.warn('setPremiumStatus should only be called in development');
      return;
    }
    
    try {
      const auth = getAuthInstance();
      if (!auth.currentUser) {
        throw new Error('Not authenticated');
      }
      const db = getDb();
      const userRef = doc(db, USERS_COLLECTION, auth.currentUser.uid);
      await setDoc(userRef, {
        isPremium: !!isPremium,
        premiumSince: isPremium ? serverTimestamp() : null,
        // Mark as DEV-set, not server-validated
        premiumValidatedAt: null,
        premiumSource: 'dev_toggle',
      }, { merge: true });
    } catch (error) {
      throw error;
    }
  },
};

export default SubscriptionService;
