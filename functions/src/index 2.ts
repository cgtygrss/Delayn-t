import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import Groq from "groq-sdk";
import {defineSecret} from "firebase-functions/params";

admin.initializeApp();

const groqApiKey = defineSecret("GROQ_API_KEY");
const geminiApiKey = defineSecret("GEMINI_API_KEY");

// =============================================
// EXISTING: Generate Random Goal (Groq)
// =============================================

export const generateRandomGoal = functions
  .runWith({secrets: [groqApiKey]})
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "Users must be logged in to generate a random goal."
      );
    }

    try {
      const groq = new Groq({apiKey: groqApiKey.value()});

      const systemPrompt = "You are the Delayn't AI coach—a warm, " +
        "non-judgmental, encouraging companion.\n" +
        "Your objective is to generate a single, highly actionable, " +
        "achievable goal tailored to an app user dealing with " +
        "procrastination.\n" +
        "The goal should be small enough to begin immediately. " +
        "Create 3 to 5 bite-sized subtasks. Use calming language. " +
        "Avoid harsh productivity jargon.\n" +
        "Return ONLY valid JSON matching this schema:\n" +
        "{\n" +
        "  \"title\": \"string\",\n" +
        "  \"description\": \"string\",\n" +
        "  \"category\": \"personal\" | \"work\" " +
        "| \"health\" | \"learning\",\n" +
        "  \"priority\": \"high\" | \"medium\" | \"low\",\n" +
        "  \"subtasks\": [\"string\"]\n" +
        "}";

      const completion = await groq.chat.completions.create({
        messages: [
          {role: "system", content: systemPrompt},
          {
            role: "user",
            content: "Give me a surprise micro-goal to break " +
              "my procrastination right now.",
          },
        ],
        model: "llama3-8b-8192",
        temperature: 0.7,
        response_format: {type: "json_object"},
      });

      const rawContent = completion.choices[0]?.message?.content;
      if (!rawContent) {
        throw new functions.https.HttpsError(
          "internal",
          "AI returned empty response."
        );
      }

      const generatedData = JSON.parse(rawContent);
      return {id: `ai_${Date.now()}`, ...generatedData};
    } catch (error) {
      console.error("Error generating goal with AI:", error);
      throw new functions.https.HttpsError(
        "internal",
        "Failed to generate a random goal.",
        error as Record<string, unknown>
      );
    }
  });

// =============================================
// NEW: Weekly Discover Content Refresh
// =============================================

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/" +
  `${GEMINI_MODEL}:generateContent`;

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

/**
 * Calls the Gemini API with a prompt and returns the response text.
 * @param {string} apiKey - The Gemini API key
 * @param {string} prompt - The prompt to send
 * @return {Promise<string>} The response text
 */
async function callGemini(apiKey: string, prompt: string): Promise<string> {
  const url = `${GEMINI_URL}?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      contents: [{parts: [{text: prompt}]}],
      generationConfig: {
        temperature: 0.9,
        maxOutputTokens: 8192,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Gemini API error ${response.status}: ${errorBody}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await response.json() as any;
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty response from Gemini");
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

const DISCOVER_PROMPT =
  "You are generating the Discover page for \"Delayn't\", " +
  "a self-improvement app.\n" +
  "Your job: invent 6 completely unique, interesting CATEGORIES " +
  "and fill each with items.\n\n" +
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
  "        ... (6-8 items per category)\n" +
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
 * Generates weekly discover content using Gemini and stores in Firestore.
 * @param {string} apiKey - The Gemini API key
 */
async function generateAndStoreWeeklyDiscover(
  apiKey: string
): Promise<void> {
  const db = admin.firestore();
  const weekId = getWeekId();

  functions.logger.info(
    `Generating weekly discover content for week ${weekId}`
  );

  const result = await callGemini(apiKey, DISCOVER_PROMPT);
  const parsed = JSON.parse(result);

  // Validate structure
  if (
    !parsed.categories ||
    !Array.isArray(parsed.categories) ||
    parsed.categories.length === 0
  ) {
    throw new Error("Invalid AI response: missing categories array");
  }

  await db.doc("weeklyDiscover/current").set({
    categories: parsed.categories,
    weekId,
    generatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  functions.logger.info(
    `Weekly discover content saved for week ${weekId} ` +
    `with ${parsed.categories.length} categories`
  );
}

/**
 * Scheduled Cloud Function: runs every Monday at 00:00 UTC.
 * Generates fresh discover page content via Gemini and writes
 * to Firestore.
 */
export const refreshWeeklyDiscover = functions
  .runWith({secrets: [geminiApiKey], timeoutSeconds: 120, memory: "256MB"})
  .pubsub.schedule("0 0 * * 1") // Every Monday at 00:00 UTC
  .timeZone("UTC")
  .onRun(async () => {
    await generateAndStoreWeeklyDiscover(geminiApiKey.value());
  });

/**
 * Callable function to manually trigger a discover content refresh.
 * Useful for testing or forcing a refresh outside the weekly schedule.
 */
export const triggerWeeklyDiscover = functions
  .runWith({secrets: [geminiApiKey], timeoutSeconds: 120, memory: "256MB"})
  .https.onCall(async (_data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "Must be logged in."
      );
    }
    await generateAndStoreWeeklyDiscover(geminiApiKey.value());
    return {success: true, weekId: getWeekId()};
  });
