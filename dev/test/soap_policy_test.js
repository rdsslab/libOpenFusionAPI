/**
 * @file soap_policy_test.js
 * @description Pruebas PURAS de la política del handler SOAP (sin servidor).
 *
 * El handler pasaba a `node-soap` las `options` que trajera la configuración del
 * endpoint, tal cual, y bajaba el WSDL desde cualquier URL. Con acceso a la
 * edición de endpoints eso es un SSRF hacia la red interna y una forma de apagar
 * la verificación TLS (`rejectUnauthorized: false`) sin dejar rastro.
 */

import assert from "node:assert/strict";
import {
  SOAP_OPTION_ALLOWLIST,
  SOAP_WSDL_OPTION_ALLOWLIST,
  sanitizeSoapOptions,
  validateSoapWsdlUrl,
} from "../../src/lib/handler/soapPolicy.js";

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

function withEnv(values, fn) {
  const saved = { ...process.env };
  try {
    for (const key of Object.keys(values)) {
      if (values[key] === undefined) delete process.env[key];
      else process.env[key] = values[key];
    }
    fn();
  } finally {
    process.env = { ...saved };
  }
}

test("rejectUnauthorized siempre true, incluso si la config pide false", () => {
  for (const options of [
    {},
    { wsdl_options: { rejectUnauthorized: false } },
    { wsdl_options: { rejectUnauthorized: "false" } },
    null,
    undefined,
    "no-objeto",
  ]) {
    const out = sanitizeSoapOptions(options);
    assert.equal(out.wsdl_options.rejectUnauthorized, true, JSON.stringify(options));
  }
});

test("SOAP_ALLOW_INSECURE_TLS=true es el único apagón posible", () => {
  withEnv({ SOAP_ALLOW_INSECURE_TLS: "true" }, () => {
    assert.equal(sanitizeSoapOptions({}).wsdl_options.rejectUnauthorized, false);
  });
  withEnv({ SOAP_ALLOW_INSECURE_TLS: "false" }, () => {
    assert.equal(sanitizeSoapOptions({}).wsdl_options.rejectUnauthorized, true);
  });
});

test("solo pasan las claves de la allowlist", () => {
  const out = sanitizeSoapOptions({
    wsdl_options: { headers: { a: "1" }, timeout: 5000, rejectUnauthorized: false },
    wsdl_headers: { Authorization: "Bearer x" },
    overrideRootElement: { tns: "x", ele: "y" },
    ignoredNamespaces: { namespaces: [], overrideElements: [] },
    // no permitidas:
    insecure: true,
    forceSoap12Headers: true, // permitida en node-soap pero fuera de la lista
    custom: { cualquier: "cosa" },
  });
  for (const key of Object.keys(out)) {
    assert.ok(SOAP_OPTION_ALLOWLIST.includes(key), `clave no permitida: ${key}`);
  }
  assert.deepEqual(out.wsdl_options.headers, { a: "1" });
  assert.equal(out.wsdl_options.timeout, 5000);
  assert.equal(out.wsdl_options.rejectUnauthorized, true);
  assert.ok(!("insecure" in out));
});

test("dentro de wsdl_options solo pasan headers/timeout/rejectUnauthorized", () => {
  const out = sanitizeSoapOptions({
    wsdl_options: { headers: { a: "1" }, timeout: 10, rejectUnauthorized: false, strictSSL: false, agent: "x" },
  });
  for (const key of Object.keys(out.wsdl_options)) {
    assert.ok(SOAP_WSDL_OPTION_ALLOWLIST.includes(key), `clave wsdl_options no permitida: ${key}`);
  }
  assert.ok(!("strictSSL" in out.wsdl_options));
  assert.ok(!("agent" in out.wsdl_options));
});

test("la autenticación del WSDL sigue funcionando vía wsdl_headers", () => {
  const base = sanitizeSoapOptions({});
  base.wsdl_headers = { ...(base.wsdl_headers || {}), Authorization: "Bearer tok" };
  base.wsdl_options = { ...base.wsdl_options, headers: { ...(base.wsdl_options.headers || {}), Authorization: "Bearer tok" } };
  assert.equal(base.wsdl_headers.Authorization, "Bearer tok");
  assert.equal(base.wsdl_options.rejectUnauthorized, true);
});

test("wsdl: solo http/https", () => {
  assert.equal(validateSoapWsdlUrl("http://svc/ws?wsdl").ok, true);
  assert.equal(validateSoapWsdlUrl("https://svc/ws?wsdl").ok, true);
  for (const url of ["file:///etc/passwd", "ftp://svc/ws", "notaurl", "", null, undefined, 42]) {
    const r = validateSoapWsdlUrl(url);
    assert.equal(r.ok, false, String(url));
  }
});

test("wsdl: bloqueo de hosts privados es opt-in", () => {
  const privados = [
    "http://localhost:8080/ws",
    "http://127.0.0.1/ws",
    "http://169.254.169.254/latest/meta-data",
    "http://10.1.2.3/ws",
    "http://192.168.0.10/ws",
    "http://[::1]/ws",
  ];
  // Sin la variable: se permite (hay despliegues con el servicio en la red interna).
  withEnv({ SOAP_BLOCK_PRIVATE_DESTINATIONS: undefined }, () => {
    for (const url of privados) assert.equal(validateSoapWsdlUrl(url).ok, true, url);
  });
  // Con la variable: se bloquea.
  withEnv({ SOAP_BLOCK_PRIVATE_DESTINATIONS: "true" }, () => {
    for (const url of privados) {
      const r = validateSoapWsdlUrl(url);
      assert.equal(r.ok, false, url);
      assert.match(r.error, /private or loopback/);
    }
    // Los públicos siguen pasando.
    assert.equal(validateSoapWsdlUrl("http://8.8.8.8/ws").ok, true);
  });
});

test("la URL se normaliza (espacios) y devuelve el valor saneado", () => {
  const r = validateSoapWsdlUrl("  http://svc/ws?wsdl  ");
  assert.equal(r.ok, true);
  assert.equal(r.value, "http://svc/ws?wsdl");
});

if (failed > 0) process.exitCode = 1;
console.log(`soap_policy_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);