import assert from "node:assert";
import { randomUUID } from "node:crypto";
import {
  COMPROMISED_APP_JWT_KEYS,
  resolveAppJwtKey,
} from "../../src/lib/db/appJwtKey.js";

/**
 * Puro: la `jwt_key` de una app es un secreto por instalación, pero hasta ahora
 * salía de un literal en el seed y `restoreAppFromBackup` lo re-aplicaba en cada
 * arranque. Con la clave pública basta firmar `{apikey:{idapp,idclient}}` para
 * entrar, y rotarla a mano no servía: el siguiente boot la revertía.
 */
function testSeededKeysAreKnown() {
  // Las dos claves que estuvieron en el seed. Siguen listadas aunque ya no se
  // usen: sin ellas no se puede reconocer una instalación heredada.
  assert.ok(
    COMPROMISED_APP_JWT_KEYS.has("a6c042e9-5516-484f-a502-051fa8906331"),
    "La clave del sistema debe estar filtrada",
  );
  assert.ok(
    COMPROMISED_APP_JWT_KEYS.has("f30ce432-7b32-4267-8af3-3dfd7c0f7ed6"),
    "La clave de demo debe estar filtrada",
  );
  console.log("  -> Las claves filtradas del seed se reconocen.");
}

function testSeededKeyIsRotated() {
  for (const seeded of COMPROMISED_APP_JWT_KEYS) {
    const r = resolveAppJwtKey(seeded);
    assert.ok(r.rotated, "Una clave del seed debe rotarse");
    assert.notEqual(r.key, seeded, "La clave nueva no puede ser la comprometida");
    assert.match(r.key, /^[0-9a-f-]{36}$/, "La nueva clave debe ser un UUID v4");
  }
  console.log("  -> Las claves del seed se rotan a un UUID nuevo.");
}

function testLocalKeyIsPreserved() {
  // El caso que hace falta arreglar: si el operador rota la clave a mano, el
  // siguiente arranque no debe pisarla con el valor del backup.
  const local = randomUUID();
  const r = resolveAppJwtKey(local);
  assert.equal(r.key, local);
  assert.equal(r.rotated, false);
  console.log("  -> Una clave local no comprometida se conserva entre arranques.");
}

function testEmptyOrMissingKeyIsGenerated() {
  for (const previous of [undefined, null, "", "   "]) {
    const r = resolveAppJwtKey(previous);
    assert.ok(r.rotated, "Sin clave previa debe generarse una");
    assert.match(r.key, /^[0-9a-f-]{36}$/);
  }
  console.log("  -> Una app nueva (o sin clave) genera una clave aleatoria.");
}

function testEachAppGetsItsOwnKey() {
  const a = resolveAppJwtKey(null);
  const b = resolveAppJwtKey(null);
  assert.notEqual(a.key, b.key, "Dos apps no pueden compartir clave");
  console.log("  -> Dos apps distintas no comparten la clave generada.");
}

function testUnknownUuidIsNotCompromised() {
  // Un UUID arbitrario no debe tratarse como filtrado: si no, cualquier clave
  // legítima se rotaría en cada arranque y las API keys nunca funcionarían.
  const r = resolveAppJwtKey(randomUUID());
  assert.equal(r.rotated, false);
  console.log("  -> Un UUID desconocido no se considera comprometido.");
}

async function main() {
  console.log("--- Starting app jwt_key resolution tests ---");
  testSeededKeysAreKnown();
  testSeededKeyIsRotated();
  testLocalKeyIsPreserved();
  testEmptyOrMissingKeyIsGenerated();
  testEachAppGetsItsOwnKey();
  testUnknownUuidIsNotCompromised();
  console.log("app_jwt_key_test: OK");
}

main();