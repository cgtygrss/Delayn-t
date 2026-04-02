/**
 * In-App Purchase Product IDs
 *
 * SETUP REQUIRED (before shipping):
 *
 * iOS — App Store Connect (https://appstoreconnect.apple.com):
 *   1. Select your app → Subscriptions
 *   2. Create a Subscription Group named "Premium"
 *   3. Add two Auto-Renewable Subscriptions with these exact Product IDs:
 *        com.cgtygrss.delaynt.premium.monthly  ($0.99 / 1 month)
 *        com.cgtygrss.delaynt.premium.annual   ($9.99 / 1 year)
 *   4. Generate an App-Specific Shared Secret and store it as a Firebase Secret:
 *        firebase functions:secrets:set APPLE_SHARED_SECRET
 *
 * Android — Google Play Console (https://play.google.com/console):
 *   1. Your app → Monetize → Subscriptions → Create subscription
 *   2. Use the same Product IDs listed above
 *   3. Google Play validation requires a service account key — see the TODO
 *      in functions/src/index.ts → validateGooglePurchase()
 */

export const PRODUCT_IDS = {
  MONTHLY: 'com.cgtygrss.delaynt.premium.monthly',
  ANNUAL: 'com.cgtygrss.delaynt.premium.annual',
} as const;

export type PremiumProductId = typeof PRODUCT_IDS[keyof typeof PRODUCT_IDS];

/** All subscription product IDs */
export const SUBSCRIPTION_PRODUCT_IDS: string[] = [
  PRODUCT_IDS.MONTHLY,
  PRODUCT_IDS.ANNUAL,
];

/**
 * Maps the UI package id (used in PremiumScreen's PACKAGES array)
 * to the actual App Store / Play Store product ID.
 */
export const PACKAGE_TO_PRODUCT_ID: Record<string, PremiumProductId> = {
  monthly: PRODUCT_IDS.MONTHLY,
  yearly: PRODUCT_IDS.ANNUAL,
};
