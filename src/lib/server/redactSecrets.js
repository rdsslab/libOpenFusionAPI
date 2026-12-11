/**
 * Redacción de secretos antes de persistirlos.
 *
 * Fuente única de verdad de los nombres de clave sensibles. La usa
 * `auditService.sanitizeForAudit` (auditoría) y `EndpointLogger` (logs): antes
 * cada uno tenía su lista, y el logger no tenía ninguna, así que un login
 * fallido guardaba la contraseña en claro y el nivel 3 guardaba `Authorization`
 * y `Cookie` completas en `ofapi_log`, legibles con `logs:read`.
 *
 * La redacción es estructural (por nombre de clave), no heurística: no intenta
 * adivinar si un valor parece un secreto. Los valores quedan como "[REDACTED]":
 * quien lee el log necesita saber QUE campo era secreto para depurar, no cuál
 * era el valor.
 */

/** Claves cuyo valor se redacta siempre, en cualquier profundidad. */
export const SENSITIVE_KEYS = new Set([
  "password",
  "contrasena",
  "pass",
  "password_hash",
  "passwordhash",
  "token",
  "refresh_token",
  "refreshtoken",
  "access_token",
  "accesstoken",
  "secret",
  "client_secret",
  "clientsecret",
  "api_key",
  "apikey",
  "apikey_hash",
  "apikeyhash",
  "authorization",
  "auth",
  "x-api-key",
  "set-cookie",
  "private_key",
  "privatekey",
  // De aplicación: la clave que firma los tokens de API key de una app. Ver
  // src/lib/db/appJwtKey.js.
  "jwt_key",
  "jwtkey",
]);

/**
 * Las de arriba más las que solo aparecen en una petición HTTP: cookies de
 * sesión, cabeceras de proxy y el token interno de aborto. Con cualquiera de
 * ellas en un log basta para suplantar a otro usuario.
 */
export const LOG_SENSITIVE_KEYS = new Set([
  ...SENSITIVE_KEYS,
  "cookie",
  "proxy-authorization",
  "ofapi_token",
  "ofapi-token",
  "x-ofapi-abort-token",
]);

/** Marcador que sustituye al valor. */
export const REDACTED = "[REDACTED]";

/** Profundidad máxima de recorrido antes de dejar de bajar. */
export const MAX_REDACT_DEPTH = 12;

/**
 * Redacta una copia de `value` (no muta el original).
 *
 * Reglas:
 *  - Clave cuyo nombre (en minúsculas) está en `keys` => REDACTED.
 *  - Arrays: se redacta elemento a elemento.
 *  - Objetos planos: se recorren sus claves.
 *  - El resto (primitivos, Buffer, fechas, streams, instancias de clase) pasa
 *    sin tocar: recorrer un Buffer por sus claves lo rompería.
 *
 * @param {any} value
 * @param {{keys?: Set<string>, maxDepth?: number}} [options]
 * @returns {any}
 */
export function redactSecrets(value, options = {}) {
  const keys = options.keys || SENSITIVE_KEYS;
  const maxDepth = Number.isFinite(options.maxDepth) ? options.maxDepth : MAX_REDACT_DEPTH;
  return walk(value, keys, maxDepth, 0);
}

function walk(value, keys, maxDepth, depth) {
  if (value === null || value === undefined) return value;
  if (typeof value !== "object") return value;

  if (depth > maxDepth) return "[DEPTH_LIMIT]";

  if (Array.isArray(value)) {
    return value.map((item) => walk(item, keys, maxDepth, depth + 1));
  }

  // Solo objetos planos. Buffer, Date, streams e instancias de clase pasan
  // intactos (y `truncateData` después ya los acota por tamaño).
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    return value;
  }

  const out = {};
  for (const [key, val] of Object.entries(value)) {
    if (keys.has(key.toLowerCase())) {
      out[key] = REDACTED;
    } else {
      out[key] = walk(val, keys, maxDepth, depth + 1);
    }
  }
  return out;
}