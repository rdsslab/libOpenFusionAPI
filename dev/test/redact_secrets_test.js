/**
 * @file redact_secrets_test.js
 * @description Pruebas PURAS de la redacción de secretos (sin BD ni servidor).
 *
 * Lo que se protege: `ofapi_log` es legible con `logs:read` (incluido el usuario
 * `demo` del seed) y guardaba el body de cada petición a partir del nivel 2 y las
 * cabeceras completas —`Authorization` y `Cookie` incluidas— en el nivel 3. Un
 * login fallado dejaba la contraseña en claro; una petición autenticada dejaba el
 * JWT de sesión. La misma lista se usa ahora en auditoría y en logs
 * (`src/lib/server/redactSecrets.js`).
 */

import assert from "node:assert/strict";
import {
  SENSITIVE_KEYS,
  LOG_SENSITIVE_KEYS,
  REDACTED,
  redactSecrets,
} from "../../src/lib/server/redactSecrets.js";

const LOG_KEYS = { keys: LOG_SENSITIVE_KEYS };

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

test("el body de login no guarda la contraseña", () => {
  const out = redactSecrets({ username: "admin", password: "contrasena-de-prueba-local-2026!" }, LOG_KEYS);
  assert.equal(out.username, "admin", "el usuario sigue: hace falta para depurar");
  assert.equal(out.password, REDACTED);
  assert.ok(!JSON.stringify(out).includes("contrasena-de-prueba-local-2026!"), "el valor no puede sobrevivir en ninguna clave");
});

test("las cabeceras conservan la credencial enmascarada, no borrada", () => {
  const out = redactSecrets(
    {
      host: "localhost:3000",
      authorization: "Bearer eyJhbGciOi...",
      cookie: "OFAPI_TOKEN=eyJhbGciOi...; other=1",
      "content-type": "application/json",
      "user-agent": "curl/8.0",
    },
    LOG_KEYS,
  );
  assert.equal(out.authorization, REDACTED);
  assert.equal(out.cookie, REDACTED);
  assert.equal(out["content-type"], "application/json");
  assert.equal(out.host, "localhost:3000");
  assert.equal(out["user-agent"], "curl/8.0", "las cabeceras útiles se mantienen");
});

test("la comparación de claves no distingue mayúsculas ni guiones", () => {
  for (const key of ["Password", "PASS", "X-API-Key", "Authorization", "Set-Cookie", "JWT_KEY"]) {
    const out = redactSecrets({ [key]: "secreto" }, LOG_KEYS);
    assert.equal(out[key], REDACTED, `${key} debe redactarse`);
  }
});

test("la redacción es profunda, no solo de primer nivel", () => {
  const out = redactSecrets(
    { a: { b: { c: { token: "abc", ok: 1 } } } },
    LOG_KEYS,
  );
  assert.equal(out.a.b.c.token, REDACTED);
  assert.equal(out.a.b.c.ok, 1);
});

test("los arrays se recorren elemento a elemento", () => {
  const out = redactSecrets([{ password: "x" }, { token: "y" }, 3], LOG_KEYS);
  assert.equal(out[0].password, REDACTED);
  assert.equal(out[1].token, REDACTED);
  assert.equal(out[2], 3);
});

test("no muta el original", () => {
  const original = { password: "secreto", nested: { api_key: "k" } };
  const snapshot = JSON.stringify(original);
  redactSecrets(original, LOG_KEYS);
  assert.equal(JSON.stringify(original), snapshot);
});

test("Buffer, Date y streams pasan sin tocar", () => {
  // Recorrer un Buffer por sus claves lo rompería (índices numéricos).
  const buf = Buffer.from("secret-bytes");
  assert.equal(redactSecrets(buf, LOG_KEYS), buf);

  const date = new Date("2026-01-01T00:00:00.000Z");
  assert.equal(redactSecrets(date, LOG_KEYS), date);

  const custom = new (class Thing { constructor() { this.password = "x"; } })();
  assert.equal(redactSecrets(custom, LOG_KEYS), custom, "las instancias de clase no se recorren");
});

test("primitivos y null pasan tal cual", () => {
  for (const value of [null, undefined, "", 7, true, 1.5]) {
    assert.equal(redactSecrets(value, LOG_KEYS), value);
  }
});

test("la profundidad excesiva se corta en vez de quedarse sin redactar", () => {
  let deep = { token: "secreto" };
  for (let i = 0; i < 40; i++) deep = { nested: deep, token: "secreto" };
  const out = redactSecrets(deep, { ...LOG_KEYS, maxDepth: 6 });
  assert.equal(out.token, REDACTED, "el nivel visible se redacta");
  assert.ok(JSON.stringify(out).length < JSON.stringify(deep).length, "y se acota");
});

test("LOG_SENSITIVE_KEYS añade cookie y proxy-authorization", () => {
  assert.ok(LOG_SENSITIVE_KEYS.has("cookie"));
  assert.ok(LOG_SENSITIVE_KEYS.has("proxy-authorization"));
  assert.ok(SENSITIVE_KEYS.has("password"), "y conserva la lista base compartida");
  assert.ok(!SENSITIVE_KEYS.has("cookie"), "cookie es solo de logs: en auditoría no aplica");
});

test("jwt_key está en la lista base", () => {
  // La clave de firma de una app aparecía en el `params` del log
  // (EndpointLoader la inyecta en handler.params).
  assert.ok(SENSITIVE_KEYS.has("jwt_key"));
  assert.equal(
    redactSecrets({ jwt_key: "a6c042e9-5516-484f-a502-051fa8906331" }, LOG_KEYS).jwt_key,
    REDACTED,
  );
});

test("la query se redacta igual que el body", () => {
  const out = redactSecrets({ token: "abc", page: "2" }, LOG_KEYS);
  assert.equal(out.token, REDACTED);
  assert.equal(out.page, "2");
});

if (failed > 0) process.exitCode = 1;
console.log(`redact_secrets_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);