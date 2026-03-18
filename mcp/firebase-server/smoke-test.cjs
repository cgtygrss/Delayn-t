const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = require("@modelcontextprotocol/sdk/client/stdio.js");
const { CallToolResultSchema } = require("@modelcontextprotocol/sdk/types.js");

async function run() {
  const serverRoot = __dirname;
  const transport = new StdioClientTransport({
    command: "npm",
    args: ["run", "start:stdio"],
    stderr: "pipe",
    cwd: serverRoot,
  });

  if (transport.stderr) {
    transport.stderr.on("data", (chunk) => {
      process.stderr.write(String(chunk));
    });
  }

  const client = new Client(
    {
      name: "firebase-mcp-smoke-test",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  try {
    await client.connect(transport);
    const tools = await client.listTools();
    const names = tools.tools.map((t) => t.name);

    console.log(`SMOKE_OK tool_count=${names.length}`);
    console.log(`SMOKE_TOOLS ${names.join(",")}`);

    const callResult = await client.request(
      {
        method: "tools/call",
        params: {
          name: "firestore_list_collections",
          arguments: {},
        },
      },
      CallToolResultSchema
    );

    console.log("SMOKE_CALL firestore_list_collections OK");
    console.log(`SMOKE_CALL_CONTENT ${JSON.stringify(callResult.content)}`);
  } finally {
    await transport.close().catch(() => {});
  }
}

run().catch((error) => {
  console.error("SMOKE_FAIL", error && error.stack ? error.stack : error);
  process.exit(1);
});
