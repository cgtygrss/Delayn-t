/**
 * Delayn't - Motivational Data
 * 
 * Quotes and motivational content to inspire users
 */

export const motivationalQuotes = [
  {
    id: '1',
    text: "The best time to plant a tree was 20 years ago. The second best time is now.",
    author: "Chinese Proverb",
    category: 'action',
  },
  {
    id: '2',
    text: "Stop waiting for the perfect moment. Take the moment and make it perfect.",
    author: "Unknown",
    category: 'action',
  },
  {
    id: '3',
    text: "A year from now you will wish you had started today.",
    author: "Karen Lamb",
    category: 'time',
  },
  {
    id: '4',
    text: "The only way to do great work is to love what you do. If you haven't found it yet, keep looking. Don't settle.",
    author: "Steve Jobs",
    category: 'passion',
  },
  {
    id: '5',
    text: "Your life does not get better by chance, it gets better by change.",
    author: "Jim Rohn",
    category: 'change',
  },
  {
    id: '6',
    text: "Don't watch the clock; do what it does. Keep going.",
    author: "Sam Levenson",
    category: 'persistence',
  },
  {
    id: '7',
    text: "The future depends on what you do today.",
    author: "Mahatma Gandhi",
    category: 'action',
  },
  {
    id: '8',
    text: "You don't have to be great to start, but you have to start to be great.",
    author: "Zig Ziglar",
    category: 'action',
  },
  {
    id: '9',
    text: "Procrastination is the thief of time.",
    author: "Edward Young",
    category: 'time',
  },
  {
    id: '10',
    text: "The only impossible journey is the one you never begin.",
    author: "Tony Robbins",
    category: 'action',
  },
  {
    id: '11',
    text: "Twenty years from now you will be more disappointed by the things you didn't do than by the ones you did.",
    author: "Mark Twain",
    category: 'regret',
  },
  {
    id: '12',
    text: "Life is what happens when you're busy making other plans.",
    author: "John Lennon",
    category: 'life',
  },
  {
    id: '13',
    text: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
    category: 'action',
  },
  {
    id: '14',
    text: "Don't count the days, make the days count.",
    author: "Muhammad Ali",
    category: 'time',
  },
  {
    id: '15',
    text: "It's not about having time, it's about making time.",
    author: "Unknown",
    category: 'time',
  },
];

export const pushNotificationMessages = [
  {
    title: "⏰ Time to take action!",
    body: "Your goals are waiting. What will you accomplish today?",
  },
  {
    title: "🔥 Don't break the streak!",
    body: "You've been making progress. Keep the momentum going!",
  },
  {
    title: "💪 Remember why you started",
    body: "Your future self will thank you for starting today.",
  },
  {
    title: "🎯 Goal check-in",
    body: "Have you made progress on your goals today?",
  },
  {
    title: "⚡ Quick win?",
    body: "Even 5 minutes of progress counts. What can you do right now?",
  },
  {
    title: "🌅 New day, new opportunity",
    body: "Today is another chance to work on what matters most.",
  },
  {
    title: "📈 Progress update",
    body: "Open Delayn't to log your progress and stay motivated!",
  },
];

export const achievementTitles = {
  firstGoal: {
    title: "🎯 First Step",
    description: "Added your first goal",
  },
  firstComplete: {
    title: "✅ Mission Accomplished",
    description: "Completed your first goal",
  },
  weekStreak: {
    title: "🔥 Week Warrior",
    description: "7-day streak achieved",
  },
  monthStreak: {
    title: "💎 Monthly Master",
    description: "30-day streak achieved",
  },
  fiveGoals: {
    title: "⭐ Goal Setter",
    description: "Added 5 goals",
  },
  tenGoals: {
    title: "🌟 Ambitious Soul",
    description: "Added 10 goals",
  },
  perfectWeek: {
    title: "👑 Perfect Week",
    description: "Made progress every day for a week",
  },
  earlyBird: {
    title: "🌅 Early Bird",
    description: "Logged progress before 8 AM",
  },
  nightOwl: {
    title: "🦉 Night Owl",
    description: "Logged progress after 10 PM",
  },
  comeback: {
    title: "💪 Comeback Kid",
    description: "Returned after 7+ days away",
  },
};

export const categoryEmojis: Record<string, string> = {
  health: '💪',
  career: '💼',
  education: '📚',
  finance: '💰',
  relationships: '❤️',
  personal: '🌱',
  travel: '✈️',
  creativity: '🎨',
  default: '⭐',
};

export const priorityEmojis: Record<string, string> = {
  high: '🔥',
  medium: '⚡',
  low: '💤',
};

export default {
  motivationalQuotes,
  pushNotificationMessages,
  achievementTitles,
  categoryEmojis,
  priorityEmojis,
};
