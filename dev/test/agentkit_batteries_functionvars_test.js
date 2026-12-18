import assert from "node:assert/strict";
import { listFunctionsVars } from "../../src/lib/server/functionVars.js";

// Contrato del sandbox JS: la fabrica "baterias incluidas" y los helpers de
// video de @rdsslab/agentkit viven fuera del nucleo del paquete, asi que NO
// aparecen en Object.keys(agentKit). functionVars debe exponerlos como
// variables propias para que los endpoints JS puedan usarlos sin importar.
async function main() {
  const fns = listFunctionsVars({ headers: {} }, { openfusionapi: {} }, "dev");

  const agentKit = fns.agentKit.fn;
  assert.ok(agentKit, "agentKit namespace must be exposed");
  assert.equal(Object.hasOwn(agentKit, "createBatteriesAgent"), false, "off-core helper must not be in the agentKit namespace");
  assert.equal(Object.hasOwn(agentKit, "createVideoFrameExtractor"), false, "off-core helper must not be in the agentKit namespace");

  for (const name of [
    "createBatteriesAgent",
    "createBatteriesRuntime",
    "createBatteriesTools",
    "createVideoFrameExtractor",
    "prepareVideoAttachments",
  ]) {
    assert.equal(typeof fns[name]?.fn, "function", `${name} must be exposed as a function in handler context`);
  }

  // Defaults: four no-config tools registered, opt-in tools not registered.
  const tools = fns.createBatteriesTools.fn();
  assert.deepEqual(
    tools.map((tool) => tool.name).sort(),
    ["calculator", "create_file", "fetch_page", "web_search"],
    "default batteries must register the four no-config tools",
  );

  // `true` on a tool that needs external config must fail fast instead of
  // silently registering a broken tool.
  assert.throws(
    () => fns.createBatteriesTools.fn({ runCommand: true }),
    /runCommand: requiere configuración/,
    "runCommand:true must throw because it needs an explicit allowlist",
  );

  // The agent factory returns the createAgent contract.
  const provider = {
    model: "fake-model",
    chat: async () => ({ text: "", toolCalls: [] }),
    capabilities: () => ({ vision: "unsupported" }),
  };
  const agent = fns.createBatteriesAgent.fn({ provider, webSearch: false });
  assert.equal(typeof agent.createSession, "function", "createBatteriesAgent must return createAgent's shape");

  // The runtime factory returns the createRuntime contract (multi-scope host).
  const runtime = fns.createBatteriesRuntime.fn({ provider, webSearch: false });
  for (const method of ["send", "getSession", "deleteScope", "sweepNow", "close", "stats"]) {
    assert.equal(typeof runtime[method], "function", `createBatteriesRuntime must expose ${method}()`);
  }
  await runtime.close();

  // AgentKit 1.7.0: las opciones nuevas llegan al runtime del sandbox.
  // requireTool invalido falla ANTES del turno; el fingerprint y la respuesta
  // final sin tools se aceptan tal cual (aditivos/opt-in).
  const turnControlRuntime = fns.createBatteriesRuntime.fn({
    provider,
    webSearch: false,
    limits: { finalAnswerWithoutTools: true },
    fingerprint: { includeTools: false },
  });
  await assert.rejects(
    () => turnControlRuntime.send({ scopeId: "s1", text: "hola", requireTool: "missing_tool" }),
    (error) => error?.code === "INPUT_INVALID",
    "requireTool con un nombre no registrado debe fallar con INPUT_INVALID",
  );
  const forced = await turnControlRuntime.send({
    scopeId: "s1",
    text: "2 + 2",
    requireTool: "calculator",
    requireToolRounds: 2,
  });
  assert.equal(forced.envelope.status, "completed", "el turno con requireTool termina aunque el modelo no llame la tool");
  assert.ok(
    (forced.envelope.warnings || []).some((warning) => warning.code === "REQUIRE_TOOL_UNMET"),
    "si el modelo no llama la tool exigida, el warning REQUIRE_TOOL_UNMET viaja en el envelope",
  );
  await turnControlRuntime.close();

  // Límites "auto": la variante SYNC solo ve lo que el provider ya sabe en
  // memoria (safe-default sin detección), mientras que la async refresca antes
  // las capacidades reales (best-effort: un endpoint caído nunca lanza).
  for (const name of ["autoLimitsFromProvider", "createBatteriesRuntimeAsync"]) {
    assert.equal(typeof fns[name]?.fn, "function", `${name} must be exposed as a function in handler context`);
  }

  const safeLimits = fns.autoLimitsFromProvider.fn(provider);
  assert.equal(safeLimits.timeoutMs, safeLimits.providerTimeoutMs, "el deadline del turno y de la llamada quedan alineados");
  assert.ok(Number.isInteger(safeLimits.timeoutMs) && safeLimits.timeoutMs >= 30000, "autoLimitsFromProvider devuelve un timeout entero razonable");

  const detectedProvider = {
    model: "fake-4b",
    chat: async () => ({ text: "", toolCalls: [] }),
    capabilities: () => ({ vision: "unsupported", toolCalling: "supported", contextWindow: { value: 32768 } }),
    modelInfo: () => ({ parameterSizeB: 4, contextLength: 32768, family: "fake" }),
    refreshCapabilities: async () => {},
  };
  assert.equal(fns.autoLimitsFromProvider.fn(detectedProvider).timeoutMs, 600000, "un 4B en host CPU-only deriva 600 s");

  // Async con detección que FALLA: cae a safe-default y no lanza.
  const brokenProvider = {
    ...detectedProvider,
    modelInfo: () => ({ parameterSize: null, parameterSizeB: null, family: null, contextLength: null }),
    refreshCapabilities: async () => { throw new Error("ollama down"); },
  };
  const autoRuntime = await fns.createBatteriesRuntimeAsync.fn({
    provider: brokenProvider,
    limits: "auto",
    webSearch: false,
  });
  assert.equal(typeof autoRuntime.send, "function", "createBatteriesRuntimeAsync returns a runtime even when detection fails");
  await autoRuntime.close();

  // AgentKit 1.20-1.23.1: opciones nuevas (budget, bucles, hilos, forzado
  // secuencial y aislamiento de adjuntos) llegan al runtime del sandbox.
  const modernRuntime = fns.createBatteriesRuntime.fn({
    provider,
    limits: { maxToolExecutionsPerTurn: 2, repeatInAnswer: "warn" },
  });
  const modernLimits = modernRuntime.limits();
  assert.equal(modernLimits.maxToolExecutionsPerTurn, 2, "el budget acumulado de tools se conserva en limits()");
  assert.equal(modernLimits.repeatInAnswer, "warn", "repeatInAnswer llega al runtime");

  await assert.rejects(
    () => modernRuntime.send({ scopeId: "m1", text: "hola", requireTools: ["missing_tool"] }),
    (error) => error?.code === "INPUT_INVALID",
    "requireTools con un nombre no registrado falla antes del turno",
  );
  await assert.rejects(
    () => modernRuntime.send({ scopeId: "m1", text: "hola", attachmentIsolation: "lax" }),
    (error) => error?.code === "INPUT_INVALID",
    "attachmentIsolation solo acepta boolean o 'strict'",
  );

  assert.equal(typeof modernRuntime.threadClose, "function", "runtime.threadClose must be exposed");
  const threaded = await modernRuntime.send({ scopeId: "m1", threadId: "topic-7", text: "hola hilo" });
  assert.ok(threaded.envelope, "send({ threadId }) devuelve un envelope");
  const closed = await modernRuntime.threadClose("m1", "topic-7");
  assert.equal(closed.threadId, "topic-7", "threadClose devuelve el hilo plegado");
  assert.ok(closed.droppedEntries >= 1, "threadClose libera las entradas del overlay");

  const forcedMany = await modernRuntime.send({
    scopeId: "m1",
    text: "busca y calcula",
    requireTools: ["web_search", "calculator"],
    attachmentIsolation: "strict",
  });
  const unmet = (forcedMany.envelope.warnings || []).find((warning) => warning.code === "REQUIRE_TOOL_UNMET");
  assert.ok(unmet, "el forzado secuencial avisa con REQUIRE_TOOL_UNMET si no se llaman las tools");
  assert.deepEqual(unmet.details?.tools, ["web_search", "calculator"], "el warning nombra todas las tools exigidas");
  await modernRuntime.close();

  // Video helper: injectable implementation so the test does not need FFmpeg.
  const extractor = fns.createVideoFrameExtractor.fn({
    maxFrames: 1,
    implementation: async () => ({
      durationSec: 2,
      frames: [{ index: 0, timestampMs: 500, bytes: Buffer.from([1, 2, 3]), mimeType: "image/jpeg" }],
      hasAudio: false,
    }),
  });
  assert.equal(extractor.strategy, "frames");

  const extracted = await extractor.extractFrames({ data: Buffer.from([0]), mimeType: "video/mp4" });
  const prepared = fns.prepareVideoAttachments.fn(extracted, { label: "clip.mp4" });
  assert.equal(prepared.attachments.length, 1);
  assert.equal(prepared.attachments[0].kind, "image");
  assert.match(prepared.contextText, /clip\.mp4/);
  assert.match(prepared.contextText, /AUDIO WAS NOT ANALYZED/);

  console.log(JSON.stringify({
    ok: true,
    checks: {
      namespaceIsolation: true,
      exposed: ["createBatteriesAgent", "createBatteriesRuntime", "createBatteriesTools", "autoLimitsFromProvider", "createBatteriesRuntimeAsync", "createVideoFrameExtractor", "prepareVideoAttachments"],
      safeLimitsWhenUndetected: fns.autoLimitsFromProvider.fn(provider).timeoutMs,
      detectedProfile: "4B/32k -> 600s",
      asyncRuntimeWithFailedDetection: true,
      turnControl: { requireToolInputInvalid: true, requireToolUnmet: true, finalAnswerWithoutTools: true, fingerprintWithoutTools: true },
      modernContract: { toolBudget: true, repeatInAnswer: true, threads: true, sequentialRequireTools: true, attachmentIsolation: true },
      defaultTools: tools.map((tool) => tool.name).sort(),
      videoStrategy: extractor.strategy,
      attachments: prepared.attachments.length,
    },
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
