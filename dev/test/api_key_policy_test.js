/**
 * @file api_key_policy_test.js
 * @description Pruebas PURAS (sin BD ni servidor) de la política de tokens de API key.
 *
 * Lo que se protege es la propiedad que hacía irrevocable a un token de API key:
 * `check_auth_Bearer` concedía acceso comparando solo `apikey.idapp == idapp`, así
 * que un token con un `idclient` inexistente (o sin cliente) entraba igual, y
 * deshabilitar la key no la invalidaba hasta su `endAt`. La decisión vive ahora en
 * `runtime/apiKeyPolicy.js`; este test fija qué combinación de filas concede acceso.
 */

import assert from "node:assert/strict";
import {
  API_CLIENT_STATUS_OK,
  isWithinWindow,
  isApiClientUsable,
  isApiKeyUsable,
  isApiKeyTokenUsable,
} from "../../src/lib/server/runtime/apiKeyPolicy.js";

const APP_A = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const APP_B = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
const CLIENT = "cccccccc-cccc-cccc-cccc-cccccccccccc";
const OTHER = "dddddddd-dddd-dddd-dddd-dddddddddddd";

const NOW = new Date("2026-06-01T12:00:00.000Z");
const past = new Date("2026-01-01T00:00:00.000Z");
const future = new Date("2027-01-01T00:00:00.000Z");
const recentPast = new Date("2026-05-31T00:00:00.000Z");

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

function finish() {
  console.log(`api_key_policy_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);
  if (failed > 0) process.exitCode = 1;
}

const okClient = { idclient: CLIENT, status: "active", startAt: past, endAt: future };
const okKey = { idkey: 1, enabled: true, startAt: past, endAt: future };

test("cliente activo y key habilitada: acceso", () => {
  assert.equal(isApiKeyTokenUsable({ idapp: APP_A, idclient: CLIENT }, APP_A, okClient, [okKey], NOW), true);
});

test("token sin idclient: fuera (era el agujero del ==)", () => {
  assert.equal(isApiKeyTokenUsable({ idapp: APP_A }, APP_A, okClient, [okKey], NOW), false);
});

test("token sin idapp: fuera", () => {
  assert.equal(isApiKeyTokenUsable({ idclient: CLIENT }, APP_A, okClient, [okKey], NOW), false);
});

test("cliente inexistente: fuera", () => {
  assert.equal(isApiKeyTokenUsable({ idapp: APP_A, idclient: OTHER }, APP_A, null, [], NOW), false);
});

test("idapp distinta al de la app que sirve: fuera", () => {
  assert.equal(isApiKeyTokenUsable({ idapp: APP_B, idclient: CLIENT }, APP_A, okClient, [okKey], NOW), false);
});

test("idapp se compara como string, no con == laxo", () => {
  // El defecto: `undefined == undefined` daba true cuando ningún extremo tenía idapp.
  assert.equal(isApiKeyTokenUsable({}, undefined, okClient, [okKey], NOW), false);
  assert.equal(isApiKeyTokenUsable({ idapp: APP_A, idclient: CLIENT }, APP_A, okClient, [okKey], NOW), true);
});

test("cliente suspendido o inactivo: fuera", () => {
  for (const status of ["suspended", "inactive"]) {
    assert.equal(
      isApiKeyTokenUsable({ idapp: APP_A, idclient: CLIENT }, APP_A, { ...okClient, status }, [okKey], NOW),
      false,
      `status ${status} no debe autorizar`,
    );
  }
});

test("'initial' sí autoriza: es el estado con el que se crea un apiclient", () => {
  assert.ok(API_CLIENT_STATUS_OK.includes("initial"));
  assert.equal(
    isApiKeyTokenUsable({ idapp: APP_A, idclient: CLIENT }, APP_A, { ...okClient, status: "initial" }, [okKey], NOW),
    true,
  );
});

test("key deshabilitada: fuera (revocación inmediata)", () => {
  assert.equal(
    isApiKeyTokenUsable({ idapp: APP_A, idclient: CLIENT }, APP_A, okClient, [{ ...okKey, enabled: false }], NOW),
    false,
  );
});

test("enabled que no es exactamente true: fuera", () => {
  for (const enabled of [undefined, null, 0, 1, "true"]) {
    assert.equal(
      isApiKeyTokenUsable({ idapp: APP_A, idclient: CLIENT }, APP_A, okClient, [{ ...okKey, enabled }], NOW),
      false,
      `enabled=${String(enabled)}`,
    );
  }
});

test("sin ninguna key del par: fuera", () => {
  assert.equal(isApiKeyTokenUsable({ idapp: APP_A, idclient: CLIENT }, APP_A, okClient, [], NOW), false);
});

test("key expirada o aún no vigente: fuera", () => {
  assert.equal(
    isApiKeyTokenUsable({ idapp: APP_A, idclient: CLIENT }, APP_A, okClient, [{ ...okKey, endAt: recentPast }], NOW),
    false,
    "endAt anterior a ahora",
  );
  assert.equal(
    isApiKeyTokenUsable({ idapp: APP_A, idclient: CLIENT }, APP_A, okClient, [{ ...okKey, startAt: future }], NOW),
    false,
    "startAt posterior a ahora",
  );
});

test("varias keys del par: basta una hábil", () => {
  const keys = [{ ...okKey, enabled: false }, { ...okKey, idkey: 2, enabled: true }];
  assert.equal(isApiKeyTokenUsable({ idapp: APP_A, idclient: CLIENT }, APP_A, okClient, keys, NOW), true);
});

test("cliente expirado: fuera aunque la key esté habilitada", () => {
  assert.equal(
    isApiKeyTokenUsable({ idapp: APP_A, idclient: CLIENT }, APP_A, { ...okClient, endAt: recentPast }, [okKey], NOW),
    false,
  );
});

test("ventana con extremo ausente es abierta", () => {
  assert.equal(isWithinWindow(undefined, undefined, NOW), true);
  assert.equal(isWithinWindow(undefined, future, NOW), true);
  assert.equal(isWithinWindow(past, null, NOW), true);
  assert.equal(isWithinWindow(undefined, recentPast, NOW), false);
  assert.equal(isWithinWindow(future, undefined, NOW), false);
});

test("isApiClientUsable rechaza null/undefined", () => {
  assert.equal(isApiClientUsable(null, NOW), false);
  assert.equal(isApiClientUsable(undefined, NOW), false);
});

finish();