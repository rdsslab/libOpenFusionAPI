/**
 * @file token_version_policy_test.js
 * @description Pruebas PURAS de la revocación de sesiones por versión (sin BD ni
 * servidor).
 *
 * Lo que se protege: un JWT de sesión era intocable. `logout` solo borraba la
 * cookie, cambiar la contraseña no cerraba las sesiones abiertas y dar de baja un
 * cliente dejaba sus tokens de API key vivos hasta el `endAt`. No hay tabla de
 * revocados (ni una consulta extra por petición): hay un campo `token_version` en
 * la fila —que el camino de autorización YA lee— y el claim dentro del token.
 *
 * La propiedad central: **la fila manda** (fila > claim ⇒ revocado) y **un token
 * sin el claim cuenta como 0**, de modo que un bug de formato no puede dejar a
 * todo el mundo fuera; solo un bump explícito expulsa.
 */

import assert from "node:assert/strict";
import {
  TOKEN_VERSION_DEFAULT,
  isTokenVersionRevoked,
  normalizeVersion,
  nextTokenVersion,
} from "../../src/lib/server/runtime/tokenVersionPolicy.js";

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

test("la fila manda: por delante del claim revoca", () => {
  assert.equal(isTokenVersionRevoked(1, 0), true);
  assert.equal(isTokenVersionRevoked(5, 4), true);
  assert.equal(isTokenVersionRevoked(2, 0), true, "los tokens previos al bump salen");
});

test("iguales o claim por delante: no revoca", () => {
  assert.equal(isTokenVersionRevoked(0, 0), false);
  assert.equal(isTokenVersionRevoked(3, 3), false);
  assert.equal(isTokenVersionRevoked(1, 7), false, "un claim adelantado no bloquea");
});

test("un token sin el claim cuenta como la versión por defecto", () => {
  assert.equal(TOKEN_VERSION_DEFAULT, 0);
  for (const claim of [undefined, null, "", "x", {}, [], -3, NaN]) {
    assert.equal(isTokenVersionRevoked(0, claim), false, `claim ${JSON.stringify(claim)} con fila 0`);
    assert.equal(isTokenVersionRevoked(1, claim), true, `claim ${JSON.stringify(claim)} con fila 1`);
  }
});

test("normalizeVersion: lo no parseable no rompe la comparación", () => {
  assert.equal(normalizeVersion(undefined), 0);
  assert.equal(normalizeVersion(null), 0);
  assert.equal(normalizeVersion(""), 0);
  assert.equal(normalizeVersion("2"), 2);
  assert.equal(normalizeVersion("2.7"), 2, "trunca, no redondea");
  assert.equal(normalizeVersion(7), 7);
  assert.equal(normalizeVersion(-1), 0, "un negativo no puede dejar el token vivo");
  assert.equal(normalizeVersion("no-es-numero"), 0);
});

test("nextTokenVersion sube desde donde esté la fila", () => {
  assert.equal(nextTokenVersion(undefined), 1);
  assert.equal(nextTokenVersion(0), 1);
  assert.equal(nextTokenVersion(4), 5);
  assert.equal(nextTokenVersion("9"), 10);
  assert.equal(nextTokenVersion(-5), 1, "desde un valor corrupto vuelve a 1, no a -4");
});

test("el bump es acumulativo: dos revocaciones seguidas", () => {
  // logout, y además cambio de contraseña antes de que el token viejo se use.
  const v1 = nextTokenVersion(0);
  const v2 = nextTokenVersion(v1);
  assert.equal(v2, 2);
  assert.equal(isTokenVersionRevoked(v2, 1), true, "un token de la primera sesión sigue fuera");
  assert.equal(isTokenVersionRevoked(v2, 2), false, "el nuevo token entra");
});

test("valores gigantes no desbordan la comparación", () => {
  assert.equal(isTokenVersionRevoked(Number.MAX_SAFE_INTEGER, 0), true);
  assert.equal(nextTokenVersion(Number.MAX_SAFE_INTEGER) > Number.MAX_SAFE_INTEGER, true);
});

if (failed > 0) process.exitCode = 1;
console.log(`token_version_policy_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);