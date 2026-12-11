/**
 * @file db_hook_payload_test.js
 * @description Pruebas PURAS de la validación y normalización de los hooks de
 * base de datos (sin BD ni servidor).
 *
 * Lo que se protege: `POST /database/hooks` era público (`access: 0`) y ejecutaba
 * el cuerpo tal cual. Con un `{model: "ofapi_bot", action: "afterUpsert"}` falso,
 * un anónimo invalidaba cachés, reseteaba estados de fallo de bots y forzaba un
 * `runOnce()`. Ahora solo pasan los payloads que el servicio sabe interpretar, y
 * lo que se reemite por WebSocket es un resumen normalizado, nunca el cuerpo del
 * llamador.
 */

import assert from "node:assert/strict";
import {
  HOOK_MODELS,
  HOOK_ACTIONS,
  HOOK_PAYLOAD_MAX_KEYS,
  validateHookPayload,
  toHookEvent,
} from "../../src/lib/server/runtime/hookPayload.js";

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

const ok = () => ({ ok: true });

const VALID = [
  { model: "ofapi_application", action: "afterUpsert", data: { app: "demo" } },
  { model: "ofapi_appvars", action: "afterDestroy", data: { idapp: "abc", environment: "prd" } },
  { model: "ofapi_endpoint", action: "afterUpsert", data: { idendpoint: "x", environment: "dev" } },
  { model: "ofapi_bot", action: "afterUpdate", data: { idbot: "b", idapp: "a" } },
  { model: "ofapi_bot", action: "afterCreate", data: null },
];

test("los payloads que emiten los hooks de modelo pasan", () => {
  for (const payload of VALID) {
    const r = validateHookPayload(payload);
    assert.equal(r.ok, true, JSON.stringify(payload));
  }
});

test("modelo desconocido: fuera", () => {
  for (const model of ["ofapi_user", "ofapi_log", "ofapi_secret", "ofapi_endpoint_bkp", "ofapi_api_client"]) {
    const r = validateHookPayload({ model, action: "afterUpsert", data: {} });
    assert.equal(r.ok, false, model);
    assert.match(r.error, /unknown model/);
  }
});

test("acción no declarada para ese modelo: fuera", () => {
  // El servicio solo sabe interpretar afterUpsert en application; un afterCreate
  // ahí es un payload que no haría nada útil y delata un llamador que no es el
  // emisor legítimo.
  const r = validateHookPayload({ model: "ofapi_application", action: "afterCreate", data: {} });
  assert.equal(r.ok, false);
  assert.match(r.error, /unknown action/);
});

test("forma inválida: fuera", () => {
  const basura = [
    null,
    undefined,
    "",
    "texto",
    42,
    [],
    {},
    { model: "ofapi_bot" },
    { action: "afterUpsert", data: {} },
    { model: 1, action: "afterUpsert", data: {} },
    { model: "ofapi_bot", action: 2, data: {} },
    { model: "ofapi_bot", action: "afterUpsert", data: "no-objeto" },
    { model: "ofapi_bot", action: "afterUpsert", data: [1, 2] },
    { model: "ofapi_bot", action: "afterUpsert", data: {} },
  ];
  // El último es válido a propósito; el resto no.
  for (const payload of basura.slice(0, -1)) {
    const r = validateHookPayload(payload);
    assert.equal(r.ok, false, JSON.stringify(payload) ?? String(payload));
  }
});

test("payload con demasiados campos: fuera", () => {
  const payload = { model: "ofapi_bot", action: "afterUpsert", data: {} };
  for (let i = 0; i < HOOK_PAYLOAD_MAX_KEYS + 2; i++) payload[`extra_${i}`] = 1;
  const r = validateHookPayload(payload);
  assert.equal(r.ok, false);
  assert.match(r.error, /too many fields/);
});

test("el evento reemitido es un resumen, no el cuerpo", () => {
  const event = toHookEvent({
    model: "ofapi_bot",
    action: "afterUpdate",
    data: {
      idbot: "b-1",
      idapp: "a-1",
      token: "secreto-del-bot",
      extra: "texto arbitrario del llamador",
      nota: "<script>alert(1)</script>",
    },
  });

  // Solo los campos identificativos viajan.
  assert.deepEqual(Object.keys(event).sort(), ["action", "app", "idapp", "idbot", "idendpoint", "model"]);
  assert.equal(event.idbot, "b-1");
  assert.equal(event.idapp, "a-1");
  assert.equal(event.idendpoint, null);
  assert.equal(event.app, null);
  // Nada del cuerpo del llamador.
  const dump = JSON.stringify(event);
  assert.ok(!dump.includes("secreto-del-bot"), "un token no debe cruzar al canal de eventos");
  assert.ok(!dump.includes("texto arbitrario"), "el texto del llamador no se reemite");
  assert.ok(!dump.includes("script"), "ni HTML");
});

test("el evento es seguro con data vacío o ausente", () => {
  for (const data of [null, undefined, {}, { idbot: 5 }]) {
    const event = toHookEvent({ model: "ofapi_bot", action: "afterUpdate", data });
    assert.equal(event.model, "ofapi_bot");
    assert.equal(event.action, "afterUpdate");
    assert.equal(typeof event.idbot === "string" || event.idbot === null, true);
  }
});

test("las listas cubren exactamente lo que el servicio interpreta", () => {
  assert.deepEqual(HOOK_MODELS, [
    "ofapi_application",
    "ofapi_appvars",
    "ofapi_endpoint",
    "ofapi_bot",
  ]);
  assert.deepEqual(HOOK_ACTIONS.ofapi_application, ["afterUpsert"]);
  assert.deepEqual(HOOK_ACTIONS.ofapi_bot, ["afterUpsert", "afterCreate", "afterUpdate", "afterDestroy"]);
});

ok();
if (failed > 0) process.exitCode = 1;
console.log(`db_hook_payload_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);