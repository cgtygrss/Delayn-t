# Dela Mascot Onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the static carousel onboarding with a mascot-led conversational onboarding that builds a user profile and creates a personalized first goal via AI.

**Architecture:** A scripted 6-step chat engine drives the conversation. Steps 1-5 are pre-scripted with tap-to-select choices. Step 6 sends one AI call to generate a personalized goal. All answers are saved progressively to AsyncStorage and synced to Firestore on completion. A reusable DelaAvatar component (SVG + Reanimated Phase 1, Rive Phase 2) provides the mascot across the app.

**Tech Stack:** React Native 0.81, Expo 54, TypeScript, Reanimated 4, react-native-svg, Firebase Firestore, existing Groq AI cloud function

**Spec:** `docs/superpowers/specs/2026-04-06-dela-mascot-onboarding-design.md`

---

## File Structure

| Action | File | Responsibility |
|--------|------|----------------|
| CREATE | `src/data/delaScript.ts` | Pure data: all 6 conversation steps, Dela's lines, choice options, reaction variants |
| CREATE | `src/components/dela/DelaAvatar.tsx` | Reusable animated fox mascot. SVG + Reanimated. Exposes `state` prop for mood changes |
| CREATE | `src/components/dela/ChatBubble.tsx` | Animated chat bubble (Dela left, user right). Typing indicator animation |
| CREATE | `src/components/dela/ChoiceChips.tsx` | Tappable choice chip grid with stagger entrance and selection haptics |
| CREATE | `src/screens/OnboardingChatScreen.tsx` | Main onboarding screen: chat engine, scroll view, input switching, AI goal creation |
| MODIFY | `src/services/storage.ts` | Add `saveOnboardingProfile()` and `getOnboardingProfile()` |
| MODIFY | `src/services/firestoreService.ts` | Add `saveOnboardingProfile(uid, profile)` |
| MODIFY | `src/services/aiService.ts` | Add `generateOnboardingGoal(profile)` |
| MODIFY | `App.tsx` | Swap `OnboardingScreen` → `OnboardingChatScreen` |
| MODIFY | `src/screens/AIAssistantScreen.tsx` | Rebrand header/avatar/welcome to Dela, inject profile into context |
| MODIFY | `functions/src/index.ts` | Add Dela persona to AI system prompt when onboarding profile present |
| DELETE | `src/screens/OnboardingScreen.tsx` | Old carousel — fully replaced |

---

### Task 1: Conversation Script Data

**Files:**
- Create: `src/data/delaScript.ts`

This is pure data — no logic, no components. Defines the 6 conversation steps, all choice options, and Dela's reaction lines.

- [ ] **Step 1: Create the delaScript data file**

```typescript
// src/data/delaScript.ts

export interface DelaChoice {
  id: string;
  emoji: string;
  label: string;
}

export interface DelaReaction {
  choiceId: string;
  lines: string[]; // 2-3 variants, pick random
}

export interface DelaStep {
  id: string;
  delaMessages: string[]; // Dela's chat bubbles for this step (shown sequentially)
  inputType: 'text' | 'choices';
  placeholder?: string; // for text input
  choices?: DelaChoice[];
  reactions: DelaReaction[];
  riveState: string; // which Dela mood to trigger
  profileKey: string; // which onboardingProfile field to save to
}

export const DELA_INTRO_MESSAGES: string[] = [
  "Hey there! I'm Dela 🦊",
  "I'm your personal goal coach. I hate procrastination almost as much as I love snacks. Let's fix your life, shall we?",
];

export const DELA_STEPS: DelaStep[] = [
  {
    id: 'name',
    delaMessages: ["First things first — what should I call you?"],
    inputType: 'text',
    placeholder: 'Your name...',
    reactions: [
      {
        choiceId: '_any',
        lines: [
          "Nice to meet you, {name}! A fox never forgets a name. 🧠",
          "Love it, {name}! We're going to do great things together. 🦊",
          "{name}! Great name. Now let's get to know you better.",
        ],
      },
    ],
    riveState: 'greeting',
    profileKey: 'displayName',
  },
  {
    id: 'focusArea',
    delaMessages: ["What area of your life needs the most attention right now?"],
    inputType: 'choices',
    choices: [
      { id: 'career', emoji: '💼', label: 'Career' },
      { id: 'health', emoji: '💪', label: 'Health' },
      { id: 'education', emoji: '📚', label: 'Education' },
      { id: 'finance', emoji: '💰', label: 'Finance' },
      { id: 'relationships', emoji: '❤️', label: 'Relationships' },
      { id: 'creativity', emoji: '🎨', label: 'Creativity' },
      { id: 'travel', emoji: '✈️', label: 'Travel' },
    ],
    reactions: [
      { choiceId: 'career', lines: ["Career moves? Love it. Let's make your boss jealous. 💼", "Ambitious! I respect that. Let's map out your next big move."] },
      { choiceId: 'health', lines: ["Health first — smart fox move. Your future self is already thanking you. 💪", "A healthy fox is a fast fox. Let's build some habits!"] },
      { choiceId: 'education', lines: ["Knowledge is power! Let's find what lights up your brain. 📚", "A curious mind — I like you already. Let's learn something."] },
      { choiceId: 'finance', lines: ["Money moves! Let's make sure your wallet is as happy as you. 💰", "Smart choice. Financial freedom is the ultimate goal."] },
      { choiceId: 'relationships', lines: ["Relationships are everything. Let's strengthen your connections. ❤️", "People matter most. Let's invest in your relationships."] },
      { choiceId: 'creativity', lines: ["Creative spirit! The world needs more of what you've got. 🎨", "Ooh, a maker! Let's unleash that creative energy."] },
      { choiceId: 'travel', lines: ["Adventure awaits! Let's plan something unforgettable. ✈️", "A fox after my own heart. Where shall we dream about going?"] },
    ],
    riveState: 'curious',
    profileKey: 'focusArea',
  },
  {
    id: 'blocker',
    delaMessages: ["Alright, real talk now. What usually stops you from going after what you want?"],
    inputType: 'choices',
    choices: [
      { id: 'no_time', emoji: '⏰', label: 'No time' },
      { id: 'no_motivation', emoji: '😴', label: 'No motivation' },
      { id: 'dont_know_start', emoji: '🤷', label: "Don't know where to start" },
      { id: 'fear_of_failure', emoji: '😰', label: 'Fear of failure' },
      { id: 'too_many_goals', emoji: '🎯', label: 'Too many goals at once' },
    ],
    reactions: [
      { choiceId: 'no_time', lines: ["Ah, the classic. Spoiler: you have time. We'll find it together. ⏰", "Time is tricky, but I'll help you find pockets you didn't know existed."] },
      { choiceId: 'no_motivation', lines: ["Motivation is overrated. Habits are where the magic is. Let me show you. ✨", "Even I have lazy fox days. The trick is tiny steps."] },
      { choiceId: 'dont_know_start', lines: ["That's literally why I exist! I'll break everything into bite-sized pieces. 🧩", "Starting is the hardest part. But I've got a plan for that."] },
      { choiceId: 'fear_of_failure', lines: ["Fun fact: every fox fails at hunting 7 out of 10 times. We just try again. 🦊", "Failure is just research. Let's reframe that fear into fuel."] },
      { choiceId: 'too_many_goals', lines: ["Focus is a superpower. Let's narrow it down to what really matters. 🎯", "Too many tabs open? Let's close a few and focus on the big one."] },
    ],
    riveState: 'thinking',
    profileKey: 'blocker',
  },
  {
    id: 'dailyTime',
    delaMessages: ["Got it. Now, how much time can you realistically dedicate each day?"],
    inputType: 'choices',
    choices: [
      { id: '5min', emoji: '⚡', label: '5 minutes' },
      { id: '15min', emoji: '☕', label: '15 minutes' },
      { id: '30min', emoji: '💪', label: '30 minutes' },
      { id: '1hour_plus', emoji: '🔥', label: '1 hour+' },
    ],
    reactions: [
      { choiceId: '5min', lines: ["5 minutes is more than zero. And zero is where most people stay. You're already ahead! ⚡", "Micro-actions, mega-results. I love this approach."] },
      { choiceId: '15min', lines: ["15 minutes a day is 91 hours a year. That's enough to change everything. ☕", "Perfect. A coffee break's worth of progress, every single day."] },
      { choiceId: '30min', lines: ["Half an hour? You're serious. I like serious. Let's make every minute count. 💪", "30 minutes of focused work beats 3 hours of procrastination."] },
      { choiceId: '1hour_plus', lines: ["An hour or more? You're not messing around! Let's build something incredible. 🔥", "Power player! With that kind of time, we're going to crush it."] },
    ],
    riveState: 'encouraging',
    profileKey: 'dailyTime',
  },
  {
    id: 'motivationStyle',
    delaMessages: ["Last personality question — what kind of coaching works best for you?"],
    inputType: 'choices',
    choices: [
      { id: 'gentle', emoji: '🌱', label: 'Gentle encouragement' },
      { id: 'tough_love', emoji: '🔥', label: 'Tough love' },
      { id: 'data_tracking', emoji: '📊', label: 'Data & progress tracking' },
      { id: 'social', emoji: '👥', label: 'Social accountability' },
    ],
    reactions: [
      { choiceId: 'gentle', lines: ["I can be soft and supportive. Like a fox in slippers. 🌱", "Gentle it is. I'll be your warm, encouraging companion."] },
      { choiceId: 'tough_love', lines: ["Oh, you want the no-nonsense fox? I can do that. No excuses! 🔥", "Tough love mode activated. I won't let you slack off."] },
      { choiceId: 'data_tracking', lines: ["Numbers don't lie! I'll help you track every win. 📊", "A data-driven fox! We'll measure everything that matters."] },
      { choiceId: 'social', lines: ["Accountability buddies for the win! You're never alone in this. 👥", "Social pressure works! Let's use the community to stay on track."] },
    ],
    riveState: 'curious',
    profileKey: 'motivationStyle',
  },
  {
    id: 'delayedDream',
    delaMessages: [
      "Okay {name}, I know you pretty well now. Time for the big one...",
      "What's ONE thing you've been saying 'I'll do it tomorrow' about? 🪄",
    ],
    inputType: 'text',
    placeholder: "e.g., Start saving for a house...",
    reactions: [
      {
        choiceId: '_any',
        lines: [
          "Oh, I LOVE this one! Give me a second to craft something special for you... 🪄",
          "Now THAT'S a dream worth chasing! Let me put together a plan... 🦊",
          "This is exactly what I'm here for. Hold tight while I work my fox magic... ✨",
        ],
      },
    ],
    riveState: 'encouraging',
    profileKey: 'delayedDream',
  },
];

export const DELA_GOAL_CREATED_MESSAGES: string[] = [
  "Boom! 🎉 Your first goal is ready!",
  "I've created a personalized plan just for you. No more tomorrows — we start NOW.",
];

export const DELA_GOAL_FALLBACK_MESSAGE =
  "My fox brain is a bit foggy right now, but I made you a starter goal. You can always ask me to improve it later! 🦊";
```

- [ ] **Step 2: Verify the file has no TypeScript errors**

Run: `npx tsc --noEmit src/data/delaScript.ts 2>&1 | head -20`
Expected: No errors (or only unrelated project-wide errors)

- [ ] **Step 3: Commit**

```bash
git add src/data/delaScript.ts
git commit -m "feat: add Dela conversation script data for onboarding"
```

---

### Task 2: Storage Service — Onboarding Profile Persistence

**Files:**
- Modify: `src/services/storage.ts` (add to KEYS, add interface, add 2 methods)
- Modify: `src/services/firestoreService.ts` (add 1 method)

- [ ] **Step 1: Add OnboardingProfile type and storage key to storage.ts**

Add the key to the KEYS object (after `ADDED_DISCOVER_ITEMS`):

```typescript
  ONBOARDING_PROFILE: '@delayn_onboarding_profile',
```

Add the interface export after the `DailyCheckIn` interface (around line 136):

```typescript
export interface OnboardingProfile {
  displayName: string;
  focusArea?: string;
  blocker?: string;
  dailyTime?: string;
  motivationStyle?: string;
  delayedDream?: string;
  completedAt?: string;
}
```

- [ ] **Step 2: Add saveOnboardingProfile and getOnboardingProfile to StorageService**

Add these methods inside the `StorageService` object (after the `completeOnboarding` method):

```typescript
  async saveOnboardingProfile(profile: Partial<OnboardingProfile>): Promise<void> {
    try {
      const existing = await this.getOnboardingProfile();
      const merged = { ...existing, ...profile };
      await AsyncStorage.setItem(KEYS.ONBOARDING_PROFILE, JSON.stringify(merged));
    } catch (error) {
      console.error('Error saving onboarding profile:', error);
    }
  },

  async getOnboardingProfile(): Promise<OnboardingProfile | null> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ONBOARDING_PROFILE);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting onboarding profile:', error);
      return null;
    }
  },
```

- [ ] **Step 3: Add saveOnboardingProfile to FirestoreService**

Add this method inside the `FirestoreService` object in `firestoreService.ts`:

```typescript
  async saveOnboardingProfile(profile: OnboardingProfile): Promise<void> {
    try {
      const userId = getUserId();
      if (userId === 'guest_user') return;
      const db = getDb();
      const userRef = doc(db, COLLECTIONS.USERS, userId);
      await updateDoc(userRef, { onboardingProfile: profile });
    } catch (error) {
      console.error('Error saving onboarding profile to Firestore:', error);
    }
  },
```

Add the import at the top of `firestoreService.ts`:

```typescript
import { Goal, StreakData, Achievement, UserProfile, DailyCheckIn, OnboardingProfile } from './storage';
```

- [ ] **Step 4: Verify no TypeScript errors**

Run: `npx tsc --noEmit 2>&1 | grep -E "storage\.ts|firestoreService\.ts" | head -10`
Expected: No errors in these files

- [ ] **Step 5: Commit**

```bash
git add src/services/storage.ts src/services/firestoreService.ts
git commit -m "feat: add onboarding profile persistence (AsyncStorage + Firestore)"
```

---

### Task 3: AI Service — Onboarding Goal Generation

**Files:**
- Modify: `src/services/aiService.ts` (add 1 exported function)

- [ ] **Step 1: Add generateOnboardingGoal function**

Add this after the `chatWithAI` function (around line 690):

```typescript
export async function generateOnboardingGoal(profile: {
  displayName: string;
  focusArea: string;
  blocker: string;
  dailyTime: string;
  motivationStyle: string;
  delayedDream: string;
}): Promise<ChatGoalSuggestion> {
  try {
    const fns = getFunctionsClient();
    const callable = httpsCallable(fns, AI_FUNCTION_NAME);

    const context = [
      `User name: ${profile.displayName}`,
      `Focus area: ${profile.focusArea}`,
      `Biggest blocker: ${profile.blocker}`,
      `Available daily time: ${profile.dailyTime}`,
      `Motivation style: ${profile.motivationStyle}`,
    ].join('. ');

    const userMessage =
      `Create a personalized goal for someone who wants to: "${profile.delayedDream}". ` +
      `They have ${profile.dailyTime} per day and their biggest blocker is ${profile.blocker}. ` +
      `Give 4-6 realistic milestones tailored to their time. ` +
      `Return JSON: {"text":"...", "goalSuggestion":{"title":"...","description":"...","category":"...","priority":"high|medium|low","subtasks":["..."]}}`;

    const result = await Promise.race([
      callable({
        message: userMessage,
        context,
        history: [],
        suggestGoal: true,
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), AI_CALL_TIMEOUT_MS)
      ),
    ]);

    const data = (result as { data: unknown }).data;
    const record = toRecord(data);
    if (!record) throw new Error('Invalid AI response');

    const suggestion = toRecord(record.goalSuggestion);
    if (suggestion) {
      return {
        title: asString(suggestion.title, profile.delayedDream).slice(0, 80),
        description: asString(suggestion.description, `Your goal: ${profile.delayedDream}`).slice(0, 280),
        category: normalizeCategory(suggestion.category),
        priority: normalizePriority(suggestion.priority),
        subtasks: asStringArray(suggestion.subtasks, [
          'Define your first small step',
          'Set a daily reminder',
          'Complete your first milestone',
          'Review progress after one week',
        ]).slice(0, 6),
      };
    }

    throw new Error('No goal suggestion in response');
  } catch (error) {
    // Fallback: create a generic goal from profile data
    const categoryMap: Record<string, string> = {
      career: 'career', health: 'health', education: 'education',
      finance: 'finance', relationships: 'relationships',
      creativity: 'creativity', travel: 'travel',
    };

    return {
      title: profile.delayedDream.slice(0, 80),
      description: `Your personal goal to stop delaying: ${profile.delayedDream}`,
      category: categoryMap[profile.focusArea] || 'personal',
      priority: 'high',
      subtasks: [
        'Break this down into one tiny first step',
        `Spend ${profile.dailyTime} on this today`,
        'Track your progress for 3 days straight',
        'Celebrate your first small win',
      ],
    };
  }
}
```

- [ ] **Step 2: Verify no TypeScript errors**

Run: `npx tsc --noEmit 2>&1 | grep "aiService" | head -10`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/services/aiService.ts
git commit -m "feat: add generateOnboardingGoal with fallback for Dela onboarding"
```

---

### Task 4: DelaAvatar Component (SVG + Reanimated)

**Files:**
- Create: `src/components/dela/DelaAvatar.tsx`

- [ ] **Step 1: Create the dela components directory and DelaAvatar**

```typescript
// src/components/dela/DelaAvatar.tsx

import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path, G } from 'react-native-svg';

export type DelaState = 'idle' | 'greeting' | 'curious' | 'thinking' | 'encouraging' | 'celebrating';

interface DelaAvatarProps {
  state?: DelaState;
  size?: number;
}

const AnimatedView = Animated.createAnimatedComponent(View);

const DelaAvatar = ({ state = 'idle', size = 120 }: DelaAvatarProps) => {
  const scale = useSharedValue(1);
  const tailRotation = useSharedValue(0);
  const eyeBlink = useSharedValue(1);
  const bounce = useSharedValue(0);

  // Breathing animation (always running)
  useEffect(() => {
    scale.value = withRepeat(
      withTiming(1.03, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );

    tailRotation.value = withRepeat(
      withSequence(
        withTiming(15, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        withTiming(-15, { duration: 600, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false
    );

    // Blink every 3-5 seconds
    const startBlink = () => {
      eyeBlink.value = withRepeat(
        withDelay(
          3000 + Math.random() * 2000,
          withSequence(
            withTiming(0.1, { duration: 100 }),
            withTiming(1, { duration: 150 }),
          )
        ),
        -1,
        false
      );
    };
    startBlink();

    return () => {
      cancelAnimation(scale);
      cancelAnimation(tailRotation);
      cancelAnimation(eyeBlink);
    };
  }, []);

  // State-specific animations
  useEffect(() => {
    switch (state) {
      case 'greeting':
      case 'celebrating':
        bounce.value = withSequence(
          withTiming(-15, { duration: 200 }),
          withTiming(0, { duration: 300, easing: Easing.bounce }),
          withTiming(-10, { duration: 200 }),
          withTiming(0, { duration: 300, easing: Easing.bounce }),
        );
        // Speed up tail for excitement
        tailRotation.value = withRepeat(
          withSequence(
            withTiming(25, { duration: 200, easing: Easing.inOut(Easing.ease) }),
            withTiming(-25, { duration: 200, easing: Easing.inOut(Easing.ease) }),
          ),
          6,
          false
        );
        break;
      case 'thinking':
        // Slow everything down
        scale.value = withRepeat(
          withTiming(1.01, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          -1,
          true
        );
        tailRotation.value = withRepeat(
          withSequence(
            withTiming(5, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
            withTiming(-5, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          ),
          -1,
          false
        );
        break;
      case 'curious':
        // Quick head tilt effect via scale
        bounce.value = withSequence(
          withTiming(-5, { duration: 300 }),
          withTiming(0, { duration: 400, easing: Easing.bounce }),
        );
        break;
      case 'encouraging':
        bounce.value = withSequence(
          withTiming(-8, { duration: 250 }),
          withTiming(0, { duration: 350, easing: Easing.bounce }),
        );
        break;
      default:
        // Reset to normal idle
        scale.value = withRepeat(
          withTiming(1.03, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
          -1,
          true
        );
        break;
    }
  }, [state]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateY: bounce.value },
    ],
  }));

  const tailStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${tailRotation.value}deg` }],
  }));

  const eyeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: eyeBlink.value }],
  }));

  const svgSize = size * 0.75;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View style={[styles.glowCircle, { width: size, height: size, borderRadius: size / 2 }]} />
      <AnimatedView style={[styles.avatarWrap, bodyStyle]}>
        {/* Tail */}
        <AnimatedView style={[styles.tail, tailStyle, { bottom: size * 0.08, right: size * 0.1 }]}>
          <Svg width={size * 0.35} height={size * 0.3} viewBox="0 0 40 35">
            <Path
              d="M5 30 Q10 5 25 2 Q40 0 35 15 Q30 28 15 32 Z"
              fill="#E8855A"
            />
            <Path
              d="M30 12 Q35 5 35 15 Q32 25 20 28"
              fill="#FFEEDD"
              opacity={0.6}
            />
          </Svg>
        </AnimatedView>

        {/* Fox body/face */}
        <Svg width={svgSize} height={svgSize} viewBox="0 0 100 100">
          {/* Face base */}
          <Circle cx="50" cy="55" r="35" fill="#F47B64" />
          {/* Lighter belly/cheeks */}
          <Ellipse cx="50" cy="65" rx="25" ry="22" fill="#FFEEDD" />

          {/* Left ear */}
          <Path d="M25 30 L15 5 L38 25 Z" fill="#F47B64" />
          <Path d="M27 28 L19 10 L36 26 Z" fill="#FFB89A" />
          {/* Right ear */}
          <Path d="M75 30 L85 5 L62 25 Z" fill="#F47B64" />
          <Path d="M73 28 L81 10 L64 26 Z" fill="#FFB89A" />

          {/* Eyes */}
          <G>
            <AnimatedView style={eyeStyle}>
              {/* Left eye */}
              <Circle cx="38" cy="50" r="5" fill="#2D1B0E" />
              <Circle cx="36" cy="48" r="1.8" fill="#FFFFFF" />
              {/* Right eye */}
              <Circle cx="62" cy="50" r="5" fill="#2D1B0E" />
              <Circle cx="60" cy="48" r="1.8" fill="#FFFFFF" />
            </AnimatedView>
          </G>

          {/* Nose */}
          <Ellipse cx="50" cy="60" rx="4" ry="3" fill="#2D1B0E" />

          {/* Mouth - changes with state */}
          {(state === 'celebrating' || state === 'greeting') ? (
            <Path d="M42 65 Q50 72 58 65" stroke="#2D1B0E" strokeWidth="2" fill="none" />
          ) : state === 'thinking' ? (
            <Path d="M44 66 Q50 64 56 66" stroke="#2D1B0E" strokeWidth="1.5" fill="none" />
          ) : (
            <Path d="M44 65 Q50 70 56 65" stroke="#2D1B0E" strokeWidth="1.5" fill="none" />
          )}
        </Svg>
      </AnimatedView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowCircle: {
    position: 'absolute',
    backgroundColor: 'rgba(244, 123, 100, 0.15)',
  },
  avatarWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tail: {
    position: 'absolute',
    transformOrigin: 'bottom left',
  },
});

export default DelaAvatar;
```

- [ ] **Step 2: Verify no TypeScript errors**

Run: `npx tsc --noEmit 2>&1 | grep "DelaAvatar" | head -10`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/components/dela/DelaAvatar.tsx
git commit -m "feat: add DelaAvatar component with SVG fox and Reanimated animations"
```

---

### Task 5: ChatBubble Component

**Files:**
- Create: `src/components/dela/ChatBubble.tsx`

- [ ] **Step 1: Create the ChatBubble component**

```typescript
// src/components/dela/ChatBubble.tsx

import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

interface ChatBubbleProps {
  text: string;
  isUser: boolean;
  delay?: number;
}

const ChatBubble = ({ text, isUser, delay = 0 }: ChatBubbleProps) => {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(400).springify()}
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.delaContainer,
      ]}
    >
      {!isUser && (
        <View style={styles.delaAvatarSmall}>
          <Text style={styles.delaAvatarEmoji}>🦊</Text>
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.delaBubble,
        ]}
      >
        <Text style={[styles.text, isUser ? styles.userText : styles.delaText]}>
          {text}
        </Text>
      </View>
    </Animated.View>
  );
};

export const TypingIndicator = ({ delay = 0 }: { delay?: number }) => (
  <Animated.View
    entering={FadeInUp.delay(delay).duration(300)}
    style={[styles.container, styles.delaContainer]}
  >
    <View style={styles.delaAvatarSmall}>
      <Text style={styles.delaAvatarEmoji}>🦊</Text>
    </View>
    <View style={[styles.bubble, styles.delaBubble, styles.typingBubble]}>
      <Text style={styles.typingDots}>...</Text>
    </View>
  </Animated.View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  userContainer: {
    justifyContent: 'flex-end',
  },
  delaContainer: {
    justifyContent: 'flex-start',
  },
  delaAvatarSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F47B64',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 4,
  },
  delaAvatarEmoji: {
    fontSize: 14,
  },
  bubble: {
    maxWidth: width * 0.7,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  userBubble: {
    backgroundColor: '#F47B64',
    borderBottomRightRadius: 4,
  },
  delaBubble: {
    backgroundColor: '#1E293B',
    borderBottomLeftRadius: 4,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: '#FFFFFF',
  },
  delaText: {
    color: '#E2E8F0',
  },
  typingBubble: {
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  typingDots: {
    color: '#94A3B8',
    fontSize: 24,
    letterSpacing: 4,
  },
});

export default ChatBubble;
```

- [ ] **Step 2: Commit**

```bash
git add src/components/dela/ChatBubble.tsx
git commit -m "feat: add ChatBubble component for onboarding chat"
```

---

### Task 6: ChoiceChips Component

**Files:**
- Create: `src/components/dela/ChoiceChips.tsx`

- [ ] **Step 1: Create the ChoiceChips component**

```typescript
// src/components/dela/ChoiceChips.tsx

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { DelaChoice } from '../../data/delaScript';

interface ChoiceChipsProps {
  choices: DelaChoice[];
  onSelect: (choice: DelaChoice) => void;
  disabled?: boolean;
  selectedId?: string;
}

const ChoiceChips = ({ choices, onSelect, disabled = false, selectedId }: ChoiceChipsProps) => {
  const handlePress = (choice: DelaChoice) => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect(choice);
  };

  return (
    <View style={styles.container}>
      {choices.map((choice, index) => {
        const isSelected = selectedId === choice.id;
        return (
          <Animated.View
            key={choice.id}
            entering={FadeInDown.delay(index * 80).duration(300).springify()}
          >
            <TouchableOpacity
              style={[
                styles.chip,
                isSelected && styles.chipSelected,
                disabled && !isSelected && styles.chipDisabled,
              ]}
              onPress={() => handlePress(choice)}
              disabled={disabled}
              activeOpacity={0.7}
            >
              <Text style={styles.chipEmoji}>{choice.emoji}</Text>
              <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>
                {choice.label}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 52, // aligned with chat bubble (avatar + margin)
    marginBottom: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 6,
  },
  chipSelected: {
    backgroundColor: '#F47B64',
    borderColor: '#F47B64',
  },
  chipDisabled: {
    opacity: 0.4,
  },
  chipEmoji: {
    fontSize: 16,
  },
  chipLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#E2E8F0',
  },
  chipLabelSelected: {
    color: '#FFFFFF',
  },
});

export default ChoiceChips;
```

- [ ] **Step 2: Commit**

```bash
git add src/components/dela/ChoiceChips.tsx
git commit -m "feat: add ChoiceChips component for onboarding choices"
```

---

### Task 7: OnboardingChatScreen — Main Screen

**Files:**
- Create: `src/screens/OnboardingChatScreen.tsx`

This is the largest task — the chat engine that drives the entire onboarding.

- [ ] **Step 1: Create OnboardingChatScreen**

```typescript
// src/screens/OnboardingChatScreen.tsx

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';

import DelaAvatar, { DelaState } from '../components/dela/DelaAvatar';
import ChatBubble, { TypingIndicator } from '../components/dela/ChatBubble';
import ChoiceChips from '../components/dela/ChoiceChips';
import {
  DELA_INTRO_MESSAGES,
  DELA_STEPS,
  DELA_GOAL_CREATED_MESSAGES,
  DELA_GOAL_FALLBACK_MESSAGE,
  DelaChoice,
  DelaStep,
} from '../data/delaScript';
import { StorageService, OnboardingProfile } from '../services/storage';
import { FirestoreService } from '../services/firestoreService';
import { generateOnboardingGoal, ChatGoalSuggestion } from '../services/aiService';
import { useAuth } from '../context/AuthContext';
import { usePremium } from '../context/PremiumContext';

const { width } = Dimensions.get('window');

interface ChatItem {
  id: string;
  type: 'dela' | 'user' | 'typing' | 'choices' | 'text-input' | 'goal-card';
  text?: string;
  choices?: DelaChoice[];
  selectedChoiceId?: string;
  goalSuggestion?: ChatGoalSuggestion;
}

interface OnboardingChatProps {
  onComplete: () => void;
}

const OnboardingChatScreen = ({ onComplete }: OnboardingChatProps) => {
  const [chatItems, setChatItems] = useState<ChatItem[]>([]);
  const [currentStep, setCurrentStep] = useState(-1); // -1 = intro
  const [delaState, setDelaState] = useState<DelaState>('greeting');
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [profile, setProfile] = useState<Partial<OnboardingProfile>>({});
  const scrollRef = useRef<ScrollView>(null);
  const { user } = useAuth();
  const { isPremium } = usePremium();

  const scrollToBottom = useCallback(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
  }, []);

  const addChatItems = useCallback((items: ChatItem[]) => {
    setChatItems(prev => [...prev, ...items]);
    scrollToBottom();
  }, [scrollToBottom]);

  const getReaction = (step: DelaStep, choiceId: string): string => {
    const reaction = step.reactions.find(r => r.choiceId === choiceId || r.choiceId === '_any');
    if (!reaction) return '';
    const line = reaction.lines[Math.floor(Math.random() * reaction.lines.length)];
    return line.replace('{name}', profile.displayName || 'friend');
  };

  // Start the intro sequence
  useEffect(() => {
    const startIntro = async () => {
      setDelaState('greeting');

      // Show intro messages with delays
      for (let i = 0; i < DELA_INTRO_MESSAGES.length; i++) {
        await new Promise(resolve => setTimeout(resolve, i === 0 ? 800 : 1200));
        addChatItems([{
          id: `intro_${i}`,
          type: 'dela',
          text: DELA_INTRO_MESSAGES[i],
        }]);
      }

      // Move to step 0 (name)
      await new Promise(resolve => setTimeout(resolve, 800));
      setCurrentStep(0);
    };

    startIntro();
  }, []);

  // When step changes, show Dela's messages + input
  useEffect(() => {
    if (currentStep < 0 || currentStep >= DELA_STEPS.length) return;

    const step = DELA_STEPS[currentStep];
    setDelaState(step.riveState as DelaState);

    const showStep = async () => {
      // Show Dela's messages for this step
      for (let i = 0; i < step.delaMessages.length; i++) {
        await new Promise(resolve => setTimeout(resolve, i === 0 ? 600 : 1000));
        const messageText = step.delaMessages[i].replace('{name}', profile.displayName || 'friend');
        addChatItems([{
          id: `step_${currentStep}_msg_${i}`,
          type: 'dela',
          text: messageText,
        }]);
      }

      // Show input (choices or text field)
      await new Promise(resolve => setTimeout(resolve, 500));
      if (step.inputType === 'choices' && step.choices) {
        addChatItems([{
          id: `step_${currentStep}_choices`,
          type: 'choices',
          choices: step.choices,
        }]);
      } else {
        addChatItems([{
          id: `step_${currentStep}_input`,
          type: 'text-input',
          text: step.placeholder,
        }]);
      }
    };

    showStep();
  }, [currentStep]);

  const handleChoiceSelect = async (choice: DelaChoice) => {
    if (isProcessing) return;
    setIsProcessing(true);

    const step = DELA_STEPS[currentStep];

    // Update the choices item to show selection
    setChatItems(prev => prev.map(item =>
      item.id === `step_${currentStep}_choices`
        ? { ...item, selectedChoiceId: choice.id }
        : item
    ));

    // Show user's choice as a bubble
    addChatItems([{
      id: `step_${currentStep}_user`,
      type: 'user',
      text: `${choice.emoji} ${choice.label}`,
    }]);

    // Save to profile
    const updatedProfile = { ...profile, [step.profileKey]: choice.id };
    setProfile(updatedProfile);
    await StorageService.saveOnboardingProfile(updatedProfile as OnboardingProfile);

    // Show Dela's reaction
    await new Promise(resolve => setTimeout(resolve, 800));
    const reaction = getReaction(step, choice.id);
    if (reaction) {
      setDelaState('encouraging');
      addChatItems([{ id: `step_${currentStep}_reaction`, type: 'dela', text: reaction }]);
    }

    // Move to next step
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsProcessing(false);
    setCurrentStep(prev => prev + 1);
  };

  const handleTextSubmit = async () => {
    const text = inputText.trim();
    if (!text || isProcessing) return;
    setIsProcessing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const step = DELA_STEPS[currentStep];
    setInputText('');

    // Show user's text as a bubble
    addChatItems([{
      id: `step_${currentStep}_user`,
      type: 'user',
      text,
    }]);

    // Save to profile
    const updatedProfile = { ...profile, [step.profileKey]: text };
    setProfile(updatedProfile);
    await StorageService.saveOnboardingProfile(updatedProfile as OnboardingProfile);

    // Show Dela's reaction
    await new Promise(resolve => setTimeout(resolve, 800));
    const reaction = getReaction(step, '_any');
    if (reaction) {
      setDelaState('encouraging');
      addChatItems([{ id: `step_${currentStep}_reaction`, type: 'dela', text: reaction }]);
    }

    // If this is the last step (delayedDream), generate the goal
    if (currentStep === DELA_STEPS.length - 1) {
      await handleGoalGeneration(updatedProfile);
    } else {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsProcessing(false);
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleGoalGeneration = async (finalProfile: Partial<OnboardingProfile>) => {
    setDelaState('thinking');

    // Show thinking indicator
    addChatItems([{ id: 'thinking', type: 'typing' }]);
    scrollToBottom();

    try {
      const goalSuggestion = await generateOnboardingGoal({
        displayName: finalProfile.displayName || 'Friend',
        focusArea: finalProfile.focusArea || 'personal',
        blocker: finalProfile.blocker || 'no_time',
        dailyTime: finalProfile.dailyTime || '15min',
        motivationStyle: finalProfile.motivationStyle || 'gentle',
        delayedDream: finalProfile.delayedDream || 'Start something new',
      });

      // Remove thinking indicator
      setChatItems(prev => prev.filter(item => item.id !== 'thinking'));

      // Show celebration
      setDelaState('celebrating');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      for (const msg of DELA_GOAL_CREATED_MESSAGES) {
        await new Promise(resolve => setTimeout(resolve, 600));
        addChatItems([{ id: `goal_msg_${Date.now()}`, type: 'dela', text: msg }]);
      }

      // Show goal card
      await new Promise(resolve => setTimeout(resolve, 500));
      addChatItems([{
        id: 'goal_card',
        type: 'goal-card',
        goalSuggestion: goalSuggestion,
      }]);

      // Create the goal in storage
      await StorageService.createRandomGoal({
        title: goalSuggestion.title,
        description: goalSuggestion.description,
        category: goalSuggestion.category,
        priority: goalSuggestion.priority,
        subtasks: goalSuggestion.subtasks,
      }, isPremium);

      // Save final profile to Firestore
      const completeProfile: OnboardingProfile = {
        displayName: finalProfile.displayName || 'Friend',
        focusArea: finalProfile.focusArea,
        blocker: finalProfile.blocker,
        dailyTime: finalProfile.dailyTime,
        motivationStyle: finalProfile.motivationStyle,
        delayedDream: finalProfile.delayedDream,
        completedAt: new Date().toISOString(),
      };
      await StorageService.saveOnboardingProfile(completeProfile);
      FirestoreService.saveOnboardingProfile(completeProfile);

    } catch {
      // Remove thinking, show fallback
      setChatItems(prev => prev.filter(item => item.id !== 'thinking'));
      setDelaState('encouraging');
      addChatItems([{ id: 'fallback_msg', type: 'dela', text: DELA_GOAL_FALLBACK_MESSAGE }]);

      // Create fallback goal
      await StorageService.createRandomGoal({
        title: finalProfile.delayedDream || 'My First Goal',
        description: `Stop delaying: ${finalProfile.delayedDream}`,
        category: finalProfile.focusArea || 'personal',
        priority: 'high',
        subtasks: [
          'Define your first small step',
          'Set a daily reminder',
          'Complete your first milestone',
          'Review progress after one week',
        ],
      }, isPremium);
    }

    // Show "Let's go" button after a delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    addChatItems([{ id: 'finish', type: 'dela', text: "Ready to see your dashboard? Let's go! 🚀" }]);

    setIsProcessing(false);
  };

  const handleFinish = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await StorageService.completeOnboarding();
    onComplete();
  };

  // Check if we're past all steps and showing the finish state
  const isFinished = chatItems.some(item => item.id === 'finish');
  const showTextInput = currentStep >= 0 &&
    currentStep < DELA_STEPS.length &&
    DELA_STEPS[currentStep].inputType === 'text' &&
    !isProcessing;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      {/* Dela Avatar */}
      <Animated.View entering={FadeIn.delay(200).duration(800)} style={styles.avatarContainer}>
        <DelaAvatar state={delaState} size={100} />
      </Animated.View>

      <KeyboardAvoidingView
        style={styles.chatArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Chat Messages */}
        <ScrollView
          ref={scrollRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {chatItems.map(item => {
            switch (item.type) {
              case 'dela':
                return <ChatBubble key={item.id} text={item.text || ''} isUser={false} />;
              case 'user':
                return <ChatBubble key={item.id} text={item.text || ''} isUser={true} />;
              case 'typing':
                return <TypingIndicator key={item.id} />;
              case 'choices':
                return (
                  <Animated.View key={item.id} entering={FadeInDown.delay(100).springify()}>
                    <ChoiceChips
                      choices={item.choices || []}
                      onSelect={handleChoiceSelect}
                      disabled={!!item.selectedChoiceId || isProcessing}
                      selectedId={item.selectedChoiceId}
                    />
                  </Animated.View>
                );
              case 'goal-card':
                return (
                  <Animated.View key={item.id} entering={FadeInDown.springify()} style={styles.goalCard}>
                    <Text style={styles.goalCardTitle}>🎯 {item.goalSuggestion?.title}</Text>
                    <Text style={styles.goalCardDesc}>{item.goalSuggestion?.description}</Text>
                    <View style={styles.goalCardMilestones}>
                      {item.goalSuggestion?.subtasks.map((subtask, i) => (
                        <View key={i} style={styles.milestoneRow}>
                          <Text style={styles.milestoneCheck}>○</Text>
                          <Text style={styles.milestoneText}>{subtask}</Text>
                        </View>
                      ))}
                    </View>
                  </Animated.View>
                );
              default:
                return null;
            }
          })}

          {/* Finish button */}
          {isFinished && (
            <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.finishContainer}>
              <TouchableOpacity style={styles.finishButton} onPress={handleFinish} activeOpacity={0.8}>
                <Text style={styles.finishButtonText}>🦊 Let's Go!</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </ScrollView>

        {/* Text Input (shown for name and delayed dream steps) */}
        {showTextInput && (
          <Animated.View entering={FadeInDown.duration(300)} style={styles.inputBar}>
            <TextInput
              style={styles.textInput}
              placeholder={DELA_STEPS[currentStep].placeholder || 'Type here...'}
              placeholderTextColor="#64748B"
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleTextSubmit}
              returnKeyType="send"
              autoFocus={currentStep === 0}
              maxLength={200}
            />
            <TouchableOpacity
              style={[styles.sendButton, inputText.trim() ? styles.sendButtonActive : null]}
              onPress={handleTextSubmit}
              disabled={!inputText.trim()}
            >
              <Text style={styles.sendButtonText}>→</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </KeyboardAvoidingView>

      {/* Decorative circles */}
      <View style={styles.decorCircle1} />
      <View style={styles.decorCircle2} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  avatarContainer: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 8,
  },
  chatArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 15,
    color: '#E2E8F0',
    borderWidth: 1,
    borderColor: '#334155',
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonActive: {
    backgroundColor: '#F47B64',
  },
  sendButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  goalCard: {
    marginHorizontal: 52,
    marginBottom: 12,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  goalCardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F0A53A',
    marginBottom: 8,
  },
  goalCardDesc: {
    fontSize: 13,
    color: '#94A3B8',
    lineHeight: 18,
    marginBottom: 12,
  },
  goalCardMilestones: {
    gap: 6,
  },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  milestoneCheck: {
    color: '#F47B64',
    fontSize: 14,
    marginTop: 1,
  },
  milestoneText: {
    color: '#CBD5E1',
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  finishContainer: {
    paddingHorizontal: 52,
    paddingTop: 8,
    paddingBottom: 16,
  },
  finishButton: {
    backgroundColor: '#10B981',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  finishButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  decorCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(244, 123, 100, 0.03)',
  },
  decorCircle2: {
    position: 'absolute',
    bottom: 200,
    left: -150,
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: 'rgba(240, 165, 58, 0.02)',
  },
});

export default OnboardingChatScreen;
```

- [ ] **Step 2: Verify no TypeScript errors**

Run: `npx tsc --noEmit 2>&1 | grep "OnboardingChat" | head -10`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/screens/OnboardingChatScreen.tsx
git commit -m "feat: add OnboardingChatScreen with Dela conversational flow"
```

---

### Task 8: Wire Up — Replace Old Onboarding

**Files:**
- Modify: `App.tsx` (swap import, 1 line change)
- Delete: `src/screens/OnboardingScreen.tsx`

- [ ] **Step 1: Update App.tsx import**

In `App.tsx`, change line 16 from:

```typescript
import OnboardingScreen from './src/screens/OnboardingScreen';
```

to:

```typescript
import OnboardingChatScreen from './src/screens/OnboardingChatScreen';
```

- [ ] **Step 2: Update the render line**

In `App.tsx`, change line 252 from:

```typescript
  if (showOnboarding) return <><StatusBar style="light" /><OnboardingScreen onComplete={() => setShowOnboarding(false)} /></>;
```

to:

```typescript
  if (showOnboarding) return <><StatusBar style="light" /><OnboardingChatScreen onComplete={() => setShowOnboarding(false)} /></>;
```

- [ ] **Step 3: Delete old OnboardingScreen**

```bash
rm src/screens/OnboardingScreen.tsx
```

- [ ] **Step 4: Verify build**

Run: `npx tsc --noEmit 2>&1 | head -20`
Expected: No errors related to OnboardingScreen

- [ ] **Step 5: Commit**

```bash
git add App.tsx
git rm src/screens/OnboardingScreen.tsx
git commit -m "feat: replace old carousel onboarding with Dela chat onboarding"
```

---

### Task 9: Rebrand AI Assistant to Dela

**Files:**
- Modify: `src/screens/AIAssistantScreen.tsx`

- [ ] **Step 1: Update header and avatar**

In `AIAssistantScreen.tsx`, change the header gradient colors (line 341):

```typescript
      <LinearGradient colors={['#667eea', '#764ba2']} style={styles.header}>
```

to:

```typescript
      <LinearGradient colors={['#F47B64', '#F0A53A']} style={styles.header}>
```

- [ ] **Step 2: Update header text**

Change the header center content (lines 345-348):

```typescript
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>✨ AI Assistant</Text>
          <Text style={styles.headerSubtitle}>Your goal coach</Text>
        </View>
```

to:

```typescript
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>🦊 Dela</Text>
          <Text style={styles.headerSubtitle}>Your clever fox coach</Text>
        </View>
```

- [ ] **Step 3: Update AI avatar emoji**

Change the AI avatar in the message bubble (line 379):

```typescript
                  <Text style={styles.aiAvatar}>🤖</Text>
```

to:

```typescript
                  <Text style={styles.aiAvatar}>🦊</Text>
```

Also update the typing indicator avatar (line 419):

```typescript
              <Text style={styles.aiAvatar}>🤖</Text>
```

to:

```typescript
              <Text style={styles.aiAvatar}>🦊</Text>
```

- [ ] **Step 4: Personalize the welcome message**

Add import for StorageService at the top (if not already imported) and update the welcome message effect. Replace the welcome message `useEffect` (lines 201-212):

```typescript
  useEffect(() => {
    const loadWelcome = async () => {
      const onboardingProfile = await StorageService.getOnboardingProfile();
      const name = onboardingProfile?.displayName;
      const welcomeMsg: ChatMessage = {
        id: 'welcome',
        text: aiAvailable
          ? name
            ? `Hey ${name}! 🦊 Ready to chase some goals today? I remember everything about you — let's make progress!`
            : "Hey there! 🦊 I'm Dela, your clever fox coach. What would you like to work on today?"
          : "🦊 I'm having a fox nap moment — AI is temporarily unavailable. Check your internet connection and try again!",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages([welcomeMsg]);
    };
    loadWelcome();
  }, []);
```

- [ ] **Step 5: Update AI context to include onboarding profile**

In the `sendMessage` function, update the context building (around lines 233-236):

```typescript
      const goals = await StorageService.getGoals();
      const profile = await StorageService.getProfile();
      const context = `User has ${goals.length} active goals${goals.length > 0 ? `: ${goals.slice(0, 3).map(g => g.title).join(', ')}` : ''}. Level ${profile.level}, ${profile.xp} XP.`;
```

to:

```typescript
      const goals = await StorageService.getGoals();
      const profile = await StorageService.getProfile();
      const onboardingProfile = await StorageService.getOnboardingProfile();
      let context = `User has ${goals.length} active goals${goals.length > 0 ? `: ${goals.slice(0, 3).map(g => g.title).join(', ')}` : ''}. Level ${profile.level}, ${profile.xp} XP.`;
      if (onboardingProfile) {
        context += ` Name: ${onboardingProfile.displayName}. Focus: ${onboardingProfile.focusArea}. Blocker: ${onboardingProfile.blocker}. Daily time: ${onboardingProfile.dailyTime}. Motivation style: ${onboardingProfile.motivationStyle}.`;
      }
```

- [ ] **Step 6: Commit**

```bash
git add src/screens/AIAssistantScreen.tsx
git commit -m "feat: rebrand AI Assistant to Dela with personalized welcome and profile context"
```

---

### Task 10: Update Cloud Function — Dela Persona

**Files:**
- Modify: `functions/src/index.ts`

- [ ] **Step 1: Update the chat system prompt**

Find the chat system prompt (around line 975):

```typescript
        "You are a friendly, concise, non-judgmental AI coach in Delayn't. " +
          "Always respond in warm, practical language. Return only JSON.",
```

Replace with:

```typescript
        "You are Dela, a clever fox AI coach in the Delayn't app. " +
          "Personality: witty, warm, slightly sassy — like a smart friend who happens to be a fox. " +
          "Use fox metaphors occasionally (outfox your excuses, sharp as a fox). " +
          "Keep responses concise and actionable. Return only JSON.",
```

- [ ] **Step 2: Verify cloud functions build**

Run: `cd functions && npx tsc --noEmit 2>&1 | head -10`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add functions/src/index.ts
git commit -m "feat: update AI system prompt with Dela fox personality"
```

---

### Task 11: Install rive-react-native Dependency

**Files:**
- Modify: `package.json`

This installs the Rive dependency for future Phase 2 use. DelaAvatar currently uses SVG+Reanimated but we want the package ready.

- [ ] **Step 1: Install rive-react-native**

```bash
npx expo install rive-react-native
```

- [ ] **Step 2: Verify install succeeded**

Run: `grep "rive-react-native" package.json`
Expected: Shows the package in dependencies

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install rive-react-native for Phase 2 mascot animations"
```

---

### Task 12: Manual Testing Checklist

No code changes — verify the full flow works.

- [ ] **Step 1: Reset onboarding state for testing**

Open the app and run this in the React Native debugger or add a temporary button:

```typescript
// Temporary: clear onboarding to re-trigger it
await AsyncStorage.removeItem('@delaynnt_onboarding');
await AsyncStorage.removeItem('@delayn_onboarding_profile');
```

Or simply uninstall and reinstall the app.

- [ ] **Step 2: Verify full onboarding flow**

Walk through the complete flow:
1. App launches → Dela greets with intro messages
2. Name input → type name, press send → Dela reacts with name
3. Focus area → tap a choice chip → Dela reacts
4. Blocker → tap a choice → Dela reacts
5. Daily time → tap a choice → Dela reacts
6. Motivation style → tap a choice → Dela reacts
7. Delayed dream → type a dream, press send → Dela thinks (loading) → goal card appears
8. "Let's Go" button → navigates to main app

Expected: Smooth flow, no crashes, haptic feedback on interactions, goal visible on HomeScreen.

- [ ] **Step 3: Verify AI Assistant rebrand**

Navigate to the AI Assistant screen:
1. Header shows "🦊 Dela" with coral gradient
2. Welcome message uses user's name
3. AI avatar shows 🦊 not 🤖
4. Typing indicator shows 🦊

- [ ] **Step 4: Verify data persistence**

Check AsyncStorage and Firestore:
1. `@delayn_onboarding_profile` contains all answers
2. Firestore `users/{uid}` has `onboardingProfile` field
3. Goal was created and visible on HomeScreen

- [ ] **Step 5: Verify offline fallback**

Turn off internet before step 6 (delayed dream submission):
1. Dela shows fallback message ("fox brain is foggy")
2. Generic goal is created
3. Onboarding completes normally — no crash
