/**
 * @file cors_policy_test.js
 * @description Pruebas PURAS de la política CORS de despliegue (sin servidor).
 *
 * Lo que se protege: el valor por defecto reflejaba cualquier `Origin` y además
 * con `credentials: true`, así que cualquier podía hacer peticiones
 * autenticadas con las credenciales del navegador de la víctima y leer la
 * respuesta. Ahora: allowlist explícita o denegar, y `credentials` solo con lista
 * (o con el escape hatch, que queda registrado en el arranque).
 *
 * Se prueba también `corsAllowsRequest`, que es la que consume el hook `onSend`:
 * reflejar porque "la config es una función" habría reventado la allowlist.
 */

import assert from "node:assert/strict";
import {
  parseCorsOrigins,
  isReflectAnyOrigin,
  buildCorsConfig,
  corsAllowsRequest,
} from "../../src/lib/server/runtime/corsConfig.js";

let passed = 0;
let failed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`  ✗ ${name}\n    ${error.message}`);
  }
}

/** Simula el valor que `@fastify/cors` escribirá para un origen. */
function pluginVerdict(config, origin) {
  return new Promise((resolve) => {
    if (config.origin === true) return resolve(origin || "*");
    if (config.origin === false) return resolve(false);
    config.origin(origin, (err, value) => resolve(err ? err : value));
  });
}

test("por defecto se deniega: sin allowlist no hay ACAO ni credenciales", () => {
  const cfg = buildCorsConfig({});
  assert.equal(cfg.origin, false);
  assert.equal(cfg.credentials, false);
  assert.equal(cfg.reflectAny, false);
  assert.equal(corsAllowsRequest(cfg, "https://gui.example"), false);
});

test("la allowlist solo admite los orígenes listados", async () => {
  const cfg = buildCorsConfig({
    CORS_ALLOWED_ORIGINS: "https://gui.example, https://admin.example",
  });
  assert.equal(cfg.reflectAny, false);
  assert.equal(cfg.credentials, true, "con lista explícita se permiten credenciales");

  assert.equal(corsAllowsRequest(cfg, "https://gui.example"), true);
  assert.equal(corsAllowsRequest(cfg, "https://admin.example"), true);
  assert.equal(corsAllowsRequest(cfg, "https://evil.example"), false);
  assert.equal(corsAllowsRequest(cfg, undefined), false);

  // Y el plugin, que es quien responde al preflight, coincide.
  assert.equal(await pluginVerdict(cfg, "https://gui.example"), "https://gui.example");
  assert.equal(await pluginVerdict(cfg, "https://evil.example"), false);
});

test("CORS_ALLOW_CREDENTIALS=false apaga las credenciales aunque haya lista", () => {
  const cfg = buildCorsConfig({
    CORS_ALLOWED_ORIGINS: "https://gui.example",
    CORS_ALLOW_CREDENTIALS: "false",
  });
  assert.equal(cfg.credentials, false);
  assert.equal(corsAllowsRequest(cfg, "https://gui.example"), true);
});

test("parseCorsOrigins ignora vacíos y recorta espacios", () => {
  assert.deepEqual(parseCorsOrigins("https://a.example, https://b.example"), [
    "https://a.example",
    "https://b.example",
  ]);
  assert.deepEqual(parseCorsOrigins("  ,, "), []);
  assert.deepEqual(parseCorsOrigins(undefined), []);
  assert.deepEqual(parseCorsOrigins("https://a.example,https://b.example,,"), [
    "https://a.example",
    "https://b.example",
  ]);
});

test("CORS_REFLECT_ANY_ORIGIN=true es el escape hatch, con credenciales", () => {
  const cfg = buildCorsConfig({ CORS_REFLECT_ANY_ORIGIN: "true" });
  assert.equal(cfg.reflectAny, true);
  assert.equal(cfg.origin, true);
  assert.equal(cfg.credentials, true);
  assert.equal(corsAllowsRequest(cfg, "https://cualquiera.example"), true);
});

test("CORS_DEFAULT_DENY=false (legacy) se respeta como escape hatch", () => {
  assert.equal(isReflectAnyOrigin({ CORS_DEFAULT_DENY: "false" }), true);
  assert.equal(isReflectAnyOrigin({ CORS_DEFAULT_DENY: "true" }), false);
  assert.equal(isReflectAnyOrigin({}), false);
});

test("la allowlist manda sobre el escape hatch reflect", () => {
  // Reflejar "cualquiera" con una lista definida sería contradictorio: si el
  // operador declaró orígenes, son esos.
  const cfg = buildCorsConfig({
    CORS_REFLECT_ANY_ORIGIN: "true",
    CORS_ALLOWED_ORIGINS: "https://gui.example",
  });
  assert.equal(cfg.reflectAny, false);
  assert.equal(corsAllowsRequest(cfg, "https://gui.example"), true);
  assert.equal(corsAllowsRequest(cfg, "https://evil.example"), false);
});

test("corsAllowsRequest no refleja por el tipo de `origin`", () => {
  // El fallo real que se corrigió: el hook reflejaba si `origin` era función.
  const cfg = buildCorsConfig({ CORS_ALLOWED_ORIGINS: "https://gui.example" });
  assert.equal(typeof cfg.origin, "function");
  assert.equal(corsAllowsRequest(cfg, "https://no-listo.example"), false);
  // ...y tampoco por origin === true.
  assert.equal(corsAllowsRequest({ origin: true }, "https://x.example"), false);
});

test("config vacía o ausente: nunca refleja", () => {
  for (const cfg of [undefined, null, {}]) {
    assert.equal(corsAllowsRequest(cfg, "https://gui.example"), false);
  }
});

if (failed > 0) process.exitCode = 1;
console.log(`cors_policy_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);