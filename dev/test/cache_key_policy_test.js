/**
 * @file cache_key_policy_test.js
 * @description Pruebas PURAS de la clave de caché de respuestas (sin servidor).
 *
 * Lo que se protege: la clave era `hash({body, query, url_key})`, así que
 * ignoraba **quién** llamaba y el **método**. Dos cuentas con el mismo cuerpo
 * compartían entrada (el segundo recibía la respuesta del primero sin ejecutar
 * nada) y un `POST` cacheado devolvía el resultado anterior sin ejecutar la
 * operación —`POST /mcp/server`, que ejecuta herramientas de escritura, tenía
 * `cache_time: 10`.
 */

import assert from "node:assert/strict";
import hash from "object-hash";
import {
  IDEMPOTENT_METHODS,
  isCacheableMethod,
  requestIdentity,
  buildCacheKeyInput,
} from "../../src/lib/server/runtime/cacheKeyPolicy.js";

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

const keyOf = (request, endpoint_key = "k") =>
  hash(buildCacheKeyInput(request, endpoint_key), {
    algorithm: "sha256",
    respectType: true,
    unorderedObjects: false,
  });

const REQ = {
  method: "GET",
  body: { id: 1 },
  query: {},
  headers: {},
};

test("solo los métodos idempotentes se cachean", () => {
  for (const method of ["GET", "HEAD", "OPTIONS", "QUERY", "get", "Get"]) {
    assert.equal(isCacheableMethod(method), true, method);
  }
  for (const method of ["POST", "PUT", "PATCH", "DELETE", "post", "Delete"]) {
    assert.equal(isCacheableMethod(method), false, method);
  }
  assert.equal(isCacheableMethod(undefined), false);
});

test("la lista de idempotentes es la que se espera", () => {
  assert.deepEqual(IDEMPOTENT_METHODS, ["GET", "HEAD", "OPTIONS", "QUERY"]);
});

test("dos usuarios distintos con el mismo cuerpo no comparten clave", () => {
  const a = keyOf({ ...REQ, headers: { authorization: "Bearer token-del-usuario-A" } });
  const b = keyOf({ ...REQ, headers: { authorization: "Bearer token-del-usuario-B" } });
  assert.notEqual(a, b, "sin esto, el segundo recibía la respuesta del primero");
});

test("un anónimo no comparte clave con un autenticado", () => {
  const anon = keyOf({ ...REQ, headers: {} });
  const auth = keyOf({ ...REQ, headers: { authorization: "Bearer t" } });
  assert.notEqual(anon, auth);
  const cookie = keyOf({ ...REQ, headers: { cookie: "OFAPI_TOKEN=eyJ..." } });
  assert.notEqual(anon, cookie);
});

test("la cookie de sesión también identifica", () => {
  const a = keyOf({ ...REQ, headers: { cookie: "OFAPI_TOKEN=token-A" } });
  const b = keyOf({ ...REQ, headers: { cookie: "OFAPI_TOKEN=token-B" } });
  assert.notEqual(a, b);
});

test("mismo usuario, misma clave (la identidad no depende del cuerpo)", () => {
  const headers = { authorization: "Bearer mismo-token" };
  assert.equal(keyOf({ ...REQ, headers }), keyOf({ ...REQ, headers }));
  // ...y cambiar el cuerpo sí la cambia.
  assert.notEqual(keyOf({ ...REQ, headers }), keyOf({ ...REQ, body: { id: 2 }, headers }));
});

test("el método entra en la clave", () => {
  const get = keyOf({ ...REQ, method: "GET" });
  const post = keyOf({ ...REQ, method: "POST" });
  const query = keyOf({ ...REQ, method: "QUERY" });
  assert.notEqual(get, post);
  assert.notEqual(get, query);
});

test("el endpoint entra en la clave", () => {
  assert.notEqual(keyOf(REQ, "ep-A"), keyOf(REQ, "ep-B"));
});

test("la query entra en la clave", () => {
  assert.notEqual(keyOf({ ...REQ, query: { page: 1 } }), keyOf({ ...REQ, query: { page: 2 } }));
});

test("la identidad es un hash, no la credencial", () => {
  const id = requestIdentity({ headers: { authorization: "Bearer super-secreta" } });
  assert.ok(id.startsWith("auth:"), id);
  assert.ok(!id.includes("super-secreta"), "la credencial no viaja en claro");
  const cookie = requestIdentity({ headers: { cookie: "OFAPI_TOKEN=abc" } });
  assert.ok(cookie.startsWith("cookie:"));
  assert.equal(requestIdentity({ headers: {} }), "anonymous");
  assert.equal(requestIdentity(undefined), "anonymous");
});

test("credenciales indistinguibles dan la misma identidad", () => {
  const a = requestIdentity({ headers: { authorization: " Bearer t " } });
  const b = requestIdentity({ headers: { authorization: "Bearer t" } });
  assert.equal(a, b, "se recorta antes de hashear");
});

test("buildCacheKeyInput normaliza método y cuerpo vacío", () => {
  const input = buildCacheKeyInput({ method: "get", body: undefined, query: undefined }, "k");
  assert.equal(input.method, "GET");
  assert.equal(input.body, null);
  assert.equal(input.query, null);
  assert.equal(input.url_key, "k");
  assert.equal(input.identity, "anonymous");
});

if (failed > 0) process.exitCode = 1;
console.log(`cache_key_policy_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);