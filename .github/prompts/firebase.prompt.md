---
name: firebase
description: "On-demand Firebase workflow: enable Firebase MCP for this task, do Firebase work, then disable MCP again."
argument-hint: "Firebase task (for example: deploy functions, inspect Firestore, update storage file)"
agent: agent
---
Use this workflow only for Firebase-focused work.

1. Turn on Firebase MCP for this workspace by running `npm run mcp:firebase:enable`.
2. Validate configuration with `npm run mcp:firebase:check`.
3. Execute the user's Firebase request using Firebase MCP tools when appropriate.
4. When the task is complete (or blocked), turn MCP back off by running `npm run mcp:firebase:disable`.
5. In the final response, summarize what was done and confirm MCP was disabled again.

If the user asks for follow-up Firebase work, they should invoke `/firebase` again so MCP is enabled only on demand.
