/**
 * @file change_password_policy_test.js
 * @description Pruebas PURAS de la política de "cambio de contraseña obligatorio"
 * (sin BD ni servidor).
 *
 * Lo que se protege: el flag `change_password` que siembra `defaultUser` era
 * DECORATIVO —ningún punto del runtime lo miraba—, así que una cuenta sembrada
 * con contraseña aleatoria (o marcada por un reset) podía recorrer toda la API
 * sin haberla rotado nunca. Además las contraseñas por defecto iban literales en
 * el código (`admin/Adm1n@0penFusion!`, `apiuser/apiuser`).
 */

import assert from "node:assert/strict";
import {
  isChangePasswordPending,
  isChangePasswordEnforced,
} from "../../src/lib/server/auth.js";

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

const ENV = "OFAPI_ENFORCE_CHANGE_PASSWORD";
const originalEnv = process.env[ENV];

function withEnv(value, fn) {
  try {
    if (value === undefined) delete process.env[ENV];
    else process.env[ENV] = value;
    fn();
  } finally {
    if (originalEnv === undefined) delete process.env[ENV];
    else process.env[ENV] = originalEnv;
  }
}

test("isChangePasswordPending acepta las formas que puede tener la columna", () => {
  for (const truthy of [true, "true", 1, "1"]) {
    assert.equal(isChangePasswordPending(truthy), true, `${JSON.stringify(truthy)} debe contar`);
  }
  for (const falsy of [false, "false", 0, "0", null, undefined, ""]) {
    assert.equal(isChangePasswordPending(falsy), false, `${JSON.stringify(falsy)} no debe contar`);
  }
});

test("la restricción está activa por defecto", () => {
  withEnv(undefined, () => {
    assert.equal(isChangePasswordEnforced(), true, "sin variable definida se exige");
  });
});

test("OFAPI_ENFORCE_CHANGE_PASSWORD=false la desactiva", () => {
  withEnv("false", () => {
    assert.equal(isChangePasswordEnforced(), false);
  });
  withEnv("FALSE", () => {
    assert.equal(isChangePasswordEnforced(), false, "no distingue mayúsculas");
  });
});

test("cualquier otro valor la deja activa", () => {
  for (const value of ["true", "1", "yes", "no", "0", "cualquiera"]) {
    withEnv(value, () => {
      assert.equal(isChangePasswordEnforced(), true, `'${value}' no debe desactivarla`);
    });
  }
});

if (failed > 0) process.exitCode = 1;
console.log(`change_password_policy_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);