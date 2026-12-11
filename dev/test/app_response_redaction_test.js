import assert from "node:assert";
import {
  redactAppSecrets,
  redactAppSigningKey,
  APP_SECRET_FIELDS,
} from "../../src/lib/server/functions/system/prd/app/appSecrets.js";

/**
 * Puro: la fila de aplicación mezclaba inventario con secretos. `jwt_key` firma
 * los tokens de API key de esa app, así que leerla equivale a poder entrar como
 * la app; `vars` / `params` duplican (o contienen) credenciales de conexión sin
 * control de acceso propio. Este test fija que el borde de la API no las entre.
 */

const row = () => ({
  idapp: "11111111-1111-1111-1111-111111111111",
  app: "demo",
  description: "App DEMO",
  enabled: true,
  jwt_key: "22222222-2222-2222-2222-222222222222",
  vars: { dev: { "$_VAR_DB": "secret" } },
  params: { users: [] },
});

function testFullRowIsRedacted() {
  const out = redactAppSecrets(row());
  for (const field of APP_SECRET_FIELDS) {
    assert.ok(!(field in out), `no debe devolver '${field}'`);
  }
  // El inventario sigue intacto
  assert.equal(out.idapp, "11111111-1111-1111-1111-111111111111");
  assert.equal(out.app, "demo");
  assert.equal(out.enabled, true);
  console.log("  -> La fila de aplicación se redacta y conserva el inventario.");
}

function testInputIsNotMutated() {
  const original = row();
  const snapshot = JSON.stringify(original);
  redactAppSecrets(original);
  assert.equal(JSON.stringify(original), snapshot, "no debe mutar la entrada");
  console.log("  -> La redacción no muta el objeto de entrada.");
}

function testArrayOfRows() {
  const out = redactAppSecrets([row(), row()]);
  assert.equal(out.length, 2);
  assert.ok(!("jwt_key" in out[0]) && !("vars" in out[1]));
  console.log("  -> Un array de aplicaciones se redacta elemento a elemento.");
}

function testNestedRowsEnvelope() {
  // Respuestas paginadas tipo { rows, total, limit, offset }.
  const out = redactAppSecrets({ rows: [row()], total: 1, limit: 50, offset: 0 });
  assert.equal(out.total, 1);
  assert.ok(!("jwt_key" in out.rows[0]));
  console.log("  -> Los envoltorios con `rows` se redactan por dentro.");
}

function testNestedCollectionsAreNotTouched() {
  // Los endpoints/variables de la app NO son la fila de aplicación: se mantienen.
  const input = row();
  input.endpoints = [{ resource: "/x", code: "select 1" }];
  input.vrs = [{ name: "$_VAR_DB", value: "secret" }];
  const out = redactAppSecrets(input);
  assert.deepEqual(out.endpoints, input.endpoints);
  assert.deepEqual(out.vrs, input.vrs);
  console.log("  -> `endpoints` y `vrs` anidados no se tocan.");
}

function testSequelizeLikeInstance() {
  // Las consultas devuelven instancias de Sequelize: se normalizan con toJSON.
  const instance = { dataValues: row(), toJSON() { return { ...this.dataValues }; } };
  const out = redactAppSecrets(instance);
  assert.ok(!("jwt_key" in out));
  assert.equal(out.app, "demo");
  console.log("  -> Las instancias con toJSON() se normalizan antes de filtrar.");
}

function testBackupKeepsEverythingButSigningKey() {
  const backup = {
    kind: "ofapi_app_backup",
    app: "demo",
    jwt_key: "22222222-2222-2222-2222-222222222222",
    vars: { dev: { "$_VAR_DB": "secret" } },
    endpoints: [{ resource: "/x" }],
  };
  const out = redactAppSigningKey(backup);
  assert.ok(!("jwt_key" in out), "el backup no puede llevar la clave de firma");
  // El resto de la fila se conserva: un backup tiene que ser completo.
  assert.deepEqual(out.vars, backup.vars);
  assert.deepEqual(out.endpoints, backup.endpoints);
  console.log("  -> El backup completo solo pierde la `jwt_key`.");
}

function testFullBackupEnvelope() {
  const out = redactAppSigningKey({
    kind: "ofapi_full_backup",
    count: 1,
    apps: [row()],
  });
  assert.equal(out.count, 1);
  assert.ok(!("jwt_key" in out.apps[0]));
  console.log("  -> El envoltorio de backup total se redacta por `apps`.");
}

function testPassThroughValues() {
  for (const value of [null, undefined, "", 7, true]) {
    assert.equal(redactAppSecrets(value), value);
    assert.equal(redactAppSigningKey(value), value);
  }
  console.log("  -> Valores no objeto pasan sin tocar.");
}

async function main() {
  console.log("--- Starting app response redaction tests ---");
  testFullRowIsRedacted();
  testInputIsNotMutated();
  testArrayOfRows();
  testNestedRowsEnvelope();
  testNestedCollectionsAreNotTouched();
  testSequelizeLikeInstance();
  testBackupKeepsEverythingButSigningKey();
  testFullBackupEnvelope();
  testPassThroughValues();
  console.log("app_response_redaction_test: OK");
}

main();