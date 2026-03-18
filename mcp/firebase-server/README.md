# Firebase MCP Server (Workspace Local)

This folder wraps a local Firebase MCP server for VS Code Copilot.

## 1) Install dependencies

Run from project root:

```bash
npm run mcp:firebase:setup
```

## 2) Create local environment file

```bash
cp mcp/firebase-server/.env.example mcp/firebase-server/.env
```

Then edit `mcp/firebase-server/.env` and set:
- `SERVICE_ACCOUNT_KEY_PATH` to your Firebase service account key JSON path
- `FIREBASE_STORAGE_BUCKET` if your bucket is not the default

## 3) Validate configuration

```bash
npm --prefix mcp/firebase-server run check
```

## 4) Start manually (optional)

```bash
npm run mcp:firebase
```

Normally VS Code starts this server automatically when configured in `.vscode/mcp.json`.
