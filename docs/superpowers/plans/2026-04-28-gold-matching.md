# Gold Tier & Goal Matching System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Gold subscription tier ($3.99/mo · $29.99/yr) with a Tinder-style goal-matching feature, multi-photo profiles, and a Cloud Function for ranked candidate scoring.

**Architecture:** Replace `PremiumContext` with a new `SubscriptionContext` that tracks `tier: 'free' | 'premium' | 'gold'`. Goals are stored as an array in `users/{uid}.goals[]`. A new `getMatchCandidates` Cloud Function reads goals from each user document to compute category overlap scores, returning ranked candidates to the client. The swipe UI is built with `react-native-gesture-handler` + `react-native-reanimated` (both already installed). Firestore gets two new top-level collections: `likes` and `match_requests`.

**Tech Stack:** React Native (Expo), TypeScript, Firebase (Firestore, Storage, Cloud Functions v2), react-native-gesture-handler v2, react-native-reanimated v4, expo-linear-gradient, expo-image-picker.

**Key file locations:**
- Navigation / tab bar: `App.tsx` (NOT `src/navigation/Navigation.tsx` which is unused)
- Tab icons: `TAB_ICONS` record in `App.tsx` using emoji strings
- Cloud Functions: `functions/src/index.ts`
- Goals stored at: `users/{uid}.goals[]` (array field in user document)
- IAP product IDs: `src/config/iap.ts`
- Verify type correctness after each task: `npx tsc --noEmit`

---

## Task 1: SubscriptionContext (replaces PremiumContext)

**Files:**
- Create: `src/context/SubscriptionContext.tsx`

- [ ] **Step 1: Create SubscriptionContext**

```tsx
// src/context/SubscriptionContext.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { getDb } from '../config/firebase';

export type SubscriptionTier = 'free' | 'premium' | 'gold';

const TIER_KEY = '@delaynt_subscription_tier';

interface SubscriptionContextType {
  tier: SubscriptionTier;
  isPremium: boolean;
  isGold: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  setTier: (tier: SubscriptionTier) => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [tier, setTierState] = useState<SubscriptionTier>('free');
  const [loading, setLoading] = useState(true);

  const loadFromStorage = async () => {
    try {
      const raw = await AsyncStorage.getItem(TIER_KEY);
      if (raw === 'gold' || raw === 'premium') setTierState(raw);
      else setTierState('free');
    } catch {
      setTierState('free');
    }
  };

  const refresh = async () => {
    setLoading(true);
    try {
      if (!isAuthenticated || !user) {
        await loadFromStorage();
        return;
      }
      const db = getDb();
      const snap = await getDoc(doc(db, 'users', user.uid));
      if (!snap.exists()) {
        setTierState('free');
        await AsyncStorage.setItem(TIER_KEY, 'free');
        return;
      }
      const data = snap.data();
      let resolved: SubscriptionTier = 'free';
      if (data.subscriptionTier === 'gold') {
        resolved = 'gold';
      } else if (
        data.subscriptionTier === 'premium' ||
        (data.isPremium && data.premiumValidatedAt)
      ) {
        resolved = 'premium';
      }
      setTierState(resolved);
      await AsyncStorage.setItem(TIER_KEY, resolved);
    } catch {
      await loadFromStorage();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      await loadFromStorage();
      if (mounted) await refresh();
    })();
    return () => { mounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    (async () => { await refresh(); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isAuthenticated]);

  const setTier = async (newTier: SubscriptionTier) => {
    setTierState(newTier);
    await AsyncStorage.setItem(TIER_KEY, newTier);
  };

  const isPremium = tier === 'premium' || tier === 'gold';
  const isGold = tier === 'gold';

  return (
    <SubscriptionContext.Provider value={{ tier, isPremium, isGold, loading, refresh, setTier }}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error('useSubscription must be used within SubscriptionProvider');
  return ctx;
};

// Backward-compatibility alias — existing usePremium() calls keep working
export const usePremium = useSubscription;

export default SubscriptionContext;
```

- [ ] **Step 2: Verify types compile**

```bash
npx tsc --noEmit
```
Expected: no errors related to SubscriptionContext.

- [ ] **Step 3: Commit**

```bash
git add src/context/SubscriptionContext.tsx
git commit -m "feat: add SubscriptionContext with free/premium/gold tiers"
```

---

## Task 2: Wire SubscriptionProvider into App.tsx

**Files:**
- Modify: `App.tsx`

The current `App.tsx` imports `PremiumProvider` and `usePremium` from `PremiumContext`. Swap to `SubscriptionProvider` / `useSubscription`. The `usePremium` alias means `AppContent` logic does not need to change.

- [ ] **Step 1: Update imports in App.tsx**

Replace these two lines near the top of `App.tsx`:
```tsx
// REMOVE:
import { PremiumProvider, usePremium } from './src/context/PremiumContext';

// ADD:
import { SubscriptionProvider, usePremium } from './src/context/SubscriptionContext';
```

- [ ] **Step 2: Swap provider in App() render**

Find the `<PremiumProvider>` wrapper in the `App()` function and replace:
```tsx
// BEFORE:
<PremiumProvider>
  <GestureHandlerRootView style={styles.container}>
    ...
  </GestureHandlerRootView>
</PremiumProvider>

// AFTER:
<SubscriptionProvider>
  <GestureHandlerRootView style={styles.container}>
    ...
  </GestureHandlerRootView>
</SubscriptionProvider>
```

- [ ] **Step 3: Verify types**

```bash
npx tsc --noEmit
```
Expected: no errors. If `PremiumContext` is referenced elsewhere, grep for it:
```bash
grep -r "PremiumContext\|PremiumProvider" src/ App.tsx --include="*.ts" --include="*.tsx"
```
Update any remaining imports to point to `SubscriptionContext`.

- [ ] **Step 4: Commit**

```bash
git add App.tsx
git commit -m "feat: swap PremiumProvider for SubscriptionProvider in App.tsx"
```

---

## Task 3: Add Gold tier to packages.ts and iap.ts

**Files:**
- Modify: `src/config/packages.ts`
- Modify: `src/config/iap.ts`

- [ ] **Step 1: Add Gold to packages.ts**

Open `src/config/packages.ts`. The `PackageTier` type currently is `'basic' | 'plus' | 'ultra'`. Add `'gold'`:

```ts
// Change:
export type PackageTier = 'basic' | 'plus' | 'ultra';
// To:
export type PackageTier = 'basic' | 'plus' | 'ultra' | 'gold';
```

Then add the Gold entry to the `PACKAGES` record at the end:

```ts
gold: {
  name: 'Gold',
  description: 'Everything in Premium, plus goal-based matching.',
  maxTasks: 50,
  features: [
    'All Premium features',
    'Goal-based matching system',
    'Swipe to connect with people who share your goals',
    'Send & receive connection requests',
    'Up to 5 profile photos',
    'Super Like — stand out in their requests',
  ],
  priceMonthly: 3.99,
  priceYearly: 29.99,
  freeTrialDays: 7,
  has3MonthsDiscount: false,
},
```

- [ ] **Step 2: Add Gold product IDs to iap.ts**

Open `src/config/iap.ts`. Add Gold product IDs alongside the existing Premium ones:

```ts
export const PRODUCT_IDS = {
  MONTHLY: 'com.cgtygrss.delaynt.premium.monthly',
  ANNUAL: 'com.cgtygrss.delaynt.premium.annual',
  GOLD_MONTHLY: 'com.cgtygrss.delaynt.gold.monthly',
  GOLD_ANNUAL: 'com.cgtygrss.delaynt.gold.annual',
} as const;

export type PremiumProductId = typeof PRODUCT_IDS[keyof typeof PRODUCT_IDS];

export const SUBSCRIPTION_PRODUCT_IDS: string[] = [
  PRODUCT_IDS.MONTHLY,
  PRODUCT_IDS.ANNUAL,
  PRODUCT_IDS.GOLD_MONTHLY,
  PRODUCT_IDS.GOLD_ANNUAL,
];

export const PACKAGE_TO_PRODUCT_ID: Record<string, PremiumProductId> = {
  monthly: PRODUCT_IDS.MONTHLY,
  yearly: PRODUCT_IDS.ANNUAL,
  gold_monthly: PRODUCT_IDS.GOLD_MONTHLY,
  gold_yearly: PRODUCT_IDS.GOLD_ANNUAL,
};
```

- [ ] **Step 3: Verify types**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add src/config/packages.ts src/config/iap.ts
git commit -m "feat: add Gold tier to packages config and IAP product IDs"
```

---

## Task 4: Firestore security rules and indexes

**Files:**
- Modify: `firestore.rules`
- Modify: `firestore.indexes.json`

- [ ] **Step 1: Protect subscriptionTier in firestore.rules**

Find the `notModifyingPremium()` helper function and add `subscriptionTier` to it:

```
// BEFORE:
function notModifyingPremium() {
  return isFieldUnchanged('isPremium') && 
         isFieldUnchanged('premiumSince') && 
         isFieldUnchanged('premiumValidatedAt') &&
         isFieldUnchanged('premiumSource');
}

// AFTER:
function notModifyingPremium() {
  return isFieldUnchanged('isPremium') && 
         isFieldUnchanged('premiumSince') && 
         isFieldUnchanged('premiumValidatedAt') &&
         isFieldUnchanged('premiumSource') &&
         isFieldUnchanged('subscriptionTier');
}
```

- [ ] **Step 2: Add rules for likes and match_requests**

Inside the `match /databases/{database}/documents {` block, add after the `goal_popularity` rules:

```
    // Match system — likes (swipe decisions)
    match /likes/{likeId} {
      // Only the sender can create; document ID must be {senderUid}_{targetUid}
      allow create: if request.auth != null
        && likeId.split('_')[0] == request.auth.uid;
      // Both parties can read their own interactions
      allow read: if request.auth != null
        && (likeId.split('_')[0] == request.auth.uid
        || likeId.split('_')[1] == request.auth.uid);
    }

    // Match system — connection requests
    match /match_requests/{requestId} {
      // Only the requester can create
      allow create: if request.auth != null
        && request.resource.data.fromUserId == request.auth.uid;
      // Both parties can read and update (accept / decline)
      allow read, update: if request.auth != null
        && (resource.data.fromUserId == request.auth.uid
        || resource.data.toUserId == request.auth.uid);
    }
```

- [ ] **Step 3: Add composite index to firestore.indexes.json**

Add to the `indexes` array:

```json
{
  "collectionGroup": "users",
  "queryScope": "COLLECTION",
  "fields": [
    { "fieldPath": "subscriptionTier", "order": "ASCENDING" },
    { "fieldPath": "isMatchingVisible", "order": "ASCENDING" }
  ]
},
{
  "collectionGroup": "match_requests",
  "queryScope": "COLLECTION",
  "fields": [
    { "fieldPath": "toUserId", "order": "ASCENDING" },
    { "fieldPath": "status", "order": "ASCENDING" },
    { "fieldPath": "createdAt", "order": "DESCENDING" }
  ]
}
```

- [ ] **Step 4: Deploy rules (if Firebase CLI available)**

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

If CLI not available, note that rules need to be deployed before testing matching features.

- [ ] **Step 5: Commit**

```bash
git add firestore.rules firestore.indexes.json
git commit -m "feat: add Firestore rules and indexes for likes and match_requests"
```

---

## Task 5: ImageService — multi-photo methods

**Files:**
- Modify: `src/services/imageService.ts`

- [ ] **Step 1: Add deleteObject import**

At the top of `src/services/imageService.ts`, find the Firebase Storage import line and add `deleteObject`:

```ts
// BEFORE:
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
// AFTER:
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
```

- [ ] **Step 2: Add uploadMatchingPhoto and deleteMatchingPhoto to ImageService**

Inside the `ImageService` object, after `uploadProfileImage`, add:

```ts
  /**
   * Uploads a photo to the user's matching photo slots (index 0–4).
   * Index 0 is the main photo shown first on the swipe card.
   */
  async uploadMatchingPhoto(uri: string, index: number): Promise<string | null> {
    try {
      const auth = getAuthInstance();
      const user = auth.currentUser;
      if (!user) return null;
      const storage = getStorageInstance();
      const storageRef = ref(storage, `users/${user.uid}/photos/photo_${index}.jpg`);
      const response = await fetch(uri);
      const blob = await response.blob();
      await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
      return await getDownloadURL(storageRef);
    } catch (error) {
      console.error(`Error uploading matching photo at index ${index}:`, error);
      return null;
    }
  },

  /**
   * Deletes a photo from the user's matching photo slots.
   */
  async deleteMatchingPhoto(index: number): Promise<void> {
    try {
      const auth = getAuthInstance();
      const user = auth.currentUser;
      if (!user) return;
      const storage = getStorageInstance();
      const storageRef = ref(storage, `users/${user.uid}/photos/photo_${index}.jpg`);
      await deleteObject(storageRef);
    } catch (error) {
      console.error(`Error deleting matching photo at index ${index}:`, error);
    }
  },
```

- [ ] **Step 3: Verify types**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add src/services/imageService.ts
git commit -m "feat: add uploadMatchingPhoto and deleteMatchingPhoto to ImageService"
```

---

## Task 6: matchingService.ts

**Files:**
- Create: `src/services/matchingService.ts`

- [ ] **Step 1: Create matchingService.ts**

```ts
// src/services/matchingService.ts
import {
  collection,
  doc,
  setDoc,
  query,
  where,
  onSnapshot,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getApp } from 'firebase/app';
import { getDb, getAuthInstance } from '../config/firebase';

export interface MatchCandidate {
  uid: string;
  displayName: string;
  photos: string[];
  bio?: string;
  birthYear?: number;
  goals: { title: string; category: string }[];
  sharedGoals: { title: string; category: string }[];
  matchScore: number;
}

export interface MatchRequest {
  id: string;
  fromUserId: string;
  fromUserName: string;
  fromUserPhotoUrl: string;
  toUserId: string;
  type: 'like' | 'superlike';
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Timestamp;
}

export const MatchingService = {
  async getMatchCandidates(limit = 20): Promise<MatchCandidate[]> {
    const functions = getFunctions(getApp());
    const fn = httpsCallable<{ limit: number }, { candidates: MatchCandidate[] }>(
      functions,
      'getMatchCandidates'
    );
    const result = await fn({ limit });
    return result.data.candidates;
  },

  async recordSwipe(toUserId: string, type: 'like' | 'superlike' | 'pass'): Promise<void> {
    const auth = getAuthInstance();
    if (!auth.currentUser) throw new Error('Not authenticated');
    const fromUserId = auth.currentUser.uid;
    await setDoc(doc(getDb(), 'likes', `${fromUserId}_${toUserId}`), {
      fromUserId,
      toUserId,
      type,
      createdAt: serverTimestamp(),
    });
  },

  async sendMatchRequest(
    toUserId: string,
    fromUserName: string,
    fromUserPhotoUrl: string,
    type: 'like' | 'superlike'
  ): Promise<void> {
    const auth = getAuthInstance();
    if (!auth.currentUser) throw new Error('Not authenticated');
    const requestRef = doc(collection(getDb(), 'match_requests'));
    await setDoc(requestRef, {
      fromUserId: auth.currentUser.uid,
      fromUserName,
      fromUserPhotoUrl,
      toUserId,
      type,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
  },

  subscribeToIncomingRequests(callback: (requests: MatchRequest[]) => void): () => void {
    const auth = getAuthInstance();
    if (!auth.currentUser) return () => {};
    const q = query(
      collection(getDb(), 'match_requests'),
      where('toUserId', '==', auth.currentUser.uid),
      where('status', '==', 'pending')
    );
    return onSnapshot(q, (snap) => {
      callback(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MatchRequest, 'id'>) }))
      );
    });
  },

  async acceptRequest(requestId: string): Promise<void> {
    await updateDoc(doc(getDb(), 'match_requests', requestId), { status: 'accepted' });
  },

  async declineRequest(requestId: string): Promise<void> {
    await updateDoc(doc(getDb(), 'match_requests', requestId), { status: 'rejected' });
  },
};

export default MatchingService;
```

- [ ] **Step 2: Export from services index**

Open `src/services/index.ts` and add:
```ts
export * from './matchingService';
```

- [ ] **Step 3: Verify types**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add src/services/matchingService.ts src/services/index.ts
git commit -m "feat: add matchingService for swipe recording and connection requests"
```

---

## Task 7: Update validatePurchase Cloud Function to handle Gold

**Files:**
- Modify: `functions/src/index.ts`

The existing `validatePurchase` function checks against `PREMIUM_PRODUCT_IDS` and writes `isPremium: true`. We need it to also accept Gold product IDs and write `subscriptionTier`.

- [ ] **Step 1: Add Gold product IDs set near the top of functions/src/index.ts**

Find the existing `PREMIUM_PRODUCT_IDS` constant (around line 25) and add `GOLD_PRODUCT_IDS` right after it:

```ts
const PREMIUM_PRODUCT_IDS = new Set([
  "com.cgtygrss.delaynt.premium.monthly",
  "com.cgtygrss.delaynt.premium.annual",
]);
// ADD:
const GOLD_PRODUCT_IDS = new Set([
  "com.cgtygrss.delaynt.gold.monthly",
  "com.cgtygrss.delaynt.gold.annual",
]);
const ALL_SUBSCRIPTION_PRODUCT_IDS = new Set([
  ...PREMIUM_PRODUCT_IDS,
  ...GOLD_PRODUCT_IDS,
]);
```

- [ ] **Step 2: Update the product ID check in validatePurchase**

Find this check inside `validatePurchase` (around line 1435):
```ts
if (!PREMIUM_PRODUCT_IDS.has(productId)) {
  throw new functions.https.HttpsError(
    "invalid-argument",
    "Unknown premium product id."
  );
}
```

Replace with:
```ts
if (!ALL_SUBSCRIPTION_PRODUCT_IDS.has(productId)) {
  throw new functions.https.HttpsError(
    "invalid-argument",
    "Unknown subscription product id."
  );
}
```

- [ ] **Step 3: Update the Firestore write at the end of validatePurchase**

Find the `.set()` call that writes `isPremium: true` (around line 1497) and replace:

```ts
// BEFORE:
await admin
  .firestore()
  .doc(`users/${userId}`)
  .set(
    {
      isPremium: true,
      premiumValidatedAt: admin.firestore.FieldValue.serverTimestamp(),
      premiumProductId: productId,
      premiumPlatform: platform,
      premiumTransactionId: transactionId || "",
      premiumSource: "iap",
    },
    { merge: true }
  );

// AFTER:
const isGoldProduct = GOLD_PRODUCT_IDS.has(productId);
await admin
  .firestore()
  .doc(`users/${userId}`)
  .set(
    {
      isPremium: true,
      subscriptionTier: isGoldProduct ? "gold" : "premium",
      premiumValidatedAt: admin.firestore.FieldValue.serverTimestamp(),
      premiumProductId: productId,
      premiumPlatform: platform,
      premiumTransactionId: transactionId || "",
      premiumSource: "iap",
    },
    { merge: true }
  );
```

- [ ] **Step 4: Verify functions TypeScript**

```bash
cd functions && npx tsc --noEmit && cd ..
```

- [ ] **Step 5: Commit**

```bash
git add functions/src/index.ts
git commit -m "feat: validatePurchase now sets subscriptionTier for Gold and Premium"
```

---

## Task 8: getMatchCandidates Cloud Function

**Files:**
- Modify: `functions/src/index.ts` (append at end)

- [ ] **Step 1: Append getMatchCandidates at the end of functions/src/index.ts**

```ts
// ============================================================================
// getMatchCandidates — returns Gold users ranked by goal category overlap
// ============================================================================

interface MatchCandidateResult {
  uid: string;
  displayName: string;
  photos: string[];
  bio?: string;
  birthYear?: number;
  goals: { title: string; category: string }[];
  sharedGoals: { title: string; category: string }[];
  matchScore: number;
}

export const getMatchCandidates = functions.https.onCall(
  async (data: { limit?: number }, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError("unauthenticated", "Must be authenticated.");
    }

    const callerId = context.auth.uid;
    const limit = Math.min(data.limit ?? 20, 50);
    const db = admin.firestore();

    // 1. Load caller's goals and extract categories
    const callerSnap = await db.doc(`users/${callerId}`).get();
    const callerData = callerSnap.data() || {};
    const callerGoals: { title: string; category: string }[] = callerData.goals || [];
    const callerCategories = new Set(callerGoals.map((g) => g.category).filter(Boolean));

    // 2. Load all likes from this caller to know who they've already seen
    const likesSnap = await db
      .collection("likes")
      .where("fromUserId", "==", callerId)
      .get();
    const seenUids = new Set(likesSnap.docs.map((d) => d.data().toUserId as string));
    seenUids.add(callerId); // exclude self

    // 3. Query Gold users with matching visible
    const usersSnap = await db
      .collection("users")
      .where("subscriptionTier", "==", "gold")
      .where("isMatchingVisible", "==", true)
      .limit(200)
      .get();

    // 4. Score each candidate
    const candidates: MatchCandidateResult[] = [];
    for (const userDoc of usersSnap.docs) {
      const uid = userDoc.id;
      if (seenUids.has(uid)) continue;

      const userData = userDoc.data();
      const candidateGoals: { title: string; category: string }[] = userData.goals || [];
      const candidateCategories = new Set(
        candidateGoals.map((g) => g.category).filter(Boolean)
      );

      const sharedCategories = [...callerCategories].filter((c) =>
        candidateCategories.has(c)
      );
      const totalUnique = new Set([...callerCategories, ...candidateCategories]).size;
      const matchScore =
        totalUnique > 0 ? Math.round((sharedCategories.length / totalUnique) * 100) : 0;

      const sharedGoals = candidateGoals.filter((g) =>
        sharedCategories.includes(g.category)
      );

      candidates.push({
        uid,
        displayName: userData.displayName || userData.name || "Unknown",
        photos: userData.photos || [],
        bio: userData.bio || undefined,
        birthYear: userData.birthYear || undefined,
        goals: candidateGoals,
        sharedGoals,
        matchScore,
      });
    }

    // 5. Sort by match score descending, return top N
    candidates.sort((a, b) => b.matchScore - a.matchScore);
    return { candidates: candidates.slice(0, limit) };
  }
);
```

- [ ] **Step 2: Verify functions TypeScript**

```bash
cd functions && npx tsc --noEmit && cd ..
```

- [ ] **Step 3: Deploy Cloud Functions (if Firebase CLI available)**

```bash
firebase deploy --only functions:getMatchCandidates,functions:validatePurchase
```

- [ ] **Step 4: Commit**

```bash
git add functions/src/index.ts
git commit -m "feat: add getMatchCandidates Cloud Function with goal-based scoring"
```

---

## Task 9: SwipeCard component

**Files:**
- Create: `src/components/SwipeCard.tsx`

- [ ] **Step 1: Create SwipeCard.tsx**

```tsx
// src/components/SwipeCard.tsx
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { MatchCandidate } from '../services/matchingService';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;
const CARD_HEIGHT = SCREEN_HEIGHT * 0.65;

interface SwipeCardProps {
  candidate: MatchCandidate;
  onLike: () => void;
  onPass: () => void;
  onSuperlike: () => void;
  isTop: boolean;
  stackIndex: number; // 0 = front, 1 = middle, 2 = back
}

export default function SwipeCard({
  candidate,
  onLike,
  onPass,
  onSuperlike,
  isTop,
  stackIndex,
}: SwipeCardProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const [photoIndex, setPhotoIndex] = useState(0);

  const age = candidate.birthYear
    ? new Date().getFullYear() - candidate.birthYear
    : null;

  const triggerLike = useCallback(() => onLike(), [onLike]);
  const triggerPass = useCallback(() => onPass(), [onPass]);

  const pan = Gesture.Pan()
    .enabled(isTop)
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY * 0.25;
    })
    .onEnd((e) => {
      if (e.translationX > SWIPE_THRESHOLD) {
        translateX.value = withSpring(SCREEN_WIDTH * 1.5, { damping: 15 }, (finished) => {
          if (finished) runOnJS(triggerLike)();
        });
      } else if (e.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withSpring(-SCREEN_WIDTH * 1.5, { damping: 15 }, (finished) => {
          if (finished) runOnJS(triggerPass)();
        });
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-12, 0, 12],
      Extrapolation.CLAMP
    );
    const scale = isTop
      ? 1
      : interpolate(stackIndex, [1, 2], [0.95, 0.9], Extrapolation.CLAMP);
    const translateYOffset = isTop
      ? translateY.value
      : interpolate(stackIndex, [1, 2], [-10, -20], Extrapolation.CLAMP);
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateYOffset },
        { rotate: `${rotate}deg` },
        { scale },
      ],
    };
  });

  const likeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    ),
  }));

  const passOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, 0],
      [1, 0],
      Extrapolation.CLAMP
    ),
  }));

  const handlePhotoTap = (evt: any) => {
    if (!isTop) return;
    const x = evt.nativeEvent.locationX;
    if (x > SCREEN_WIDTH * 0.5) {
      setPhotoIndex((i) => Math.min(i + 1, candidate.photos.length - 1));
    } else {
      setPhotoIndex((i) => Math.max(i - 1, 0));
    }
  };

  const mainPhoto = candidate.photos[photoIndex] ?? null;
  const otherGoals = candidate.goals.filter(
    (g) => !candidate.sharedGoals.find((s) => s.title === g.title)
  );

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, cardStyle]}>
        {/* Photo background */}
        {mainPhoto ? (
          <Image
            source={{ uri: mainPhoto }}
            style={StyleSheet.absoluteFillObject}
            resizeMode="cover"
          />
        ) : (
          <View style={[StyleSheet.absoluteFillObject, styles.noPhoto]}>
            <Text style={styles.noPhotoLetter}>
              {candidate.displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        {/* Dark gradient overlay */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.85)']}
          style={styles.gradient}
          pointerEvents="none"
        />

        {/* LIKE indicator */}
        <Animated.View style={[styles.indicator, styles.likeIndicator, likeOpacity]}>
          <Text style={styles.indicatorText}>❤️ LIKE</Text>
        </Animated.View>

        {/* PASS indicator */}
        <Animated.View style={[styles.indicator, styles.passIndicator, passOpacity]}>
          <Text style={styles.indicatorText}>✕ PASS</Text>
        </Animated.View>

        {/* Photo dots */}
        {candidate.photos.length > 1 && (
          <View style={styles.dots}>
            {candidate.photos.map((_, i) => (
              <View key={i} style={[styles.dot, i === photoIndex && styles.dotActive]} />
            ))}
          </View>
        )}

        {/* Match % badge */}
        <View style={styles.matchBadge}>
          <Text style={styles.matchBadgeText}>⚡ {candidate.matchScore}% match</Text>
        </View>

        {/* Tappable area for photo navigation */}
        <TouchableOpacity
          style={StyleSheet.absoluteFillObject}
          onPress={handlePhotoTap}
          activeOpacity={1}
        />

        {/* Card info */}
        <View style={styles.info}>
          <Text style={styles.name}>
            {candidate.displayName}
            {age != null ? `, ${age}` : ''}
          </Text>
          {candidate.bio ? (
            <Text style={styles.bio} numberOfLines={1}>
              {candidate.bio}
            </Text>
          ) : null}
          <View style={styles.tags}>
            {candidate.sharedGoals.map((g, i) => (
              <View key={`shared-${i}`} style={styles.tagShared}>
                <Text style={styles.tagSharedText}>{g.title}</Text>
              </View>
            ))}
            {otherGoals.map((g, i) => (
              <View key={`other-${i}`} style={styles.tagOther}>
                <Text style={styles.tagOtherText}>{g.title}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Action buttons — only on top card */}
        {isTop && (
          <View style={styles.actions}>
            <TouchableOpacity style={[styles.actionBtn, styles.passBtn]} onPress={onPass}>
              <Text style={styles.passBtnText}>✕</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.superlikeBtn]}
              onPress={onSuperlike}
            >
              <Text style={styles.superlikeBtnText}>⭐</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.likeBtn]} onPress={onLike}>
              <Text style={styles.likeBtnText}>♥</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: SCREEN_WIDTH - 32,
    height: CARD_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#1a0533',
  },
  noPhoto: {
    backgroundColor: '#2d0a5e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPhotoLetter: { fontSize: 80, color: 'white', fontWeight: '700' },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: CARD_HEIGHT * 0.65,
  },
  indicator: {
    position: 'absolute',
    top: 44,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 3,
    zIndex: 10,
  },
  likeIndicator: {
    left: 18,
    borderColor: '#32cd32',
    backgroundColor: 'rgba(50,205,50,0.15)',
  },
  passIndicator: {
    right: 18,
    borderColor: '#ff4444',
    backgroundColor: 'rgba(255,68,68,0.15)',
  },
  indicatorText: { fontSize: 18, fontWeight: '900', color: 'white' },
  dots: {
    position: 'absolute',
    top: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  dot: {
    width: 30,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  dotActive: { backgroundColor: 'white' },
  matchBadge: {
    position: 'absolute',
    top: 28,
    right: 14,
    backgroundColor: 'rgba(106,13,173,0.85)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  matchBadgeText: { fontSize: 12, color: 'white', fontWeight: '700' },
  info: {
    position: 'absolute',
    bottom: 76,
    left: 16,
    right: 16,
  },
  name: { fontSize: 24, fontWeight: '800', color: 'white', marginBottom: 4 },
  bio: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 8,
    lineHeight: 18,
  },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tagShared: {
    backgroundColor: 'rgba(106,13,173,0.8)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  tagSharedText: { fontSize: 12, color: 'white', fontWeight: '600' },
  tagOther: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagOtherText: { fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  actions: {
    position: 'absolute',
    bottom: 14,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  actionBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  passBtn: { borderColor: '#ff4444', backgroundColor: 'rgba(255,68,68,0.15)' },
  passBtnText: { fontSize: 22, color: '#ff4444' },
  superlikeBtn: { borderColor: '#9b59b6', backgroundColor: 'rgba(155,89,182,0.2)' },
  superlikeBtnText: { fontSize: 22 },
  likeBtn: { borderColor: '#32cd32', backgroundColor: 'rgba(50,205,50,0.15)' },
  likeBtnText: { fontSize: 22, color: '#32cd32' },
});
```

- [ ] **Step 2: Verify types**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/components/SwipeCard.tsx
git commit -m "feat: add SwipeCard component with gesture-based swipe and photo carousel"
```

---

## Task 10: SwipeCardStack component

**Files:**
- Create: `src/components/SwipeCardStack.tsx`

- [ ] **Step 1: Create SwipeCardStack.tsx**

```tsx
// src/components/SwipeCardStack.tsx
import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import SwipeCard from './SwipeCard';
import { MatchCandidate } from '../services/matchingService';

interface SwipeCardStackProps {
  candidates: MatchCandidate[];
  onLike: (candidate: MatchCandidate) => void;
  onPass: (candidate: MatchCandidate) => void;
  onSuperlike: (candidate: MatchCandidate) => void;
  onNeedMore: () => void;
  loading: boolean;
}

export default function SwipeCardStack({
  candidates,
  onLike,
  onPass,
  onSuperlike,
  onNeedMore,
  loading,
}: SwipeCardStackProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const advance = useCallback(
    (action: 'like' | 'pass' | 'superlike', candidate: MatchCandidate) => {
      if (action === 'like') onLike(candidate);
      else if (action === 'pass') onPass(candidate);
      else onSuperlike(candidate);
      setCurrentIndex((prev) => {
        const next = prev + 1;
        if (candidates.length - next <= 3) onNeedMore();
        return next;
      });
    },
    [candidates, onLike, onPass, onSuperlike, onNeedMore]
  );

  if (loading && candidates.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#9b59b6" />
        <Text style={styles.loadingText}>Finding your matches...</Text>
      </View>
    );
  }

  if (!loading && currentIndex >= candidates.length) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyEmoji}>🎯</Text>
        <Text style={styles.emptyTitle}>All caught up!</Text>
        <Text style={styles.emptySubtitle}>
          Check back later for more people with your goals
        </Text>
      </View>
    );
  }

  // Show up to 3 cards stacked (reversed so front card renders on top)
  const visible = candidates.slice(currentIndex, currentIndex + 3);

  return (
    <View style={styles.stack}>
      {[...visible].reverse().map((candidate, reversedIndex) => {
        const stackIndex = visible.length - 1 - reversedIndex;
        return (
          <SwipeCard
            key={candidate.uid}
            candidate={candidate}
            isTop={stackIndex === 0}
            stackIndex={stackIndex}
            onLike={() => advance('like', candidate)}
            onPass={() => advance('pass', candidate)}
            onSuperlike={() => advance('superlike', candidate)}
          />
        );
      })}
      {loading && candidates.length > 0 && (
        <View style={styles.loadingMore}>
          <ActivityIndicator color="#9b59b6" size="small" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  loadingText: { color: 'rgba(255,255,255,0.5)', marginTop: 16, fontSize: 15 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingMore: { position: 'absolute', bottom: 24 },
});
```

- [ ] **Step 2: Verify types**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/components/SwipeCardStack.tsx
git commit -m "feat: add SwipeCardStack with card advance logic and empty states"
```

---

## Task 11: GoldPaywallScreen

**Files:**
- Create: `src/screens/GoldPaywallScreen.tsx`

- [ ] **Step 1: Create GoldPaywallScreen.tsx**

```tsx
// src/screens/GoldPaywallScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useSubscription } from '../context/SubscriptionContext';
import { PurchaseService } from '../services/purchaseService';
import { PRODUCT_IDS } from '../config/iap';

const GOLD_FEATURES = [
  { icon: '🔥', label: 'Goal-based matching' },
  { icon: '🃏', label: 'Swipe to discover people with your goals' },
  { icon: '⭐', label: 'Super Like — stand out in their requests' },
  { icon: '📸', label: 'Up to 5 profile photos' },
  { icon: '✨', label: 'All Premium features included' },
  { icon: '🚫', label: 'No ads, ever' },
];

type Props = { navigation?: any };

export default function GoldPaywallScreen({ navigation }: Props) {
  const { theme, isDark } = useTheme();
  const { refresh } = useSubscription();
  const [selected, setSelected] = useState<'monthly' | 'yearly'>('yearly');
  const [loading, setLoading] = useState(false);

  const BG = isDark ? '#0D0D0F' : '#F7F7FA';
  const CARD = isDark ? '#1A1A1F' : '#FFFFFF';
  const BORDER = isDark ? '#2A2A30' : '#E5E5EA';

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const productId =
        selected === 'yearly' ? PRODUCT_IDS.GOLD_ANNUAL : PRODUCT_IDS.GOLD_MONTHLY;
      const purchase = await PurchaseService.requestPurchase(productId);
      await PurchaseService.validateAndFinish(purchase);
      await refresh();
      Alert.alert('Welcome to Gold! 🔥', 'Your Gold membership is now active. Start matching!');
      navigation?.goBack();
    } catch (error: any) {
      if (error?.code !== 'E_USER_CANCELLED') {
        Alert.alert('Purchase failed', error?.message ?? 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: BG }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.flame}>🔥</Text>
          <LinearGradient
            colors={['#FFD700', '#FFA500', '#FF6B35']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.goldBadge}
          >
            <Text style={styles.goldBadgeText}>GOLD</Text>
          </LinearGradient>
          <Text style={[styles.headline, { color: theme.text }]}>
            Connect with people who share your goals
          </Text>
          <Text style={[styles.subheadline, { color: theme.textSecondary }]}>
            Match, swipe, and build accountability partnerships
          </Text>
        </View>

        {/* Features */}
        <View style={[styles.featuresCard, { backgroundColor: CARD, borderColor: BORDER }]}>
          {GOLD_FEATURES.map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={[styles.featureLabel, { color: theme.text }]}>{f.label}</Text>
            </View>
          ))}
        </View>

        {/* Price options */}
        <View style={styles.plans}>
          <TouchableOpacity
            style={[
              styles.planCard,
              { backgroundColor: CARD, borderColor: BORDER },
              selected === 'yearly' && styles.planCardSelected,
            ]}
            onPress={() => setSelected('yearly')}
            activeOpacity={0.8}
          >
            <View style={styles.planRow}>
              <View>
                <Text style={[styles.planTitle, { color: theme.text }]}>Annual</Text>
                <Text style={[styles.planPeriod, { color: theme.textSecondary }]}>
                  $2.50/mo · billed yearly
                </Text>
              </View>
              <View style={styles.planPriceWrap}>
                <View style={styles.savingsBadge}>
                  <Text style={styles.savingsText}>BEST VALUE</Text>
                </View>
                <Text style={[styles.planPrice, { color: theme.text }]}>$29.99</Text>
                <Text style={[styles.planPricePer, { color: theme.textSecondary }]}>/year</Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.planCard,
              { backgroundColor: CARD, borderColor: BORDER },
              selected === 'monthly' && styles.planCardSelected,
            ]}
            onPress={() => setSelected('monthly')}
            activeOpacity={0.8}
          >
            <View style={styles.planRow}>
              <View>
                <Text style={[styles.planTitle, { color: theme.text }]}>Monthly</Text>
                <Text style={[styles.planPeriod, { color: theme.textSecondary }]}>
                  Cancel anytime
                </Text>
              </View>
              <View style={styles.planPriceWrap}>
                <Text style={[styles.planPrice, { color: theme.text }]}>$3.99</Text>
                <Text style={[styles.planPricePer, { color: theme.textSecondary }]}>/month</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* CTA */}
        <TouchableOpacity
          onPress={handleUpgrade}
          disabled={loading}
          activeOpacity={0.85}
          style={styles.ctaWrap}
        >
          <LinearGradient
            colors={['#FFD700', '#FFA500']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaBtn}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.ctaBtnText}>
                Upgrade to Gold · {selected === 'yearly' ? '$29.99/yr' : '$3.99/mo'}
              </Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <Text style={[styles.legal, { color: theme.textSecondary }]}>
          Subscription auto-renews. Cancel anytime in App Store / Play Store settings.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 28 },
  flame: { fontSize: 56, marginBottom: 12 },
  goldBadge: {
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 5,
    marginBottom: 16,
  },
  goldBadgeText: { fontSize: 15, fontWeight: '900', color: '#000', letterSpacing: 2 },
  headline: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  subheadline: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  featuresCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  featureLabel: { fontSize: 15, fontWeight: '500' },
  plans: { gap: 10, marginBottom: 24 },
  planCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 16,
  },
  planCardSelected: { borderColor: '#FFD700', borderWidth: 2 },
  planRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planTitle: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  planPeriod: { fontSize: 13 },
  planPriceWrap: { alignItems: 'flex-end' },
  savingsBadge: {
    backgroundColor: '#FFD700',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginBottom: 4,
  },
  savingsText: { fontSize: 10, fontWeight: '800', color: '#000' },
  planPrice: { fontSize: 22, fontWeight: '800' },
  planPricePer: { fontSize: 12 },
  ctaWrap: { borderRadius: 14, overflow: 'hidden', marginBottom: 16 },
  ctaBtn: { paddingVertical: 16, alignItems: 'center', borderRadius: 14 },
  ctaBtnText: { fontSize: 16, fontWeight: '800', color: '#000' },
  legal: { fontSize: 11, textAlign: 'center', lineHeight: 16 },
});
```

- [ ] **Step 2: Verify types**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/screens/GoldPaywallScreen.tsx
git commit -m "feat: add GoldPaywallScreen with annual/monthly pricing and upgrade flow"
```

---

## Task 12: MatchScreen

**Files:**
- Create: `src/screens/MatchScreen.tsx`

- [ ] **Step 1: Create MatchScreen.tsx**

```tsx
// src/screens/MatchScreen.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useAuth } from '../context/AuthContext';
import SwipeCardStack from '../components/SwipeCardStack';
import GoldPaywallScreen from './GoldPaywallScreen';
import {
  MatchingService,
  MatchCandidate,
  MatchRequest,
} from '../services/matchingService';
import { getOrCreateChat } from '../services/chatService';
import { sendFriendRequest, acceptFriendRequest } from '../services/friendsService';

type Tab = 'discover' | 'requests';

export default function MatchScreen({ navigation }: any) {
  const { theme, isDark } = useTheme();
  const { isGold } = useSubscription();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<Tab>('discover');
  const [candidates, setCandidates] = useState<MatchCandidate[]>([]);
  const [requests, setRequests] = useState<MatchRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const fetchingRef = useRef(false);

  const BG = isDark ? '#0D0D0F' : '#F7F7FA';
  const CARD = isDark ? '#1A1A1F' : '#FFFFFF';
  const BORDER = isDark ? '#2A2A30' : '#E5E5EA';

  // Non-Gold users see the paywall
  if (!isGold) {
    return <GoldPaywallScreen navigation={navigation} />;
  }

  const fetchCandidates = useCallback(async () => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    setLoading(true);
    try {
      const results = await MatchingService.getMatchCandidates(20);
      setCandidates((prev) => {
        const existingUids = new Set(prev.map((c) => c.uid));
        return [...prev, ...results.filter((r) => !existingUids.has(r.uid))];
      });
    } catch (err) {
      console.error('Failed to fetch match candidates:', err);
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    fetchCandidates();
    const unsub = MatchingService.subscribeToIncomingRequests(setRequests);
    return unsub;
  }, [fetchCandidates]);

  const handleLike = async (candidate: MatchCandidate) => {
    if (!user) return;
    try {
      await MatchingService.recordSwipe(candidate.uid, 'like');
      await MatchingService.sendMatchRequest(
        candidate.uid,
        user.displayName ?? 'Someone',
        user.photoURL ?? '',
        'like'
      );
    } catch (err) {
      console.error('Like failed:', err);
    }
  };

  const handlePass = async (candidate: MatchCandidate) => {
    try {
      await MatchingService.recordSwipe(candidate.uid, 'pass');
    } catch (err) {
      console.error('Pass failed:', err);
    }
  };

  const handleSuperlike = async (candidate: MatchCandidate) => {
    if (!user) return;
    try {
      await MatchingService.recordSwipe(candidate.uid, 'superlike');
      await MatchingService.sendMatchRequest(
        candidate.uid,
        user.displayName ?? 'Someone',
        user.photoURL ?? '',
        'superlike'
      );
    } catch (err) {
      console.error('Superlike failed:', err);
    }
  };

  const handleAcceptRequest = async (request: MatchRequest) => {
    if (!user) return;
    setAcceptingId(request.id);
    try {
      await MatchingService.acceptRequest(request.id);
      // Add as friend and open chat
      await sendFriendRequest(request.fromUserId);
      const chat = await getOrCreateChat(user.uid, request.fromUserId);
      Alert.alert(
        "It's a match! 🔥",
        `You connected with ${request.fromUserName}`,
        [
          { text: 'Later', style: 'cancel' },
          {
            text: 'Say hi',
            onPress: () =>
              navigation.navigate('Chat', {
                chatId: chat.id,
                friendName: request.fromUserName,
              }),
          },
        ]
      );
    } catch (err) {
      Alert.alert('Error', 'Could not accept request. Please try again.');
    } finally {
      setAcceptingId(null);
    }
  };

  const handleDeclineRequest = async (request: MatchRequest) => {
    try {
      await MatchingService.declineRequest(request.id);
    } catch (err) {
      console.error('Decline failed:', err);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: BG }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Match</Text>
        {requests.length > 0 && (
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>{requests.length}</Text>
          </View>
        )}
      </View>

      {/* Tab bar */}
      <View style={[styles.tabBar, { borderBottomColor: BORDER }]}>
        {(['discover', 'requests'] as Tab[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, { color: activeTab === tab ? theme.primary : theme.textSecondary }]}>
              {tab === 'discover' ? 'Discover' : `Requests${requests.length > 0 ? ` (${requests.length})` : ''}`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {activeTab === 'discover' ? (
        <SwipeCardStack
          candidates={candidates}
          onLike={handleLike}
          onPass={handlePass}
          onSuperlike={handleSuperlike}
          onNeedMore={fetchCandidates}
          loading={loading}
        />
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.requestsList}
          ListEmptyComponent={
            <View style={styles.emptyRequests}>
              <Text style={styles.emptyEmoji}>💌</Text>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                No connection requests yet
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.requestCard, { backgroundColor: CARD, borderColor: BORDER }]}>
              <View style={styles.requestLeft}>
                {item.fromUserPhotoUrl ? (
                  <Image
                    source={{ uri: item.fromUserPhotoUrl }}
                    style={styles.requestAvatar}
                  />
                ) : (
                  <View style={[styles.requestAvatar, styles.requestAvatarFallback]}>
                    <Text style={styles.requestAvatarLetter}>
                      {item.fromUserName.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={styles.requestInfo}>
                  <Text style={[styles.requestName, { color: theme.text }]}>
                    {item.fromUserName}
                  </Text>
                  <Text style={[styles.requestType, { color: theme.textSecondary }]}>
                    {item.type === 'superlike' ? '⭐ Super Liked you' : '❤️ Liked you'}
                  </Text>
                </View>
              </View>
              <View style={styles.requestBtns}>
                <TouchableOpacity
                  style={[styles.reqBtn, styles.reqBtnDecline]}
                  onPress={() => handleDeclineRequest(item)}
                >
                  <Text style={styles.reqBtnDeclineText}>✕</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.reqBtn, styles.reqBtnAccept]}
                  onPress={() => handleAcceptRequest(item)}
                  disabled={acceptingId === item.id}
                >
                  {acceptingId === item.id ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.reqBtnAcceptText}>Connect</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    gap: 8,
  },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  headerBadge: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  headerBadgeText: { color: 'white', fontSize: 11, fontWeight: '700' },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginHorizontal: 20,
    marginBottom: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: '#9b59b6' },
  tabText: { fontSize: 14, fontWeight: '600' },
  requestsList: { padding: 16, gap: 10 },
  emptyRequests: { alignItems: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 15, textAlign: 'center' },
  requestCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  requestLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  requestAvatar: { width: 50, height: 50, borderRadius: 25, marginRight: 12 },
  requestAvatarFallback: {
    backgroundColor: '#6a0dad',
    alignItems: 'center',
    justifyContent: 'center',
  },
  requestAvatarLetter: { fontSize: 20, color: 'white', fontWeight: '700' },
  requestInfo: { flex: 1 },
  requestName: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  requestType: { fontSize: 13 },
  requestBtns: { flexDirection: 'row', gap: 8 },
  reqBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 36,
  },
  reqBtnDecline: { backgroundColor: 'rgba(239,68,68,0.15)', borderWidth: 1, borderColor: '#EF4444' },
  reqBtnDeclineText: { fontSize: 16, color: '#EF4444' },
  reqBtnAccept: { backgroundColor: '#9b59b6' },
  reqBtnAcceptText: { fontSize: 13, fontWeight: '700', color: 'white' },
});
```

- [ ] **Step 2: Verify types**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/screens/MatchScreen.tsx
git commit -m "feat: add MatchScreen with Discover swipe stack and Requests tab"
```

---

## Task 13: Add Match tab to App.tsx navigation

**Files:**
- Modify: `App.tsx`

The tab navigator is defined in `App.tsx`. Current tabs: HomeTab, DiscoverTab, AddTab, FriendsTab, ProfileTab. Add MatchTab between FriendsTab and ProfileTab.

- [ ] **Step 1: Import MatchScreen in App.tsx**

Add after the existing screen imports:
```tsx
import MatchScreen from './src/screens/MatchScreen';
```

- [ ] **Step 2: Add MatchTab emoji to TAB_ICONS**

```tsx
const TAB_ICONS: Record<string, string> = {
  HomeTab: '🏠',
  DiscoverTab: '🧭',
  AddTab: '➕',
  FriendsTab: '👥',
  MatchTab: '🔥',   // ADD THIS
  ProfileTab: '👤',
};
```

- [ ] **Step 3: Add MatchTab screen in TabNavigator**

Inside `TabNavigator()`, after the `FriendsTab` screen and before `ProfileTab`:

```tsx
<Tab.Screen
  name="MatchTab"
  component={MatchScreen}
  options={{ tabBarLabel: 'Match' }}
/>
```

- [ ] **Step 4: Verify types and run**

```bash
npx tsc --noEmit
```

Then start the app and tap the 🔥 Match tab to verify the paywall appears for non-Gold users.

```bash
npx expo start
```

- [ ] **Step 5: Commit**

```bash
git add App.tsx
git commit -m "feat: add Match tab (🔥) to bottom navigation"
```

---

## Task 14: ProfileScreen — My Photos section

**Files:**
- Modify: `src/screens/ProfileScreen.tsx`

- [ ] **Step 1: Add state and handlers for photos in ProfileScreen**

Find the state declarations near the top of `ProfileScreen` (after the component function opens). Add:

```tsx
const [photos, setPhotos] = useState<(string | null)[]>([null, null, null, null, null]);
const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
```

Then in the `useEffect` that loads user profile data, also load photos:

```tsx
// Inside the useEffect that reads user data from Firestore, add:
const userData = snap.data();
if (userData?.photos && Array.isArray(userData.photos)) {
  const filled: (string | null)[] = [null, null, null, null, null];
  userData.photos.forEach((url: string, i: number) => {
    if (i < 5) filled[i] = url;
  });
  setPhotos(filled);
}
```

- [ ] **Step 2: Add photo upload handler**

Add inside the component, after existing handlers:

```tsx
const handlePhotoSlot = async (index: number) => {
  if (photos[index]) {
    // Already has photo — confirm delete
    Alert.alert('Remove photo', 'Remove this photo from your profile?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          setUploadingIndex(index);
          try {
            await ImageService.deleteMatchingPhoto(index);
            const updated = [...photos];
            updated[index] = null;
            setPhotos(updated);
            // Update Firestore
            const newUrls = updated.filter(Boolean) as string[];
            await firestoreUpdateUserField('photos', newUrls);
          } catch (err) {
            Alert.alert('Error', 'Could not remove photo.');
          } finally {
            setUploadingIndex(null);
          }
        },
      },
    ]);
    return;
  }
  // Empty slot — pick image
  const uri = await ImageService.pickImage([4, 5]);
  if (!uri) return;
  setUploadingIndex(index);
  try {
    const url = await ImageService.uploadMatchingPhoto(uri, index);
    if (url) {
      const updated = [...photos];
      updated[index] = url;
      setPhotos(updated);
      const newUrls = updated.filter(Boolean) as string[];
      await firestoreUpdateUserField('photos', newUrls);
    }
  } catch (err) {
    Alert.alert('Error', 'Could not upload photo.');
  } finally {
    setUploadingIndex(null);
  }
};
```

Note: `firestoreUpdateUserField` should be whatever the ProfileScreen already uses to update Firestore — check the existing profile save logic and reuse the same pattern (likely a `setDoc` merge on `users/{uid}`).

- [ ] **Step 3: Add My Photos JSX section**

Find a logical place in the ProfileScreen's JSX (after the avatar section, before or after bio input). Add:

```tsx
{/* My Photos */}
<View style={photoStyles.section}>
  <Text style={[photoStyles.sectionTitle, { color: theme.text }]}>My Photos</Text>
  <Text style={[photoStyles.sectionSub, { color: theme.textSecondary }]}>
    Shown on your matching card (Gold members). First photo is your main photo.
  </Text>
  <View style={photoStyles.grid}>
    {photos.map((url, index) => (
      <TouchableOpacity
        key={index}
        style={[
          photoStyles.slot,
          { borderColor: theme.border ?? '#333', backgroundColor: theme.card ?? '#1a1a2e' },
          index === 0 && photoStyles.slotMain,
        ]}
        onPress={() => handlePhotoSlot(index)}
        disabled={uploadingIndex === index}
      >
        {url ? (
          <>
            <Image source={{ uri: url }} style={photoStyles.slotImage} />
            {uploadingIndex === index ? (
              <View style={photoStyles.slotOverlay}>
                <ActivityIndicator color="white" />
              </View>
            ) : (
              <View style={photoStyles.slotDeleteBadge}>
                <Text style={photoStyles.slotDeleteText}>✕</Text>
              </View>
            )}
          </>
        ) : uploadingIndex === index ? (
          <ActivityIndicator color={theme.primary} />
        ) : (
          <>
            <Text style={[photoStyles.slotPlus, { color: theme.textSecondary }]}>+</Text>
            {index === 0 && (
              <Text style={[photoStyles.slotLabel, { color: theme.textSecondary }]}>Main</Text>
            )}
          </>
        )}
      </TouchableOpacity>
    ))}
  </View>
</View>
```

- [ ] **Step 4: Add photo styles**

Add outside the component (alongside existing StyleSheet.create):

```tsx
const photoStyles = StyleSheet.create({
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  sectionSub: { fontSize: 13, marginBottom: 14, lineHeight: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: {
    width: 96,
    height: 120,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  slotMain: { borderStyle: 'solid' },
  slotImage: { width: '100%', height: '100%' },
  slotOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotDeleteBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotDeleteText: { fontSize: 10, color: 'white', fontWeight: '700' },
  slotPlus: { fontSize: 28, fontWeight: '300' },
  slotLabel: { fontSize: 11, marginTop: 2 },
});
```

- [ ] **Step 5: Add required imports to ProfileScreen if missing**

```tsx
import { ActivityIndicator } from 'react-native';
import { ImageService } from '../services/imageService';
```

- [ ] **Step 6: Verify types**

```bash
npx tsc --noEmit
```

- [ ] **Step 7: Commit**

```bash
git add src/screens/ProfileScreen.tsx
git commit -m "feat: add My Photos grid section to ProfileScreen (up to 5 photos)"
```

---

## Spec Coverage Self-Review

| Spec requirement | Task |
|-----------------|------|
| Gold tier $3.99/mo · $29.99/yr | Task 3 |
| SubscriptionContext with tier/isPremium/isGold | Task 1 |
| Replace PremiumContext in App.tsx | Task 2 |
| subscriptionTier field written by Cloud Function | Task 7 |
| photos[], bio, birthYear, isMatchingVisible on user doc | Task 8 (read), Task 14 (write) |
| likes collection + rules | Tasks 4, 6 |
| match_requests collection + rules | Tasks 4, 6 |
| uploadMatchingPhoto / deleteMatchingPhoto | Task 5 |
| ProfileScreen My Photos grid | Task 14 |
| getMatchCandidates Cloud Function with scoring | Task 8 |
| SwipeCard with gesture, photo dots, match %, bio, tags | Task 9 |
| SwipeCardStack with card advance + refresh trigger | Task 10 |
| GoldPaywallScreen | Task 11 |
| MatchScreen Discover + Requests tabs | Task 12 |
| Match tab in bottom nav (🔥) | Task 13 |
| Accept request → chat + friend add | Task 12 |
| Decline request | Task 12 |
| isMatchingVisible opt-out field | Task 8 (CF excludes it) |

All spec requirements covered. ✓
