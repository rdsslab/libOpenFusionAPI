import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listFunctionsVars } from "../../src/lib/server/functionVars.js";

// Contrato del sandbox JS: el puente MCP de @rdsslab/agentkit (v1.4.0+,
// tools/mcp/) vive fuera del núcleo del paquete, así que NO aparece en
// Object.keys(agentKit). functionVars debe exponerlo como variable propia
// para que un endpoint JS pueda darle al agente las tools de un servidor MCP
// —el propio gateway MCP de OpenFusionAPI, por ejemplo— sin importar nada.
// La prueba usa un servidor MCP de fixture por stdio: sin red y sin depender
// de que haya un gateway levantado.

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = path.join(here, "fixtures", "mcp-stdio-fixture.mjs");

async function main() {
  const fns = listFunctionsVars({ headers: {} }, { openfusionapi: {} }, "dev");
  assert.equal(typeof fns.createMcpTools?.fn, "function", "createMcpTools must be exposed as a function in handler context");

  const bridge = await fns.createMcpTools.fn({
    server: "fixture",
    command: process.execPath,
    args: [fixture],
    timeoutMs: 15000,
  });
  try {
    assert.ok(bridge.serverInfo, "the bridge must return the server handshake info");
    assert.equal(bridge.serverInfo.name, "fixture-mcp");
    assert.ok(Array.isArray(bridge.tools) && bridge.tools.length > 0, "the fixture declares tools");
    assert.ok(Array.isArray(bridge.warnings), "warnings must always be an array");
    assert.equal(typeof bridge.close, "function", "the bridge must expose close()");

    // Nombres saneos y SIEMPRE prefijados por servidor: un servidor MCP nunca
    // puede ensombrecer una tool nativa ni ask_user.
    const names = bridge.tools.map((tool) => tool.name);
    assert.deepEqual(names, ["fixture__echo", "fixture__set_hostile_name_"]);
    const echo = bridge.tools[0];

    // Contrato del núcleo: handler invocable y resource para reglas de permiso.
    assert.equal(typeof echo.handler, "function", "mapped tools must use the core handler contract");
    assert.equal(String(echo.resource({})), "mcp:fixture:echo");

    // El resultado textual de tools/call se entrega al modelo como texto.
    const output = await echo.handler({ text: "hola" }, {});
    assert.equal(output, "echo:hola");
  } finally {
    // Sin close() el transporte stdio deja el proceso hijo colgado.
    await bridge.close();
  }

  // Validación de opciones: exactamente un transporte. createMcpTools es async,
  // así que el fallo llega como promesa rechazada.
  await assert.rejects(
    fns.createMcpTools.fn({}),
    /exactly one transport/,
    "a bridge without url/command (or with both) must fail fast",
  );
  await assert.rejects(
    fns.createMcpTools.fn({ url: "http://127.0.0.1:1/mcp", command: "node" }),
    /exactly one transport/,
    "passing both transports must fail fast",
  );
  await assert.rejects(
    fns.createMcpTools.fn({ url: "ftp://no-es-http/mcp" }),
    /url must be an http\(s\) URL/,
    "a non-http(s) URL must fail fast (the bridge does not do SSRF checks: the host configures it)",
  );

  console.log(JSON.stringify({
    ok: true,
    checks: {
      exposed: "createMcpTools",
      serverInfo: { name: "fixture-mcp", version: "1.0.0" },
      tools: ["fixture__echo", "fixture__set_hostile_name_"],
      echoOutput: "echo:hola",
      resource: "mcp:fixture:echo",
      closed: true,
    },
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});