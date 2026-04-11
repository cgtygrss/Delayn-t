/**
 * Delayn't - AI Service
 *
 * Client now talks only to Firebase callable AI endpoints.
 * Provider keys stay server-side, and the client keeps a fast local
 * cache + pooled "inspire me" suggestions for lower latency and cost.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFunctions, httpsCallable } from 'firebase/functions';

import { initializeFirebase } from '../config/firebase';
import { getRandomGoal } from '../data/randomGoals';

type GoalPriority = 'high' | 'medium' | 'low';

const CACHE_PREFIX = '@ai_cache_';
const CACHE_DURATION_SHORT = 60 * 60 * 1000; // 1 hour
const CACHE_DURATION_WEEK = 7 * 24 * 60 * 60 * 1000; // 7 days
const AI_CALL_TIMEOUT_MS = 12_000;
const GOAL_POOL_MAX_AGE = 45 * 60 * 1000; // 45 min
const GOAL_POOL_TARGET_SIZE = 6;
const GOAL_POOL_LOW_WATERMARK = 2;
const GOAL_POOL_MAX_SIZE = 10;
const AI_FUNCTION_NAME = 'aiGenerateContent';

const ALLOWED_CATEGORIES = [
  'health',
  'career',
  'education',
  'finance',
  'relationships',
  'creativity',
  'travel',
  'personal',
] as const;

let functionsInstance: ReturnType<typeof getFunctions> | null = null;
const goalPoolMemory = new Map<string, AIGoalTemplate[]>();
const prefetchInFlight = new Map<string, Promise<void>>();

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

interface GoalPoolCachePayload {
  signature: string;
  goals: AIGoalTemplate[];
}

interface InspireGoalContext {
  title: string;
  category: string;
  priority: string;
}

function getFunctionsClient() {
  if (!functionsInstance) {
    const { app } = initializeFirebase();
    functionsInstance = getFunctions(app);
  }
  return functionsInstance;
}

function toRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asString(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const normalized = value.trim();
  return normalized || fallback;
}

function asStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  const cleaned = value
    .filter(item => typeof item === 'string')
    .map(item => item.trim())
    .filter(Boolean);
  return cleaned.length ? cleaned : fallback;
}

function normalizeCategory(value: unknown): string {
  const category = asString(value, 'personal').toLowerCase();
  if (ALLOWED_CATEGORIES.includes(category as (typeof ALLOWED_CATEGORIES)[number])) {
    return category;
  }
  return 'personal';
}

function normalizePriority(value: unknown): GoalPriority {
  const priority = asString(value, 'medium').toLowerCase();
  if (priority === 'high') return 'high';
  if (priority === 'low') return 'low';
  return 'medium';
}

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return (hash >>> 0).toString(36);
}

function sanitizeExistingGoals(existingGoals?: InspireGoalContext[]): InspireGoalContext[] {
  if (!Array.isArray(existingGoals)) return [];

  return existingGoals.slice(-8).map(goal => ({
    title: asString(goal?.title, 'Untitled Goal').slice(0, 80),
    category: normalizeCategory(goal?.category),
    priority: normalizePriority(goal?.priority),
  }));
}

function buildGoalSignature(existingGoals?: InspireGoalContext[]): string {
  const goals = sanitizeExistingGoals(existingGoals);
  if (!goals.length) return 'default';

  const categoryCount: Record<string, number> = {};
  const priorityCount: Record<string, number> = {};

  goals.forEach(goal => {
    categoryCount[goal.category] = (categoryCount[goal.category] || 0) + 1;
    priorityCount[goal.priority] = (priorityCount[goal.priority] || 0) + 1;
  });

  const categoryPart = Object.entries(categoryCount)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([category, count]) => `${category}:${count}`)
    .join('|');

  const priorityPart = Object.entries(priorityCount)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([priority, count]) => `${priority}:${count}`)
    .join('|');

  return hashString(`${categoryPart}__${priorityPart}`);
}

function poolCacheKey(signature: string): string {
  return `goal_pool_v2_${signature}`;
}

function getWeekId(date = new Date()): string {
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((utcDate.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${utcDate.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function toGoalTemplate(value: unknown, prefix = 'ai'): AIGoalTemplate | null {
  const record = toRecord(value);
  if (!record) return null;

  const title = asString(record.title);
  const description = asString(record.description);
  if (!title || !description) return null;

  const subtasks = asStringArray(record.subtasks, [
    'Pick one tiny first step',
    'Set a 10-minute timer',
    'Complete that step now',
    'Plan your next step',
  ]).slice(0, 5);

  return {
    id: asString(record.id, `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`),
    title: title.slice(0, 80),
    description: description.slice(0, 280),
    category: normalizeCategory(record.category),
    priority: normalizePriority(record.priority),
    subtasks,
    emoji: asString(record.emoji, '✨'),
  };
}

function buildFallbackGoal(): AIGoalTemplate {
  const fallback = getRandomGoal();
  return {
    id: `fallback_${Date.now()}`,
    title: fallback.title,
    description: fallback.description,
    category: normalizeCategory(fallback.category),
    priority: normalizePriority(fallback.priority),
    subtasks: fallback.subtasks.slice(0, 5),
    emoji: '✨',
  };
}

function uniqueByTitle(goals: AIGoalTemplate[]): AIGoalTemplate[] {
  const seen = new Set<string>();
  const unique: AIGoalTemplate[] = [];

  goals.forEach(goal => {
    const key = goal.title.toLowerCase().trim();
    if (!key || seen.has(key)) return;
    seen.add(key);
    unique.push(goal);
  });

  return unique;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(message)), timeoutMs);
    promise
      .then(result => {
        clearTimeout(timeout);
        resolve(result);
      })
      .catch(error => {
        clearTimeout(timeout);
        reject(error);
      });
  });
}

function getErrorCode(error: unknown): string {
  const record = toRecord(error);
  const code = record?.code;
  return typeof code === 'string' ? code.toLowerCase() : '';
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  const record = toRecord(error);
  if (typeof record?.message === 'string') return record.message;
  return String(error);
}

function getErrorDetails(error: unknown): unknown {
  const record = toRecord(error);
  if (!record) return undefined;
  return record.details;
}

function toChatErrorMessage(error: unknown): string {
  const code = getErrorCode(error);
  const message = getErrorMessage(error).toLowerCase();

  if (message.includes('daily limit') || message.includes('free plan limit')) {
    return 'You reached your free daily AI limit (10 messages). Upgrade to Premium for unlimited access.';
  }

  if (
    code.includes('resource-exhausted') ||
    message.includes('resource-exhausted') ||
    message.includes('quota') ||
    message.includes('rate limit') ||
    message.includes('429')
  ) {
    return 'The AI service is busy right now. Please try again in a little bit.';
  }

  if (
    code.includes('failed-precondition') ||
    code.includes('permission-denied') ||
    message.includes('credentials') ||
    message.includes('unauthorized')
  ) {
    return 'AI is temporarily unavailable due to server configuration. Please try again later.';
  }

  if (
    code.includes('deadline-exceeded') ||
    message.includes('timed out') ||
    message.includes('network') ||
    message.includes('failed to fetch')
  ) {
    return "I couldn't reach the AI service right now. Please check your internet and try again.";
  }

  return "I couldn't complete that request right now. Please try again in a moment.";
}

async function callAIEndpoint<T>(
  action: string,
  payload: Record<string, unknown> = {},
  timeoutMs = AI_CALL_TIMEOUT_MS
): Promise<T> {
  const callable = httpsCallable(getFunctionsClient(), AI_FUNCTION_NAME);
  const request = callable({ action, ...payload }) as Promise<{ data: T }>;
  const response = await withTimeout(request, timeoutMs, `${action} request timed out`);
  return response.data;
}

// ============================================
// CACHING LAYER
// ============================================

async function getCached<T>(key: string, maxAge: number): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (!parsed?.timestamp || Date.now() - parsed.timestamp > maxAge) {
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  }
}

async function setCache<T>(key: string, data: T): Promise<void> {
  try {
    const payload: CacheEntry<T> = { data, timestamp: Date.now() };
    await AsyncStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(payload));
  } catch {
    // Silently fail on cache write errors.
  }
}

async function readGoalPool(signature: string): Promise<AIGoalTemplate[]> {
  const memoryGoals = goalPoolMemory.get(signature);
  if (memoryGoals && memoryGoals.length) {
    return [...memoryGoals];
  }

  const cached = await getCached<GoalPoolCachePayload>(poolCacheKey(signature), GOAL_POOL_MAX_AGE);
  if (!cached || cached.signature !== signature || !Array.isArray(cached.goals)) {
    return [];
  }

  const normalized = cached.goals
    .map(goal => toGoalTemplate(goal, 'pool'))
    .filter((goal): goal is AIGoalTemplate => !!goal);

  if (!normalized.length) return [];

  goalPoolMemory.set(signature, normalized);
  return [...normalized];
}

async function writeGoalPool(signature: string, goals: AIGoalTemplate[]): Promise<void> {
  const normalized = uniqueByTitle(goals).slice(0, GOAL_POOL_MAX_SIZE);
  goalPoolMemory.set(signature, normalized);
  await setCache(poolCacheKey(signature), { signature, goals: normalized });
}

function parseGoalBatchResponse(payload: unknown): AIGoalTemplate[] {
  const direct = Array.isArray(payload) ? payload : null;
  const record = toRecord(payload);
  const nested = Array.isArray(record?.goals) ? record.goals : null;
  const source = direct || nested || [];

  return source
    .map((goal, index) => toGoalTemplate(goal, `batch_${index}`))
    .filter((goal): goal is AIGoalTemplate => !!goal);
}

async function fetchGoalBatch(existingGoals?: InspireGoalContext[]): Promise<AIGoalTemplate[]> {
  const payload = await callAIEndpoint<unknown>('inspireGoalBatch', {
    existingGoals: sanitizeExistingGoals(existingGoals),
    batchSize: GOAL_POOL_TARGET_SIZE,
  });

  const parsed = parseGoalBatchResponse(payload);
  if (!parsed.length) {
    throw new Error('Empty goal batch response');
  }

  return uniqueByTitle(parsed).slice(0, GOAL_POOL_TARGET_SIZE);
}

async function refillGoalPool(existingGoals?: InspireGoalContext[]): Promise<void> {
  const signature = buildGoalSignature(existingGoals);
  if (prefetchInFlight.has(signature)) {
    await prefetchInFlight.get(signature);
    return;
  }

  const job = (async () => {
    try {
      const current = await readGoalPool(signature);
      if (current.length >= GOAL_POOL_TARGET_SIZE) return;

      const nextBatch = await fetchGoalBatch(existingGoals);
      const merged = uniqueByTitle([...current, ...nextBatch]).slice(0, GOAL_POOL_MAX_SIZE);
      await writeGoalPool(signature, merged);
    } catch {
      // Ignore prefetch failures. Interactive flow will still fallback.
    } finally {
      prefetchInFlight.delete(signature);
    }
  })();

  prefetchInFlight.set(signature, job);
  await job;
}

// ============================================
// MOTIVATIONAL QUOTES
// ============================================

export interface AIQuote {
  text: string;
  author: string;
}

export async function generateMotivationalQuote(): Promise<AIQuote> {
  const weekId = getWeekId();
  const quoteCacheKey = `quote_${weekId}`;
  const cached = await getCached<AIQuote>(quoteCacheKey, CACHE_DURATION_WEEK);
  if (cached) return cached;

  try {
    const payload = await callAIEndpoint<unknown>('quote');
    const record = toRecord(payload);
    const quote: AIQuote = {
      text: asString(record?.text, 'Small steps every day lead to big changes.'),
      author: asString(record?.author, 'Original'),
    };
    await setCache(quoteCacheKey, quote);
    return quote;
  } catch {
    return { text: 'Small steps every day lead to big changes.', author: 'Your Future Self' };
  }
}

// ============================================
// INSPIRE ME - AI GOAL GENERATION
// ============================================

export interface AIGoalTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: GoalPriority;
  subtasks: string[];
  emoji: string;
}

export async function prefetchInspireGoals(existingGoals?: InspireGoalContext[]): Promise<void> {
  await refillGoalPool(existingGoals);
}

export async function generateInspireGoal(existingGoals?: InspireGoalContext[]): Promise<AIGoalTemplate> {
  const signature = buildGoalSignature(existingGoals);

  try {
    const pool = await readGoalPool(signature);

    if (pool.length > 0) {
      const [next, ...rest] = pool;
      await writeGoalPool(signature, rest);

      if (rest.length <= GOAL_POOL_LOW_WATERMARK) {
        // Keep pool warm in the background for fast retries.
        void refillGoalPool(existingGoals);
      }

      return next;
    }

    const fetched = await fetchGoalBatch(existingGoals);
    const [first, ...rest] = fetched;
    await writeGoalPool(signature, rest);
    return first;
  } catch {
    try {
      const payload = await callAIEndpoint<unknown>('inspireGoal', {
        existingGoals: sanitizeExistingGoals(existingGoals),
      });

      const parsed = toGoalTemplate(payload);
      if (parsed) return parsed;
    } catch {
      // Fall back to static goal below.
    }

    return buildFallbackGoal();
  }
}

// ============================================
// DISCOVER SUGGESTIONS - AI GENERATED
// ============================================

interface DiscoverSuggestion {
  name: string;
  emoji: string;
  subtitle: string;
}

export interface AIDiscoverSuggestions {
  countries: DiscoverSuggestion[];
  meditations: (DiscoverSuggestion & { duration: string; level: string; category: string })[];
  studyTopics: (DiscoverSuggestion & { timeToLearn: string })[];
  careers: (DiscoverSuggestion & { demandLevel: string; salaryRange: string })[];
  workouts: (DiscoverSuggestion & { difficulty: string; duration: string; caloriesBurn: string; category: string })[];
  financeTips: (DiscoverSuggestion & { readTime: string })[];
}

export async function generateDiscoverSuggestions(): Promise<AIDiscoverSuggestions> {
  const cached = await getCached<AIDiscoverSuggestions>('discover_suggestions', CACHE_DURATION_SHORT);
  if (cached) return cached;

  const payload = await callAIEndpoint<unknown>('discoverSuggestions');
  const parsed = toRecord(payload);
  if (!parsed) {
    throw new Error('Invalid discoverSuggestions response');
  }

  const suggestions = parsed as unknown as AIDiscoverSuggestions;
  await setCache('discover_suggestions', suggestions);
  return suggestions;
}

// ============================================
// AI CHAT - Personalized Recommendations
// ============================================

export interface ChatGoalSuggestion {
  title: string;
  description: string;
  category: string;
  priority: GoalPriority;
  subtasks: string[];
}

export interface PlanRecommendation {
  name: string;
  description: string;
  meta?: string; // e.g. "$120/night", "From $450", "4.8★"
  emoji?: string;
}

export interface PlanTask {
  title: string;
  emoji?: string;
  description: string;
  recommendations?: PlanRecommendation[];
  tips?: string[];
}

export interface DetailedPlan {
  title: string;
  emoji?: string;
  summary: string;
  tasks: PlanTask[];
  estimatedBudget?: string;
  bestTimeToGo?: string;
}

export interface ChatResponse {
  text: string;
  goalSuggestion?: ChatGoalSuggestion;
  detailedPlan?: DetailedPlan;
}

export interface ChatHistoryMessage {
  role: 'user' | 'assistant';
  text: string;
}

const MAX_HISTORY_MESSAGES = 20;
const GOAL_INTENT_KEYWORDS = [
  'goal',
  'goals',
  'set a goal',
  'create a goal',
  'add goal',
  'target',
  'milestone',
  'habit',
  'track progress',
  'action plan',
];

function shouldSuggestGoalForMessage(message: string): boolean {
  const normalized = message.toLowerCase();
  return GOAL_INTENT_KEYWORDS.some(keyword => normalized.includes(keyword));
}

export async function chatWithAI(
  userMessage: string,
  context?: string,
  history?: ChatHistoryMessage[]
): Promise<ChatResponse> {
  const normalizedMessage = userMessage.trim();
  if (!normalizedMessage) {
    return { text: "I'm here to help! What would you like to work on today?" };
  }

  const trimmedHistory = history
    ? history.slice(-MAX_HISTORY_MESSAGES).map(m => ({
        role: m.role,
        text: m.text.slice(0, 500), // cap each message to avoid huge payloads
      }))
    : [];

  try {
    const payload = await callAIEndpoint<unknown>('chat', {
      userMessage: normalizedMessage,
      context: context || '',
      history: trimmedHistory,
    }, 30_000); // plan requests can take up to 30s with the smart model

    const record = toRecord(payload);
    if (!record) {
      return { text: "I'm here to help! What would you like to work on today?" };
    }

    const text = asString(record.text, "I'm here to help! What would you like to work on today?");
  const suggestionRecord = toRecord(record.goalSuggestion);
  const allowGoalSuggestion = shouldSuggestGoalForMessage(normalizedMessage);
    const planRecord = toRecord(record.detailedPlan);

    const result: ChatResponse = { text };

    if (allowGoalSuggestion && suggestionRecord) {
      result.goalSuggestion = {
        title: asString(suggestionRecord.title, 'Take one small action today').slice(0, 50),
        description: asString(suggestionRecord.description, 'Tiny actions create momentum.').slice(0, 200),
        category: normalizeCategory(suggestionRecord.category),
        priority: normalizePriority(suggestionRecord.priority),
        subtasks: asStringArray(suggestionRecord.subtasks, [
          'Choose one clear action',
          'Set a 10-minute timer',
          'Do the first step now',
          'Decide tomorrow\'s next step',
        ]).slice(0, 4),
      };
    }

    if (planRecord) {
      const rawTasks = Array.isArray(planRecord.tasks) ? planRecord.tasks : [];
      const tasks: PlanTask[] = rawTasks.slice(0, 8).map((t: unknown) => {
        const taskRec = toRecord(t) || {};
        const rawRecs = Array.isArray(taskRec.recommendations) ? taskRec.recommendations : [];
        const recommendations: PlanRecommendation[] = rawRecs.slice(0, 5).map((r: unknown) => {
          const recRec = toRecord(r) || {};
          return {
            name: asString(recRec.name, 'Option'),
            description: asString(recRec.description, ''),
            meta: asString(recRec.meta, ''),
            emoji: asString(recRec.emoji, ''),
          };
        });

        return {
          title: asString(taskRec.title, 'Step'),
          emoji: asString(taskRec.emoji, '📋'),
          description: asString(taskRec.description, ''),
          recommendations: recommendations.length > 0 ? recommendations : undefined,
          tips: Array.isArray(taskRec.tips) ? asStringArray(taskRec.tips, []).slice(0, 3) : undefined,
        };
      });

      if (tasks.length > 0) {
        result.detailedPlan = {
          title: asString(planRecord.title, 'Your Plan'),
          emoji: asString(planRecord.emoji, '📝'),
          summary: asString(planRecord.summary, ''),
          tasks,
          estimatedBudget: asString(planRecord.estimatedBudget, ''),
          bestTimeToGo: asString(planRecord.bestTimeToGo, ''),
        };
      }
    }

    return result;
  } catch (error) {
    if (__DEV__) {
      console.log('[aiService.chatWithAI] request failed:', {
        code: getErrorCode(error),
        message: getErrorMessage(error),
        details: getErrorDetails(error),
      });
    }
    return { text: toChatErrorMessage(error) };
  }
}

// ============================================
// ONBOARDING GOAL GENERATION
// ============================================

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
        action: 'chat',
        userMessage,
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

// ============================================
// DAILY LIMIT (free users)
// ============================================

const FREE_DAILY_LIMIT = 10;

function dailyLimitKey(): string {
  const d = new Date();
  return `@ai_daily_${d.getFullYear()}_${d.getMonth() + 1}_${d.getDate()}`;
}

export async function getDailyUsage(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(dailyLimitKey());
    const parsed = Number.parseInt(raw ?? '', 10);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

export async function incrementDailyUsage(): Promise<number> {
  try {
    const current = await getDailyUsage();
    const next = current + 1;
    await AsyncStorage.setItem(dailyLimitKey(), String(next));
    return next;
  } catch {
    return 0;
  }
}

export async function isFreeLimitReached(): Promise<boolean> {
  const usage = await getDailyUsage();
  return usage >= FREE_DAILY_LIMIT;
}

export { FREE_DAILY_LIMIT };

// ============================================
// UTILITY: Check if AI is available
// ============================================

export function isAIAvailable(): boolean {
  try {
    getFunctionsClient();
    return true;
  } catch {
    return false;
  }
}

// ============================================
// UTILITY: Clear AI cache
// ============================================

export async function clearAICache(): Promise<void> {
  goalPoolMemory.clear();
  prefetchInFlight.clear();

  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter(k => k.startsWith(CACHE_PREFIX));
    await AsyncStorage.multiRemove(cacheKeys);
  } catch {
    // Silently fail
  }
}
