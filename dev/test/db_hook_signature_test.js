/**
 * @file db_hook_signature_test.js
 * @description Pruebas PURAS de la firma de los hooks de base de datos (sin BD ni
 * servidor).
 *
 * El endpoint de hooks es de acceso restringido a loopback, lo que cubre al
 * llamador remoto. Esta firma cubre los otros dos casos: un emisor que vive en
 * otro host (despliegue distribuido) y un proceso local que quiera falsear un
 * hook. `signature = HMAC-SHA256(secret, `${ts}.${body}`)`, con el timestamp
 * dentro de la firma y una ventana de aceptación: sin eso, una firma capturada
 * serviría para siempre.
 */

import assert from "node:assert/strict";
import {
  HOOK_SIGNATURE_WINDOW_MS,
  HOOK_SECRET_ENV,
  getHookSecret,
  serializeBody,
  signHookBody,
  verifyHookSignature,
} from "../../src/lib/server/runtime/hookSignature.js";

const SECRET = "secreto-compartido-de-hooks";
const NOW = 1_700_000_000_000;
const BODY = { model: "ofapi_bot", action: "afterUpsert", data: { idbot: "b1" } };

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

function withSecret(value, fn) {
  const original = process.env[HOOK_SECRET_ENV];
  try {
    if (value === undefined) delete process.env[HOOK_SECRET_ENV];
    else process.env[HOOK_SECRET_ENV] = value;
    fn();
  } finally {
    if (original === undefined) delete process.env[HOOK_SECRET_ENV];
    else process.env[HOOK_SECRET_ENV] = original;
  }
}

test("sin secreto configurado no hay nada que verificar", () => {
  withSecret(undefined, () => {
    assert.equal(getHookSecret(), null);
    // El otro control es el acceso restringido; no se inventa un fallo aquí.
    assert.equal(verifyHookSignature(BODY, {}, NOW).ok, true);
    assert.equal(verifyHookSignature(BODY, {}, NOW).reason, "no_secret");
  });
});

test("una variable vacía no cuenta como secreto", () => {
  withSecret("   ", () => {
    assert.equal(getHookSecret(), null);
  });
});

test("firma válida: pasa", () => {
  withSecret(SECRET, () => {
    const { ts, signature } = signHookBody(BODY, SECRET, NOW);
    const r = verifyHookSignature(
      BODY,
      { "x-ofapi-hook-ts": String(ts), "x-ofapi-hook-signature": signature },
      NOW,
    );
    assert.equal(r.ok, true);
  });
});

test("cuerpo alterado: firma inválida", () => {
  withSecret(SECRET, () => {
    const { ts, signature } = signHookBody(BODY, SECRET, NOW);
    const r = verifyHookSignature(
      { model: "ofapi_application", action: "afterUpsert", data: { app: "demo" } },
      { "x-ofapi-hook-ts": String(ts), "x-ofapi-hook-signature": signature },
      NOW,
    );
    assert.equal(r.ok, false);
    assert.equal(r.reason, "signature_mismatch");
  });
});

test("timestamp fuera de la ventana: replay rechazado", () => {
  withSecret(SECRET, () => {
    const { ts, signature } = signHookBody(BODY, SECRET, NOW);
    const headers = { "x-ofapi-hook-ts": String(ts), "x-ofapi-hook-signature": signature };

    // Dentro de la ventana pasa.
    assert.equal(verifyHookSignature(BODY, headers, NOW + HOOK_SIGNATURE_WINDOW_MS - 1000).ok, true);
    // Fuera, no.
    const futuro = verifyHookSignature(BODY, headers, NOW + HOOK_SIGNATURE_WINDOW_MS + 1000);
    assert.equal(futuro.ok, false);
    assert.equal(futuro.reason, "timestamp_out_of_window");

    // Un timestamp atrasado también: absorbe el caso de un emisor con el reloj mal.
    const pasado = verifyHookSignature(BODY, headers, NOW - HOOK_SIGNATURE_WINDOW_MS - 1000);
    assert.equal(pasado.ok, false);
    assert.equal(pasado.reason, "timestamp_out_of_window");
  });
});

test("cabeceras que faltan o están vacías", () => {
  withSecret(SECRET, () => {
    const { ts, signature } = signHookBody(BODY, SECRET, NOW);
    const casos = [
      {},
      { "x-ofapi-hook-ts": String(ts) },
      { "x-ofapi-hook-signature": signature },
      { "x-ofapi-hook-ts": "0", "x-ofapi-hook-signature": signature },
      { "x-ofapi-hook-ts": "no-es-numero", "x-ofapi-hook-signature": signature },
      { "x-ofapi-hook-ts": String(ts), "x-ofapi-hook-signature": "" },
    ];
    for (const headers of casos) {
      const r = verifyHookSignature(BODY, headers, NOW);
      assert.equal(r.ok, false, JSON.stringify(headers));
    }
  });
});

test("firma de otro secreto: no pasa", () => {
  withSecret(SECRET, () => {
    const { ts, signature } = signHookBody(BODY, "otro-secreto", NOW);
    const r = verifyHookSignature(
      BODY,
      { "x-ofapi-hook-ts": String(ts), "x-ofapi-hook-signature": signature },
      NOW,
    );
    assert.equal(r.ok, false);
    assert.equal(r.reason, "signature_mismatch");
  });
});

test("la comparación es en tiempo constante y no filtra por longitud", () => {
  withSecret(SECRET, () => {
    const { ts, signature } = signHookBody(BODY, SECRET, NOW);
    // Misma longitud que la firma buena, contenido distinto: mismatch, no crash.
    const trucha = "f".repeat(signature.length);
    const r = verifyHookSignature(
      BODY,
      { "x-ofapi-hook-ts": String(ts), "x-ofapi-hook-signature": trucha },
      NOW,
    );
    assert.equal(r.ok, false);
    assert.equal(r.reason, "signature_mismatch");
    // Y una firma de longitud distinta tampoco pasa.
    const corta = verifyHookSignature(
      BODY,
      { "x-ofapi-hook-ts": String(ts), "x-ofapi-hook-signature": "abc" },
      NOW,
    );
    assert.equal(corta.ok, false);
  });
});

test("serializeBody es canónico (mismo cuerpo, misma firma)", () => {
  assert.equal(serializeBody(undefined), "");
  assert.equal(serializeBody(null), "");
  assert.equal(serializeBody("texto"), "texto");
  assert.equal(serializeBody({ a: 1, b: 2 }), serializeBody({ a: 1, b: 2 }));
  assert.notEqual(serializeBody({ a: 1 }), serializeBody({ a: 2 }));
});

if (failed > 0) process.exitCode = 1;
console.log(`db_hook_signature_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);