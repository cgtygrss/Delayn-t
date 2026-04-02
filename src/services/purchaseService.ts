/**
 * PurchaseService
 * Thin wrapper around expo-in-app-purchases / react-native-iap.
 * Falls back to a DEV-only stub when neither native module is present.
 *
 * The expo-in-app-purchases purchase result is delivered asynchronously via
 * a listener, so this service bridges that into a Promise so callers can
 * simply `await PurchaseService.requestPurchase(productId)`.
 */

// --------------------------------------------------------------------------
// Module-level IAP backend detection
// --------------------------------------------------------------------------

let RNIap: any = null;
let ExpoIAP: any = null;
let _available = false;
let _initialized = false;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  RNIap = require('react-native-iap');
  RNIap = RNIap.default || RNIap;
} catch (_) {
  // not installed
}

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  ExpoIAP = require('expo-in-app-purchases');
  ExpoIAP = ExpoIAP.default || ExpoIAP;
} catch (_) {
  // not installed
}

const hasExpoIAP = !!ExpoIAP;
const hasRNIap = !!RNIap && typeof RNIap.initConnection === 'function';

// --------------------------------------------------------------------------
// Pending-purchase promise support for expo-in-app-purchases
// The native listener fires asynchronously; we resolve/reject a single
// pending promise per requestPurchase() call.
// --------------------------------------------------------------------------

let _pendingResolve: ((purchase: any) => void) | null = null;
let _pendingReject: ((err: any) => void) | null = null;

function _resolvePending(purchase: any) {
  if (_pendingResolve) {
    const resolve = _pendingResolve;
    _pendingResolve = null;
    _pendingReject = null;
    resolve(purchase);
  }
}

function _rejectPending(err: any) {
  if (_pendingReject) {
    const reject = _pendingReject;
    _pendingResolve = null;
    _pendingReject = null;
    reject(err);
  }
}

// --------------------------------------------------------------------------
// PurchaseService
// --------------------------------------------------------------------------

export const PurchaseService = {
  /**
   * Initialise the IAP connection and register the purchase listener.
   * Safe to call multiple times — re-registers the listener each time so
   * a fresh pending-resolve closure is always in place.
   */
  async init(): Promise<void> {
    if (hasExpoIAP) {
      if (!_initialized) {
        try {
          await ExpoIAP.connectAsync();
          _available = true;
          _initialized = true;
        } catch (err: any) {
          // "Already connected" is fine — treat it as success
          if (err?.message?.includes('Already connected') || err?.code === 'ERR_IAP_ALREADY_CONNECTED') {
            _available = true;
            _initialized = true;
          } else {
            console.warn('expo-in-app-purchases connectAsync failed:', err);
            _available = false;
            _initialized = false;
          }
        }
      }

      // Always (re-)register the purchase listener so the pending-resolve
      // closure stays current.
      try {
        const setListener = ExpoIAP.setPurchaseListener || ExpoIAP.addPurchaseListener;
        if (typeof setListener === 'function') {
          setListener(async (event: any) => {
            try {
              const { responseCode, results, errorCode } = event || {};

              // responseCode 0 = OK (IAPResponseCode.OK)
              if (responseCode === 0 && results && results.length > 0) {
                const purchase = results[0];

                // Acknowledge / finish the transaction
                try {
                  if (ExpoIAP.finishTransactionAsync) {
                    await ExpoIAP.finishTransactionAsync(purchase, false);
                  }
                } catch (finErr) {
                  console.warn('finishTransactionAsync failed:', finErr);
                }

                _resolvePending(purchase);
              } else if (responseCode !== 0) {
                // responseCode 1 = USER_CANCELED, 2 = ERROR, etc.
                const err: any = new Error(
                  `Purchase failed (responseCode=${responseCode}, errorCode=${errorCode})`
                );
                err.code = responseCode === 1 ? 'E_USER_CANCELLED' : 'E_PURCHASE_ERROR';
                err.userCancelled = responseCode === 1;
                _rejectPending(err);
              }
            } catch (e) {
              console.warn('purchase listener error:', e);
              _rejectPending(e);
            }
          });
        }
      } catch (e) {
        console.warn('Failed to register purchase listener:', e);
      }

      return;
    }

    if (hasRNIap) {
      if (!_initialized) {
        try {
          await RNIap.initConnection();
          _available = true;
          _initialized = true;
        } catch (err) {
          console.warn('react-native-iap initConnection failed:', err);
          _available = false;
          _initialized = false;
        }
      }
      return;
    }

    // DEV fallback — allow the premium flow to be exercised in simulators
    _available = typeof __DEV__ !== 'undefined' && __DEV__;
    if (!_available) {
      console.warn('No native IAP module available; purchases disabled.');
    }
  },

  async getProducts(productIds: string[]): Promise<any[]> {
    if (hasExpoIAP) {
      try {
        const res = await ExpoIAP.getProductsAsync(productIds);
        return (res && res.results) || [];
      } catch (err) {
        console.warn('ExpoIAP.getProductsAsync failed:', err);
        return [];
      }
    }

    if (hasRNIap) {
      try {
        return await RNIap.getProducts(productIds);
      } catch (err) {
        console.warn('RNIap.getProducts failed:', err);
        return [];
      }
    }

    return [];
  },

  async getSubscriptions(productIds: string[]): Promise<any[]> {
    return this.getProducts(productIds);
  },

  /**
   * Initiate a purchase.
   * expo-in-app-purchases requires getProductsAsync to be called first —
   * this method handles both steps automatically.
   * Returns a Promise that resolves with the purchase object once the native
   * payment sheet completes, or rejects on cancellation / error.
   */
  async requestPurchase(productId: string): Promise<any> {
    if (hasExpoIAP) {
      // expo-in-app-purchases requires getProductsAsync to succeed AND
      // return the product before purchaseItemAsync will work.
      let productFound = false;
      let fetchError: any = null;
      try {
        const res = await ExpoIAP.getProductsAsync([productId]);
        console.log('[IAP] getProductsAsync response:', JSON.stringify(res));
        const results = (res && res.results) || [];
        productFound = results.some(
          (p: any) => p.productId === productId || p.identifier === productId
        );
      } catch (err: any) {
        fetchError = err;
        console.warn('[IAP] getProductsAsync failed:', err);
      }

      if (!productFound) {
        const hint = fetchError
          ? `Fetch error: ${fetchError?.message || fetchError}`
          : 'getProductsAsync returned 0 results — check App Store Connect:\n' +
            '  • Paid Applications agreement must be signed (Agreements → Business)\n' +
            '  • Products may take up to 24h to propagate after creation\n' +
            '  • Sign in with a Sandbox tester (Settings → App Store → Sandbox Account)';
        throw new Error(
          `Product "${productId}" was not found in the App Store.\n\n${hint}`
        );
      }

      return new Promise((resolve, reject) => {
        _pendingResolve = resolve;
        _pendingReject = reject;

        ExpoIAP.purchaseItemAsync(productId).catch((err: any) => {
          _pendingResolve = null;
          _pendingReject = null;
          reject(err);
        });
      });
    }

    if (hasRNIap) {
      try {
        return await RNIap.requestPurchase(productId, false);
      } catch (err) {
        console.warn('RNIap.requestPurchase error:', err);
        throw err;
      }
    }

    // DEV fallback
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      return { ok: true, productId, devFallback: true };
    }

    throw new Error('In-app purchases not available');
  },

  async finishTransaction(purchase: any): Promise<void> {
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
    // no-op for DEV fallback
  },

  async restorePurchases(): Promise<any[]> {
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

    if (hasRNIap) {
      try {
        return (await RNIap.getAvailablePurchases()) || [];
      } catch (err) {
        console.warn('RNIap.getAvailablePurchases failed:', err);
        return [];
      }
    }

    return [];
  },

  isAvailable(): boolean {
    return _available;
  },
};

export default PurchaseService;