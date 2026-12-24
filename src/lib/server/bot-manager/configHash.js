/**
 * Hash de configuración de los workers de bots (ver manager.js).
 *
 * El hash decide cuándo un bot en ejecución debe reiniciarse. Solo deben afectar al
 * hash las entradas que cambian el comportamiento del bot: el `token` resuelto, el
 * `code`, las variables de aplicación con las que el código realmente corre y los
 * `params` del bot (`ofapi_bot.params`), que el ciclo de vida inyecta en el sandbox
 * junto a las AppVars. `params` es una entrada EXPLÍCITA del hash: el contrato
 * "cambiar la parametrización reinicia el worker" no debe depender de que alguien
 * recuerde fusionarla en `app_env_vars`.
 *
 * Las AppVars de cursor/dedup son estado en ejecución, NO configuración:
 * `$_VAR_ADMIN_ALERT_CURSOR`, `$_VAR_GROUP_APP_CURSORS`,
 * `$_VAR_GROUP_APP_CHANGES_CURSOR`, … Las escriben las tareas de intervalo internas en
 * cada escaneo. Antes, un bump de valor en cualquiera de ellas cambiaba el hash en cada
 * ciclo de 10 s y reiniciaba el bot con `drop_pending_updates: true`, descartando en
 * silencio mensajes de los usuarios (p. ej. un `/start` enviado justo en esa ventana)
 * y arrastrando a los bots con su reintento de arranque cada pocos minutos.
 *
 * La serialización es determinista en PROFUNDIDAD (`canonicalize` ordena las claves
 * de todos los objetos anidados): si solo se ordenaran las del primer nivel,
 * reordenar claves internas (p. ej. dentro de un objeto que el bot persiste en
 * `params`) cambiaría el hash y produciría reinicios espurios.
 */

import crypto from "node:crypto";

/** Sufijos que identifican las variables de cursor/estado interno (deduplicación). */
const RUNTIME_STATE_VAR_SUFFIXES = ["_CURSOR", "_CURSORS"];

/**
 * True cuando el nombre de la AppVar corresponde a un cursor de estado interno que se
 * actualiza fuera de banda y no forma parte de la configuración del bot.
 *
 * @param {string} name
 * @returns {boolean}
 */
export const isRuntimeStateVar = (name) => {
  if (typeof name !== "string" || name.length === 0) return false;
  const upper = name.toUpperCase();
  return RUNTIME_STATE_VAR_SUFFIXES.some((suffix) => upper.endsWith(suffix));
};

/**
 * Copia el objeto de variables quitando las de estado en el primer nivel, y también
 * dentro del objeto agrupado `$_APP_VARS_` que expone el sandbox.
 *
 * @param {Object} obj
 * @returns {Object}
 */
const stripRuntimeStateVars = (obj) => {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return {};
  const out = {};
  // Claves ordenadas: la fila de vars puede llegar de la BBDD sin orden garantizado y el
  // hash debe ser idéntico aunque el orden de iteración cambie entre ciclos.
  const keys = Object.keys(obj).sort();
  for (const key of keys) {
    const value = obj[key];
    if (key === "$_APP_VARS_" && value && typeof value === "object" && !Array.isArray(value)) {
      out[key] = stripRuntimeStateVars(value);
      continue;
    }
    if (isRuntimeStateVar(key)) continue;
    out[key] = value;
  }
  return out;
};

/**
 * Copia `value` con las claves de TODOS los objetos ordenadas (recursivamente).
 * Los arrays conservan su orden (es significativo). Los primitivos y los objetos
 * no planos (fechas, buffers, …) pasan tal cual: el hash los serializa como los
 * serialice `JSON.stringify`.
 *
 * @param {any} value
 * @returns {any}
 */
const canonicalize = (value) => {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(canonicalize);
  const out = {};
  for (const key of Object.keys(value).sort()) {
    out[key] = canonicalize(value[key]);
  }
  return out;
};

/**
 * Calcula el hash de configuración de un bot. Cada variable de estado que cambie su
 * valor no altera el hash; un cambio de `token`, `code`, de una AppVar de configuración
 * o de un `params` sí lo hace y provoca el reinicio del worker.
 *
 * `params` llega explícito (el ciclo de vida lo pasa además fusionado en
 * `app_env_vars` para inyectarlo en el sandbox; duplicarlo aquí es inofensivo y
 * hace que el contrato no dependa del merge). Las claves con sufijo de
 * estado/cursor se excluyen también de `params`, coherente con las AppVars.
 *
 * @param {{token: string, code: string, app_env_vars: Object, params?: Object}} input
 * @returns {string}
 */
export const buildBotConfigHash = ({ token, code, app_env_vars, params }) => {
  const config = JSON.stringify({
    token,
    code,
    app_env_vars: canonicalize(stripRuntimeStateVars(app_env_vars || {})),
    params: canonicalize(stripRuntimeStateVars(params || {})),
  });
  return crypto.createHash("sha256").update(config).digest("hex");
};