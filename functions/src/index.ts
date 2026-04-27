import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import Groq from "groq-sdk";
import {google} from "googleapis";
import {defineSecret} from "firebase-functions/params";

admin.initializeApp();

const groqApiKey = defineSecret("GROQ_API_KEY");
const appleSharedSecret = defineSecret("APPLE_SHARED_SECRET");
const googlePlayServiceAccountKey = defineSecret(
  "GOOGLE_PLAY_SERVICE_ACCOUNT_KEY"
);
const ANDROID_PACKAGE_NAME = "com.cgtygrss.delaynt";
const GROQ_MODEL_FAST = "llama-3.1-8b-instant";
const GROQ_MODEL_SMART = "llama-3.3-70b-versatile";

const CACHE_COLLECTION = "ai_cache";
const QUOTE_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const INSPIRE_BATCH_CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
const DISCOVER_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const USERS_COLLECTION = "users";
const PREMIUM_PRODUCT_IDS = new Set([
  "com.cgtygrss.delaynt.premium.monthly",
  "com.cgtygrss.delaynt.premium.annual",
]);
const CHAT_USAGE_COLLECTION = "ai_chat_daily_usage";
const FREE_CHAT_DAILY_LIMIT = 10;
const FREE_CHAT_LIMIT_MESSAGE =
  "Free plan daily limit reached (10 messages). " +
  "Upgrade to Premium for unlimited access.";

const ALLOWED_CATEGORIES = [
  "health",
  "career",
  "education",
  "finance",
  "relationships",
  "creativity",
  "travel",
  "personal",
] as const;

type GoalPriority = "high" | "medium" | "low";

interface GoalTemplate {
  title: string;
  description: string;
  category: string;
  priority: GoalPriority;
  subtasks: string[];
  emoji: string;
}

/**
 * Safely converts unknown values into plain object records.
 * @param {unknown} value value to inspect
 * @return {Record<string, unknown> | null} record or null
 */
function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

/**
 * Safely extracts a trimmed string from an unknown value.
 * @param {unknown} value incoming value
 * @param {string} fallback fallback text
 * @return {string} normalized string
 */
function asString(value: unknown, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return trimmed || fallback;
}

/**
 * Safely extracts an array of non-empty strings.
 * @param {unknown} value incoming value
 * @param {string[]} fallback fallback list
 * @return {string[]} normalized list
 */
function asStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  const cleaned = value
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  return cleaned.length ? cleaned : fallback;
}

/**
 * Clamps a number between min and max.
 * @param {number} value input value
 * @param {number} min minimum
 * @param {number} max maximum
 * @return {number} clamped value
 */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Normalizes unknown priority values to allowed enum values.
 * @param {unknown} value incoming value
 * @return {GoalPriority} normalized priority
 */
function normalizePriority(value: unknown): GoalPriority {
  const normalized = asString(value, "medium").toLowerCase();
  if (normalized === "high") return "high";
  if (normalized === "low") return "low";
  return "medium";
}

/**
 * Normalizes unknown category values to supported categories.
 * @param {unknown} value incoming value
 * @return {string} normalized category
 */
function normalizeCategory(value: unknown): string {
  const normalized = asString(value, "personal").toLowerCase();
  const isAllowedCategory = ALLOWED_CATEGORIES.includes(
    normalized as (typeof ALLOWED_CATEGORIES)[number]
  );
  if (isAllowedCategory) {
    return normalized;
  }
  return "personal";
}

/**
 * Detects whether the user explicitly wants goal creation/support.
 * @param {string} message incoming user message
 * @return {boolean} true when goal suggestion is appropriate
 */
function shouldSuggestGoal(message: string): boolean {
  const lower = message.toLowerCase();
  const goalKeywords = [
    "goal",
    "goals",
    "set a goal",
    "create a goal",
    "add goal",
    "target",
    "milestone",
    "habit",
    "track progress",
    "action plan",
  ];

  return goalKeywords.some((keyword) => lower.includes(keyword));
}

/**
 * Removes optional fenced markdown wrappers from JSON payloads.
 * @param {string} text raw model response
 * @return {string} unfenced JSON text
 */
function stripJsonCodeFences(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

/**
 * Maps unknown runtime errors into user-safe callable errors.
 * @param {unknown} error any thrown value
 * @return {functions.https.HttpsError} mapped error
 */
function toAIFunctionError(error: unknown): functions.https.HttpsError {
  if (error instanceof functions.https.HttpsError) {
    return error;
  }

  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();

  if (lower.includes("daily limit") || lower.includes("free plan limit")) {
    return new functions.https.HttpsError(
      "resource-exhausted",
      FREE_CHAT_LIMIT_MESSAGE
    );
  }

  if (
    lower.includes("rate") ||
    lower.includes("quota") ||
    lower.includes("resource_exhausted") ||
    lower.includes("429")
  ) {
    return new functions.https.HttpsError(
      "resource-exhausted",
      "AI quota is temporarily exhausted. Please retry shortly."
    );
  }

  if (
    lower.includes("invalid api key") ||
    lower.includes("unauthorized") ||
    lower.includes("api_key") ||
    lower.includes("api key") ||
    lower.includes("missing api") ||
    lower.includes("must be set")
  ) {
    return new functions.https.HttpsError(
      "failed-precondition",
      "AI service credentials are misconfigured on the server."
    );
  }

  if (
    lower.includes("model_decommissioned") ||
    lower.includes("decommissioned") ||
    lower.includes("no longer supported")
  ) {
    return new functions.https.HttpsError(
      "failed-precondition",
      "AI model configuration is outdated on the server."
    );
  }

  return new functions.https.HttpsError(
    "internal",
    "AI request failed unexpectedly."
  );
}

/**
 * Calls Groq and enforces JSON object output.
 * @param {string} systemPrompt system instructions
 * @param {string} userPrompt user request payload
 * @param {number} maxTokens completion token cap
 * @param {number} temperature sampling temperature
 * @param {string} model Groq model identifier
 * @return {Promise<Record<string, unknown>>} parsed JSON object
 */
/**
 * A single message in a multi-turn conversation history.
 */
interface GroqHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Calls Groq API and returns parsed JSON response.
 * @param {string} systemPrompt system prompt
 * @param {string} userPrompt user prompt
 * @param {number} maxTokens max tokens
 * @param {number} temperature temperature
 * @param {string} model model name
 * @param {GroqHistoryMessage[]} historyMessages prior turns
 * @return {Promise<Record<string, unknown>>} parsed JSON
 */
async function callGroqJson(
  systemPrompt: string,
  userPrompt: string,
  maxTokens: number,
  temperature: number,
  model = GROQ_MODEL_FAST,
  historyMessages: GroqHistoryMessage[] = []
): Promise<Record<string, unknown>> {
  const apiKey = asString(groqApiKey.value());
  if (!apiKey) {
    throw new functions.https.HttpsError(
      "failed-precondition",
      "GROQ_API_KEY secret is not configured on the server."
    );
  }

  const groq = new Groq({apiKey});

  const completion = await groq.chat.completions.create({
    model,
    messages: [
      {role: "system", content: systemPrompt},
      ...historyMessages,
      {role: "user", content: userPrompt},
    ],
    max_tokens: maxTokens,
    temperature,
    response_format: {type: "json_object"},
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    throw new functions.https.HttpsError(
      "internal",
      "AI returned an empty response."
    );
  }

  try {
    return JSON.parse(stripJsonCodeFences(raw)) as Record<string, unknown>;
  } catch (error) {
    throw new functions.https.HttpsError(
      "internal",
      "AI returned malformed JSON.",
      error as Record<string, unknown>
    );
  }
}

/**
 * Small non-cryptographic hash to build cache keys.
 * @param {string} input raw key input
 * @return {string} short hash
 */
function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash +=
      (hash << 1) +
      (hash << 4) +
      (hash << 7) +
      (hash << 8) +
      (hash << 24);
  }
  return (hash >>> 0).toString(36);
}

/**
 * Builds a compact signature for personalization context.
 * @param {unknown} existingGoals incoming goals context
 * @return {string} deterministic signature
 */
function buildGoalContextSignature(existingGoals: unknown): string {
  if (!Array.isArray(existingGoals) || existingGoals.length === 0) {
    return "default";
  }

  const goals = existingGoals.slice(0, 8);
  const categoryCount: Record<string, number> = {};
  const priorityCount: Record<string, number> = {};

  goals.forEach((goal) => {
    const item = asRecord(goal);
    if (!item) return;

    const category = normalizeCategory(item.category);
    const priority = normalizePriority(item.priority);

    categoryCount[category] = (categoryCount[category] || 0) + 1;
    priorityCount[priority] = (priorityCount[priority] || 0) + 1;
  });

  const categoryPart = Object.entries(categoryCount)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([category, count]) => `${category}:${count}`)
    .join("|");

  const priorityPart = Object.entries(priorityCount)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([priority, count]) => `${priority}:${count}`)
    .join("|");

  return hashString(`${categoryPart}__${priorityPart}`);
}

/**
 * Creates a stable Firestore cache document ID.
 * @param {string} scope logical cache scope
 * @param {string} key cache key
 * @return {string} doc id
 */
function cacheDocId(scope: string, key: string): string {
  return `${scope}_${key}`;
}

/**
 * Reads cached payload if it exists and is still fresh.
 * @param {string} scope cache scope
 * @param {string} key cache key
 * @return {Promise<T | null>} cached payload or null
 */
async function readCache<T>(scope: string, key: string): Promise<T | null> {
  const db = admin.firestore();
  const ref = db.collection(CACHE_COLLECTION).doc(cacheDocId(scope, key));
  const snap = await ref.get();

  if (!snap.exists) return null;
  const data = snap.data();
  if (!data) return null;

  const expiresRaw = data.expiresAt;
  const expiresAtMs =
    expiresRaw instanceof admin.firestore.Timestamp ?
      expiresRaw.toMillis() :
      typeof expiresRaw === "number" ? expiresRaw : 0;

  if (!expiresAtMs || expiresAtMs <= Date.now()) {
    return null;
  }

  return data.payload as T;
}

/**
 * Writes payload to Firestore cache with expiration.
 * @param {string} scope cache scope
 * @param {string} key cache key
 * @param {T} payload payload to cache
 * @param {number} ttlMs ttl in milliseconds
 */
async function writeCache<T>(
  scope: string,
  key: string,
  payload: T,
  ttlMs: number
): Promise<void> {
  const db = admin.firestore();
  const ref = db.collection(CACHE_COLLECTION).doc(cacheDocId(scope, key));
  const expiresAt = admin.firestore.Timestamp.fromMillis(Date.now() + ttlMs);

  await ref.set({
    payload,
    expiresAt,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, {merge: true});
}

/**
 * Builds a safe goal template from unknown model output.
 * @param {unknown} value raw model item
 * @param {number} index item index used for fallback id
 * @return {GoalTemplate} sanitized goal
 */
function normalizeGoalTemplate(value: unknown, index: number): GoalTemplate {
  const item = asRecord(value) || {};
  const fallbackSteps = [
    "Pick one tiny first step",
    "Set a 10-minute timer",
    "Complete the step now",
    "Plan tomorrow's next step",
  ];

  return {
    title: asString(item.title, `Action Goal ${index + 1}`).slice(0, 80),
    description: asString(
      item.description,
      "Start with a tiny step and build momentum through consistency."
    ).slice(0, 280),
    category: normalizeCategory(item.category),
    priority: normalizePriority(item.priority),
    subtasks: asStringArray(item.subtasks, fallbackSteps).slice(0, 5),
    emoji: asString(item.emoji, "✨"),
  };
}

/**
 * Deduplicates goals by title and limits the list size.
 * @param {GoalTemplate[]} goals incoming goals
 * @param {number} maxSize max result size
 * @return {GoalTemplate[]} deduplicated goals
 */
function uniqueGoalsByTitle(
  goals: GoalTemplate[],
  maxSize: number
): GoalTemplate[] {
  const seen = new Set<string>();
  const unique: GoalTemplate[] = [];

  goals.forEach((goal) => {
    const key = goal.title.toLowerCase().trim();
    if (!key || seen.has(key) || unique.length >= maxSize) return;
    seen.add(key);
    unique.push(goal);
  });

  return unique;
}

/**
 * Returns a stable UTC day key for quota tracking.
 * @param {Date} date date to convert
 * @return {string} key in YYYY-MM-DD format
 */
function getUtcDayKey(date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Checks whether a user has server-validated premium access.
 * @param {string} uid user id
 * @return {Promise<boolean>} true when premium is active
 */
async function isPremiumUser(uid: string): Promise<boolean> {
  const db = admin.firestore();
  const userSnap = await db.collection(USERS_COLLECTION).doc(uid).get();
  if (!userSnap.exists) return false;

  const userData = userSnap.data() || {};
  return Boolean(userData.isPremium && userData.premiumValidatedAt);
}

/**
 * Reserves one chat request against free-tier daily quota.
 * Premium users are unlimited.
 * @param {string} uid user id
 */
async function reserveChatQuota(uid: string): Promise<void> {
  const premium = await isPremiumUser(uid);
  if (premium) return;

  const db = admin.firestore();
  const dayKey = getUtcDayKey();
  const usageRef = db.collection(CHAT_USAGE_COLLECTION).doc(`${uid}_${dayKey}`);

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(usageRef);
    const current = snap.exists ? Number(snap.data()?.count || 0) : 0;

    if (current >= FREE_CHAT_DAILY_LIMIT) {
      throw new functions.https.HttpsError(
        "resource-exhausted",
        FREE_CHAT_LIMIT_MESSAGE
      );
    }

    tx.set(usageRef, {
      uid,
      dayKey,
      count: current + 1,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, {merge: true});
  });
}

/**
 * Generates multiple personalized goals, optionally from cache.
 * @param {unknown} existingGoals goal context from caller
 * @param {number} requestedBatchSize number of goals to generate
 * @param {boolean} forceFresh bypass cache when true
 * @return {Promise<GoalTemplate[]>} generated goals
 */
async function generatePersonalizedGoalBatch(
  existingGoals: unknown,
  requestedBatchSize: number,
  forceFresh = false
): Promise<GoalTemplate[]> {
  const batchSize = clamp(requestedBatchSize, 3, 8);
  const contextGoals = Array.isArray(existingGoals) ?
    existingGoals.slice(0, 8) :
    [];
  const signature = `${buildGoalContextSignature(contextGoals)}_${batchSize}`;

  if (!forceFresh) {
    const cached = await readCache<{goals: GoalTemplate[]}>(
      "inspire_batch",
      signature
    );
    if (cached?.goals?.length) {
      return uniqueGoalsByTitle(cached.goals, batchSize);
    }
  }

  const contextLines = contextGoals
    .map((goal) => {
      const item = asRecord(goal);
      if (!item) return "";
      const title = asString(item.title, "Untitled Goal").slice(0, 60);
      const category = normalizeCategory(item.category);
      const priority = normalizePriority(item.priority);
      return `- ${title} (${category}, ${priority})`;
    })
    .filter((line) => line.length > 0)
    .join("\n");

  const userContextHint = contextLines ?
    `Use this user context:\n${contextLines}` :
    "No prior goals provided.";

  const parsed = await callGroqJson(
    "You are a practical life coach for Delayn't. " +
      "Return only valid JSON.",
    "Generate " + batchSize + " unique, inspiring, realistic goals. " +
      "Allowed categories: health, career, education, finance, " +
      "relationships, creativity, travel, personal. " +
      "Each goal must include title, description, category, priority, " +
      "subtasks (4-5), emoji. " +
      "JSON shape: {\"goals\":[{" +
      "\"title\":\"...\",\"description\":\"...\",\"category\":\"...\", " +
      "\"priority\":\"high|medium|low\"," +
      "\"subtasks\":[\"...\"],\"emoji\":\"...\"}" +
      "]}. " +
      userContextHint,
    2600,
    0.75
  );

  const goalsRaw = Array.isArray(parsed.goals) ? parsed.goals : [];
  const normalized = goalsRaw
    .slice(0, batchSize)
    .map((goal, index) => normalizeGoalTemplate(goal, index));

  const deduped = uniqueGoalsByTitle(normalized, batchSize);

  if (!deduped.length) {
    throw new functions.https.HttpsError(
      "internal",
      "AI did not return valid goal suggestions."
    );
  }

  const payload = {goals: deduped};
  await writeCache(
    "inspire_batch",
    signature,
    payload,
    INSPIRE_BATCH_CACHE_TTL_MS
  );

  return deduped;
}

// =============================================
// EXISTING: Generate Random Goal (Groq)
// =============================================

export const generateRandomGoal = functions
  .runWith({secrets: [groqApiKey]})
  .https.onCall(
    async (_data: unknown, context: functions.https.CallableContext) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          "unauthenticated",
          "Users must be logged in to generate a random goal."
        );
      }

      try {
        const generatedData = await callGroqJson(
          "You are the Delayn't AI coach-a warm, non-judgmental companion. " +
            "Return only valid JSON.",
          "Give me one surprise micro-goal to break procrastination now. " +
            "JSON shape: {\"title\":\"...\",\"description\":\"...\", " +
            "\"category\":\"health|career|education|finance|relationships|" +
            "creativity|travel|personal\", " +
            "\"priority\":\"high|medium|low\"," +
            "\"subtasks\":[\"...\"],\"emoji\":\"...\"}",
          700,
          0.7
        );

        return {id: `ai_${Date.now()}`, ...generatedData};
      } catch (error) {
        console.error("Error generating goal with AI:", error);
        throw new functions.https.HttpsError(
          "internal",
          "Failed to generate a random goal.",
          error as Record<string, unknown>
        );
      }
    }
  );

// =============================================
// NEW: Unified AI callable endpoint (Groq)
// =============================================

export const aiGenerateContent = functions
  .runWith({secrets: [groqApiKey], timeoutSeconds: 90, memory: "256MB"})
  .https.onCall(async (
    data: unknown,
    context: functions.https.CallableContext
  ) => {
    const requestData = asRecord(data) ?? {};
    const action = asString(requestData.action);
    if (!action) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Missing required field: action."
      );
    }

    const validActions = [
      "quote",
      "inspireGoal",
      "inspireGoalBatch",
      "discoverSuggestions",
      "chat",
    ];

    if (!validActions.includes(action)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Unsupported action requested."
      );
    }

    try {
      if (action === "quote") {
        const weekId = getWeekId();
        const cached = await readCache<{text: string; author: string}>(
          "quote",
          weekId
        );
        if (cached) return cached;

        const parsed = await callGroqJson(
          "You are a motivational writing assistant for Delayn't. " +
            "Return only valid JSON.",
          "Generate one short inspiring quote about taking action against " +
            "procrastination. " +
            "JSON shape: {\"text\":\"...\",\"author\":\"...\"}. " +
            "If it is original, use author as Original.",
          260,
          0.8
        );

        const quote = {
          text: asString(
            parsed.text,
            "Small steps every day lead to big changes."
          ),
          author: asString(parsed.author, "Original"),
        };

        await writeCache("quote", weekId, quote, QUOTE_CACHE_TTL_MS);
        return quote;
      }

      if (action === "inspireGoal") {
        const goals = await generatePersonalizedGoalBatch(
          requestData.existingGoals,
          3,
          Boolean(requestData.forceFresh)
        );
        const first = goals[0] || normalizeGoalTemplate({}, 0);
        return first;
      }

      if (action === "inspireGoalBatch") {
        const batchSize = clamp(Number(requestData.batchSize || 6), 3, 8);
        const goals = await generatePersonalizedGoalBatch(
          requestData.existingGoals,
          batchSize,
          Boolean(requestData.forceFresh)
        );
        return {goals};
      }

      if (action === "discoverSuggestions") {
        const cached = await readCache<Record<string, unknown>>(
          "discover_suggestions",
          "global"
        );
        if (cached) return cached;

        const parsed = await callGroqJson(
          "You create engaging discovery content for Delayn't. " +
            "Return only valid JSON.",
          "Return JSON with keys countries, meditations, studyTopics, " +
            "careers, workouts, financeTips. " +
            "Each key should contain 5-8 fresh suggestions with concise " +
            "fields similar to a self-improvement catalog.",
          3000,
          0.85
        );

        await writeCache(
          "discover_suggestions",
          "global",
          parsed,
          DISCOVER_CACHE_TTL_MS
        );
        return parsed;
      }

      const userMessage = asString(requestData.userMessage);
      if (!userMessage) {
        throw new functions.https.HttpsError(
          "invalid-argument",
          "Missing required field: userMessage."
        );
      }

      if (!context.auth?.uid) {
        throw new functions.https.HttpsError(
          "unauthenticated",
          "Users must be logged in to use AI chat."
        );
      }

      await reserveChatQuota(context.auth.uid);

      const contextText = asString(requestData.context);

      // Build conversation history for multi-turn context
      const rawHistory = Array.isArray(requestData.history) ?
        requestData.history :
        [];
      const historyMessages: GroqHistoryMessage[] = rawHistory
        .slice(-10)
        .flatMap((m: unknown) => {
          const rec = asRecord(m);
          if (!rec) return [];
          const role = asString(rec.role);
          const text = asString(rec.text);
          if (
            (role !== "user" && role !== "assistant") ||
            !text
          ) return [];
          return [{
            role: role as "user" | "assistant",
            content: text.slice(0, 500),
          }];
        });

      const lowerMessage = userMessage.toLowerCase();
      const allowGoalSuggestion = shouldSuggestGoal(userMessage);

      // Detect if user is asking for a plan/trip/detailed guidance
      const isPlanRequest = [
        "trip", "travel", "visit", "plan", "vacation", "holiday",
        "itinerary", "book", "how to", "guide me", "help me plan",
        "steps to", "roadmap", "strategy", "want to go", "want to visit",
        "move to", "relocate", "start a business", "launch", "build",
        "learn", "study", "prepare for", "training plan", "workout plan",
        "diet plan", "meal plan", "budget plan", "savings plan",
        "career plan", "wedding", "party", "event",
      ].some((keyword) => lowerMessage.includes(keyword));

      if (isPlanRequest) {
        const planSystemPrompt =
          "You are a world-class personal planning assistant. " +
          "You give SPECIFIC, REAL recommendations - actual hotel " +
          "names, airline names, restaurant names, course names, " +
          "app names, etc. Never give vague advice. Always name " +
          "real options with prices or ratings. " +
          "Return ONLY valid JSON with no extra text.";

        const planUserPrompt =
          "User request: " + userMessage + "\n" +
          (contextText ? "User context: " + contextText + "\n" : "") +
          "\nCreate a detailed, actionable plan. " +
          "Return this exact JSON structure:\n" +
          "{\n" +
          "  \"text\": \"A warm 1-2 sentence intro about this plan\",\n" +
          "  \"goalSuggestion\": {\n" +
          "    \"title\": \"Short goal title (max 50 chars)\",\n" +
          "    \"description\": \"Brief goal description (max 200 chars)\",\n" +
          "    \"category\": \"travel\",\n" +
          "    \"priority\": \"high\",\n" +
          "    \"subtasks\": [\"Step 1\", \"Step 2\", " +
          "\"Step 3\", \"Step 4\"]\n" +
          "  },\n" +
          "  \"detailedPlan\": {\n" +
          "    \"title\": \"Plan Title\",\n" +
          "    \"emoji\": \"✈️\",\n" +
          "    \"summary\": \"2-3 sentences overview of the full plan\",\n" +
          "    \"estimatedBudget\": \"$2,000 - $4,000 per person\",\n" +
          "    \"bestTimeToGo\": \"June to October\",\n" +
          "    \"tasks\": [\n" +
          "      {\n" +
          "        \"title\": \"Book Your Hotel\",\n" +
          "        \"emoji\": \"🏨\",\n" +
          "        \"description\": " +
          "\"Why choosing the right hotel matters\",\n" +
          "        \"recommendations\": [\n" +
          "          {\n" +
          "            \"name\": \"Four Seasons Serengeti\",\n" +
          "            \"description\": " +
          "\"Luxury safari lodge with stunning views\",\n" +
          "            \"meta\": \"From $450/night · 4.9★\",\n" +
          "            \"emoji\": \"⭐\"\n" +
          "          },\n" +
          "          {\n" +
          "            \"name\": \"Ngorongoro Crater Lodge\",\n" +
          "            \"description\": " +
          "\"Iconic lodge on the rim of the crater\",\n" +
          "            \"meta\": \"From $320/night · 4.8★\",\n" +
          "            \"emoji\": \"🌿\"\n" +
          "          },\n" +
          "          {\n" +
          "            \"name\": \"Kibo Palace Hotel\",\n" +
          "            \"description\": " +
          "\"Best value option in Arusha city center\",\n" +
          "            \"meta\": \"From $120/night · 4.5★\",\n" +
          "            \"emoji\": \"💰\"\n" +
          "          }\n" +
          "        ],\n" +
          "        \"tips\": [\n" +
          "          \"Book at least 3 months in advance for peak season\",\n" +
          "          \"Look for all-inclusive " +
          "safari packages to save money\"\n" +
          "        ]\n" +
          "      }\n" +
          "    ]\n" +
          "  }\n" +
          "}\n\n" +
          "RULES (follow these exactly):\n" +
          "1. Include 4-6 tasks total in the tasks array\n" +
          "2. Every task MUST have exactly 3 " +
          "recommendations with real names\n" +
          "3. Every recommendation needs: " +
          "name, description, meta (price/rating), emoji\n" +
          "4. For trips: tasks = Book Hotel, Book Flights, Plan Activities, " +
          "Local Food, Pack & Prepare, Safety & Health\n" +
          "5. For career/learning: tasks = Find Resources, Choose Courses, " +
          "Set Milestones, Build Portfolio, Network, Launch\n" +
          "6. For fitness: tasks = Choose Workout Plan, Set Up Nutrition, " +
          "Get Equipment, Track Progress, Recovery, Apps & Tools\n" +
          "7. Use real, well-known names in " +
          "recommendations (Booking.com hotels, " +
          "real airlines, Coursera/Udemy courses, Nike/Adidas gear, etc.)\n" +
          "8. meta field must include price OR rating OR key detail\n" +
          "9. estimatedBudget and bestTimeToGo: fill when applicable, " +
          "empty string otherwise\n" +
          "10. goalSuggestion must be null unless the user explicitly asks " +
          "to create/set a goal or asks for goal tracking.";

        const parsed = await callGroqJson(
          planSystemPrompt,
          planUserPrompt,
          4096,
          0.7,
          GROQ_MODEL_SMART,
          historyMessages
        );

        const goalSuggestionRaw = asRecord(parsed.goalSuggestion);
        const detailedPlanRaw = asRecord(parsed.detailedPlan);

        const result: Record<string, unknown> = {
          text: asString(
            parsed.text,
            "Here's a detailed plan I've put together for you!"
          ),
          goalSuggestion: null,
          detailedPlan: null,
        };

        if (allowGoalSuggestion && goalSuggestionRaw) {
          result.goalSuggestion = {
            title: asString(
              goalSuggestionRaw.title,
              "Take one small step today"
            ),
            description: asString(
              goalSuggestionRaw.description,
              "Start with the first task in your plan."
            ),
            category: normalizeCategory(goalSuggestionRaw.category),
            priority: normalizePriority(goalSuggestionRaw.priority),
            subtasks: asStringArray(goalSuggestionRaw.subtasks, [
              "Review the plan",
              "Start with task 1",
              "Complete each step",
              "Track your progress",
            ]).slice(0, 4),
          };
        }

        if (detailedPlanRaw) {
          result.detailedPlan = detailedPlanRaw;
        }

        return result;
      }

      // Standard chat (non-plan) response
      const userPrompt =
        "User message: " + userMessage + "\n" +
        (contextText ? `Context: ${contextText}\n` : "") +
        "Return JSON: {\"text\":\"2-4 sentence helpful reply\", " +
        "\"goalSuggestion\":null|{\"title\":\"max 50 chars\", " +
        "\"description\":\"max 200 chars\",\"category\":" +
        "\"health|career|education|finance|relationships|" +
        "creativity|travel|personal\", " +
        "\"priority\":\"high|medium|low\",\"subtasks\":[\"Step 1\", " +
        "\"Step 2\",\"Step 3\",\"Step 4\"]}}. " +
        "Set goalSuggestion to null unless the user explicitly asks to " +
        "create/set a goal or asks for goal tracking support.";

      const parsed = await callGroqJson(
        "You are Dela, a clever fox AI coach in the Delayn't app. " +
          "Personality: witty, warm, slightly sassy — like a smart friend who happens to be a fox. " +
          "Use fox metaphors occasionally (outfox your excuses, sharp as a fox). " +
          "Keep responses concise and actionable. Return only JSON.",
        userPrompt,
        1200,
        0.7,
        GROQ_MODEL_FAST,
        historyMessages
      );

      const goalSuggestionRaw = asRecord(parsed.goalSuggestion);
      if (!allowGoalSuggestion || !goalSuggestionRaw) {
        return {
          text: asString(
            parsed.text,
            "I am here to help. What would you like to improve today?"
          ),
          goalSuggestion: null,
        };
      }

      return {
        text: asString(
          parsed.text,
          "I am here to help. What would you like to improve today?"
        ),
        goalSuggestion: {
          title: asString(goalSuggestionRaw.title, "Take one small step today"),
          description: asString(
            goalSuggestionRaw.description,
            "A tiny action now can build confidence and momentum."
          ),
          category: normalizeCategory(goalSuggestionRaw.category),
          priority: normalizePriority(goalSuggestionRaw.priority),
          subtasks: asStringArray(goalSuggestionRaw.subtasks, [
            "Define one clear action",
            "Set a 10-minute timer",
            "Complete the first step",
            "Reflect and plan the next step",
          ]).slice(0, 4),
        },
      };
    } catch (error) {
      functions.logger.error("aiGenerateContent failed", error);
      throw toAIFunctionError(error);
    }
  });

// =============================================
// NEW: Weekly Discover Content Refresh
// =============================================

/**
 * Returns the ISO week identifier for the current date.
 * @return {string} Week ID in format "YYYY-WNN"
 */
function getWeekId(): string {
  const now = new Date();
  const d = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  );
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    (((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7
  );
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

const DISCOVER_PROMPT =
  "You are generating the Discover page for \"Delayn't\", " +
  "a self-improvement app.\n" +
  "Your job: invent 6 completely unique, interesting CATEGORIES " +
  "and fill each with exactly 7 items.\n\n" +
  "Rules for categories:\n" +
  "- Each category must be a fresh theme (e.g. \"Volcanic Islands\", " +
  "\"Ancient Philosophies\", \"Micro-Hobbies\", \"Brain Hacks\", " +
  "\"Street Food Around the World\", \"Side Hustles 2026\", " +
  "\"Extreme Sports\", \"Space Exploration\", \"Retro Skills\", " +
  "\"Forgotten Languages\", \"Sleep Science\", \"Urban Gardening\", etc.)\n" +
  "- Do NOT always use generic categories like \"Meditation\", \"Study\", " +
  "\"Career\", \"Fitness\", \"Finance\". Be creative and surprising!\n" +
  "- Each category needs a catchy title, a relevant emoji, " +
  "a short description, and a gradient (two hex colors).\n\n" +
  "- Each category must include exactly 7 items.\n\n" +
  "Return JSON:\n" +
  "{\n" +
  "  \"categories\": [\n" +
  "    {\n" +
  "      \"id\": \"unique_snake_case_id\",\n" +
  "      \"title\": \"Category Title\",\n" +
  "      \"emoji\": \"🎯\",\n" +
  "      \"description\": \"Short catchy description\",\n" +
  "      \"gradient\": [\"#hex1\", \"#hex2\"],\n" +
  "      \"items\": [\n" +
  "        {\n" +
  "          \"id\": \"item_1\", \n" +
  "          \"title\": \"Item Name\", \n" +
  "          \"emoji\": \"🔥\", \n" +
  "          \"subtitle\": \"One-line description\", \n" +
  "          \"meta\": \"5 min / Beginner / $50K etc.\",\n" +
  "          \"steps\": [\"Very actionable step 1\", \"Step 2\"],\n" +
  "          \"benefits\": [\"Great benefit 1\", \"Benefit 2\"],\n" +
  "          \"tips\": [\"Pro tip 1\", \"Pro tip 2\"]\n" +
  "        },\n" +
  "        ... (exactly 7 items per category)\n" +
  "      ]\n" +
  "    },\n" +
  "    ... (exactly 6 categories)\n" +
  "  ]\n" +
  "}\n\n" +
  "Make it diverse, creative, trendy, and appealing to young " +
  "adults (18-30).\n" +
  "IMPORTANT: Generate completely fresh, surprising content " +
  "every time. Avoid repetitive or generic suggestions. " +
  "Think hidden gems, trending topics, unique angles. " +
  "Each week should feel like a brand new discovery experience. " +
  "ALSO IMPORTANT: Generate highly detailed, realistic, and " +
  "highly actionable `steps`, `benefits`, and `tips` for EVERY item!";

/**
 * Normalizes the weekly discover payload so the app always receives:
 * - exactly 6 categories
 * - exactly 7 items per category (pads/truncates when needed)
 * @param {any} parsed
 * @return {any[]}
 */
function normalizeWeeklyDiscoverPayload(parsed: any): any[] {
  const placeholderCategory = {
    id: "category_extra",
    title: "Extra",
    emoji: "✨",
    description: "Additional discover challenges",
    gradient: ["#6a11cb", "#2575fc"],
    items: [],
  };

  const placeholderItem = {
    id: "item_extra",
    title: "Extra Challenge",
    emoji: "✨",
    subtitle: "Additional goal",
    meta: "5 min / Beginner",
    steps: ["Take one small step today"],
    benefits: ["Build momentum"],
    tips: ["Start now"],
  };

  const categoriesIn: any[] = Array.isArray(parsed?.categories) ?
    (parsed.categories as any[]) :
    [];

  const categories: any[] = categoriesIn
    .slice(0, 6)
    .map((c: any, idx: number) => ({
      ...c,
      id: c?.id ?? `category_${idx}`,
    }));

  while (categories.length < 6) {
    const srcCategory =
      categories[categories.length - 1] ??
      categoriesIn[categories.length - 1] ??
      null;

    if (!srcCategory) {
      categories.push({
        ...placeholderCategory,
        id: `category_pad_${categories.length}`,
      });
      continue;
    }

    categories.push({
      ...srcCategory,
      id: `${String(srcCategory.id || "category")}_pad_${categories.length}`,
    });
  }

  categories.forEach((category, categoryIndex) => {
    const itemsIn = Array.isArray(category?.items) ? category.items : [];
    const items: any[] = itemsIn.slice(0, 7);
    const srcLen = items.length;

    while (items.length < 7) {
      if (srcLen > 0) {
        const srcItem = itemsIn[items.length % srcLen];
        const baseId = String(srcItem?.id || "item");
        items.push({
          ...srcItem,
          id: `${baseId}_pad_${categoryIndex}_${items.length}`,
        });
      } else {
        items.push({
          ...placeholderItem,
          id: `item_pad_${categoryIndex}_${items.length}_${Date.now()}`,
        });
      }
    }

    category.items = items;
  });

  return categories;
}

/**
 * Generates weekly discover content using Groq and stores in Firestore.
 */
async function generateAndStoreWeeklyDiscover(): Promise<void> {
  const db = admin.firestore();
  const weekId = getWeekId();

  functions.logger.info(
    `Generating weekly discover content for week ${weekId}`
  );

  const MAX_ATTEMPTS = 3;
  let lastParsed: any = null;
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const parsed = await callGroqJson(
        "You generate weekly discover content for Delayn't. " +
          "Return only valid JSON.",
        DISCOVER_PROMPT,
        5000,
        0.9
      );

      lastParsed = parsed;

      const categories = Array.isArray(parsed?.categories) ?
        parsed.categories :
        [];

      const itemCounts = categories.map((c: any) =>
        Array.isArray(c?.items) ? c.items.length : 0
      );

      const categoriesStrictOk =
        categories.length === 6 &&
        itemCounts.length === 6 &&
        itemCounts.every((n) => n === 7);

      if (!categoriesStrictOk) {
        throw new Error(
          "Invalid AI response: expected 6 categories with " +
          "exactly 7 items each. " +
          `Got ${categories.length} categories and item counts: [` +
          itemCounts.join(", ") +
          "]"
        );
      }

      await db.doc("weeklyDiscover/current").set({
        categories: categories as unknown[],
        weekId,
        generatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      functions.logger.info(
        `Weekly discover content saved for week ${weekId} ` +
        `with ${categories.length} categories (attempt ${attempt})`
      );

      return;
    } catch (err) {
      lastError = err;
      functions.logger.info(
        `Weekly discover generation attempt ${attempt} failed`
      );
    }
  }

  // Last-resort normalization to keep the UI stable even if the model
  // returns fewer items than requested.
  const normalized = normalizeWeeklyDiscoverPayload(lastParsed);

  await db.doc("weeklyDiscover/current").set({
    categories: normalized as unknown[],
    weekId,
    generatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  functions.logger.info(
    "Weekly discover content saved for week " +
    weekId +
    " after retries; enforced 6 categories x 7 items each"
  );

  if (lastError) {
    console.error("Weekly discover fallback after failures:", lastError);
  }
}

/**
 * Generates weekly motivational quote and stores in Firestore.
 */
async function generateAndStoreWeeklyMotivation(): Promise<void> {
  const db = admin.firestore();
  const weekId = getWeekId();

  functions.logger.info(
    `Generating weekly motivation quote for week ${weekId}`
  );

  const parsed = await callGroqJson(
    "You are a motivational writing assistant for Delayn't. " +
      "Return only valid JSON.",
    "Generate one short, fresh motivational quote about taking action " +
      "against procrastination for this week. " +
      "JSON shape: {\"text\":\"...\",\"author\":\"...\"}. " +
      "If it is original, use author as Original.",
    260,
    0.8
  );

  const quote = {
    text: asString(parsed.text, "Small steps every day lead to big changes."),
    author: asString(parsed.author, "Original"),
  };

  await db.doc("weeklyMotivation/current").set({
    weekId,
    quote,
    generatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  functions.logger.info(
    `Weekly motivation quote saved for week ${weekId}`
  );
}

/**
 * Scheduled Cloud Function: runs every Monday at 00:00 UTC.
 * Generates fresh discover page content via Groq and writes
 * to Firestore.
 */
export const refreshWeeklyDiscover = functions
  .runWith({secrets: [groqApiKey], timeoutSeconds: 120, memory: "256MB"})
  .pubsub.schedule("0 0 * * 1") // Every Monday at 00:00 UTC
  .timeZone("UTC")
  .onRun(async () => {
    await generateAndStoreWeeklyDiscover();
  });

/**
 * Callable function to manually trigger a discover content refresh.
 * Useful for testing or forcing a refresh outside the weekly schedule.
 */
export const triggerWeeklyDiscover = functions
  .runWith({secrets: [groqApiKey], timeoutSeconds: 120, memory: "256MB"})
  .https.onCall(
    async (_data: unknown, context: functions.https.CallableContext) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          "unauthenticated",
          "Must be logged in."
        );
      }
      await generateAndStoreWeeklyDiscover();
      return {success: true, weekId: getWeekId()};
    }
  );

/**
 * Scheduled Cloud Function: runs every Monday at 00:00 UTC.
 * Generates a fresh motivational quote and writes to Firestore.
 */
export const refreshWeeklyMotivation = functions
  .runWith({secrets: [groqApiKey], timeoutSeconds: 120, memory: "256MB"})
  .pubsub.schedule("0 0 * * 1") // Every Monday at 00:00 UTC
  .timeZone("UTC")
  .onRun(async () => {
    await generateAndStoreWeeklyMotivation();
  });

/**
 * Callable function to manually trigger motivational quote refresh.
 */
export const triggerWeeklyMotivation = functions
  .runWith({secrets: [groqApiKey], timeoutSeconds: 120, memory: "256MB"})
  .https.onCall(
    async (_data: unknown, context: functions.https.CallableContext) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          "unauthenticated",
          "Must be logged in."
        );
      }
      await generateAndStoreWeeklyMotivation();
      return {success: true, weekId: getWeekId()};
    }
  );

// ============================================================================
// validatePurchase — server-side App Store / Google Play receipt validation
// ============================================================================
//
// Called by the mobile app after a successful IAP purchase.
// Validates the receipt with Apple / Google, then writes isPremium: true
// to Firestore using the Admin SDK (bypasses security rules that block
// client writes to premium fields).
//
// SETUP:
//   iOS:  firebase functions:secrets:set APPLE_SHARED_SECRET
//         (copy the App-Specific Shared Secret from App Store Connect ->
//          your app -> Subscriptions -> App-Specific Shared Secret)
//   Android: implement validateGooglePurchase() with a service account key
//            (see TODO comment in that function)
// ============================================================================

interface ValidatePurchaseData {
  receipt: string; // iOS: base64 receipt; Android: purchaseToken
  productId: string;
  platform: "ios" | "android";
  transactionId: string;
}

export const validatePurchase = functions
  .runWith({
    secrets: ["APPLE_SHARED_SECRET", "GOOGLE_PLAY_SERVICE_ACCOUNT_KEY"],
  })
  .https.onCall(
    async (
      data: ValidatePurchaseData,
      context: functions.https.CallableContext
    ) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          "unauthenticated",
          "Authentication required."
        );
      }

      const {receipt, productId, platform, transactionId} = data;

      if (!receipt || !productId || !platform) {
        throw new functions.https.HttpsError(
          "invalid-argument",
          "Missing required fields: receipt, productId, platform."
        );
      }

      if (!PREMIUM_PRODUCT_IDS.has(productId)) {
        throw new functions.https.HttpsError(
          "invalid-argument",
          "Unknown premium product id."
        );
      }

      if (platform === "android" && !transactionId) {
        throw new functions.https.HttpsError(
          "invalid-argument",
          "Missing Android transaction identifier."
        );
      }

      let isValid = false;

      try {
        if (platform === "ios") {
          isValid = await validateAppleReceipt(
            receipt,
            appleSharedSecret.value()
          );
        } else if (platform === "android") {
          isValid = await validateGooglePurchase(receipt, productId as string);
        }
      } catch (err) {
        console.error("Receipt validation error:", err);
        throw new functions.https.HttpsError(
          "internal",
          "Validation service error. Please try again."
        );
      }

      if (!isValid) {
        throw new functions.https.HttpsError(
          "failed-precondition",
          "Purchase could not be verified with the store."
        );
      }

      // Prevent Android token/order replay across different user accounts.
      if (platform === "android" && transactionId) {
        const existing = await admin
          .firestore()
          .collection(USERS_COLLECTION)
          .where("premiumTransactionId", "==", transactionId)
          .limit(1)
          .get();

        const existingDoc = existing.docs[0];
        if (existingDoc && existingDoc.id !== context.auth.uid) {
          throw new functions.https.HttpsError(
            "failed-precondition",
            "This purchase is already linked to another account."
          );
        }
      }

      // Write premium status via Admin SDK — only the server can write
      // these fields (enforced by Firestore security rules).
      const userId = context.auth.uid;
      await admin
        .firestore()
        .doc(`users/${userId}`)
        .set(
          {
            isPremium: true,
            premiumValidatedAt:
              admin.firestore.FieldValue.serverTimestamp(),
            premiumProductId: productId,
            premiumPlatform: platform,
            premiumTransactionId: transactionId || "",
            premiumSource: "iap",
          },
          {merge: true}
        );

      return {success: true};
    }
  );

/**
 * Validates an iOS App Store receipt against Apple's servers.
 * Retries against the sandbox endpoint when production returns 21007.
 * @param {string} receipt Base64-encoded App Store receipt.
 * @param {string} sharedSecret App-Specific Shared Secret (App Store Connect).
 * @return {Promise<boolean>} True when an active subscription is found.
 */
async function validateAppleReceipt(
  receipt: string,
  sharedSecret: string
): Promise<boolean> {
  const verify = async (url: string): Promise<Record<string, unknown>> => {
    const res = await fetch(url, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        "receipt-data": receipt,
        "password": sharedSecret,
        "exclude-old-transactions": true,
      }),
    });
    return res.json() as Promise<Record<string, unknown>>;
  };

  let result = await verify(
    "https://buy.itunes.apple.com/verifyReceipt"
  );

  // Status 21007 means the receipt came from the sandbox environment
  if (result["status"] === 21007) {
    result = await verify(
      "https://sandbox.itunes.apple.com/verifyReceipt"
    );
  }

  if (result["status"] !== 0) {
    console.warn(
      "Apple receipt validation failed. Status:",
      result["status"]
    );
    return false;
  }

  // Confirm at least one subscription is still active (not expired)
  const receiptInfos = (result["latest_receipt_info"] as Record<
    string,
    string
  >[]) || [];
  const now = Date.now();
  return receiptInfos.some((info) => {
    const expiresMs = parseInt(info["expires_date_ms"] || "0", 10);
    return expiresMs > now;
  });
}

/**
 * Validates a Google Play subscription purchase token via Android Publisher.
 * @param {string} purchaseToken Google Play purchase token from the client.
 * @param {string} productId Subscription product ID.
 * @return {Promise<boolean>} True when subscription is currently active.
 */
async function validateGooglePurchase(
  purchaseToken: string,
  productId: string
): Promise<boolean> {
  const rawKey = asString(googlePlayServiceAccountKey.value());
  if (!rawKey) {
    throw new functions.https.HttpsError(
      "failed-precondition",
      "GOOGLE_PLAY_SERVICE_ACCOUNT_KEY secret is not configured."
    );
  }

  let serviceAccount: {
    client_email?: string;
    private_key?: string;
  };

  try {
    const maybeJson = rawKey.trim().startsWith("{") ?
      rawKey : Buffer.from(rawKey, "base64").toString("utf8");
    serviceAccount = JSON.parse(maybeJson) as {
      client_email?: string;
      private_key?: string;
    };
  } catch (error) {
    console.error("Invalid Google Play service account secret format", error);
    throw new functions.https.HttpsError(
      "failed-precondition",
      "GOOGLE_PLAY_SERVICE_ACCOUNT_KEY is not valid JSON (or base64 JSON)."
    );
  }

  const clientEmail = asString(serviceAccount.client_email);
  const privateKey = asString(serviceAccount.private_key).replace(/\\n/g, "\n");

  if (!clientEmail || !privateKey) {
    throw new functions.https.HttpsError(
      "failed-precondition",
      "Google Play service account is missing client_email/private_key."
    );
  }

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/androidpublisher"],
  });

  const androidPublisher = google.androidpublisher({version: "v3", auth});

  try {
    const response = await androidPublisher.purchases.subscriptions.get({
      packageName: ANDROID_PACKAGE_NAME,
      subscriptionId: productId,
      token: purchaseToken,
    });

    const expiryMs = parseInt(response.data.expiryTimeMillis || "0", 10);

    if (!expiryMs) {
      console.warn("Google Play validation: missing expiryTimeMillis", {
        productId,
      });
      return false;
    }

    return expiryMs > Date.now();
  } catch (error) {
    const errorStatus =
      error && typeof error === "object" && "code" in error ?
        (error as {code?: unknown}).code : undefined;
    const errorMessage =
      error instanceof Error ? error.message : "Unknown Google API error";
    console.error("Google Play receipt validation failed", {
      productId,
      packageName: ANDROID_PACKAGE_NAME,
      errorStatus,
      errorMessage,
    });
    return false;
  }
}

// =============================================
// Account Deletion (server-side)
// =============================================

export const deleteAccount = functions
  .runWith({timeoutSeconds: 30, memory: "256MB"})
  .https.onCall(async (
    _data: unknown,
    context: functions.https.CallableContext
  ) => {
    if (!context.auth?.uid) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "Must be logged in to delete account."
      );
    }

    const uid = context.auth.uid;
    const db = admin.firestore();

    try {
      // Delete user document from Firestore
      await db.collection("users").doc(uid).delete().catch(() => {
        // Document may not exist — that's fine
      });

      // Delete AI chat usage records
      const usageRef = db.collection(CHAT_USAGE_COLLECTION).doc(uid);
      await usageRef.delete().catch(() => {});

      // Delete Firebase Auth user
      await admin.auth().deleteUser(uid);

      return {success: true};
    } catch (error) {
      functions.logger.error("deleteAccount failed", {uid, error});
      throw new functions.https.HttpsError(
        "internal",
        "Failed to delete account. Please try again."
      );
    }
  });
