/**
 * @file endpoint_logger_redaction_test.js
 * @description Pruebas PURAS de `EndpointLogger.getDataLog`: la fila que se
 * persiste en `ofapi_log` no puede llevar credenciales.
 *
 * Sin servidor ni BD. Lo que se protege es el borde de escritura del log: antes,
 * con nivel 2 se guardaba `body` tal cual (un login fallido dejaba la contraseña
 * en claro) y con nivel 3 se guardaban las cabeceras completas (`Authorization`,
 * `Cookie`). `GET /system/log` solo pide `logs:read`.
 */

import assert from "node:assert/strict";
import { EndpointLogger } from "../../src/lib/server/endpoint/EndpointLogger.js";
import { REDACTED } from "../../src/lib/server/redactSecrets.js";

const SYSTEM_KEY = "cfcd2084-95d5-65ef-66e7-dff9f98764da";
const ENDPOINT_KEY = "410321a2-3930-4545-963d-b47f90fdbff4";

const logger = new EndpointLogger(() => {});

/** Request/reply mínimos para ejercitar getDataLog. */
function makeRequest({ body = {}, query = {}, headers = {} } = {}) {
  return {
    method: "POST",
    url: "/api/system/system/login/prd",
    ip: "127.0.0.1",
    body,
    query,
    headers: {
      host: "localhost:3000",
      "user-agent": "curl/8.0",
      "content-type": "application/json",
      ...headers,
    },
    openfusionapi: {
      handler: {
        params: {
          idapp: SYSTEM_KEY,
          idendpoint: ENDPOINT_KEY,
          environment: "prd",
          resource: "/system/login",
          method: "POST",
          handler: "FUNCTION",
          access: 0,
          url_key: "POST_system_system/login_prd",
          jwt_key: "a6c042e9-5516-484f-a502-051fa8906331",
          data_test: { body: { json: { code: {} } } },
          headers_test: [],
          ctrl: { admin: true },
          description: "Login",
          rowkey: 50,
        },
      },
      user: { admin: { iduser: 1, username: "admin" } },
    },
  };
}

function makeReply(statusCode = 401, lastResponse = {}) {
  return {
    statusCode,
    getHeaders: () => ({
      "content-type": "application/json",
      "set-cookie": "OFAPI_TOKEN=eyJhbGciOi...",
    }),
    openfusionapi: { lastResponse },
  };
}

function serialize(row) {
  return JSON.stringify(row);
}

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

test("nivel 2: el body de un login fallido no guarda la contraseña", () => {
  const row = logger.getDataLog(
    2,
    makeRequest({ body: { username: "admin", password: "contrasena-de-prueba-local-2026!" } }),
    makeReply(401),
  );
  assert.equal(row.body.password, REDACTED);
  assert.equal(row.body.username, "admin");
  assert.ok(!serialize(row).includes("contrasena-de-prueba-local-2026!"), "la contraseña no puede aparecer en ninguna columna");
});

test("nivel 2: la query se redacta igual que el body", () => {
  const row = logger.getDataLog(
    2,
    makeRequest({ query: { token: "abc", page: 2 } }),
    makeReply(401),
  );
  assert.equal(row.query.token, REDACTED);
  assert.equal(row.query.page, 2);
});

test("nivel 2: los params del endpoint incluyen la jwt_key, redactada", () => {
  const row = logger.getDataLog(2, makeRequest(), makeReply(200));
  // `data_test`, `headers_test`, `ctrl`, `description` y `rowkey` ya se excluían.
  assert.ok(!("ctrl" in row.params));
  assert.ok(!("data_test" in row.params));
  assert.equal(row.params.jwt_key, REDACTED, "la clave de firma de la app no puede quedar en el log");
  assert.equal(row.params.resource, "/system/login", "el resto de params sigue para depurar");
});

test("nivel 3: las cabeceras enmascaran autorización y cookie", () => {
  const row = logger.getDataLog(
    3,
    makeRequest({
      headers: {
        authorization: "Bearer eyJhbGciOiJIUzI1NiJ9.secret.secret",
        cookie: "OFAPI_TOKEN=eyJhbGciOiJIUzI1NiJ9.secret",
      },
    }),
    makeReply(200),
  );
  assert.equal(row.req_headers.authorization, REDACTED);
  assert.equal(row.req_headers.cookie, REDACTED);
  assert.ok(!serialize(row).includes("eyJhbGciOiJIUzI1NiJ9"), "el JWT no puede aparecer en ningún lado");
  // Las cabeceras que hacen falta para depurar se mantienen.
  assert.equal(row.req_headers.host, "localhost:3000");
  assert.equal(row.req_headers["user-agent"], "curl/8.0");
});

test("nivel 3: la respuesta se redacta y sus set-cookie también", () => {
  const row = logger.getDataLog(
    3,
    makeRequest(),
    makeReply(200, { data: { ok: true, api_key: "k-123" }, responseTime: 12 }),
  );
  assert.equal(row.response_data.api_key, REDACTED);
  assert.equal(row.response_data.ok, true);
  assert.equal(row.res_headers["set-cookie"], REDACTED);
});

test("una excepción que rebotó el body no lo persiste", () => {
  const row = logger.getDataLog(
    2,
    makeRequest({ body: { username: "admin", password: "contrasena-de-prueba-local-2026!" } }),
    makeReply(400, { exception: { message: "bad", data: { password: "contrasena-de-prueba-local-2026!" } } }),
  );
  assert.equal(row.message.data.password, REDACTED);
  assert.ok(!serialize(row).includes("contrasena-de-prueba-local-2026!"));
});

test("nivel 0: sigue devolviendo undefined (logueo desactivado)", () => {
  assert.equal(logger.getDataLog(0, makeRequest(), makeReply(200)), undefined);
});

test("sin body/query no inventa campos", () => {
  const req = makeRequest();
  delete req.body;
  delete req.query;
  const row = logger.getDataLog(2, req, makeReply(200));
  assert.equal(row.body, undefined);
  assert.equal(row.query, undefined);
});

test("las cabeceras se normalizan a minúsculas", () => {
  const req = makeRequest();
  req.headers.Authorization = "Bearer x";
  delete req.headers.authorization;
  const row = logger.getDataLog(3, req, makeReply(200));
  assert.equal(row.req_headers.authorization, REDACTED, "una cabecera en mayúsculas también se redacta");
});

if (failed > 0) process.exitCode = 1;
console.log(`endpoint_logger_redaction_test: ${passed} passed, ${failed} failed ${failed ? "❌" : "✅"}`);