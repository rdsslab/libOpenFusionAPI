/**
 * @file session_cookie_policy_test.js
 * @description Pruebas PURAS de la cookie de sesión (sin servidor).
 *
 * La cookie `OFAPI_TOKEN` llevaba el JWT, se emitía con `SameSite=Lax` y
 * `Secure` solo cuando la petición llegaba por HTTPS. Dos agujeros: sin TLS la
 * cookie viaja en claro, y `Lax` la manda en navegaciones de nivel superior, que
 * es justo la superficie que busca un CSRF.
 *
 * Ahora la política vive en `runtime/sessionCookiePolicy.js` y aquí se fija:
 * `HttpOnly` siempre, `SameSite=Strict` por defecto y `Secure` forzado.
 */

import assert from "node:assert/strict";
import {
  buildSessionCookieOptions,
  cookieSecurityWarning,
  isTlsRequest,
} from "../../src/lib/server/runtime/sessionCookiePolicy.js";

/** Ejecuta `fn` con variables de entorno temporales y las restaura al salir. */
function withEnv(values, fn) {
  const saved = { ...process.env };
  try {
    for (const key of Object.keys(values)) {
      if (values[key] === undefined) delete process.env[key];
      else process.env[key] = values[key];
    }
    fn();
  } finally {
    process.env = { ...saved };
  }
}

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

const REQ = { protocol: "http", headers: {} };

test("HttpOnly y Secure van siempre puestos", () => {
  const o = buildSessionCookieOptions(REQ, { maxAge: 60 });
  assert.equal(o.httpOnly, true);
  assert.equal(o.secure, true, "sin TLS también: quien decide es el navegador, no curl");
  assert.equal(o.path, "/");
  assert.equal(o.maxAge, 60);
});

test("SameSite=Strict por defecto", () => {
  withEnv({ OFAPI_COOKIE_SAMESITE: undefined }, () => {
    assert.equal(buildSessionCookieOptions(REQ).sameSite, "strict");
  });
});

test("OFAPI_COOKIE_SAMESITE permite lax y none", () => {
  withEnv({ OFAPI_COOKIE_SAMESITE: "Lax" }, () => {
    assert.equal(buildSessionCookieOptions(REQ).sameSite, "lax");
  });
  withEnv({ OFAPI_COOKIE_SAMESITE: "none" }, () => {
    assert.equal(buildSessionCookieOptions(REQ).sameSite, "none");
  });
});

test("OFAPI_COOKIE_SAMESITE inválido cae a strict", () => {
  for (const value of ["bogus", "", "   ", undefined]) {
    withEnv({ OFAPI_COOKIE_SAMESITE: value }, () => {
      assert.equal(buildSessionCookieOptions(REQ).sameSite, "strict");
    });
  }
});

test("OFAPI_COOKIE_SECURE=false apaga Secure y avisa", () => {
  withEnv({ OFAPI_COOKIE_SECURE: "false" }, () => {
    assert.equal(buildSessionCookieOptions(REQ).secure, false);
    const warning = cookieSecurityWarning();
    assert.ok(warning && warning.includes("Secure"), "debe explicar el riesgo");
  });
  withEnv({ OFAPI_COOKIE_SECURE: "true" }, () => {
    assert.equal(buildSessionCookieOptions(REQ).secure, true);
    assert.equal(cookieSecurityWarning(), null);
  });
});

test("isTlsRequest no se fía de x-forwarded-proto sin OFAPI_TRUST_PROXY", () => {
  withEnv({ OFAPI_TRUST_PROXY: undefined }, () => {
    const spoof = { protocol: "http", headers: { "x-forwarded-proto": "https" } };
    assert.equal(isTlsRequest(spoof), false, "sin trust configurado la cabecera no manda");
  });
  withEnv({ OFAPI_TRUST_PROXY: "true" }, () => {
    const proxied = { protocol: "http", headers: { "x-forwarded-proto": "https" } };
    assert.equal(isTlsRequest(proxied), true);
  });
  withEnv({ OFAPI_TRUST_PROXY: undefined }, () => {
    assert.equal(isTlsRequest({ protocol: "https" }), true);
    assert.equal(isTlsRequest({ socket: { encrypted: true } }), true);
    assert.equal(isTlsRequest({}), false);
  });
});

if (failed > 0) process.exitCode = 1;
console.log(`session_cookie_policy_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);