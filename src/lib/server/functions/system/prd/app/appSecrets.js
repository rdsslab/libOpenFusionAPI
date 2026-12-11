/**
 * Redacción de secretos en las respuestas de aplicaciones.
 *
 * La fila de una aplicación (`ofapi_application`) mezcla datos de inventario
 * (`app`, `description`, `enabled`) con secretos por instalación:
 *
 *  - `jwt_key`: la clave que firma los tokens de API key de esa app. Cualquiera
 *    que la lea puede forjar un token de API key (`{apikey:{idapp,idclient}}`)
 *    y entrar como la app. Se genera por instalación (`src/lib/db/appJwtKey.js`)
 *    y no tiene motivo para cruzar la API.
 *  - `vars` / `params`: blobs legacy. Las AppVars reales viven en la tabla
 *    `ofapi_appvars` y se publican por `app_vars_catalog`, donde se pueden
 *    autorizar y auditar aparte; estos blobs duplican (o contienen) secretos
 *    de conexión sin control de acceso propio.
 *
 * Los consumidores internos (validación de tokens, restores, backups) leen la
 * fila desde la capa de base de datos, no desde aquí, así que redactar en el
 * borde de los endpoints no rompe el runtime.
 */

/** Campos de la fila de aplicación que nunca deben viajar al cliente. */
export const APP_SECRET_FIELDS = ["jwt_key", "vars", "params"];

/** Solo la clave de firma, para las respuestas que sí son un backup completo. */
export const APP_SIGNING_KEY_FIELDS = ["jwt_key"];

/**
 * Normaliza un valor a objeto plano. Las respuestas de la capa de base de datos
 * suelen llegar como instancias de Sequelize: copiarlas con spread conserva
 * `dataValues`, pero es más legible pasarlas por `toJSON()` antes de filtrar.
 */
function toPlain(source) {
  if (source && typeof source.toJSON === "function") {
    return source.toJSON();
  }
  return source;
}

function redactFields(source, fields) {
  const plain = toPlain(source);

  if (!plain || typeof plain !== "object" || Array.isArray(plain)) {
    return plain;
  }

  const out = { ...plain };
  for (const field of fields) {
    delete out[field];
  }
  return out;
}

/**
 * Redacta una aplicación, una lista de aplicaciones o un envoltorio con
 * `rows` (respuestas paginadas). Los objetos anidados (`endpoints`, `vrs`,
 * `bots`, `keys`) se mantienen intactos: la redacción es de la fila de aplicación.
 */
export function redactAppSecrets(value) {
  if (Array.isArray(value)) {
    return value.map((item) => redactAppSecrets(item));
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  const redacted = redactFields(value, APP_SECRET_FIELDS);

  if (Array.isArray(redacted.rows)) {
    redacted.rows = redacted.rows.map((row) => redactAppSecrets(row));
  }

  return redacted;
}

/**
 * Igual que `redactAppSecrets` pero solo quita la `jwt_key`: para los backups
 * completos, que deben conservar el resto de la fila tal cual.
 */
export function redactAppSigningKey(value) {
  if (Array.isArray(value)) {
    return value.map((item) => redactAppSigningKey(item));
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  const redacted = redactFields(value, APP_SIGNING_KEY_FIELDS);

  if (Array.isArray(redacted.rows)) {
    redacted.rows = redacted.rows.map((row) => redactAppSigningKey(row));
  }
  if (Array.isArray(redacted.apps)) {
    redacted.apps = redacted.apps.map((row) => redactAppSigningKey(row));
  }

  return redacted;
}