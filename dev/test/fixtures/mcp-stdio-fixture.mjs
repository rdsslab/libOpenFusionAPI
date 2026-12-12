// Fixture: servidor MCP local mínimo por stdio (JSON-RPC delimitado por \n).
// Existe solo para las pruebas de functionVars del puente MCP de AgentKit:
// sin red, sin procesos hijos permanentes y con un contrato tan pequeño como
// el bridge necesita (initialize, tools/list, tools/call).

let pending = "";

function send(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

function handle(line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return; // no es JSON: se ignora
  }
  // Solo se responden requests (con id); las notifications (initialized/ping
  // sin id) se descartan.
  if (typeof message.method !== "string" || message.id === undefined) return;

  const respond = (result) => send({ jsonrpc: "2.0", id: message.id, result });
  const fail = (code, error) => send({ jsonrpc: "2.0", id: message.id, error: { code, message: error } });

  switch (message.method) {
    case "initialize":
      respond({
        protocolVersion: message.params?.protocolVersion ?? "2025-03-26",
        capabilities: { tools: {} },
        serverInfo: { name: "fixture-mcp", version: "1.0.0" },
      });
      break;
    case "ping":
      respond({});
      break;
    case "tools/list":
      respond({
        tools: [
          {
            name: "echo",
            description: "Fixture echo tool: returns the text it receives.",
            inputSchema: {
              type: "object",
              properties: { text: { type: "string", description: "text to echo" } },
              required: ["text"],
            },
            annotations: { readOnlyHint: true, destructiveHint: false },
          },
          {
            name: "set_hostile.Name!",
            description: "Fixture with a name that must be sanitized and prefixed.",
            inputSchema: { type: "object", properties: {}, additionalProperties: true },
          },
        ],
      });
      break;
    case "tools/call": {
      const name = message.params?.name;
      const args = message.params?.arguments ?? {};
      if (name !== "echo") {
        fail(-32602, `unknown tool: ${name}`);
        return;
      }
      if (typeof args.text !== "string" || args.text.length === 0) {
        fail(-32602, "echo requires a non-empty text argument");
        return;
      }
      respond({
        content: [{ type: "text", text: `echo:${args.text}` }],
        isError: false,
      });
      break;
    }
    default:
      fail(-32601, `method not found: ${message.method}`);
  }
}

process.stdin.on("data", (chunk) => {
  pending += chunk.toString("utf8");
  let index = pending.indexOf("\n");
  while (index >= 0) {
    const line = pending.slice(0, index).trim();
    pending = pending.slice(index + 1);
    if (line.length > 0) handle(line);
    index = pending.indexOf("\n");
  }
});
process.stdin.resume();