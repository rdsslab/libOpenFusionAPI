/**
 * @file seed_password_test.js
 * @description Pruebas PURAS de la contraseña de las cuentas sembradas
 * (sin BD ni servidor).
 *
 * Lo que se protege: las contraseñas por defecto iban LITERALES en el código
 * (`src/lib/db/user.js` y `src/lib/db/apiclient.js`), así que un despliegue recién
 * instalado quedaba accesible con credenciales que cualquiera podía leer del
 * repositorio. `resolveSeedPassword` decide entre la clave del operador
 * (`OFAPI_ADMIN_PASSWORD`) y una aleatoria que solo se imprime una vez.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { resolveSeedPassword } from "../../src/lib/db/seedPassword.js";
import { isPasswordHashed, EncryptPwd, passwordMatches } from "../../src/lib/server/auth.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const ENV = "OFAPI_ADMIN_PASSWORD";
const originalEnv = process.env[ENV];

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

test("con OFAPI_ADMIN_PASSWORD se usa esa clave y no es aleatoria", () => {
  withEnv("Clave-Del-Operador-123!", () => {
    const seed = resolveSeedPassword();
    assert.equal(seed.password, "Clave-Del-Operador-123!");
    assert.equal(seed.explicit, true, "el operador la eligió: no se fuerza el cambio");
  });
  // Dos llamadas seguidas devuelven la misma clave: el seed siembra 4 cuentas.
  withEnv("Clave-Del-Operador-123!", () => {
    assert.equal(resolveSeedPassword().password, resolveSeedPassword().password);
  });
});

test("sin la variable se genera una aleatoria distinta cada vez", () => {
  withEnv(undefined, () => {
    const a = resolveSeedPassword();
    const b = resolveSeedPassword();
    assert.equal(a.explicit, false);
    assert.equal(b.explicit, false);
    assert.notEqual(a.password, b.password, "cada cuenta necesita su propia clave");
    assert.ok(a.password.length >= 20, `clave suficientemente larga: ${a.password.length}`);
  });
});

test("una variable vacía o con solo espacios no cuenta como elegida", () => {
  for (const value of ["", "   "]) {
    withEnv(value, () => {
      const seed = resolveSeedPassword();
      assert.equal(seed.explicit, false, `'${value}' debe caer a aleatoria`);
    });
  }
});

test("la clave generada se hashea con el formato actual", () => {
  withEnv(undefined, () => {
    const seed = resolveSeedPassword();
    const hash = EncryptPwd(seed.password);
    assert.equal(isPasswordHashed(hash), true);
    assert.equal(passwordMatches(seed.password, hash).valid, true);
  });
});

test("ninguna clave sembrada aparece literal en el código", () => {
  // Registro de contraseñas conocidas que estuvieron hardcodeadas. El username
  // `apiuser` sigue en el código a propósito: lo que cambió es su contraseña.
  const legacy = [
    "Sup3r@0penFusion!",
    "Cl13nt@0penFusion!",
    "Adm1n@0penFusion!",
    "D3m0@0penFusion!",
    'password: "apiuser"',
  ];
  // Se quitan los comentarios: el valor puede (y debe) seguir citándose en la
// documentación del cambio, lo que no puede es seguir en el código ejecutable.
const stripComments = (src) =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

const source = [
    "src/lib/db/user.js",
    "src/lib/db/apiclient.js",
    "src/lib/db/seedPassword.js",
  ]
    .map((p) => stripComments(readFileSync(join(repoRoot, p), "utf8")))
    .join("\n");

  for (const pwd of legacy) {
    assert.ok(!source.includes(pwd), `'${pwd}' no puede seguir en el código`);
  }
});

if (failed > 0) process.exitCode = 1;
console.log(`seed_password_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);