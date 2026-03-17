/**
 * Delayn't - AI Service
 * 
 * Uses Google Gemini API (FREE tier) to generate dynamic content
 * instead of relying on static/hardcoded data.
 * 
 * Free tier: 15 requests/minute, 1500 requests/day
 * Model: gemini-2.0-flash-lite (fastest, free)
 * 
 * Setup:
 * 1. Go to https://aistudio.google.com/apikey
 * 2. Click "Create API Key"
 * 3. Add to your .env file: GEMINI_API_KEY=AIzaSyCbC86azwBbSQjPkNbhXeEL7rabChL0NH4
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const EXPO_PUBLIC_GEMINI_API_KEY = ((globalThis as any)?.process?.env?.EXPO_PUBLIC_GEMINI_API_KEY || '') as string;

function getExpoExtra(): Record<string, any> {
  const expoConfigExtra = (Constants as any)?.expoConfig?.extra;
  return expoConfigExtra || {};
}

function getGeminiApiKey(): string {
  const extra = getExpoExtra();
  const fromExtra = (extra?.geminiApiKey || '') as string;
  return (EXPO_PUBLIC_GEMINI_API_KEY || fromExtra).trim();
}

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

// Cache duration: 1 hour for most content, 24h for detail content
const CACHE_DURATION_SHORT = 60 * 60 * 1000; // 1 hour
const CACHE_DURATION_LONG = 24 * 60 * 60 * 1000; // 24 hours

function stripJsonCodeFences(text: string): string {
  return text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
}

function parseGeminiErrorMessage(errorBody: string): string {
  try {
    const parsed = JSON.parse(errorBody);
    return parsed?.error?.message || errorBody;
  } catch {
    return errorBody;
  }
}

function extractGeminiStatusCode(raw: string): number | null {
  const match = raw.match(/gemini api error\s+(\d{3})/i);
  if (!match) return null;
  const code = Number(match[1]);
  return Number.isFinite(code) ? code : null;
}

function toChatErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();
  const statusCode = extractGeminiStatusCode(raw);

  if (statusCode === 429 || lower.includes('quota') || lower.includes('rate limit') || lower.includes('resource_exhausted')) {
    return "Your Gemini key is working, but the quota is currently exhausted. Please retry after reset or switch to a key/project with available quota.";
  }

  if (
    statusCode === 401 ||
    statusCode === 403 ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key') ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission denied') ||
    lower.includes('api key expired')
  ) {
    return 'Your Gemini API key looks invalid or unauthorized. Please verify GEMINI_API_KEY in .env and AI Studio.';
  }

  if (lower.includes('network') || lower.includes('failed to fetch') || lower.includes('timeout')) {
    return "I couldn't reach Gemini right now. Please check your internet connection and try again.";
  }

  return "I couldn't complete that request right now. Please try again in a moment.";
}

// ============================================
// CORE API CALL
// ============================================

async function callGemini(prompt: string): Promise<string> {
  const apiKey = getGeminiApiKey();

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const response = await fetch(`${GEMINI_URL}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.9,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    const parsedMessage = parseGeminiErrorMessage(errorBody);
    throw new Error(`Gemini API error ${response.status}: ${parsedMessage}`);
  }

  const data = (await response.json()) as any;
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini');
  return stripJsonCodeFences(text);
}

// ============================================
// CACHING LAYER
// ============================================

async function getCached<T>(key: string, maxAge: number): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(`@ai_cache_${key}`);
    if (!raw) return null;
    const { data, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp > maxAge) return null;
    return data as T;
  } catch {
    return null;
  }
}

async function setCache(key: string, data: any): Promise<void> {
  try {
    await AsyncStorage.setItem(`@ai_cache_${key}`, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {
    // Silently fail on cache write errors
  }
}

// ============================================
// MOTIVATIONAL QUOTES
// ============================================

export interface AIQuote {
  text: string;
  author: string;
}

export async function generateMotivationalQuote(): Promise<AIQuote> {
  const cached = await getCached<AIQuote>('quote', CACHE_DURATION_SHORT);
  if (cached) return cached;

  try {
    const prompt = `Generate a single unique, inspiring motivational quote about taking action, overcoming procrastination, or personal growth. 
Return JSON: {"text": "the quote text", "author": "attribution or Original"}
Make it feel genuine and warm, not cliché. If you create an original quote, use "Original" as the author.`;

    const result = await callGemini(prompt);
    const quote = JSON.parse(result) as AIQuote;
    await setCache('quote', quote);
    return quote;
  } catch {
    return { text: "Small steps every day lead to big changes.", author: "Your Future Self" };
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
  priority: 'high' | 'medium' | 'low';
  subtasks: string[];
  emoji: string;
}

export async function generateInspireGoal(existingGoals?: { title: string; category: string; priority: string }[]): Promise<AIGoalTemplate> {
  try {
    let context = '';
    if (existingGoals?.length) {
      const recent = existingGoals.slice(0, 5);
      const categoryCounts: Record<string, number> = {};
      recent.forEach(g => { categoryCounts[g.category] = (categoryCounts[g.category] || 0) + 1; });
      const topCategories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).map(e => e[0]);
      context = `The user's recent goals: ${recent.map(g => `"${g.title}" (${g.category}, ${g.priority} priority)`).join(', ')}.
Their strongest interests are: ${topCategories.join(', ')}.
Suggest a goal that aligns with their interests and complements their existing goals. Don't repeat what they already have.`;
    }

    const prompt = `You are a creative life coach. Generate ONE inspiring, achievable goal personalized for this user.
${context}
Categories: travel, health, education, creativity, career, finance, relationships, personal
Return JSON:
{
  "title": "short goal title",
  "description": "2-3 sentence motivating description explaining why this complements their existing goals",
  "category": "one of the categories above",
  "priority": "high or medium or low",
  "subtasks": ["actionable step 1", "step 2", "step 3", "step 4", "step 5"],
  "emoji": "single relevant emoji"
}
Make it specific, realistic, and exciting. The suggestion should feel personal and relevant to their journey.`;

    const result = await callGemini(prompt);
    const goal = JSON.parse(result) as Omit<AIGoalTemplate, 'id'>;
    return { ...goal, id: `ai_${Date.now()}` };
  } catch {
    // Fallback
    return {
      id: `fallback_${Date.now()}`,
      title: 'Start a 30-day journaling habit',
      description: 'Write for just 5 minutes every morning. It helps clear your mind and set intentions for the day.',
      category: 'lifestyle',
      priority: 'medium',
      subtasks: ['Buy a notebook or download a journal app', 'Set a daily reminder for morning', 'Write your first entry today', 'Complete 7 days in a row', 'Reflect on your progress after 30 days'],
      emoji: '📝',
    };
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

  try {
    const prompt = `Generate discovery content suggestions for a self-improvement app. Return JSON:
{
  "countries": [
    {"name": "Country Name", "emoji": "🇫🇷", "subtitle": "short tagline"},
    ... (8 diverse countries from different continents)
  ],
  "meditations": [
    {"name": "Meditation Name", "emoji": "🧘", "subtitle": "one-line description", "duration": "10 min", "level": "beginner", "category": "breathing|mindfulness|sleep|stress|focus|gratitude"},
    ... (6 varied meditation types)
  ],
  "studyTopics": [
    {"name": "Topic Name", "emoji": "📚", "subtitle": "short description", "timeToLearn": "3-6 months"},
    ... (6 varied learning topics)
  ],
  "careers": [
    {"name": "Career Title", "emoji": "💼", "subtitle": "short description", "demandLevel": "high|medium|growing", "salaryRange": "$60K-$120K"},
    ... (6 in-demand careers)
  ],
  "workouts": [
    {"name": "Workout Name", "emoji": "💪", "subtitle": "short description", "difficulty": "beginner|intermediate|advanced", "duration": "30 min", "caloriesBurn": "200-300 cal", "category": "strength|cardio|flexibility|hiit|yoga"},
    ... (5 varied workouts)
  ],
  "financeTips": [
    {"name": "Tip Title", "emoji": "💰", "subtitle": "short description", "readTime": "5 min"},
    ... (5 personal finance topics)
  ]
}
Make suggestions diverse, trendy, and appealing. Use accurate flag emojis for countries.`;

    const result = await callGemini(prompt);
    const suggestions = JSON.parse(result) as AIDiscoverSuggestions;
    await setCache('discover_suggestions', suggestions);
    return suggestions;
  } catch (error) {
    throw error;
  }
}

// ============================================
// AI CHAT - Personalized Recommendations
// ============================================

export interface ChatGoalSuggestion {
  title: string;
  description: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  subtasks: string[];
}

export interface ChatResponse {
  text: string;
  goalSuggestion?: ChatGoalSuggestion;
}

export async function chatWithAI(userMessage: string, context?: string): Promise<ChatResponse> {
  const apiKey = getGeminiApiKey();

  if (!apiKey) {
    return { text: 'GEMINI_API_KEY is missing. Add it to your .env and restart the app.' };
  }

  try {
    const prompt = `You are a friendly, motivating life coach assistant in the "Delayn't" app (an app that helps people stop procrastinating and achieve their goals).
${context ? `Context about the user: ${context}` : ''}
User's message: "${userMessage}"

Respond in a warm, encouraging tone. Keep your response concise (2-4 sentences max). 
If they ask for goal suggestions, be specific and actionable.
If they need motivation, be genuine and not cliché.

IMPORTANT: If your response suggests, recommends, or discusses a specific goal the user could pursue, include a "goalSuggestion" object. Only include it when you are proposing a concrete, actionable goal.

Return a JSON object with this structure:
{
  "text": "Your conversational response here",
  "goalSuggestion": {
    "title": "Short goal title (max 50 chars)",
    "description": "Why this goal matters (max 200 chars)",
    "category": "one of: health, career, education, finance, relationships, creativity, travel, personal",
    "priority": "high or medium or low",
    "subtasks": ["Step 1", "Step 2", "Step 3", "Step 4"]
  }
}

If no goal is being suggested, set goalSuggestion to null.`;

    const response = await fetch(`${GEMINI_URL}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      const parsedMessage = parseGeminiErrorMessage(errorBody);
      throw new Error(`Gemini API error ${response.status}: ${parsedMessage}`);
    }

    const data = (await response.json()) as any;
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return { text: "I'm here to help! What would you like to work on today?" };

    const normalizedText = stripJsonCodeFences(rawText);

    try {
      const parsed = JSON.parse(normalizedText);
      return {
        text: parsed.text || "I'm here to help! What would you like to work on today?",
        goalSuggestion: parsed.goalSuggestion || undefined,
      };
    } catch {
      // Fallback for occasional plain-text responses even when JSON is requested.
      return { text: normalizedText };
    }
  } catch (error) {
    if (__DEV__) {
      console.log('[aiService.chatWithAI] request failed:', error);
    }
    return { text: toChatErrorMessage(error) };
  }
}

// ============================================
// UTILITY: Check if AI is available
// ============================================

export function isAIAvailable(): boolean {
  return !!getGeminiApiKey();
}

// ============================================
// UTILITY: Clear AI cache
// ============================================

export async function clearAICache(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter(k => k.startsWith('@ai_cache_'));
    await AsyncStorage.multiRemove(cacheKeys);
  } catch {
    // Silently fail
  }
}
