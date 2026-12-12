/**
 * @file bot_secret_policy_test.js
 * @description Pruebas PURAS de la política de acceso al token de un bot (sin BD
 * ni servidor).
 *
 * Lo que se protege: `GET /bots?include_token=true` devolvía el token de Telegram
 * a cualquiera con `bots:read` —permiso que tiene el usuario `demo` del seed—, así
 * que un rol de lectura podía extraer todas las credenciales de los bots. El token
 * en claro ahora es cosa del permiso `bots:secrets`; el resto recibe un descriptor.
 *
 * La GUI no pierde nada: para **editar** se pega un token nuevo (nunca hace falta
 * el anterior) y para **verificar** está el estado del runtime, que el worker
 * alimenta con `getMe()` en el arranque.
 */

import assert from "node:assert/strict";
import {
  describeToken,
  maskBotToken,
  maskBotTokens,
  maskBotSnapshot,
} from "../../src/lib/server/runtime/botSecretPolicy.js";
import { hasPermission } from "../../src/lib/server/permissions.js";
import { validateCtrlSchema } from "../../src/lib/server/permissions.js";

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

const TOKEN = "un-token-de-bot-de-prueba-que-no-es-un-secreto";

test("describeToken distingue configurado de vacío", () => {
  assert.equal(describeToken("").configured, false);
  assert.equal(describeToken(undefined).configured, false);
  assert.equal(describeToken(null).configured, false);
  assert.equal(describeToken("   ").configured, false);

  const d = describeToken(TOKEN);
  assert.equal(d.configured, true);
  assert.equal(d.hint, "reto", "los últimos caracteres, para identificar sin leer");
});

test("el hint no deja reconstruir el token", () => {
  const d = describeToken(TOKEN);
  assert.ok(d.hint.length <= 4);
  assert.ok(!JSON.stringify(d).includes("AAF-aBcDeFg"));
  // Token corto: mejor nada que un hint que sea media credencial.
  assert.deepEqual(describeToken("abc"), { configured: true, hint: "" });
});

test("maskBotToken quita el token y deja el descriptor", () => {
  const bot = { idbot: "b1", name: "mibot", token: TOKEN, code: "bot.on('x')", enabled: true };
  const masked = maskBotToken(bot);

  assert.ok(!("token" in masked), "el token no puede seguir en el objeto");
  assert.equal(masked.token_configured, true);
  assert.equal(masked.token_hint, "reto");
  // El resto de la fila se mantiene intacto: la GUI sigue teniendo todo lo demás.
  assert.equal(masked.idbot, "b1");
  assert.equal(masked.name, "mibot");
  assert.equal(masked.code, "bot.on('x')");
  assert.equal(masked.enabled, true);
});

test("maskBotToken no muta el original", () => {
  const bot = { idbot: "b1", token: TOKEN };
  const snapshot = JSON.stringify(bot);
  maskBotToken(bot);
  assert.equal(JSON.stringify(bot), snapshot);
});

test("maskBotToken tolera entradas raras", () => {
  for (const value of [null, undefined, "texto", 42, []]) {
    assert.equal(maskBotToken(value), value);
  }
});

test("maskBotTokens recorre listas", () => {
  const masked = maskBotTokens([
    { idbot: "b1", token: TOKEN },
    { idbot: "b2", token: "" },
    { idbot: "b3" },
  ]);
  assert.equal(masked.length, 3);
  assert.equal(masked[0].token_configured, true);
  assert.equal(masked[1].token_configured, false);
  assert.equal(masked[2].token_configured, false);
  assert.ok(!masked.some((b) => "token" in b));
});

test("maskBotSnapshot redacta el snapshot del historial", () => {
  const snap = { idbackup: 7, name: "mibot", token: TOKEN, code: "..." };
  const masked = maskBotSnapshot(snap);
  assert.ok(!("token" in masked));
  assert.equal(masked.token_configured, true);
  assert.equal(masked.idbackup, 7, "el resto del snapshot se conserva");
  // Sin token no hay nada que redactar.
  const clean = { idbackup: 8, name: "x" };
  assert.equal(maskBotSnapshot(clean), clean);
});

test("maskBotSnapshot cubre el snapshot anidado del historial", () => {
  // getBotBackupByIdBot devuelve un array de filas de ofapi_bot_bkp: el token
  // vive dentro de `data`. Enmascarar solo el primer nivel lo dejaba pasar.
  const rows = [
    { idbackup: 8, idbot: "b1", data: { idapp: "a", name: "mibot", token: TOKEN, code: "..." } },
    { idbackup: 7, idbot: "b1", data: { idapp: "a", name: "mibot", token: "", code: "..." } },
  ];
  const masked = maskBotSnapshot(rows);
  const dump = JSON.stringify(masked);

  assert.equal(masked.length, 2);
  assert.ok(!dump.includes("AAF-aBcDeFgHiJkLmNoPqRsTuVwXyZ"), "el token del snapshot debe redactarse");
  assert.equal(masked[0].data.token_configured, true);
  assert.equal(masked[1].data.token_configured, false, "token vacío => no configurado");
  // El resto de la fila se conserva: es el historial, sirve para rollback.
  assert.equal(masked[0].idbackup, 8);
  assert.equal(masked[0].data.code, "...");
});

test("maskBotSnapshot con instancias de Sequelize", () => {
  const inst = {
    dataValues: { idbackup: 8, data: { token: TOKEN } },
    toJSON() { return { ...this.dataValues }; },
  };
  const masked = maskBotSnapshot(inst);
  assert.ok(!JSON.stringify(masked).includes("AAF-aBcDeFgHiJkLmNoPqRsTuVwXyZ"));
  assert.equal(masked.data.token_configured, true);
});

test("el permiso bots:secrets existe y se puede conceder", () => {
  const ctrl = { env: { prd: { bots: { secrets: true } } } };
  assert.equal(validateCtrlSchema(ctrl).valid, true);
  assert.equal(hasPermission(ctrl, "prd", "bots", "secrets"), true);
});

test("bots:read NO implica bots:secrets (el fallo original)", () => {
  const demoCtrl = { env: { prd: { bots: { read: true } } } };
  assert.equal(hasPermission(demoCtrl, "prd", "bots", "read"), true, "puede listar");
  assert.equal(hasPermission(demoCtrl, "prd", "bots", "secrets"), false, "pero no ver el token");
});

test("as_admin sí puede (bypass documentado)", () => {
  assert.equal(hasPermission({ as_admin: true }, "prd", "bots", "secrets"), true);
});

test("el comodín * sobre el recurso también concede secrets", () => {
  // Un ctrl que valida con `bots: { "*": true }` concede todas las acciones del
  // recurso; si aquí no se honrara, validaría y no daría nada.
  assert.equal(hasPermission({ env: { prd: { bots: { "*": true } } } }, "prd", "bots", "secrets"), true);
  // ...y el comodín de entorno.
  assert.equal(hasPermission({ env: { prd: { "*": { secrets: true } } } }, "prd", "bots", "secrets"), true);
});

test("sin entorno o sin ctrl: fuera", () => {
  assert.equal(hasPermission({ env: { prd: { bots: { secrets: true } } } }, "qa", "bots", "secrets"), false);
  assert.equal(hasPermission(undefined, "prd", "bots", "secrets"), false);
  assert.equal(hasPermission({}, "prd", undefined, "secrets"), false);
});

if (failed > 0) process.exitCode = 1;
console.log(`bot_secret_policy_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);