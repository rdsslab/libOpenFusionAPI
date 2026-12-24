/**
 * @file bot_params_policy_test.js
 * @description Pruebas de la política de `params` de los bots
 * (src/lib/server/bot-manager/botParamsPolicy.js). Módulo puro: no necesita
 * servidor ni BBDD.
 *
 * Fija el contrato de las DOS vías de escritura de params creadas para el issue
 * #43 (parche `{idbot, params}` de fnUpsertBot y helper `ofapi.botParams` del
 * sandbox): claves sensibles rechazadas, valores JSON seguros, tope de tamaño,
 * merge superficial e igualdad profunda (la idempotencia que evita reinicios en
 * bucle del worker).
 */

import assert from "node:assert/strict";
import {
  isSensitiveParamsKey,
  findNonJsonSafePaths,
  findSensitiveParamsKeys,
  deepEqual,
  validateBotParams,
  mergeBotParams,
  MAX_BOT_PARAMS_BYTES,
} from "../../src/lib/server/bot-manager/botParamsPolicy.js";

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`  ✗ ${name}`);
    console.error(`    ${error.message}`);
  }
}

console.log("=== bot_params_policy_test ===");

console.log("\nisSensitiveParamsKey — clasificación");

test("rechaza las claves sensibles exactas (case-insensitive)", () => {
  for (const key of ["token", "TOKEN", "api_key", "apiKey", "password", "secret", "authorization", "auth", "private_key", "jwt_key"]) {
    assert.equal(isSensitiveParamsKey(key), true, `${key} debe ser sensible`);
  }
});

test("rechaza claves compuestas por sufijo de secreto", () => {
  for (const key of ["TELEGRAM_TOKEN", "OPENAI_API_KEY", "WEBHOOK_SECRET", "db_password", "some_key", "client_secret"]) {
    assert.equal(isSensitiveParamsKey(key), true, `${key} debe ser sensible`);
  }
});

test("acepta claves de parametrización legítimas", () => {
  for (const key of [
    "intentPolicyDefault",
    "intentPolicyByUser",
    "intentDecisionModels",
    "tokenCount", // no acaba en _TOKEN
    "keyword",    // no acaba en _KEY
    "model",
    "maxRetries",
  ]) {
    assert.equal(isSensitiveParamsKey(key), false, `${key} NO debe ser sensible`);
  }
});

test("entradas no string son falsy", () => {
  assert.equal(isSensitiveParamsKey(null), false);
  assert.equal(isSensitiveParamsKey(undefined), false);
  assert.equal(isSensitiveParamsKey(""), false);
  assert.equal(isSensitiveParamsKey(42), false);
});

console.log("\nfindSensitiveParamsKeys — recursión");

test("detecta claves sensibles anidadas", () => {
  const hits = findSensitiveParamsKeys({
    intentPolicyDefault: "auto",
    providers: {
      telegram: { TELEGRAM_TOKEN: "123:abc" },
      nested: { deeper: { api_key: "x" } },
    },
    list: [{ password: "y" }],
  });
  // Las rutas llevan el prefijo "params." (raíz del recorrido), igual que
  // findNonJsonSafePaths, para que el mensaje de error sea autoexplicativo.
  assert.ok(hits.includes("params.providers.telegram.TELEGRAM_TOKEN"));
  assert.ok(hits.includes("params.providers.nested.deeper.api_key"));
  assert.ok(hits.includes("params.list[0].password"));
});

test("params limpios devuelven lista vacía", () => {
  assert.deepEqual(
    findSensitiveParamsKeys({ a: 1, b: { c: [1, "two", null] } }),
    []
  );
});

console.log("\nfindNonJsonSafePaths — tipos que JSON no representa");

test("rechaza funciones, undefined, NaN/Infinity, BigInt y ciclos", () => {
  const circular = { a: 1 };
  circular.self = circular;

  assert.ok(findNonJsonSafePaths({ fn: () => {} }).some((p) => p.includes("fn")));
  assert.ok(findNonJsonSafePaths({ u: undefined }).some((p) => p.includes("u")));
  assert.ok(findNonJsonSafePaths({ n: NaN }).some((p) => p.includes("n")));
  assert.ok(findNonJsonSafePaths({ i: Infinity }).some((p) => p.includes("i")));
  assert.ok(findNonJsonSafePaths({ big: BigInt(1) }).some((p) => p.includes("big")));
  assert.ok(findNonJsonSafePaths(circular).some((p) => p.includes("circular")));
});

test("un DAG sin ciclos no se confunde con referencia circular", () => {
  const shared = { x: 1 };
  const paths = findNonJsonSafePaths({ a: shared, b: shared });
  assert.deepEqual(paths, []);
});

test("valores JSON seguros pasan limpios", () => {
  assert.deepEqual(
    findNonJsonSafePaths({
      s: "texto",
      b: true,
      n: 3.14,
      nil: null,
      arr: [1, "dos", { tres: [3] }],
    }),
    []
  );
});

console.log("\ndeepEqual — igualdad estructural");

test("los objetos se comparan sin depender del orden de claves", () => {
  assert.equal(deepEqual({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 }), true);
});

test("los arrays sí dependen del orden", () => {
  assert.equal(deepEqual([1, 2], [2, 1]), false);
  assert.equal(deepEqual([1, [2, { a: 1 }]], [1, [2, { a: 1 }]]), true);
});

test("diferencias de forma y de tipo", () => {
  assert.equal(deepEqual({ a: 1 }, { a: 1, b: 2 }), false);
  assert.equal(deepEqual({ a: 1 }, { a: "1" }), false);
  assert.equal(deepEqual({ a: 1 }, [1]), false);
  assert.equal(deepEqual(null, {}), false);
  assert.equal(deepEqual(null, null), true);
});

console.log("\nvalidateBotParams — validación completa");

test("un objeto de configuración válido pasa", () => {
  const result = validateBotParams({
    intentPolicyDefault: "auto",
    intentPolicyByUser: { "1450204918": "decision:tev1:0.8b" },
    intentDecisionModels: ["tev1:0.8b", "qwen3.5:4b"],
  });
  assert.equal(result.ok, true);
});

test("rechaza lo que no es objeto plano", () => {
  assert.equal(validateBotParams(null).ok, false);
  assert.equal(validateBotParams([1, 2]).ok, false);
  assert.equal(validateBotParams("params").ok, false);
  assert.equal(validateBotParams(42).ok, false);
});

test("rechaza claves sensibles con mensaje que menciona AppVars", () => {
  const result = validateBotParams({ model: "x", TELEGRAM_TOKEN: "123:abc" });
  assert.equal(result.ok, false);
  assert.match(result.error, /TELEGRAM_TOKEN/);
  assert.match(result.error, /AppVars/);
});

test("rechaza valores no JSON con la ruta del problema", () => {
  const result = validateBotParams({ ok: 1, bad: undefined });
  assert.equal(result.ok, false);
  assert.match(result.error, /bad/);
});

test("rechaza el desbordamiento del tope de tamaño", () => {
  const huge = "x".repeat(MAX_BOT_PARAMS_BYTES + 1);
  const result = validateBotParams({ blob: huge });
  assert.equal(result.ok, false);
  assert.match(result.error, /exceeds the limit/);
});

console.log("\nmergeBotParams — merge superficial");

test("fusiona el patch sobre los params actuales", () => {
  const merged = mergeBotParams(
    { intentPolicyDefault: "auto", keep: true },
    { intentPolicyDefault: "off", added: 1 }
  );
  assert.deepEqual(merged, { intentPolicyDefault: "off", keep: true, added: 1 });
});

test("reemplaza objetos anidados enteros (no fusiona clave a clave)", () => {
  const merged = mergeBotParams({ byUser: { a: "1", b: "2" } }, { byUser: { a: "9" } });
  assert.deepEqual(merged, { byUser: { a: "9" } });
});

test("los params actuales no-objeto se tratan como {}", () => {
  assert.deepEqual(mergeBotParams(null, { a: 1 }), { a: 1 });
  assert.deepEqual(mergeBotParams("basura", { a: 1 }), { a: 1 });
});

console.log(`\n=== ${passed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);