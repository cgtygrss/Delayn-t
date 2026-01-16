/**
 * PurchaseService
 * Thin wrapper around `react-native-iap` to handle in-app purchases.
 * The module is required at runtime so the app can run without the native
 * library during development. When react-native-iap is not installed, the
 * service provides graceful failures and a DEV fallback for quick testing.
 */

let RNIap: any = null;
let isAvailable = false;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  RNIap = require('react-native-iap');
  // Some bundler setups export default
  RNIap = RNIap.default || RNIap;
} catch (e) {
  // Module missing — we'll handle gracefully below
  // eslint-disable-next-line no-console
  console.warn('react-native-iap not installed; purchases disabled.');
}

export const PurchaseService = {
  async init(): Promise<void> {
    if (!RNIap) return;
    try {
      await RNIap.initConnection();
      isAvailable = true;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn('IAP init failed:', error);
      isAvailable = false;
    }
  },

  async getProducts(productIds: string[]): Promise<any[]> {
    if (!RNIap) return [];
    try {
      return await RNIap.getProducts(productIds);
    } catch (error) {
      console.warn('getProducts failed:', error);
      return [];
    }
  },

  async getSubscriptions(productIds: string[]): Promise<any[]> {
    if (!RNIap) return [];
    try {
      return await RNIap.getSubscriptions(productIds);
    } catch (error) {
      console.warn('getSubscriptions failed:', error);
      return [];
    }
  },

  async requestPurchase(productId: string): Promise<any> {
    if (!RNIap) {
      // DEV fallback: resolve immediately so devs can test premium flow
      if (__DEV__) {
        return Promise.resolve({ ok: true, productId, devFallback: true });
      }
      return Promise.reject(new Error('In-app purchases module not available'));
    }

    try {
      const purchase = await RNIap.requestPurchase(productId, false);
      return purchase;
    } catch (error) {
      console.warn('requestPurchase error:', error);
      throw error;
    }
  },

  async finishTransaction(purchase: any): Promise<void> {
    if (!RNIap) return;
    try {
      // On iOS use finishTransaction, on Android use acknowledgePurchaseAndroid
      if (RNIap.finishTransaction) {
        await RNIap.finishTransaction(purchase, false);
      }
    } catch (error) {
      console.warn('finishTransaction failed:', error);
    }
  },

  async restorePurchases(): Promise<any[]> {
    if (!RNIap) return [];
    try {
      const available = await RNIap.getAvailablePurchases();
      return available || [];
    } catch (error) {
      console.warn('restorePurchases failed:', error);
      return [];
    }
  },

  isAvailable(): boolean {
    return !!RNIap && isAvailable;
  },
};

export default PurchaseService;
