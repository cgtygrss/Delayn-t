import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const action = process.argv[2];

if (action !== "enable" && action !== "disable") {
  console.error("Usage: node toggle-workspace-mcp.mjs <enable|disable>");
  process.exit(1);
}

const serverRoot = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(serverRoot, "..", "..");
const vscodeDir = path.join(workspaceRoot, ".vscode");
const mcpPath = path.join(vscodeDir, "mcp.json");

const firebaseServerConfig = {
  type: "stdio",
  command: "npm",
  args: [
    "--prefix",
    "${workspaceFolder}/mcp/firebase-server",
    "run",
    "start:stdio",
  ],
  envFile: "${workspaceFolder}/mcp/firebase-server/.env",
};

let mcpConfig = { servers: {} };

if (fs.existsSync(mcpPath)) {
  try {
    const raw = fs.readFileSync(mcpPath, "utf8");
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      mcpConfig = parsed;
    }
  } catch (error) {
    console.error(`[mcp] Failed to parse .vscode/mcp.json: ${error.message}`);
    process.exit(1);
  }
}

if (!mcpConfig.servers || typeof mcpConfig.servers !== "object" || Array.isArray(mcpConfig.servers)) {
  mcpConfig.servers = {};
}

if (action === "enable") {
  mcpConfig.servers.firebaseMcp = firebaseServerConfig;
  console.log("[mcp] firebaseMcp enabled in .vscode/mcp.json");
} else {
  delete mcpConfig.servers.firebaseMcp;
  console.log("[mcp] firebaseMcp disabled in .vscode/mcp.json");
}

fs.mkdirSync(vscodeDir, { recursive: true });
fs.writeFileSync(mcpPath, `${JSON.stringify(mcpConfig, null, 2)}\n`, "utf8");
