# Dela Mascot Onboarding Redesign

**Date:** 2026-04-06
**Status:** Approved
**Scope:** Replace static carousel onboarding with mascot-led conversational onboarding + integrate mascot across the app

---

## Overview

Replace the existing 4-slide carousel onboarding with an interactive chat experience led by **Dela**, a clever fox mascot. Dela asks personal questions to build a user profile, then uses AI to create a personalized first goal. The same mascot identity carries into the AI Assistant screen and other touchpoints across the app.

### Key Decisions

| Decision | Choice | Reasoning |
|----------|--------|-----------|
| Mascot animal | Fox | Clever, quick, resourceful -- fits AI coach personality |
| Animation tech | Rive (with SVG+Reanimated Phase 1 fallback) | Interactive state machine, reactive to user input, small file size |
| Chat architecture | Scripted flow + AI finale | Reliable first impression, works offline until goal creation, uses only 1 AI call |
| Interactivity | Full chat simulation with tap choices + text input | Engaging, personalized, builds user profile |

---

## 1. Onboarding Chat Flow

### Conversation Script (6 Steps)

| # | Dela Says | Input Type | Rive State | Saved As |
|---|-----------|------------|------------|----------|
| 1 | Intro + "What should I call you?" | Text input | greeting -> idle | `profile.displayName` |
| 2 | "Nice! What area needs attention?" | 7 choice chips | curious | `profile.focusArea` |
| 3 | "What usually stops you?" | 5 choice chips | thinking | `profile.blocker` |
| 4 | "How much daily time?" | 4 choice chips | encouraging | `profile.dailyTime` |
| 5 | "What motivates you more?" | 4 choice chips | curious | `profile.motivationStyle` |
| 6 | "What's the ONE thing you keep delaying?" | Text input | encouraging -> thinking (AI call) -> celebrating | `profile.delayedDream` + AI creates goal |

### Choice Options

**Step 2 - Focus Area (7 options):**
- Career, Health, Education, Finance, Relationships, Creativity, Travel

**Step 3 - Blocker (5 options):**
- No time, No motivation, Don't know where to start, Fear of failure, Too many goals at once

**Step 4 - Daily Time (4 options):**
- 5 min, 15 min, 30 min, 1 hour+

**Step 5 - Motivation Style (4 options):**
- Gentle encouragement, Tough love, Data & progress tracking, Social accountability

### Dela's Personality Lines (Pre-scripted)

Each choice triggers a short reaction from Dela before the next question. 2-3 random variants per answer to feel natural. Examples:

- **After name:** "Nice to meet you, {name}! A fox never forgets a name."
- **After Career:** "Career moves? Love it. Let's make your boss jealous."
- **After Health:** "Health first -- smart fox move. Your future self is already thanking you."
- **After "No time":** "Ah, the classic. Spoiler: you have time. We'll find it together."
- **After "Fear of failure":** "Fun fact: every fox fails at hunting 7 out of 10 times. We just try again."
- **After goal text:** "Oh, I LOVE this one! Give me a second to craft something special..."

### UI Layout

- **Top:** Dela avatar (120px, coral gradient background, Rive/SVG animation)
- **Middle:** Scrollable chat area with bubbles (Dela = left with fox avatar, User = right coral)
- **Bottom:** Input area -- text field for steps 1 & 6, choice chips for steps 2-5
- **Background:** Dark theme `#0F172A` matching the app
- **Animations:** Chat bubbles fade in with Reanimated FadeInDown, choice chips stagger entrance, haptic feedback on selection

---

## 2. Data Model

### Firestore: `users/{uid}` (Extended)

New nested object added to existing user document. No changes to existing fields.

```typescript
interface OnboardingProfile {
  displayName: string;
  focusArea: 'career' | 'health' | 'education' | 'finance' | 'relationships' | 'creativity' | 'travel';
  blocker: 'no_time' | 'no_motivation' | 'dont_know_start' | 'fear_of_failure' | 'too_many_goals';
  dailyTime: '5min' | '15min' | '30min' | '1hour_plus';
  motivationStyle: 'gentle' | 'tough_love' | 'data_tracking' | 'social';
  delayedDream: string;
  completedAt: string; // ISO timestamp
}
```

### Storage Strategy

- **Progressive save:** Each step's answer is saved to AsyncStorage immediately (key: `@delayn_onboarding_profile`), so progress survives app crashes
- **Firestore sync:** Full profile written to Firestore `users/{uid}.onboardingProfile` on onboarding completion
- **Read by AI:** AI Assistant reads onboardingProfile from AsyncStorage to personalize responses

---

## 3. Rive Animation States

Single `.riv` file with state machine called **"DelaController"**.

| State | Behavior | Trigger | Type |
|-------|----------|---------|------|
| `idle` | Breathing, slow tail wag, occasional blink | Default | Loop |
| `greeting` | Wave paw, ears perk up, big smile | `greet` trigger | One-shot -> idle |
| `curious` | Head tilt, ears rotate, eyes widen | `askQuestion` trigger | One-shot -> idle |
| `thinking` | Paw on chin, eyes look up, tail slow | `isThinking` boolean | Loop until exit |
| `encouraging` | Thumbs up, nodding, warm smile | `react` trigger | One-shot -> idle |
| `celebrating` | Jumping, confetti particles, tail rapid wag | `celebrate` trigger | One-shot -> idle |

### Rive Inputs

```
Trigger inputs: greet, askQuestion, react, startThink, celebrate
Boolean inputs: isThinking
```

### Placeholder Strategy (Phase 1)

DelaAvatar component renders a static SVG fox with Reanimated micro-animations:
- Breathing: subtle scale oscillation (0.97 - 1.03)
- Blink: opacity pulse on eyes every 3-5 seconds
- Tail wag: rotation oscillation on tail element
- State changes: crossfade between expression variants

Same component API: `<DelaAvatar state="greeting" size={120} />`

When `.riv` file is ready (Phase 2), swap internal implementation. Parent code unchanged.

---

## 4. AI Goal Creation (Step 6)

### Prompt

Uses existing `aiGenerateContent` cloud function with Dela-specific system prompt:

```
You are Dela, a clever fox AI coach in the Delayn't app.
Create a goal for a user who wants to: "{delayedDream}"
Their profile: focus={focusArea}, blocker={blocker},
daily_time={dailyTime}, motivation={motivationStyle}

Return a goal with title, description, category, priority,
and 4-6 realistic subtasks/milestones.
Tailor difficulty to their available time.
Match tone to their motivation style.
```

### Response Shape

Reuses existing `ChatGoalSuggestion` interface. Goal created via existing `StorageService.createRandomGoal()`.

### Fallback

If AI call fails (offline, API error, timeout):
1. Create a generic goal from `focusArea` + `delayedDream` text as title
2. Add 3 generic milestones based on category
3. Show Dela saying "My fox brain is a bit foggy right now, but I made you a starter goal. You can always ask me to improve it later!"
4. Onboarding completes normally -- never blocks

---

## 5. Dela Across the App

### AI Assistant Screen Changes

| Element | Before | After |
|---------|--------|-------|
| Header title | `AI Assistant` | `Dela` |
| Header subtitle | `Your goal coach` | `Your clever fox coach` |
| Header gradient | `#667eea -> #764ba2` | `#F47B64 -> #F0A53A` (brand coral) |
| AI avatar | `🤖` | `🦊` with coral gradient circle |
| Welcome message | Generic | Personalized: "Hey {name}! Ready to chase goals?" |
| AI system prompt | Generic assistant | Dela personality + user profile context |

### Updated AI System Prompt

```
You are Dela, a clever fox AI coach in the Delayn't app.

Personality:
- Witty, warm, slightly sassy -- like a smart friend
- Use fox metaphors occasionally ("outfox your excuses")
- Keep responses concise and actionable
- Match the user's motivation style: {motivationStyle}

User context:
- Name: {displayName}
- Focus area: {focusArea}
- Biggest blocker: {blocker}
- Daily time: {dailyTime}
- Delayed dream: {delayedDream}

Tailor advice to their time constraints and blocker.
If they said "no_time", suggest micro-actions.
If they said "fear_of_failure", be encouraging.
If motivation is "tough_love", be direct and challenging.
```

### Other Touchpoints

| Location | Dela Presence |
|----------|---------------|
| Home empty state | Dela says "No goals yet? Let's fix that!" with link to add goal |
| Goal completion popup | Dela celebrates: "Another dream un-delayed!" |
| Push notifications | Dela's voice: "Hey {name}, your fox senses are tingling -- you haven't checked in today!" |

---

## 6. File Structure

### New Files (6)

| File | Purpose |
|------|---------|
| `src/screens/OnboardingChatScreen.tsx` | Main onboarding screen -- chat simulation, step engine, AI goal creation |
| `src/components/dela/DelaAvatar.tsx` | Reusable Dela component -- Rive/SVG animation, state triggers |
| `src/components/dela/ChatBubble.tsx` | Animated chat bubble -- Dela (left) and user (right) variants |
| `src/components/dela/ChoiceChips.tsx` | Tappable choice chips -- animated entrance, selection highlight, haptics |
| `src/data/delaScript.ts` | Conversation script data -- all steps, lines, choices, reactions |
| `assets/animations/dela.riv` | Rive animation file (placeholder SVG until designed) |

### Modified Files (6)

| File | Changes |
|------|---------|
| `App.tsx` | Replace `OnboardingScreen` import with `OnboardingChatScreen` |
| `src/screens/AIAssistantScreen.tsx` | Rebrand to Dela: header, avatar, welcome message, system prompt |
| `src/services/storage.ts` | Add `saveOnboardingProfile()` and `getOnboardingProfile()` |
| `src/services/firestoreService.ts` | Add `saveOnboardingProfile(uid, profile)` |
| `src/services/aiService.ts` | Add `generateOnboardingGoal(profile)` |
| `functions/src/index.ts` | Update system prompt with Dela personality when profile present |

### Deleted Files (1)

| File | Reason |
|------|--------|
| `src/screens/OnboardingScreen.tsx` | Replaced by OnboardingChatScreen |

### New Dependencies (1)

| Package | Purpose | Bundle Impact |
|---------|---------|---------------|
| `rive-react-native` | Rive animation runtime | ~200KB |

---

## 7. What Does NOT Change

- AI service logic, caching, daily limits
- Goal data model, streaks, milestones
- Chat with friends (real messaging)
- Premium/freemium model
- Navigation structure (no new tabs/routes)
- Auth flow (onboarding still comes after auth)
- Theme system (DelaAvatar is theme-aware)
