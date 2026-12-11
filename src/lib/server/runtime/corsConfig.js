/**
 * Política CORS de despliegue (módulo puro).
 *
 * El valor por defecto reflejaba cualquier `Origin` y además con
 * `credentials: true`: cualquier podía hacer peticiones autenticadas con las
 * credenciales del navegador de la víctima y leer la respuesta. Eso se invierte:
 *
 *  - **Por defecto se deniega.** Sin allowlist no se emite
 *    `Access-Control-Allow-Origin`, y las cookies no se comparten.
 *  - `CORS_ALLOWED_ORIGINS` (separada por comas) declara la allowlist; con lista
 *    explícita, `credentials` se permite (es el caso normal de una consola GUI).
 *  - `CORS_REFLECT_ANY_ORIGIN=true` es el escape hatch para despliegues que
 *    dependían del comportamiento anterior. Queda registrado como inseguro en el
 *    arranque.
 *
 * `corsAllowsRequest` es la que consume el hook `onSend` para decidir si refleja
 * el origen: reflejar porque "la config es una función" habría reventado la
 * allowlist, porque el hook corre en cada respuesta aunque el plugin haya
 * rechazado el preflight.
 */

/** ¿Reflejar cualquier origen? Escape hatch explícito, por defecto NO. */
export function isReflectAnyOrigin(env = process.env) {
  if (String(env.CORS_REFLECT_ANY_ORIGIN ?? "").toLowerCase() === "true") {
    return true;
  }
  // Compatibilidad: los despliegues que apagaban el deny con
  // CORS_DEFAULT_DENY=false estaban pidiendo reflejar.
  return (
    Object.prototype.hasOwnProperty.call(env, "CORS_DEFAULT_DENY") &&
    String(env.CORS_DEFAULT_DENY).toLowerCase() === "false"
  );
}

/**
 * Parhea la allowlist: acepta lista separada por comas y también `*`.
 * @returns {string[]}
 */
export function parseCorsOrigins(raw) {
  if (typeof raw !== "string") return [];
  return raw
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

/**
 * Construye la configuración que se pasa a `@fastify/cors`.
 *
 * @param {object} [env]
 * @returns {{origin: boolean|Function, credentials: boolean, allowedOrigins: string[], reflectAny: boolean}}
 */
export function buildCorsConfig(env = process.env) {
  const allowedOrigins = parseCorsOrigins(env.CORS_ALLOWED_ORIGINS);
  const reflectAny = isReflectAnyOrigin(env);

  if (reflectAny && allowedOrigins.length === 0) {
    return {
      origin: true,
      credentials: true,
      allowedOrigins,
      reflectAny: true,
    };
  }

  if (allowedOrigins.length === 0) {
    // Deny por defecto: sin ACAO el navegador bloquea la respuesta.
    return {
      origin: false,
      credentials: false,
      allowedOrigins,
      reflectAny: false,
    };
  }

  const credentials =
    String(env.CORS_ALLOW_CREDENTIALS ?? "true").toLowerCase() !== "false";

  return {
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) {
        cb(null, origin || false);
        return;
      }
      cb(null, false);
    },
    credentials,
    allowedOrigins,
    reflectAny: false,
  };
}

/**
 * ¿Se puede reflejar este origen en la respuesta?
 *
 * @param {{allowedOrigins?: string[], reflectAny?: boolean, origin?: unknown}} config
 * @param {string|undefined} origin
 */
export function corsAllowsRequest(config, origin) {
  if (!origin || !config) return false;
  if (config.reflectAny === true) return true;
  return Array.isArray(config.allowedOrigins) && config.allowedOrigins.includes(origin);
}