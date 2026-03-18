import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LOG_PREFIX = "[firebase-mcp:check]";
const serverRoot = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(serverRoot, ".env");

function log(message) {
  console.log(`${LOG_PREFIX} ${message}`);
}

function fail(message) {
  console.error(`${LOG_PREFIX} ERROR: ${message}`);
  process.exit(1);
}

function parseDotEnv(content) {
  const parsed = {};

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line || line.startsWith("#")) {
      continue;
    }

    const separatorIndex = line.indexOf("=");
    if (separatorIndex < 1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    let value = line.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    parsed[key] = value;
  }

  return parsed;
}

if (!fs.existsSync(envPath)) {
  fail(
    `.env file was not found at ${envPath}. Copy .env.example to .env and fill in SERVICE_ACCOUNT_KEY_PATH.`
  );
}

const envFile = fs.readFileSync(envPath, "utf8");
const env = parseDotEnv(envFile);

if (!env.SERVICE_ACCOUNT_KEY_PATH) {
  fail("Missing SERVICE_ACCOUNT_KEY_PATH in mcp/firebase-server/.env");
}

const serviceAccountPath = path.isAbsolute(env.SERVICE_ACCOUNT_KEY_PATH)
  ? env.SERVICE_ACCOUNT_KEY_PATH
  : path.resolve(serverRoot, env.SERVICE_ACCOUNT_KEY_PATH);

if (!fs.existsSync(serviceAccountPath)) {
  fail(
    `SERVICE_ACCOUNT_KEY_PATH does not exist: ${serviceAccountPath}. Use an absolute path or a valid relative path from mcp/firebase-server/.env.`
  );
}

let serviceAccount;
try {
  serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
} catch (error) {
  fail(`Unable to parse service account JSON at ${serviceAccountPath}: ${error.message}`);
}

for (const field of ["project_id", "client_email", "private_key"]) {
  if (!serviceAccount[field]) {
    fail(`Service account JSON is missing required field: ${field}`);
  }
}

if (!env.FIREBASE_STORAGE_BUCKET) {
  log(
    "FIREBASE_STORAGE_BUCKET is not set. The server will default to [projectId].appspot.com; set it explicitly if your bucket is different."
  );
}

log("Configuration looks valid.");
log(`Service account project_id: ${serviceAccount.project_id}`);
log(`Service account path: ${serviceAccountPath}`);
if (env.FIREBASE_STORAGE_BUCKET) {
  log(`Storage bucket: ${env.FIREBASE_STORAGE_BUCKET}`);
}
