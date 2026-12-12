/**
 * @file forwarded_headers_test.js
 * @description Pruebas PURAS de las cabeceras que se reenvían a un destino
 * externo (handlers FETCH y SOAP).
 *
 * Lo que se protege: `fetchFunction` copiaba `request.headers` tal cual al
 * destino configurado y solo borraba `host`/`origin`/`connection`… así que
 * `Authorization` (el JWT de sesión) y `Cookie: OFAPI_TOKEN` acababan en manos de
 * un tercero, junto con el token interno de aborto. El handler SOAP ya tenía su
 * lista; el FETCH no tenía ninguna. Ahora la lista es compartida.
 */

import assert from "node:assert/strict";
import {
  NEVER_FORWARDED_HEADERS,
  SEC_HEADER_PREFIX,
  sanitizeForwardedHeaders,
  isInternalDestination,
  isPrivateHost,
} from "../../src/lib/handler/forwardedHeaders.js";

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

test("las credenciales nunca viajan", () => {
  for (const header of [
    "authorization",
    "cookie",
    "set-cookie",
    "proxy-authorization",
    "x-api-key",
    "x-ofapi-abort-token",
  ]) {
    const out = sanitizeForwardedHeaders({ [header]: "secreto" });
    assert.ok(!(header in out), `${header} no debe reenviarse`);
    assert.ok(!JSON.stringify(out).includes("secreto"), "el valor no debe sobrevivir");
  }
});

test("la comparación no distingue mayúsculas ni guiones", () => {
  for (const header of ["Authorization", "AUTHORIZATION", "Cookie", "X-Api-Key"]) {
    assert.equal(header.toLowerCase() in sanitizeForwardedHeaders({ [header]: "x" }), false, header);
  }
  // El resultado se normaliza a minúsculas.
  assert.deepEqual(Object.keys(sanitizeForwardedHeaders({ "X-Custom-Thing": "1" })), ["x-custom-thing"]);
});

test("las cabeceras útiles sí se reenvían", () => {
  const out = sanitizeForwardedHeaders({
    "user-agent": "curl/8",
    "accept-language": "es",
    "ofapi-trace-id": "abc-123",
    "content-type": "application/json", // la reañade el cliente HTTP
  });
  assert.equal(out["user-agent"], "curl/8");
  assert.equal(out["accept-language"], "es");
  // `ofapi-trace-id` es identificador de correlación, no credencial: se propaga.
  assert.equal(out["ofapi-trace-id"], "abc-123");
});

test("las pistas de seguridad del navegador (sec-*) tampoco viajan", () => {
  const out = sanitizeForwardedHeaders({
    "sec-ch-ua": '"Chromium"',
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-site",
    "sec-gpc": "1",
  });
  assert.deepEqual(out, {});
  assert.equal(SEC_HEADER_PREFIX, "sec-");
});

test("las cabeceras hop-by-hop y de enrutado se quedan", () => {
  const out = sanitizeForwardedHeaders({
    connection: "keep-alive",
    host: "api.example",
    origin: "https://gui.example",
    "x-forwarded-for": "8.8.8.8",
    "x-real-ip": "8.8.8.8",
    "transfer-encoding": "chunked",
  });
  assert.deepEqual(out, {}, "ninguna de esas debe llegar al destino");
});

test("no muta el original y normaliza tipos", () => {
  const original = { Authorization: "Bearer t", "X-Keep": "1", Undefined: undefined };
  const snapshot = JSON.stringify(original);
  const out = sanitizeForwardedHeaders(original);
  assert.equal(JSON.stringify(original), snapshot);
  assert.deepEqual(out, { "x-keep": "1" });
  assert.deepEqual(sanitizeForwardedHeaders(undefined), {});
  assert.deepEqual(sanitizeForwardedHeaders(null), {});
  assert.deepEqual(sanitizeForwardedHeaders("no-objeto"), {});
});

test("isInternalDestination: solo loopback del propio puerto", () => {
  assert.equal(isInternalDestination("http://localhost:3000/api/x", { port: "3000" }), true);
  assert.equal(isInternalDestination("http://127.0.0.1:3000/api/x", { port: "3000" }), true);
  // Otro puerto en loopback: otra aplicación.
  assert.equal(isInternalDestination("http://localhost:9999/api/x", { port: "3000" }), false);
  // Terceros.
  assert.equal(isInternalDestination("https://tercero.example/api", { port: "3000" }), false);
  assert.equal(isInternalDestination("http://192.168.1.50:3000/api", { port: "3000" }), false);
  assert.equal(isInternalDestination("no-es-url", { port: "3000" }), false);
  assert.equal(isInternalDestination(undefined), false);
  // Sin contexto de puerto: cualquier loopback.
  assert.equal(isInternalDestination("http://localhost:3000/api/x"), true);
});

test("isPrivateHost reconoce los rangos internos", () => {
  for (const host of ["localhost", "127.0.0.1", "0.0.0.0", "::1", "10.0.0.5", "10.255.1.1", "192.168.1.1", "172.16.0.1", "172.31.255.255", "169.254.1.1", "100.64.0.1"]) {
    assert.equal(isPrivateHost(host), true, host);
  }
  for (const host of ["8.8.8.8", "1.1.1.1", "tercero.example", "172.32.0.1", "100.63.255.255", ""]) {
    assert.equal(isPrivateHost(host), false, host);
  }
});

test("la lista compartida cubre lo que el SOAP ya bloqueaba", () => {
  // La lista del SOAP original (server/referer ahora viven en su propio set).
  const soapOriginal = [
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "te",
    "trailer", "transfer-encoding", "upgrade", "content-type", "content-length",
    "content-encoding", "host", "origin", "authorization", "cookie", "set-cookie",
    "x-forwarded-for", "x-forwarded-host", "x-forwarded-proto", "x-real-ip", "forwarded",
  ];
  for (const header of soapOriginal) {
    assert.ok(NEVER_FORWARDED_HEADERS.has(header), `${header} debe seguir bloqueada`);
  }
});

if (failed > 0) process.exitCode = 1;
console.log(`forwarded_headers_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);