/**
 * @file local_request_test.js
 * @description Pruebas PURAS de `AuthService.isLocalRequest` (sin servidor).
 *
 * Lo que se protege: las rutas internas de aborto de tareas
 * (`/system/interval-tasks/abort-check/:token` y `/abort-cache`) se registran
 * directamente en Fastify, fuera del router de endpoints, así que nunca pasaron
 * por la autenticación de la plataforma. Cualquiera podía consultar el estado del
 * cache de tokens de aborto. Ahora están restrictidas a loopback y es esta función
 * la que decide —la misma que usa `access: 4` y el receptor de hooks de BD—.
 */

import assert from "node:assert/strict";
import { AuthService } from "../../src/lib/server/auth_service.js";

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

const req = (ip, extra = {}) => ({ ip, ...extra });

test("loopback en todas sus formas", () => {
  for (const ip of ["127.0.0.1", "127.8.9.9", "::1", "localhost", "::ffff:127.0.0.1"]) {
    assert.equal(AuthService.isLocalRequest(req(ip)), true, ip);
  }
});

test("direcciones remotas: fuera", () => {
  for (const ip of ["8.8.8.8", "192.168.1.50", "10.0.0.5", "172.16.0.1", "::ffff:8.8.8.8", "example.com"]) {
    assert.equal(AuthService.isLocalRequest(req(ip)), false, ip);
  }
});

test("sin req.ip mira el socket", () => {
  // Los tres candidatos que mira la función. `connection.socket` NO es uno de
  // ellos, y es correcto: en Fastify quien se rellena siempre es `socket`.
  assert.equal(AuthService.isLocalRequest({ socket: { remoteAddress: "127.0.0.1" } }), true);
  assert.equal(AuthService.isLocalRequest({ raw: { socket: { remoteAddress: "127.0.0.1" } } }), true);
  assert.equal(AuthService.isLocalRequest({ socket: { remoteAddress: "10.0.0.5" } }), false);
  assert.equal(AuthService.isLocalRequest({ connection: { socket: { remoteAddress: "127.0.0.1" } } }), false);
});

test("request vacío o ausente: fuera (fail-closed)", () => {
  for (const value of [undefined, null, {}, { ip: "" }, { ip: null }]) {
    assert.equal(AuthService.isLocalRequest(value), false, JSON.stringify(value));
  }
});

test("espacios y mayúsculas no cambian la decisión", () => {
  assert.equal(AuthService.isLocalRequest(req("  127.0.0.1 ")), true);
  assert.equal(AuthService.isLocalRequest(req("::FFFF:127.0.0.1")), true);
  assert.equal(AuthService.isLocalRequest(req(" LOCALHOST ")), true);
  // "localhost.example.com" NO es loopback.
  assert.equal(AuthService.isLocalRequest(req("localhost.example.com")), false);
});

test("no se fía de X-Forwarded-For", () => {
  // Con trustProxy desactivado (el default), la decisión la toma el peer real.
  const spoofed = { ip: "8.8.8.8", headers: { "x-forwarded-for": "127.0.0.1" }, socket: { remoteAddress: "8.8.8.8" } };
  assert.equal(AuthService.isLocalRequest(spoofed), false);
});

if (failed > 0) process.exitCode = 1;
console.log(`local_request_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);