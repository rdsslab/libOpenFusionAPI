/**
 * @file password_hash_test.js
 * @description Pruebas PURAS del hash de contraseñas (sin BD ni servidor).
 *
 * Lo que se protege: el hash era HMAC-SHA256 SIN SAL con la JWT_KEY, así que
 * (a) un único diccionario rompía todas las cuentas a la vez —mismos passwords,
 * mismos hashes—, (b) filtrar la JWT_KEY exponía todas las contraseñas, y
 * (c) `passwordMatches` aceptaba además la igualdad en TEXTO PLANO, lo que
 * convertía cualquier fila antigua en claro en un login válido.
 *
 * Ahora es PBKDF2-HMAC-SHA512 con sal aleatoria por contraseña, el formato se
 * auto-detecta (así se pueden subir las iteraciones sin dejar hashes huérfanos) y
 * el fallback en claro está eliminado.
 */

import assert from "node:assert/strict";
import { createHmac, pbkdf2Sync, randomBytes } from "node:crypto";

// JWT_KEY se lee al importar el módulo: se fija aquí para que el test no dependa
// del .env del proyecto (el formato legacy se calcula con ella).
process.env.JWT_KEY = process.env.JWT_KEY || "test-jwt-key-para-el-suite";

const {
  EncryptPwd,
  passwordMatches,
  isPasswordHashed,
  CreateRandomPassword,
  getLegacyPasswordKeys,
} = await import("../../src/lib/server/auth.js");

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

const PWD = "contrasena-de-prueba-local-2026!";

test("el hash tiene el formato PBKDF2 con sal", () => {
  const hash = EncryptPwd(PWD);
  const parts = hash.split("$");
  assert.equal(parts.length, 4, "prefix$iteraciones$sal$hash");
  assert.equal(parts[0], "pbkdf2_sha512");
  assert.equal(Number(parts[1]), 210000);
  assert.ok(parts[2].length > 10, "sal en base64");
  assert.ok(parts[3].length > 40, "hash en base64");
  assert.ok(hash.length < 200, `cabe en VARCHAR(255): ${hash.length}`);
  assert.equal(isPasswordHashed(hash), true);
  assert.ok(!hash.includes(PWD), "nunca contiene la contraseña");
});

test("dos hashes de la misma contraseña son distintos (sal aleatoria)", () => {
  const a = EncryptPwd(PWD);
  const b = EncryptPwd(PWD);
  assert.notEqual(a, b, "sin sal, dos cuentas con la misma clave tendrían el mismo hash");
  assert.equal(passwordMatches(PWD, a).valid, true);
  assert.equal(passwordMatches(PWD, b).valid, true);
});

test("verifica la contraseña correcta y rechaza la incorrecta", () => {
  const hash = EncryptPwd(PWD);
  const ok = passwordMatches(PWD, hash);
  assert.equal(ok.valid, true);
  assert.equal(ok.needsRehash, false, "un hash actual no pide re-hash");
  assert.equal(passwordMatches("otra-cosa", hash).valid, false);
  assert.equal(passwordMatches(PWD.slice(0, -1), hash).valid, false);
});

test("el texto plano guardado ya NO es una contraseña válida", () => {
  // El hallazgo: `plain === storedHash` daba válido y dejaba entrar.
  const res = passwordMatches("admin@admin", "admin@admin");
  assert.equal(res.valid, false, "una fila en claro no puede autenticar");
  assert.equal(res.needsRehash, false);
});

test("los hashes legacy (HMAC sin sal) se aceptan y piden re-hash", () => {
  const legacy = createHmac("sha256", process.env.JWT_KEY).update(PWD).digest("hex");
  assert.equal(isPasswordHashed(legacy), false, "el formato legacy no es el actual");
  const res = passwordMatches(PWD, legacy);
  assert.equal(res.valid, true, "las filas existentes deben poder entrar");
  assert.equal(res.needsRehash, true, "y migrarse en el mismo login");
});

test("AUTH_LEGACY_KEYS se respeta para migrar de otro servidor", () => {
  const otherKey = "clave-de-otro-servidor";
  process.env.AUTH_LEGACY_KEYS = otherKey;
  try {
    assert.deepEqual(getLegacyPasswordKeys(), [otherKey]);
    const hash = createHmac("sha256", otherKey).update(PWD).digest("hex");
    const res = passwordMatches(PWD, hash);
    assert.equal(res.valid, true);
    assert.equal(res.needsRehash, true);
    // Una clave que no es la usada no valida.
    const wrong = createHmac("sha256", "otra").update(PWD).digest("hex");
    assert.equal(passwordMatches(PWD, wrong).valid, false);
  } finally {
    delete process.env.AUTH_LEGACY_KEYS;
  }
});

test("un hash con iteraciones por debajo de las vigentes pide re-hash", () => {
  // Así se puede subir el coste más adelante sin dejar hashes huérfanos: cada
  // fila se verifica con SUS iteraciones y se marca para re-hash.
  const salt = randomBytes(16);
  const cheap = pbkdf2Sync(PWD, salt, 1000, 64, "sha512");
  const stored = ["pbkdf2_sha512", 1000, salt.toString("base64"), cheap.toString("base64")].join("$");
  const res = passwordMatches(PWD, stored);
  assert.equal(res.valid, true, "sigue verificando con las iteraciones de la fila");
  assert.equal(res.needsRehash, true, "y se marca para subir el coste");
  // La contraseña incorrecta sigue rechazándose aunque las iteraciones sean pocas.
  assert.equal(passwordMatches("otra", stored).valid, false);
});

test("valores corruptos no lanzan ni validan", () => {
  const basura = [
    "pbkdf2_sha512$",
    "pbkdf2_sha512$$$",
    "pbkdf2_sha512$abc$xx$yy",
    "pbkdf2_sha512$1000$$",
    "pbkdf2_sha512$1000$!!!$!!!",
    "pbkdf2_sha512$0$YWJj$YWJj",
    "",
    "no-es-un-hash",
    null,
    undefined,
    42,
  ];
  for (const value of basura) {
    const res = passwordMatches(PWD, value);
    assert.equal(res.valid, false, `no debe validar con ${JSON.stringify(value)}`);
    assert.equal(res.needsRehash, false);
  }
});

test("CreateRandomPassword guarda en el formato actual", () => {
  const rp = CreateRandomPassword("rp");
  assert.equal(isPasswordHashed(rp.encrypted), true);
  assert.equal(passwordMatches(rp.password, rp.encrypted).valid, true);
});

test("contraseñas con casos raros (unicode, vacía, muy larga)", () => {
  for (const pwd of ["", "🔐 clave con emoji", "a".repeat(500)]) {
    const hash = EncryptPwd(pwd);
    assert.equal(passwordMatches(pwd, hash).valid, true);
    assert.equal(passwordMatches(pwd + "x", hash).valid, false);
  }
});

if (failed > 0) process.exitCode = 1;
console.log(`password_hash_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);