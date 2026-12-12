/**
 * @file demo_seed_secrets_test.js
 * @description Pruebas PURAS de que la semilla de la app `demo` no publica
 * credenciales ni endpoints de escritura anónimos.
 *
 * La app demo se restaura en **cada arranque** (`defaultApps()`), así que lo que
 * lleve dentro acaba en todas las instalaciones. Hasta ahora traía el usuario `sa`
 * con su contraseña de MSSQL, credenciales SFTP y una ruta de clave privada
 * escritas a mano, y varios endpoints que conectan a sistemas externos con
 * `access: 0`: cualquiera podía consultar/escribir en ellos.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  redactSecrets,
  LOG_SENSITIVE_KEYS,
} from "../../src/lib/server/redactSecrets.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const seedPath = join(repoRoot, "src/lib/db/default/demo.js");
const seed = readFileSync(seedPath, "utf8");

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

/** Credenciales conocidas que estuvieron en el seed y no deben volver. */
const SECRETS = [
  "Of@piMs!2026#Db", // MSSQL `sa`
  "demo123",         // SFTP
  "id_ed25519",      // ruta de la clave privada SFTP
  '"username": "sa"',
];

test("el seed no contiene credenciales literales", () => {
  for (const secret of SECRETS) {
    assert.ok(!seed.includes(secret), `'${secret}' no puede seguir en el seed`);
  }
});

test("la AppVar MSSQL del seed queda vacía en los tres entornos", () => {
  // El seed no se puede importar como JSON (es JS con comentarios), así que se
  // inspecciona el texto. Lo que se comprueba es que la variable existe por
  // entorno pero SIN credenciales dentro.
  const matches = [...seed.matchAll(/"name": "(\$_VAR_MSSQL_TEST)"/g)];
  assert.ok(matches.length >= 3, "debe haber una AppVar por entorno (dev/qa/prd)");

  for (const m of matches) {
    const bloque = seed.slice(m.index - 200, m.index + 200);
    assert.ok(!/"username": "sa"/.test(bloque), `la AppVar de ${m[1]} no puede llevar usuario`);
    assert.ok(!/Of@piMs!2026#Db/.test(bloque), `la AppVar de ${m[1]} no puede llevar contraseña`);
  }
});

test("los endpoints demo que tocan sistemas externos exigen token", () => {
  // Formato multilíneo y compacto (los endpoints antiguos van en una sola línea).
  const externos = [
    ["/api/demo/mssql/", 2],
    ["/api/demo/sftp/", 2],
    ["/download/file", 2],
  ];
  for (const [recurso, accessEsperado] of externos) {
    const bloques = seed.split(/\n    \{\n/);
    const encontrados = bloques.filter((b) => b.includes(`"resource": "${recurso}`));
    assert.ok(encontrados.length > 0, `sin bloques para ${recurso}`);

    for (const bloque of encontrados) {
      const access = /"access": (\d+)/.exec(bloque)?.[1];
      assert.equal(
        Number(access),
        accessEsperado,
        `${recurso} debe exigir token (access=${accessEsperado})`,
      );
    }
  }
});

test("las credenciales viajan por AppVars, no por literales", () => {
  // Los endpoints leen de $_APP_VARS_; si el valor falta, fallan con error claro
  // en lugar de usar un usuario/clave por defecto.
  for (const marker of [
    "$_APP_VARS_['$_VAR_MSSQL_TEST']",
    "$_APP_VARS_['$_VAR_SFTP_USER']",
    "$_APP_VARS_['$_VAR_SFTP_PASS']",
  ]) {
    assert.ok(seed.includes(marker), `el seed debe leer ${marker}`);
  }
  assert.ok(seed.includes("$_EXCEPTION_"), "debe fallar de forma explícita si falta configuración");
  assert.ok(!seed.includes("username: 'demo'"), "sin usuario SFTP por defecto");
});

test("la lista de redacción cubre las claves que aparecen en el seed", () => {
  const semillaSensible = {
    database: "sqltest",
    username: "sa",
    password: "Of@piMs!2026#Db",
    options: { host: "localhost", port: 1433 },
  };
  const redactado = redactSecrets(semillaSensible, { keys: LOG_SENSITIVE_KEYS });
  assert.equal(redactado.password, "[REDACTED]");
  assert.ok(LOG_SENSITIVE_KEYS.has("username") === false, "username no es secreto per se");
});

if (failed > 0) process.exitCode = 1;
console.log(`demo_seed_secrets_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);