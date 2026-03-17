// AdMob service (optional native dependency)
// We require the native module at runtime so the app can run even if the
// `react-native-google-mobile-ads` package isn't installed. This prevents
// crashes during development when native setup hasn't been completed.

import Constants from 'expo-constants';

const extra = (Constants.expoConfig && Constants.expoConfig.extra) || {};
const adsInDevFlag = extra.enableAdsInDev;
const shouldEnableAdsInDev = adsInDevFlag === true || adsInDevFlag === 'true';
const shouldLoadNativeAdMob = !__DEV__ || shouldEnableAdsInDev;

let mobileAds: any = null;
let MaxAdContentRating: any = null;
let BannerAd: any = null;
let BannerAdSize: any = null;
let TestIds: any = { BANNER: 'ca-app-pub-3940256099942544/2934735716' };

try {
  if (!shouldLoadNativeAdMob) {
    throw new Error('AdMob disabled in development');
  }

  // Use require so bundler doesn't fail if package is missing
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const admob = require('react-native-google-mobile-ads');
  mobileAds = admob.default || admob;
  MaxAdContentRating = admob.MaxAdContentRating;
  BannerAd = admob.BannerAd || null;
  BannerAdSize = admob.BannerAdSize || null;
  TestIds = admob.TestIds || TestIds;
} catch (e) {
  // Keep fallbacks and avoid warning spam in development.
  if (!__DEV__) {
    // eslint-disable-next-line no-console
    console.warn('AdMob native module not found — ads disabled. Install react-native-google-mobile-ads to enable.');
  }
}

export const initAdMob = async () => {
  if (!shouldLoadNativeAdMob) return;
  if (!mobileAds) return;

  try {
    // configure basic request options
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

// Use TestIds in dev; replace with your real unit IDs for production
// Production unit id can be supplied via Expo config (app.config.js) under
// `extra.admobBannerId` or replaced here. In development we default to TestIds.BANNER.
export const ADMOB_BANNER_UNIT_ID = __DEV__ ? TestIds.BANNER : (extra.admobBannerId || '<YOUR_IOS_ANDROID_BANNER_UNIT_ID>');

// Provide safe fallbacks so consumers can render without the native module
if (!BannerAd) {
  // Dummy BannerAd component that renders nothing
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  BannerAd = (_props: any) => null;
}

if (!BannerAdSize) {
  BannerAdSize = { FULL_BANNER: 'FULL_BANNER' };
}

export { BannerAd, BannerAdSize };

export default {
  initAdMob,
  ADMOB_BANNER_UNIT_ID,
};
