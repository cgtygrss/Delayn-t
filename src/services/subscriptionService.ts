import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getApp } from 'firebase/app';
import { Platform } from 'react-native';
import { getDb, getAuthInstance } from '../config/firebase';

const USERS_COLLECTION = 'users';

/**
 * SubscriptionService
 *
 * Handles premium status checks and purchase validation.
 *
 * Receipt validation is done server-side via the `validatePurchase` Cloud
 * Function so that the `isPremium` field in Firestore is always set by a
 * trusted server (enforced by Firestore security rules).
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
      return !!data.isPremium && !!data.premiumValidatedAt;
    } catch {
      return false;
    }
  },

  /**
   * Send the App Store / Google Play receipt to the `validatePurchase`
   * Cloud Function. On success the function writes `isPremium: true` and
   * `premiumValidatedAt` to Firestore (admin SDK bypasses security rules).
   */
  async validateAndActivatePurchase(purchase: any): Promise<void> {
    const app = getApp();
    const functions = getFunctions(app);
    const validateFn = httpsCallable<unknown, { success: boolean; error?: string }>(
      functions,
      'validatePurchase'
    );

    const payload = {
      // iOS: base64-encoded receipt; Android: purchaseToken
      receipt: purchase.transactionReceipt || purchase.purchaseToken || '',
      productId: purchase.productId || '',
      platform: Platform.OS,
      transactionId:
        purchase.transactionId || purchase.orderId || purchase.purchaseToken || '',
    };

    const result = await validateFn(payload);

    if (!result.data.success) {
      throw new Error(result.data.error || 'Purchase validation failed');
    }
  },

  /**
   * @deprecated DEV ONLY — removed from production builds.
   * Premium status should only be written by the validatePurchase Cloud Function.
   */
  async setPremiumStatus(isPremium: boolean): Promise<void> {
    if (!__DEV__) {
      console.warn('setPremiumStatus called outside of development — ignored');
      return;
    }

    const auth = getAuthInstance();
    if (!auth.currentUser) throw new Error('Not authenticated');

    const db = getDb();
    const userRef = doc(db, USERS_COLLECTION, auth.currentUser.uid);
    await setDoc(
      userRef,
      {
        isPremium: !!isPremium,
        premiumSince: isPremium ? serverTimestamp() : null,
        premiumValidatedAt: null,
        premiumSource: 'dev_toggle',
      },
      { merge: true }
    );
  },
};

export default SubscriptionService;
