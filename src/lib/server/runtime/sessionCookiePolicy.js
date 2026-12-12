/**
 * Política de la cookie de sesión (módulo puro).
 *
 * La cookie `OFAPI_TOKEN` llevaba el JWT de sesión, se emite con
 * `SameSite=Lax` y `Secure` **solo si la petición llegaba por HTTPS**. Dos
 * problemas: en un despliegue sin TLS la cookie viaja en claro, y `Lax` la manda
 * igual en navegaciones de nivel superior (un `GET` desde otro sitio), que es la
 * superficie que busca un CSRF.
 *
 * Decisiones:
 *  - `HttpOnly` siempre: el token no es accesible desde JavaScript.
 *  - `SameSite=Strict` por defecto. Configurable con `OFAPI_COOKIE_SAMESITE`
 *    (`strict` | `lax` | `none`) porque hay flujos de redirección que lo necesitan.
 *  - `Secure` activo por defecto. En desarrollo sin TLS se puede apagar con
 *    `OFAPI_COOKIE_SECURE=false`, y en ese caso se avisa por qué es una mala idea.
 *  - El nombre de la cookie es `OFAPI_TOKEN` y no se renombra por defecto a
 *    `__Host-OFAPI_TOKEN`: eso exige `Path=/` sin `Domain` y rompería a los
 *    clientes que ya guardan la cookie. Queda documentado como opción.
 */

const SAME_SITE_VALIDOS = new Set(["strict", "lax", "none"]);

function normalizeSameSite(raw) {
  const value = String(raw ?? "").trim().toLowerCase();
  return SAME_SITE_VALIDOS.has(value) ? value : "strict";
}

function toBool(raw, fallback) {
  const value = String(raw ?? "").trim().toLowerCase();
  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0") return false;
  return fallback;
}

/**
 * ¿Llegó la petición por HTTPS?
 *
 * Se acepta la cabecera `x-forwarded-proto` porque detrás de un proxy TLS es la
 * única forma de saberlo, pero **solo si la variable de entorno lo autoriza**
 * (`OFAPI_TRUST_PROXY`): sin ella, un cliente podría mandar la cabecera y
 * falsificar el esquema. Con `trustProxy` desactivado (el default) se decide por
 * el socket real.
 */
export function isTlsRequest(request) {
  const explicit = String(process.env.OFAPI_TRUST_PROXY ?? "").toLowerCase();
  const trustForwarded = explicit === "true" || explicit === "1";

  if (request?.protocol === "https") return true;

  if (trustForwarded) {
    const proto = request?.headers?.["x-forwarded-proto"];
    if (typeof proto === "string" && proto.includes("https")) return true;
  }

  if (request?.socket?.encrypted === true) return true;
  return false;
}

/**
 * Construye las opciones de `Set-Cookie` para la sesión.
 *
 * `Secure` va activo por defecto, también en HTTP: el flag solo lo interpreta el
 * navegador, así que forzarlo no rompe un cliente tipo `curl`, que es con lo que
 * se prueba el runtime. Quien desarrolle contra `http://localhost` y quiera que
 * el navegador guarde la cookie tiene que declararlo con
 * `OFAPI_COOKIE_SECURE=false`.
 *
 * @param {object} [request]
 * @param {{maxAge?: number}} [extra]
 * @param {object} [env]
 */
export function buildSessionCookieOptions(request = {}, extra = {}, env = process.env) {
  return {
    path: "/",
    httpOnly: true,
    secure: toBool(env.OFAPI_COOKIE_SECURE, true),
    sameSite: normalizeSameSite(env.OFAPI_COOKIE_SAMESITE),
    ...extra,
  };
}

/**
 * Mensaje para el arranque o los tests cuando `Secure` está apagado a
 * propósito: la cookie con el token de sesión viajaría en claro.
 */
export function cookieSecurityWarning(env = process.env) {
  const secure = toBool(env.OFAPI_COOKIE_SECURE, true);
  if (secure === false) {
    return "[security] Cookie OFAPI_TOKEN sin 'Secure': el token de sesión puede viajar en claro. Usa OFAPI_COOKIE_SECURE=true con TLS.";
  }
  return null;
}