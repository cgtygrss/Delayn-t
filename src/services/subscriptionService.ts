import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getDb, getAuthInstance } from '../config/firebase';

const USERS_COLLECTION = 'users';

/**
 * SubscriptionService
 * Small helper to read/write the `isPremium` flag on the user's Firestore doc.
 * This is intentionally simple — use server-side receipt validation for real
 * production subscription verification.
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
      return !!data.isPremium;
    } catch (error) {
      console.error('Error checking premium status:', error);
      return false;
    }
  },

  async setPremiumStatus(isPremium: boolean): Promise<void> {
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
      }, { merge: true });
      console.log('✅ Premium flag updated for user:', isPremium);
    } catch (error) {
      console.error('Error setting premium status:', error);
      throw error;
    }
  },
};

export default SubscriptionService;
