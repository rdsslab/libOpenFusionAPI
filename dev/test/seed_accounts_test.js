/**
 * @file seed_accounts_test.js
 * @description Pruebas PURAS de las cuentas sembradas por defecto: overrides del
 * admin (nombre/email), recorte de cuentas y cambio obligatorio con clave del
 * entorno. Sin BD ni servidor.
 *
 * El escenario que se protege: vender el servidor como servicio. El
 * aprovisionador automático no tiene terminal que leer, así que necesita dejar la
 * instancia con UNA cuenta, nombrada y con el email del cliente, cuya clave él
 * generó (OFAPI_ADMIN_PASSWORD) y que el cliente debe rotar al entrar
 * (OFAPI_FORCE_PASSWORD_CHANGE). Que el usuario entre y no sepa con qué clave
 * acceder, o que se siembren además `client_api` (acceso total) y `apiuser`,
 * rompe ese flujo.
 */

import assert from "node:assert/strict";
import {
  applyAdminOverrides,
  selectSeedAccounts,
  resolveSeedPassword,
  isFlagEnabled,
  isSeedOnlyAdmin,
  logSeedPassword,
  ADMIN_SEED_ENTRY,
} from "../../src/lib/db/seedPassword.js";

const ENVS = [
  "OFAPI_ADMIN_PASSWORD",
  "OFAPI_ADMIN_USER",
  "OFAPI_ADMIN_EMAIL",
  "OFAPI_SEED_ACCOUNTS",
  "OFAPI_FORCE_PASSWORD_CHANGE",
];
const snapshot = {};
for (const key of ENVS) snapshot[key] = process.env[key];

function withEnv(values, fn) {
  try {
    for (const key of ENVS) delete process.env[key];
    Object.assign(process.env, values);
    fn();
  } finally {
    for (const key of ENVS) {
      if (snapshot[key] === undefined) delete process.env[key];
      else process.env[key] = snapshot[key];
    }
  }
}

/** Como DEFAULT_USERS, pero mínimo: solo importa username y data.email. */
const DEFS = [
  { username: "superopenfusionapi", systemAdmin: true, data: { email: "superopenfusionapi@example.com" } },
  { username: "client_api", data: { email: "client@example.com" } },
  { adminEntry: true, username: "admin", systemAdmin: true, data: { email: "admin@example.com" } },
  { username: "demo", data: { email: "demo@example.com" } },
];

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

test("sin variables deja las cuentas tal cual", () => {
  withEnv({}, () => {
    assert.deepEqual(applyAdminOverrides(DEFS), DEFS);
    assert.deepEqual(selectSeedAccounts(DEFS), DEFS);
  });
});

test("OFAPI_ADMIN_USER renombra solo la cuenta admin", () => {
  withEnv({ OFAPI_ADMIN_USER: "acme-admin" }, () => {
    const out = applyAdminOverrides(DEFS);
    assert.equal(ADMIN_SEED_ENTRY, "admin", "el canónico sigue siendo 'admin'");
    assert.equal(out.find((d) => d.username === "acme-admin")?.data.email, "admin@example.com");
    assert.ok(!out.some((d) => d.username === "admin"), "no debe quedar la cuenta canónica");
    // Las demás cuentas no se tocan.
    assert.equal(out.filter((d) => d.username !== "acme-admin").length, DEFS.length - 1);
    // Sin OFAPI_SEED_ACCOUNTS se siembran todas (incluida la renombrada).
    assert.equal(selectSeedAccounts(out).length, DEFS.length);
    assert.ok(selectSeedAccounts(out).some((d) => d.username === "acme-admin"));
  });
});

test("OFAPI_ADMIN_EMAIL cambia solo el email del admin", () => {
  withEnv({ OFAPI_ADMIN_EMAIL: "admin@acme.com" }, () => {
    const out = applyAdminOverrides(DEFS);
    assert.equal(out.find((d) => d.username === "admin").data.email, "admin@acme.com");
    assert.equal(out.find((d) => d.username === "demo").data.email, "demo@example.com");
  });
});

test("OFAPI_SEED_ACCOUNTS=admin deja una sola cuenta", () => {
  withEnv({ OFAPI_SEED_ACCOUNTS: "admin" }, () => {
    assert.equal(isSeedOnlyAdmin(), true);
    const out = selectSeedAccounts(applyAdminOverrides(DEFS));
    assert.equal(out.length, 1);
    assert.equal(out[0].username, "admin");
    // Ni client_api (acceso total) ni demo llegan a sembrarse.
    assert.ok(!out.some((d) => ["client_api", "demo", "superopenfusionapi"].includes(d.username)));
  });
});

test("OFAPI_SEED_ACCOUNTS=admin + OFAPI_ADMIN_USER combinan", () => {
  withEnv(
    { OFAPI_SEED_ACCOUNTS: "admin", OFAPI_ADMIN_USER: "acme-admin", OFAPI_ADMIN_EMAIL: "admin@acme.com" },
    () => {
      const out = selectSeedAccounts(applyAdminOverrides(DEFS));
      assert.equal(out.length, 1);
      assert.equal(out[0].username, "acme-admin");
      assert.equal(out[0].data.email, "admin@acme.com");
    },
  );
});

test("OFAPI_SEED_ACCOUNTS=all (o cualquier otro valor) siembra todo", () => {
  for (const value of ["all", "ALL", "", "typo", "admin,all"]) {
    withEnv({ OFAPI_SEED_ACCOUNTS: value }, () => {
      const expected = value.trim().toLowerCase() === "admin" ? 1 : DEFS.length;
      assert.equal(selectSeedAccounts(DEFS).length, expected, `'${value}'`);
    });
  }
});

test("OFAPI_FORCE_PASSWORD_CHANGE fuerza el cambio con clave del entorno", () => {
  withEnv(
    { OFAPI_ADMIN_PASSWORD: "Clave-Del-Provisionador-2026#X", OFAPI_FORCE_PASSWORD_CHANGE: "true" },
    () => {
      const seed = resolveSeedPassword();
      assert.equal(seed.explicit, true);
      assert.equal(seed.force, true, "el provisionador pidió cambio obligatorio");
      // El efecto sobre la fila sembrada.
      assert.equal(!seed.explicit || seed.force, true);
    },
  );
  // Sin el flag, una clave del entorno NO fuerza el cambio (dev/CI).
  withEnv({ OFAPI_ADMIN_PASSWORD: "Clave-Del-Provisionador-2026#X" }, () => {
    const seed = resolveSeedPassword();
    assert.equal(seed.force, false);
  });
  // Clave aleatoria: siempre cambio obligatorio, con o sin flag.
  withEnv({ OFAPI_FORCE_PASSWORD_CHANGE: "true" }, () => {
    const seed = resolveSeedPassword();
    assert.equal(seed.explicit, false);
    assert.equal(seed.force, true);
  });
});

test("isFlagEnabled solo acepta true/1/yes", () => {
  for (const v of ["true", "TRUE", "1", "yes", "Yes"]) {
    assert.equal(isFlagEnabled(v), true, `'${v}'`);
  }
  for (const v of ["false", "0", "no", "", undefined, null, "cualquiera"]) {
    assert.equal(isFlagEnabled(v), false, `'${v}'`);
  }
});

test("logSeedPassword imprime también cuando se fuerza el cambio", () => {
  // El flujo de venta: la clave vino del entorno pero el cliente debe rotarla,
  // así que la instancia debe dejar constancia de cuál era.
  const lines = [];
  const originalWarn = console.warn;
  console.warn = (msg) => lines.push(String(msg));
  try {
    logSeedPassword("usuario", "acme-admin", { password: "p-123", explicit: true, force: true });
    logSeedPassword("usuario", "admin", { password: "p-456", explicit: true, force: false });
    logSeedPassword("usuario", "admin", { password: "p-789", explicit: false, force: false });
  } finally {
    console.warn = originalWarn;
  }

  assert.equal(lines.length, 2, "explícita sin forzar NO se imprime");
  assert.ok(lines[0].includes("p-123"), "la forzada sí se imprime");
  assert.ok(lines[0].includes("de OFAPI_ADMIN_PASSWORD"));
  assert.ok(lines[1].includes("aleatoria"), "la aleatoria se imprime");
});

test("no muta la lista de definiciones", () => {
  withEnv({ OFAPI_ADMIN_USER: "acme-admin", OFAPI_ADMIN_EMAIL: "admin@acme.com" }, () => {
    const snapshotJson = JSON.stringify(DEFS);
    applyAdminOverrides(DEFS);
    assert.equal(JSON.stringify(DEFS), snapshotJson);
  });
});

if (failed > 0) process.exitCode = 1;
console.log(`seed_accounts_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);