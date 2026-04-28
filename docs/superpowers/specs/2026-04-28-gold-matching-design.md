# Gold Tier & Goal Matching System — Design Spec

**Date:** 2026-04-28
**Status:** Approved

---

## Overview

Add a new **Gold** subscription tier to Delayn't that includes a Tinder-style goal-matching feature. Gold users can swipe through other Gold users who share similar goals, send connection requests, and start chatting when accepted. This feature also introduces multi-photo profiles for richer matching cards.

---

## 1. Subscription Tiers

### Tier Definition

| Tier | Price | What it includes |
|------|-------|-----------------|
| Free | $0 | Up to 3 active goals, ads, basic features |
| Premium | $0.99/mo · $9.99/yr | Unlimited goals, AI coach (full access), no ads, all current Premium features |
| Gold | $3.99/mo · $29.99/yr | Everything in Premium + exclusive matching system |

Gold is strictly Premium + Matching. No other feature differences beyond the matching system.

### `SubscriptionContext` (replaces `PremiumContext`)

`src/context/PremiumContext.tsx` is replaced by `src/context/SubscriptionContext.tsx`.

**Interface:**
```ts
interface SubscriptionContextType {
  tier: 'free' | 'premium' | 'gold';
  isPremium: boolean;  // tier === 'premium' || tier === 'gold'
  isGold: boolean;     // tier === 'gold'
  loading: boolean;
  refresh: () => Promise<void>;
}
```

`isPremium` is derived so all existing `usePremium()` call sites continue to work after renaming to `useSubscription()`. Gold users satisfy `isPremium` automatically.

**Firestore source of truth:** `users/{uid}.subscriptionTier` — written exclusively by Cloud Functions after purchase validation (same pattern as existing `isPremium` field).

**Migration:** The existing `isPremium` boolean field in Firestore is read during migration. If `isPremium === true` and `subscriptionTier` is absent, treat as `'premium'`.

---

## 2. Data Model

### Firestore `users/{uid}` — new fields

```ts
subscriptionTier: 'free' | 'premium' | 'gold'  // set by Cloud Function on purchase
photos: string[]          // ordered array of up to 5 Firebase Storage download URLs
bio: string               // optional short bio, shown on swipe card (max 120 chars)
birthYear: number         // optional, used to derive and display age on swipe card
isMatchingVisible: boolean // default true; user can opt out of appearing in others' stacks
```

### New collection: `likes`

Document ID: `{fromUid}_{toUid}`

```ts
{
  fromUserId: string
  toUserId: string
  type: 'like' | 'superlike' | 'pass'
  createdAt: Timestamp
}
```

Records every swipe decision. Used by the `getMatchCandidates` Cloud Function to exclude already-seen users from future batches.

### New collection: `match_requests`

Document ID: auto-generated

```ts
{
  fromUserId: string
  fromUserName: string
  fromUserPhotoUrl: string   // first photo URL
  toUserId: string
  type: 'like' | 'superlike'
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: Timestamp
}
```

Written client-side when a user swipes right or superlikes. The recipient sees these in their Requests tab.

---

## 3. Multi-Photo Profiles

### Storage

Photos stored at: `users/{uid}/photos/photo_{0-4}.jpg`

Index 0 is always the main photo shown first on the swipe card.

### `ImageService` additions

```ts
// Upload a photo at a given index slot (0–4)
ImageService.uploadMatchingPhoto(uri: string, index: number): Promise<string | null>

// Delete a photo at a given index slot and update Firestore photos[]
ImageService.deleteMatchingPhoto(index: number): Promise<void>
```

After any upload or delete, `users/{uid}.photos` is updated in Firestore via a `setDoc` merge.

### Profile Screen changes

A new "My Photos" section is added to `ProfileScreen.tsx`, visible to all users. Photos appear in matching only when the user has Gold.

- Grid of up to 5 slots: filled = photo + ✕ delete button; empty = + add button
- Slot 0 labelled "Main photo"
- Simple up/down arrow reordering (no drag-to-reorder complexity)
- Photos are optional — zero photos is valid, the card will show the user's existing `avatarEmoji` / `photoUrl` as a fallback

---

## 4. Matching Screen

### Navigation

A new **Match** tab is added to the bottom tab navigator:

- Icon: `flame-outline` (inactive) / `flame` (active)
- Label: "Match"
- Position: between Friends and Profile tabs
- Non-Gold users who tap this tab see a Gold paywall screen (not a native alert — a full in-app screen with upgrade CTA)

### `MatchScreen` (`src/screens/MatchScreen.tsx`)

Two sub-views toggled via a header tab bar:

- **Discover** — the swipe card stack
- **Requests** — incoming connection requests with a red badge showing count

### Swipe Card Stack (`src/components/SwipeCardStack.tsx`)

Built with `react-native-gesture-handler` + `react-native-reanimated` (both already installed).

Renders 3 cards stacked — front card is interactive, 2 behind are scaled down for depth effect.

**Gestures:**
- Swipe right → like
- Swipe left → pass
- Tap ♥ button → like
- Tap ✕ button → pass
- Tap ⭐ button → superlike

**Card anatomy (`src/components/SwipeCard.tsx`):**
- Full-screen photo background with dark gradient overlay at bottom
- Photo dot indicators at top (tap the card right-half / left-half to advance/retreat through photos)
- Match % badge top-right (e.g. "⚡ 87% match")
- Name + age (if `birthYear` provided) at bottom-left
- One-line bio below name
- Goal tags: shared goals rendered in purple/gold, other goals in semi-transparent white
- Action buttons row: ✕ · ⭐ · ♥

**Card stack refresh:** When ≤ 3 cards remain in the local stack, automatically call `getMatchCandidates` for the next batch of 20. Show a loading indicator if the stack empties before the next batch arrives.

### `SwipeCard` component props

```ts
interface SwipeCardProps {
  user: MatchCandidate
  onLike: () => void
  onPass: () => void
  onSuperlike: () => void
  isTop: boolean  // only top card receives gestures
  stackIndex: number  // 0 = front, 1/2 = behind
}

interface MatchCandidate {
  uid: string
  displayName: string
  photos: string[]       // ordered, index 0 is main
  bio?: string
  birthYear?: number
  goals: { title: string; category: string }[]
  sharedGoals: { title: string; category: string }[]
  matchScore: number     // 0–100
}
```

---

## 5. Match Score Cloud Function

### `getMatchCandidates` (new Cloud Function)

**Trigger:** HTTPS callable

**Input:**
```ts
{ userId: string; limit: number }  // limit default 20, max 50
```

**Output:**
```ts
{ candidates: MatchCandidate[] }
```

**Scoring logic:**
1. Fetch caller's active goal categories from Firestore
2. Query `users` collection where `subscriptionTier == 'gold'` and `isMatchingVisible == true`
3. Fetch all document IDs from `likes` where `fromUserId == callerId` to get the already-seen set, then exclude those UIDs from candidates
4. For each candidate: `score = (sharedCategoryCount / totalUniqueCategoryCount) * 100`
5. Sort descending by score
6. Return top `limit` candidates with full card data

**Firestore index required:** `users` collection on `(subscriptionTier, isMatchingVisible)`

---

## 6. Request Flow

### Sending a like / superlike

1. Write `likes/{fromUid}_{toUid}` — client-side, immediate
2. Write `match_requests/{requestId}` with `status: 'pending'` — client-side
3. Recipient's Requests tab shows a badge (real-time Firestore listener)

### Accepting a request

1. Update `match_requests/{requestId}.status` → `'accepted'`
2. Call existing `chatService.getOrCreateChat(fromUserId, toUserId)` — opens a direct chat
3. Both users are added as friends via existing `friendsService`
4. A push notification is sent to the requester: "Ayşe accepted your connection request 🎉"

### Declining a request

1. Update `match_requests/{requestId}.status` → `'rejected'`
2. No chat, no friend add, no notification to requester

---

## 7. Gold Paywall Screen

When a non-Gold user taps the Match tab, show a dedicated `GoldPaywallScreen` (not a modal — a full screen):

- Flame icon + "Gold" heading with a gold gradient
- Feature list: what matching gives them
- Price cards: Monthly ($3.99) and Annual ($29.99/yr)
- "Upgrade to Gold" CTA button → triggers purchase flow via existing `PurchaseService`

---

## 8. New Files Summary

| File | Purpose |
|------|---------|
| `src/context/SubscriptionContext.tsx` | Replaces PremiumContext, adds `tier` + `isGold` |
| `src/screens/MatchScreen.tsx` | Main match tab screen (Discover + Requests tabs) |
| `src/screens/GoldPaywallScreen.tsx` | Paywall shown to non-Gold users on Match tab |
| `src/components/SwipeCardStack.tsx` | Animated card stack with gesture handling |
| `src/components/SwipeCard.tsx` | Individual swipe card component |
| `src/services/matchingService.ts` | Client-side matching service (write likes, requests, fetch candidates) |
| `functions/src/getMatchCandidates.ts` | Cloud Function for ranked candidate list |

### Modified Files

| File | Change |
|------|--------|
| `src/context/PremiumContext.tsx` | Replaced by SubscriptionContext |
| `src/config/packages.ts` | Add Gold tier definition ($3.99/mo · $29.99/yr) |
| `src/screens/PremiumScreen.tsx` | Add Gold tier card; rename to accept tier param |
| `src/screens/ProfileScreen.tsx` | Add "My Photos" grid section |
| `src/services/imageService.ts` | Add `uploadMatchingPhoto` + `deleteMatchingPhoto` |
| `src/navigation/Navigation.tsx` | Add Match tab to bottom navigator |
| `firestore.rules` | Add security rules for `likes` and `match_requests` |
| `firestore.indexes.json` | Add composite index for Gold candidate query |

---

## 9. Firestore Security Rules (additions)

```
match /likes/{likeId} {
  allow create: if request.auth != null
    && likeId.split('_')[0] == request.auth.uid;
  allow read: if request.auth != null
    && (likeId.split('_')[0] == request.auth.uid
    || likeId.split('_')[1] == request.auth.uid);
}

match /match_requests/{requestId} {
  allow create: if request.auth != null
    && request.resource.data.fromUserId == request.auth.uid;
  allow read, update: if request.auth != null
    && (resource.data.fromUserId == request.auth.uid
    || resource.data.toUserId == request.auth.uid);
}
```

---

## 10. Out of Scope

- Blocking / reporting users (can be added later)
- Location-based matching
- Match history / "who liked me" view for non-Gold users
- Drag-to-reorder photos (arrow buttons used instead)
- Push notifications for new matches beyond the basic accepted-request notification
