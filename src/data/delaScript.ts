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
