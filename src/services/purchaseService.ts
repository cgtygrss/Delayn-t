/**
 * PurchaseService
 * Thin wrapper around `react-native-iap` to handle in-app purchases.
 * The module is required at runtime so the app can run without the native
 * library during development. When react-native-iap is not installed, the
 * service provides graceful failures and a DEV fallback for quick testing.
 */

// Try to detect installed IAP backends. Prefer expo-in-app-purchases (bundled
// with Expo native modules) but fall back to react-native-iap if present. If
// neither is available provide a safe DEV-only fallback so the premium flow
// can be exercised in the development client.

let RNIap: any = null;
let ExpoIAP: any = null;
let available = false;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  RNIap = require('react-native-iap');
  RNIap = RNIap.default || RNIap;
} catch (e) {
  // ignore — we'll try expo next
}

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  ExpoIAP = require('expo-in-app-purchases');
  ExpoIAP = ExpoIAP.default || ExpoIAP;
} catch (e) {
  // ignore — may not be present in non-Expo setups
}

// Prefer Expo IAP if present (it's compiled in your Expo dev client). Use
// react-native-iap only as a fallback when Expo IAP isn't available.
const hasExpoIAP = !!ExpoIAP;
const hasRNIap = !!RNIap && typeof RNIap.initConnection === 'function';

export const PurchaseService = {
  async init(): Promise<void> {
    if (hasExpoIAP) {
      try {
        await ExpoIAP.connectAsync();
        available = true;
        // Register a purchase listener so incoming purchases are handled and
        // finished. This prevents transactions from remaining in a pending
        // state in the Store.
        try {
          const setListener = ExpoIAP.setPurchaseListener || ExpoIAP.addPurchaseListener;
          if (typeof setListener === 'function') {
            setListener(async (event: any) => {
              try {
                // event may include { responseCode, results, errorCode }
                const results = event && event.results ? event.results : [];
                for (const purchase of results) {
                  try {
                    if (ExpoIAP.finishTransactionAsync) {
                      await ExpoIAP.finishTransactionAsync(purchase, false);
                    }
                  } catch (finErr) {
                    // eslint-disable-next-line no-console
                    console.warn('finishTransactionAsync failed for purchase:', finErr);
                  }
                }
              } catch (e) {
                // eslint-disable-next-line no-console
                console.warn('purchase listener error:', e);
              }
            });
          }
        } catch (e) {
          // ignore listener installation failures
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.warn('expo-in-app-purchases connectAsync failed:', err);
        available = false;
      }
      return;
    }

    if (hasRNIap) {
      try {
        await RNIap.initConnection();
        available = true;
      } catch (err) {
        // eslint-disable-next-line no-console
        console.warn('react-native-iap initConnection failed:', err);
        available = false;
      }
      return;
    }

    // DEV fallback
    available = __DEV__;
    if (!available) {
      // eslint-disable-next-line no-console
      console.warn('No native in-app-purchase module available; purchases disabled.');
    }
  },

  async getProducts(productIds: string[]): Promise<any[]> {
    if (hasRNIap) {
      try {
        return await RNIap.getProducts(productIds);
      } catch (err) {
        console.warn('RNIap.getProducts failed:', err);
        return [];
      }
    }

    if (hasExpoIAP) {
      try {
        const res = await ExpoIAP.getProductsAsync(productIds);
        // expo returns { responseCode, results }
        return (res && res.results) || [];
      } catch (err) {
        console.warn('ExpoIAP.getProductsAsync failed:', err);
        return [];
      }
    }

    return [];
  },

  async getSubscriptions(productIds: string[]): Promise<any[]> {
    // Most implementations use the same product fetch API — delegate to getProducts
    return this.getProducts(productIds);
  },

  async requestPurchase(productId: string): Promise<any> {
    if (hasRNIap) {
      try {
        const purchase = await RNIap.requestPurchase(productId, false);
        return purchase;
      } catch (err) {
        console.warn('RNIap.requestPurchase error:', err);
        throw err;
      }
    }

    if (hasExpoIAP) {
      try {
        await ExpoIAP.purchaseItemAsync(productId);
        // Expo's purchase result is delivered via the purchase listener; we
        // return a lightweight success object here and let the caller rely on
        // server-side verification or restore flows to confirm entitlement.
        return { ok: true, productId };
      } catch (err) {
        console.warn('ExpoIAP.purchaseItemAsync error:', err);
        throw err;
      }
    }

    // DEV fallback
    if (__DEV__) {
      return { ok: true, productId, devFallback: true };
    }

    throw new Error('In-app purchases not available');
  },

  async finishTransaction(purchase: any): Promise<void> {
    if (hasRNIap) {
      try {
        if (RNIap.finishTransaction) {
          await RNIap.finishTransaction(purchase, false);
        }
      } catch (err) {
        console.warn('RNIap.finishTransaction failed:', err);
      }
      return;
    }

    if (hasExpoIAP) {
      try {
        if (ExpoIAP.finishTransactionAsync) {
          await ExpoIAP.finishTransactionAsync(purchase, false);
        }
      } catch (err) {
        console.warn('ExpoIAP.finishTransactionAsync failed:', err);
      }
      return;
    }

    // no-op for DEV fallback
  },

  async restorePurchases(): Promise<any[]> {
    if (hasRNIap) {
      try {
        const available = await RNIap.getAvailablePurchases();
        return available || [];
      } catch (err) {
        console.warn('RNIap.getAvailablePurchases failed:', err);
        return [];
      }
    }

    if (hasExpoIAP) {
      try {
        if (ExpoIAP.getPurchaseHistoryAsync) {
          const res = await ExpoIAP.getPurchaseHistoryAsync();
          return (res && res.results) || [];
        }
        return [];
      } catch (err) {
        console.warn('ExpoIAP.getPurchaseHistoryAsync failed:', err);
        return [];
      }
    }

    return [];
  },

  isAvailable(): boolean {
    return available;
  },
};

export default PurchaseService;
