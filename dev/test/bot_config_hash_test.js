/**
 * @file bot_config_hash_test.js
 * @description Pruebas del hash de configuración de los bots (configHash.js). No necesita
 * servidor ni BBDD: el módulo es puro, como failurePolicy.js.
 *
 * Protege el comportamiento que arregla el reinicio en bucles por cursores: un cambio de
 * valor en una AppVar de estado/cursor (escritas fuera de banda por las tareas de
 * intervalo) NO debe cambiar el hash ni reiniciar un bot en RUNNING; un cambio de token,
 * de code, de una AppVar de configuración o de los `params` del bot SÍ debe reiniciarlo.
 *
 * Desde el issue #43 los `params` son además una entrada EXPLÍCITA del hash (no solo
 * el merge que hace BotLifecycleTask en app_env_vars) y la serialización es
 * determinista en profundidad: reordenar claves anidadas no produce reinicios
 * espurios.
 */

import assert from "node:assert/strict";
import {
  buildBotConfigHash,
  isRuntimeStateVar,
} from "../../src/lib/server/bot-manager/configHash.js";

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`  ✗ ${name}`);
    console.error(`    ${error.message}`);
  }
}

const TOKEN = "111111:FAKE-TOKEN-FOR-TESTING-ONLY";
const CODE = "$BOT.command('start', (ctx) => ctx.reply('hi'));";

const ENV_VARS = {
  $_VAR_TELEGRAM_TOKEN: TOKEN,
  $_VAR_ADMIN_GROUP_CHAT_ID: -100123456789,
  $_VAR_ALERT_4XX_THRESHOLD: 20,
  // Estado interno: los escriben las tareas de intervalo en cada escaneo.
  $_VAR_ADMIN_ALERT_CURSOR: "2026-09-21T20:01:00.000Z",
  $_VAR_GROUP_APP_CURSORS: { "-100123456789": "2026-09-21T20:00:00.000Z" },
  $_VAR_GROUP_APP_CHANGES_CURSOR: {},
  idapp: "cfcd2084-95d5-65ef-66e7-dff9f98764da",
  $_APP_VARS_: {
    $_VAR_ADMIN_ALERT_CURSOR: "2026-09-21T20:01:00.000Z",
    $_VAR_TELEGRAM_TOKEN: TOKEN,
  },
};

console.log("=== bot_config_hash_test ===");

console.log("\nisRuntimeStateVar — clasificación");

test("reconoce los sufijos de cursor en mayúsculas/minúsculas", () => {
  assert.equal(isRuntimeStateVar("$_VAR_ADMIN_ALERT_CURSOR"), true);
  assert.equal(isRuntimeStateVar("$_VAR_GROUP_APP_CURSORS"), true);
  assert.equal(isRuntimeStateVar("$_VAR_GROUP_APP_CHANGES_CURSOR"), true);
  assert.equal(isRuntimeStateVar("$_var_admin_alert_cursor"), true);
});

test("config vars normales no se clasifican como estado", () => {
  assert.equal(isRuntimeStateVar("$_VAR_TELEGRAM_TOKEN"), false);
  assert.equal(isRuntimeStateVar("$_VAR_ADMIN_GROUP_CHAT_ID"), false);
  assert.equal(isRuntimeStateVar("$_VAR_ALERT_4XX_THRESHOLD"), false);
});

test("entradas no string son falsy", () => {
  assert.equal(isRuntimeStateVar(null), false);
  assert.equal(isRuntimeStateVar(undefined), false);
  assert.equal(isRuntimeStateVar(""), false);
});

console.log("\nbuildBotConfigHash — estabilidad ante estado en ejecución");

test("un bump del cursor NO cambia el hash", () => {
  const before = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: ENV_VARS });
  const after = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: {
      ...ENV_VARS,
      $_VAR_ADMIN_ALERT_CURSOR: "2026-09-21T20:06:00.000Z",
      $_VAR_GROUP_APP_CURSORS: { "-100123456789": "2026-09-21T20:05:00.000Z" },
    },
  });
  assert.equal(after, before);
});

test("bump del cursor dentro de $_APP_VARS_ NO cambia el hash", () => {
  const before = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: ENV_VARS });
  const after = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: {
      ...ENV_VARS,
      $_APP_VARS_: { ...ENV_VARS.$_APP_VARS_, $_VAR_ADMIN_ALERT_CURSOR: "2026-09-21T20:09:00.000Z" },
    },
  });
  assert.equal(after, before);
});

test("el orden de las claves no afecta al hash", () => {
  const before = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: ENV_VARS });
  const reversed = {};
  for (const key of Object.keys(ENV_VARS).reverse()) reversed[key] = ENV_VARS[key];
  const after = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: reversed });
  assert.equal(after, before);
});

console.log("\nbuildBotConfigHash — cambios de configuración SÍ reinician");

test("un cambio de token cambia el hash", () => {
  const before = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: ENV_VARS });
  const after = buildBotConfigHash({
    token: "222222:OTHER-TOKEN",
    code: CODE,
    app_env_vars: ENV_VARS,
  });
  assert.notEqual(after, before);
});

test("un cambio de code cambia el hash", () => {
  const before = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: ENV_VARS });
  const after = buildBotConfigHash({
    token: TOKEN,
    code: "$BOT.command('start', (ctx) => ctx.reply('hello again'));",
    app_env_vars: ENV_VARS,
  });
  assert.notEqual(after, before);
});

test("un cambio de una AppVar de configuración cambia el hash", () => {
  const before = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: ENV_VARS });
  const after = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: { ...ENV_VARS, $_VAR_ALERT_4XX_THRESHOLD: 123 },
  });
  assert.notEqual(after, before);
});

test("la misma entrada dos veces produce el mismo hash", () => {
  const a = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: ENV_VARS });
  const b = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: ENV_VARS });
  assert.equal(a, b);
});

console.log("\nbuildBotConfigHash — params del bot (entrada explícita, issue #43)");

// Forma exacta con la que BotLifecycleTask.runOnce() llama a startBot: los params
// viajan FUNDIDOS en app_env_vars (se inyectan en el sandbox) y además como entrada
// EXPLÍCITA del hash. Los tests cubren las dos vías.
const lifecycleMerge = (envVars, params) => ({
  ...envVars,
  ...params,
  idapp: ENV_VARS.idapp,
  $_APP_VARS_: { ...envVars, ...params },
});

test("un cambio de params cambia el hash (entrada explícita)", () => {
  const before = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: ENV_VARS,
    params: { intentPolicyDefault: "auto" },
  });
  const after = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: ENV_VARS,
    params: { intentPolicyDefault: "off" },
  });
  assert.notEqual(after, before);
});

test("el contrato explícito no depende del merge en app_env_vars", () => {
  // Aunque el llamador dejara de fusionar params en app_env_vars (refactor),
  // pasarlos explícitos sigue provocando el reinicio.
  const before = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: ENV_VARS,
    params: { a: 1 },
  });
  const after = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: ENV_VARS,
    params: { a: 2 },
  });
  assert.notEqual(after, before);
});

test("params ausente, null y {} producen el mismo hash", () => {
  const a = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: ENV_VARS });
  const b = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: ENV_VARS, params: null });
  const c = buildBotConfigHash({ token: TOKEN, code: CODE, app_env_vars: ENV_VARS, params: {} });
  assert.equal(a, b);
  assert.equal(b, c);
});

test("reordenar claves ANIDADAS de params NO cambia el hash (sin reinicios espurios)", () => {
  const before = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: ENV_VARS,
    params: { byUser: { ana: "auto", luis: "off" }, model: "tev1:0.8b" },
  });
  const after = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: ENV_VARS,
    params: { model: "tev1:0.8b", byUser: { luis: "off", ana: "auto" } },
  });
  assert.equal(after, before);
});

test("reordenar claves anidadas de app_env_vars tampoco cambia el hash", () => {
  const before = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: { ...ENV_VARS, cfg: { b: 2, a: 1 } },
  });
  const after = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: { ...ENV_VARS, cfg: { a: 1, b: 2 } },
  });
  assert.equal(after, before);
});

test("claves de params con sufijo de estado/cursor se excluyen del hash", () => {
  const before = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: ENV_VARS,
    params: { sync_cursor: "v1", keep: 1 },
  });
  const after = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: ENV_VARS,
    params: { sync_cursor: "v2", keep: 1 },
  });
  assert.equal(after, before);
});

test("la forma de merge del lifecycle sigue reiniciando al cambiar params", () => {
  // Comportamiento preexistente (params fundidos en app_env_vars): se conserva.
  const before = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: lifecycleMerge({ $_VAR_TELEGRAM_TOKEN: TOKEN }, { p: "1" }),
  });
  const after = buildBotConfigHash({
    token: TOKEN,
    code: CODE,
    app_env_vars: lifecycleMerge({ $_VAR_TELEGRAM_TOKEN: TOKEN }, { p: "2" }),
  });
  assert.notEqual(after, before);
});

console.log(`\n=== ${passed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);