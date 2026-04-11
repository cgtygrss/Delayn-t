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

// ── Step 1: Name (always the same) ──────────────────────────────

export const STEP_NAME: DelaStep = {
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
};

// ── Step 2: Focus Area (always the same) ─────────────────────────

export const STEP_FOCUS_AREA: DelaStep = {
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
};

// ── Step 3: Blocker — ADAPTIVE per focus area ────────────────────

const BLOCKER_BASE: DelaChoice[] = [
  { id: 'no_time', emoji: '⏰', label: 'No time' },
  { id: 'no_motivation', emoji: '😴', label: 'No motivation' },
  { id: 'dont_know_start', emoji: '🤷', label: "Don't know where to start" },
  { id: 'fear_of_failure', emoji: '😰', label: 'Fear of failure' },
  { id: 'too_many_goals', emoji: '🎯', label: 'Too many goals at once' },
];

const BLOCKER_EXTRAS: Record<string, DelaChoice[]> = {
  career: [
    { id: 'impostor_syndrome', emoji: '🎭', label: 'Impostor syndrome' },
    { id: 'toxic_workplace', emoji: '🏢', label: 'Toxic workplace' },
  ],
  health: [
    { id: 'lack_discipline', emoji: '🍕', label: 'Lack of discipline' },
    { id: 'physical_limitation', emoji: '🩹', label: 'Physical limitation' },
  ],
  education: [
    { id: 'info_overload', emoji: '🤯', label: 'Information overload' },
    { id: 'cost_barrier', emoji: '💸', label: "It's too expensive" },
  ],
  finance: [
    { id: 'spending_habits', emoji: '🛍️', label: 'Bad spending habits' },
    { id: 'debt', emoji: '📉', label: 'Existing debt' },
  ],
  relationships: [
    { id: 'trust_issues', emoji: '🔒', label: 'Trust issues' },
    { id: 'communication', emoji: '🗣️', label: 'Communication is hard' },
  ],
  creativity: [
    { id: 'perfectionism', emoji: '✨', label: 'Perfectionism' },
    { id: 'creative_block', emoji: '🧱', label: 'Creative block' },
  ],
  travel: [
    { id: 'budget', emoji: '💸', label: 'Budget constraints' },
    { id: 'planning_overwhelm', emoji: '🗺️', label: 'Planning overwhelm' },
  ],
};

const BLOCKER_MESSAGES: Record<string, string[]> = {
  career: ["When it comes to your career, what's holding you back the most?"],
  health: ["Health goals can be tricky. What's your biggest roadblock?"],
  education: ["Learning is a journey. What keeps getting in your way?"],
  finance: ["Money stuff is personal. What's stopping you from financial progress?"],
  relationships: ["Relationships take work. What makes it hard for you?"],
  creativity: ["Creative blocks are real. What's keeping you stuck?"],
  travel: ["Adventure needs planning. What usually stops you from traveling?"],
};

const BLOCKER_REACTIONS: DelaReaction[] = [
  { choiceId: 'no_time', lines: ["Ah, the classic. Spoiler: you have time. We'll find it together. ⏰", "Time is tricky, but I'll help you find pockets you didn't know existed."] },
  { choiceId: 'no_motivation', lines: ["Motivation is overrated. Habits are where the magic is. Let me show you. ✨", "Even I have lazy fox days. The trick is tiny steps."] },
  { choiceId: 'dont_know_start', lines: ["That's literally why I exist! I'll break everything into bite-sized pieces. 🧩", "Starting is the hardest part. But I've got a plan for that."] },
  { choiceId: 'fear_of_failure', lines: ["Fun fact: every fox fails at hunting 7 out of 10 times. We just try again. 🦊", "Failure is just research. Let's reframe that fear into fuel."] },
  { choiceId: 'too_many_goals', lines: ["Focus is a superpower. Let's narrow it down to what really matters. 🎯", "Too many tabs open? Let's close a few and focus on the big one."] },
  { choiceId: 'impostor_syndrome', lines: ["Even the best foxes feel like fakers sometimes. You belong here. 💪", "Impostor syndrome means you're growing. Let's channel that energy."] },
  { choiceId: 'toxic_workplace', lines: ["Ugh, that's tough. Let's build your escape plan. 🚀", "You deserve better. Let's figure out your next move."] },
  { choiceId: 'lack_discipline', lines: ["Discipline is a muscle. We'll train it together, one rep at a time. 💪", "It's not about willpower — it's about systems. I've got a few tricks."] },
  { choiceId: 'physical_limitation', lines: ["We work with what we've got. Let's find what works for YOUR body. 🌟", "Every body is different. Let's build a plan that fits you perfectly."] },
  { choiceId: 'info_overload', lines: ["Too many courses, too many books? Let's cut through the noise. 🎯", "Analysis paralysis is real. I'll help you pick ONE thing and stick to it."] },
  { choiceId: 'cost_barrier', lines: ["There are incredible free resources out there. Let me guide you. 📚", "Education doesn't have to be expensive. Let's be resourceful foxes."] },
  { choiceId: 'spending_habits', lines: ["No judgment! Let's build awareness first, then tackle the habits. 💰", "The first step is knowing where your money goes. We'll figure it out."] },
  { choiceId: 'debt', lines: ["Debt feels heavy, but it's solvable. One payment at a time. 📈", "Let's make a plan to shrink that number. You've got this."] },
  { choiceId: 'trust_issues', lines: ["Trust takes time to rebuild. Small steps, big patience. 💛", "Been burned before? I get it. Let's work on this gently."] },
  { choiceId: 'communication', lines: ["Communication is a skill, not a talent. We can practice! 🗣️", "Most people struggle with this. Let's build your toolkit."] },
  { choiceId: 'perfectionism', lines: ["Done is better than perfect. Let's embrace the messy first draft! 🎨", "Perfectionism is procrastination in a fancy outfit. Let's fix that."] },
  { choiceId: 'creative_block', lines: ["Creative blocks are temporary. Let's try some unblocking tricks. ✨", "Even the greatest artists get stuck. The trick is to just START."] },
  { choiceId: 'budget', lines: ["Travel can be surprisingly affordable with the right tricks. ✈️", "Budget fox here! Let me show you how to travel smart."] },
  { choiceId: 'planning_overwhelm', lines: ["Planning a trip can feel like a job. Let me simplify it for you. 🗺️", "Overwhelmed? Let's break it into bite-sized booking steps."] },
];

export function getBlockerStep(focusArea: string): DelaStep {
  const extras = BLOCKER_EXTRAS[focusArea] || [];
  const choices = [...BLOCKER_BASE, ...extras];
  const messages = BLOCKER_MESSAGES[focusArea] || ["Alright, real talk now. What usually stops you from going after what you want?"];

  return {
    id: 'blocker',
    delaMessages: messages,
    inputType: 'choices',
    choices,
    reactions: BLOCKER_REACTIONS,
    riveState: 'thinking',
    profileKey: 'blocker',
  };
}

// ── Step 4: Daily Time — ADAPTIVE per focus area ─────────────────

const DAILY_TIME_MESSAGES: Record<string, string[]> = {
  career: ["Got it. How much time can you invest in your career growth each day?"],
  health: ["Now, how much time can you realistically dedicate to your health daily?"],
  education: ["Learning takes time. How much can you set aside each day?"],
  finance: ["Managing money doesn't take long. How much daily time can you spare?"],
  relationships: ["Relationships need attention. How much time can you give daily?"],
  creativity: ["Creative time is sacred. How much can you protect each day?"],
  travel: ["Planning takes time. How much daily time can you dedicate to it?"],
};

export function getDailyTimeStep(focusArea: string): DelaStep {
  const messages = DAILY_TIME_MESSAGES[focusArea] || ["Got it. Now, how much time can you realistically dedicate each day?"];

  return {
    id: 'dailyTime',
    delaMessages: messages,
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
  };
}

// ── Step 5: Motivation Style (same for all) ──────────────────────

export const STEP_MOTIVATION_STYLE: DelaStep = {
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
};

// ── Step 6: Delayed Dream — ADAPTIVE per focus area ──────────────

const DREAM_PLACEHOLDERS: Record<string, string> = {
  career: "e.g., Get promoted, switch to tech, start freelancing...",
  health: "e.g., Run a marathon, lose 10kg, quit smoking...",
  education: "e.g., Learn Python, get an MBA, pass the bar exam...",
  finance: "e.g., Save $10k, start investing, pay off credit card...",
  relationships: "e.g., Reconnect with old friends, find a partner...",
  creativity: "e.g., Write a novel, learn guitar, start a YouTube channel...",
  travel: "e.g., Visit Japan, backpack Europe, road trip across the US...",
};

const DREAM_MESSAGES: Record<string, string[]> = {
  career: [
    "Okay {name}, I know you pretty well now. Time for the big one...",
    "What's ONE career goal you keep pushing to 'next month'? 💼",
  ],
  health: [
    "Okay {name}, I know you pretty well now. Time for the big one...",
    "What's ONE health goal you've been putting off? 💪",
  ],
  education: [
    "Okay {name}, I know you pretty well now. Time for the big one...",
    "What's ONE thing you've been wanting to learn but keep delaying? 📚",
  ],
  finance: [
    "Okay {name}, I know you pretty well now. Time for the big one...",
    "What's ONE financial goal you keep saying 'I'll start next month'? 💰",
  ],
  relationships: [
    "Okay {name}, I know you pretty well now. Time for the big one...",
    "What's ONE relationship goal you've been avoiding? ❤️",
  ],
  creativity: [
    "Okay {name}, I know you pretty well now. Time for the big one...",
    "What's ONE creative project you keep dreaming about but never start? 🎨",
  ],
  travel: [
    "Okay {name}, I know you pretty well now. Time for the big one...",
    "What's ONE trip you keep saying 'someday' about? ✈️",
  ],
};

export function getDelayedDreamStep(focusArea: string): DelaStep {
  const messages = DREAM_MESSAGES[focusArea] || [
    "Okay {name}, I know you pretty well now. Time for the big one...",
    "What's ONE thing you've been saying 'I'll do it tomorrow' about? 🪄",
  ];
  const placeholder = DREAM_PLACEHOLDERS[focusArea] || "e.g., Start saving for a house...";

  return {
    id: 'delayedDream',
    delaMessages: messages,
    inputType: 'text',
    placeholder,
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
  };
}

// ── Build the full step list dynamically ─────────────────────────

export function buildSteps(focusArea: string): DelaStep[] {
  return [
    STEP_NAME,
    STEP_FOCUS_AREA,
    getBlockerStep(focusArea),
    getDailyTimeStep(focusArea),
    STEP_MOTIVATION_STYLE,
    getDelayedDreamStep(focusArea),
  ];
}

// ── Legacy export for backward compat ────────────────────────────
// Default steps (before focus area is known) — used for initial load
export const DELA_STEPS: DelaStep[] = buildSteps('career');

export const DELA_GOAL_CREATED_MESSAGES: string[] = [
  "Boom! 🎉 Your first goal is ready!",
  "I've created a personalized plan just for you. No more tomorrows — we start NOW.",
];

export const DELA_GOAL_FALLBACK_MESSAGE =
  "My fox brain is a bit foggy right now, but I made you a starter goal. You can always ask me to improve it later! 🦊";
