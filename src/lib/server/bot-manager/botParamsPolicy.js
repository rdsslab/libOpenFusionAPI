/**
 * @file botParamsPolicy.js
 * @description Política del campo `params` de los bots (`ofapi_bot.params`):
 * parametrización NO sensible, escrita de forma segura desde la capa HTTP
 * (parche parcial de `fnUpsertBot`) y desde el sandbox del propio bot
 * (`ofapi.botParams.update()`, ver botParamsSandbox.js).
 *
 * Los secretos (tokens, API keys, contraseñas) viven en `ofapi_bot.token` o en
 * las AppVars de la aplicación, NUNCA en `params`: esa columna se inyecta en el
 * sandbox del worker y puede ser leída por el código del bot y por cualquiera
 * con `bots:read`. Este módulo es puro (sin BD ni servidor): lo consumen la
 * función de sistema, el helper del sandbox y las pruebas
 * (`dev/test/bot_params_policy_test.js`).
 */

import { SENSITIVE_KEYS } from "../redactSecrets.js";

/**
 * Tope del tamaño serializado de `params` (character units ≈ bytes para ASCII;
 * se mide con `Buffer.byteLength`). Es configuración del bot, no almacenamiento
 * de datos: 64 KB sobran con margen.
 */
export const MAX_BOT_PARAMS_BYTES = 64 * 1024;

/** Profundidad máxima de anidación aceptada en `params`. */
export const MAX_BOT_PARAMS_DEPTH = 16;

/**
 * Sufijos (sobre la clave en minúsculas) que marcan una clave como sensible
 * además de la lista de coincidencia exacta (`SENSITIVE_KEYS`, fuente única de
 * verdad compartida con la auditoría y el logger). Cubren los nombres compuestos
 * que la lista exacta no alcanza: `TELEGRAM_TOKEN`, `OPENAI_API_KEY`,
 * `WEBHOOK_SECRET`, `DB_PASSWORD`, …
 */
const SENSITIVE_KEY_SUFFIXES = Object.freeze(["_token", "_key", "_secret", "_password"]);

/** Máximo de rutas problemáticas devueltas en un error (para no volcar todo). */
const MAX_REPORTED_PATHS = 5;

/**
 * True cuando la clave parece sensible: coincidencia exacta (case-insensitive)
 * con `SENSITIVE_KEYS` o sufijo de secreto (`_TOKEN`, `_KEY`, `_SECRET`,
 * `_PASSWORD`).
 *
 * @param {string} key
 * @returns {boolean}
 */
export const isSensitiveParamsKey = (key) => {
  if (typeof key !== "string" || key.length === 0) return false;
  const lower = key.toLowerCase();
  if (SENSITIVE_KEYS.has(lower)) return true;
  return SENSITIVE_KEY_SUFFIXES.some((suffix) => lower.endsWith(suffix));
};

/**
 * Objeto "plano" en el sentido laxo que requiere el sandbox: no null, no array.
 * Deliberadamente NO se compara el prototipo con `Object.prototype`: los
 * objetos que crea el código del bot viven en otro realm (el contexto `vm` del
 * worker) y su prototipo es el del contexto, no el del host.
 *
 * @param {any} value
 * @returns {boolean}
 */
const isPlainishObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const describeValue = (value) => {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
};

/**
 * Rutas de valores que `JSON.stringify` no representa fielmente: funciones,
 * símbolos, BigInt, NaN/Infinity, `undefined` (la clave desaparece en silencio)
 * y referencias circulares. Se devuelven hasta `MAX_REPORTED_PATHS` rutas con
 * su motivo.
 *
 * @param {any} value
 * @param {{maxDepth?: number}} [options]
 * @returns {string[]}
 */
export const findNonJsonSafePaths = (value, options = {}) => {
  const maxDepth = Number.isFinite(options.maxDepth) ? options.maxDepth : MAX_BOT_PARAMS_DEPTH;
  const paths = [];
  // Detecta ciclos a lo largo de la rama actual (no del recorrido entero): un
  // nodo reaparecido en otra rama distinta de un DAG no es un ciclo.
  const active = new Set();

  const walk = (node, path, depth) => {
    if (paths.length >= MAX_REPORTED_PATHS) return;

    const type = typeof node;
    if (node === null || type === "string" || type === "boolean") return;
    if (type === "number") {
      if (!Number.isFinite(node)) paths.push(`${path}: non-finite number (JSON would turn it into null)`);
      return;
    }
    if (type === "undefined") {
      paths.push(`${path}: undefined (JSON would drop the key)`);
      return;
    }
    if (type === "function" || type === "symbol" || type === "bigint") {
      paths.push(`${path}: ${type} is not JSON-safe`);
      return;
    }

    // object o array
    if (depth > maxDepth) {
      paths.push(`${path}: nesting exceeds the maximum depth (${maxDepth})`);
      return;
    }
    if (active.has(node)) {
      paths.push(`${path}: circular reference`);
      return;
    }
    active.add(node);
    if (Array.isArray(node)) {
      node.forEach((item, index) => walk(item, `${path}[${index}]`, depth + 1));
    } else {
      for (const [key, child] of Object.entries(node)) {
        walk(child, path ? `${path}.${key}` : key, depth + 1);
      }
    }
    active.delete(node);
  };

  walk(value, "params", 0);
  return paths;
};

/**
 * Rutas de claves sensibles dentro de `value` (recursiva: un secreto no puede
 * esconderse en un objeto anidado). Hasta `MAX_REPORTED_PATHS` rutas.
 *
 * @param {any} value
 * @param {{maxDepth?: number}} [options]
 * @returns {string[]}
 */
export const findSensitiveParamsKeys = (value, options = {}) => {
  const maxDepth = Number.isFinite(options.maxDepth) ? options.maxDepth : MAX_BOT_PARAMS_DEPTH;
  const hits = [];

  const walk = (node, path, depth) => {
    if (hits.length >= MAX_REPORTED_PATHS) return;
    if (node === null || typeof node !== "object") return;
    if (depth > maxDepth) return;

    if (Array.isArray(node)) {
      node.forEach((item, index) => walk(item, `${path}[${index}]`, depth + 1));
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      const childPath = path ? `${path}.${key}` : key;
      if (isSensitiveParamsKey(key)) hits.push(childPath);
      walk(child, childPath, depth + 1);
    }
  };

  walk(value, "params", 0);
  return hits;
};

/**
 * Igualdad estructural entre dos valores JSON. Los objetos se comparan SIN
 * depender del orden de las claves (reordenar claves no cambia el contenido);
 * los arrays sí dependen del orden.
 *
 * @param {any} a
 * @param {any} b
 * @returns {boolean}
 */
export const deepEqual = (a, b) => {
  if (a === b) return true;
  // NaN no es === consigo mismo, pero dos params con NaN son "iguales" para
  // estos efectos (aunque la política ya los rechaza antes de comparar).
  if (typeof a === "number" && typeof b === "number" && Number.isNaN(a) && Number.isNaN(b)) {
    return true;
  }
  if (a === null || b === null) return false;
  if (typeof a !== "object" || typeof b !== "object") return false;

  const aIsArray = Array.isArray(a);
  if (aIsArray !== Array.isArray(b)) return false;

  if (aIsArray) {
    if (a.length !== b.length) return false;
    return a.every((item, index) => deepEqual(item, b[index]));
  }

  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(b, key) && deepEqual(a[key], b[key])
  );
};

/**
 * Valida un objeto `params` completo: objeto JSON seguro, sin claves sensibles
 * y dentro del tope de tamaño.
 *
 * @param {any} value
 * @returns {{ok: true, value: any} | {ok: false, error: string}}
 */
export const validateBotParams = (value) => {
  if (!isPlainishObject(value)) {
    return {
      ok: false,
      error: `params must be a JSON object (got ${describeValue(value)})`,
    };
  }

  const unsafePaths = findNonJsonSafePaths(value);
  if (unsafePaths.length > 0) {
    return {
      ok: false,
      error: `params must be JSON-serializable; first problems: ${unsafePaths.join("; ")}`,
    };
  }

  const sensitive = findSensitiveParamsKeys(value);
  if (sensitive.length > 0) {
    return {
      ok: false,
      error:
        `params must hold non-sensitive configuration only; sensitive keys found: ` +
        `${sensitive.join(", ")}. Store secrets in the bot token or in application ` +
        `variables (AppVars), never in params.`,
    };
  }

  let serialized;
  try {
    serialized = JSON.stringify(value);
  } catch (error) {
    return { ok: false, error: `params could not be serialized: ${error?.message || error}` };
  }
  const size = Buffer.byteLength(serialized, "utf8");
  if (size > MAX_BOT_PARAMS_BYTES) {
    return {
      ok: false,
      error: `params serialized size (${size} bytes) exceeds the limit of ${MAX_BOT_PARAMS_BYTES} bytes`,
    };
  }

  return { ok: true, value };
};

/**
 * Fusiona `patch` sobre los `params` actuales (merge SUPERFICIAL: cada clave del
 * patch reemplaza completa a la del mismo nombre; los objetos anidados no se
 * fusionan clave a clave). Los `params` actuales que no sean un objeto se
 * tratan como `{}`.
 *
 * @param {any} current
 * @param {Object} patch
 * @returns {Object}
 */
export const mergeBotParams = (current, patch) => ({
  ...(isPlainishObject(current) ? current : {}),
  ...patch,
});