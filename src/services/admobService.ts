// AdMob service (optional native dependency)
// We require the native module at runtime so the app can run even if the
// `react-native-google-mobile-ads` package isn't installed. This prevents
// crashes during development when native setup hasn't been completed.

import Constants from 'expo-constants';
import { AppState, AppStateStatus } from 'react-native';

const extra = (Constants.expoConfig && Constants.expoConfig.extra) || {};
const adsInDevFlag = extra.enableAdsInDev;
const shouldEnableAdsInDev = adsInDevFlag === true || adsInDevFlag === 'true';
const shouldLoadNativeAdMob = !__DEV__ || shouldEnableAdsInDev;

let mobileAds: any = null;
let MaxAdContentRating: any = null;
let BannerAd: any = null;
let BannerAdSize: any = null;
let AppOpenAd: any = null;
let AdEventType: any = null;
let TestIds: any = {
  BANNER: 'ca-app-pub-3940256099942544/2934735716',
  APP_OPEN: 'ca-app-pub-3940256099942544/5575463023',
};

try {
  if (!shouldLoadNativeAdMob) {
    throw new Error('AdMob disabled in development');
  }

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const admob = require('react-native-google-mobile-ads');
  mobileAds = admob.default || admob;
  MaxAdContentRating = admob.MaxAdContentRating;
  BannerAd = admob.BannerAd || null;
  BannerAdSize = admob.BannerAdSize || null;
  AppOpenAd = admob.AppOpenAd || null;
  AdEventType = admob.AdEventType || null;
  TestIds = admob.TestIds || TestIds;
} catch (e) {
  if (!__DEV__) {
    // eslint-disable-next-line no-console
    console.warn('AdMob native module not found — ads disabled.');
  }
}

export const initAdMob = async () => {
  if (!shouldLoadNativeAdMob) return;
  if (!mobileAds) return;

  try {
    await mobileAds().setRequestConfiguration({
      maxAdContentRating: MaxAdContentRating?.PG || 'PG',
      tagForChildDirectedTreatment: false,
      tagForUnderAgeOfConsent: false,
    });

    await mobileAds().initialize();
    // eslint-disable-next-line no-console
    console.log('✅ AdMob initialized');
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('AdMob init failed:', error);
  }
};

// Production unit IDs
const PRODUCTION_BANNER_ID = 'ca-app-pub-8003289282406955/3780708387';
const PRODUCTION_APP_OPEN_ID = 'ca-app-pub-8003289282406955/2994240323';

export const ADMOB_BANNER_UNIT_ID = __DEV__
  ? TestIds.BANNER
  : (extra.admobBannerId || PRODUCTION_BANNER_ID);

export const ADMOB_APP_OPEN_UNIT_ID = __DEV__
  ? TestIds.APP_OPEN
  : (extra.admobAppOpenId || PRODUCTION_APP_OPEN_ID);

// App Open Ad — loads once and shows when app comes to foreground
let _appOpenAd: any = null;
let _appOpenLoaded = false;
let _appOpenShownAt: number = 0;
const APP_OPEN_COOLDOWN_MS = 4 * 60 * 60 * 1000; // 4 hours between app open ads

const _loadAppOpenAd = () => {
  if (!AppOpenAd || !AdEventType) return;

  try {
    _appOpenAd = AppOpenAd.createForAdRequest(ADMOB_APP_OPEN_UNIT_ID);

    _appOpenAd.addAdEventListener(AdEventType.LOADED, () => {
      _appOpenLoaded = true;
    });

    _appOpenAd.addAdEventListener(AdEventType.CLOSED, () => {
      _appOpenLoaded = false;
      _appOpenShownAt = Date.now();
      // Pre-load the next one
      _loadAppOpenAd();
    });

    _appOpenAd.addAdEventListener(AdEventType.ERROR, () => {
      _appOpenLoaded = false;
    });

    _appOpenAd.load();
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('App Open Ad load failed:', e);
  }
};

const _showAppOpenAd = async () => {
  if (!_appOpenAd || !_appOpenLoaded) return;

  const now = Date.now();
  if (now - _appOpenShownAt < APP_OPEN_COOLDOWN_MS) return;

  try {
    await _appOpenAd.show();
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('App Open Ad show failed:', e);
  }
};

// Listen for app coming to foreground and show App Open Ad
let _appStateSubscription: any = null;
let _isPremiumGetter: () => boolean = () => false;

export const startAppOpenAdListener = (isPremiumGetter: () => boolean = () => false) => {
  if (!shouldLoadNativeAdMob || !AppOpenAd) return;

  _isPremiumGetter = isPremiumGetter;
  _loadAppOpenAd();

  _appStateSubscription = AppState.addEventListener(
    'change',
    (nextState: AppStateStatus) => {
      if (nextState === 'active' && !_isPremiumGetter()) {
        _showAppOpenAd();
      }
    }
  );
};

export const stopAppOpenAdListener = () => {
  if (_appStateSubscription) {
    _appStateSubscription.remove();
    _appStateSubscription = null;
  }
};

// Provide safe fallbacks so consumers can render without the native module
if (!BannerAd) {
  BannerAd = (_props: any) => null;
}

if (!BannerAdSize) {
  BannerAdSize = { FULL_BANNER: 'FULL_BANNER' };
}

export { BannerAd, BannerAdSize };

export default {
  initAdMob,
  startAppOpenAdListener,
  stopAppOpenAdListener,
  ADMOB_BANNER_UNIT_ID,
  ADMOB_APP_OPEN_UNIT_ID,
};
