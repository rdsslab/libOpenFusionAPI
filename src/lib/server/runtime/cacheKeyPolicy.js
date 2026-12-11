/**
 * Política de la clave de caché de respuestas (módulo puro).
 *
 * La clave era `hash({body, query, url_key})`: **ignoraba quién llamaba y el
 * método HTTP**. Dos consecuencias, ambas graves:
 *
 *  1. Dos usuarios (o un usuario y un anónimo) con el mismo cuerpo compartían
 *     entrada de caché: el segundo recibía la respuesta del primero sin ejecutar
 *     nada. Con `logs:read`/`apps:read` de por medio eso es una fuga directa.
 *  2. Un `POST` cacheado (p. ej. `POST /mcp/server`, que ejecuta herramientas de
 *     escritura) devolvía el resultado cacheado **sin ejecutar la operación**.
 *
 * Aquí se decide qué entra en la clave y qué métodos se cachean. La identidad se
 * calcula en el hook `onRequest`, que corre ANTES de la autenticación, así que se
 * deriva de las credenciales presentes en la petición (cabecera `Authorization` o
 * cookie `OFAPI_TOKEN`) y no de `request.openfusionapi.user`, que aún no existe:
 * eso mantiene la clave estable independientemente del orden de los hooks.
 *
 * No se cachean métodos no idempotentes: una respuesta cacheada de un `POST` no
 * distingue una lectura de una escritura, así que la escritura simplemente no
 * ocurriría la segunda vez.
 */

import { createHash } from "node:crypto";

/** Métodos que se pueden cachear. QUERY es el verbo personalizado de Fastify, de solo lectura. */
export const IDEMPOTENT_METHODS = Object.freeze(["GET", "HEAD", "OPTIONS", "QUERY"]);

/**
 * @param {string|undefined} method
 * @returns {boolean} true => se puede cachear la respuesta.
 */
export function isCacheableMethod(method) {
  return IDEMPOTENT_METHODS.includes(String(method || "").toUpperCase());
}

/**
 * Identidad del llamador para la clave de caché.
 *
 * Es un hash, no la credencial: la clave viaja en memoria y se registra en las
 * métricas, y una credencial en claro no debería acabar ahí. Un llamador sin
 * credenciales es `anonymous`, que es un grupo propio: sin esto, la primera
 * petición anónima se compartiría con la primera autenticada.
 *
 * @param {{headers?: object, cookies?: object}} request
 * @returns {string}
 */
export function requestIdentity(request) {
  const headers = request?.headers || {};
  const authorization = headers.authorization || headers.Authorization;
  if (typeof authorization === "string" && authorization.trim() !== "") {
    return `auth:${sha(authorization.trim())}`;
  }

  const cookieHeader = headers.cookie || headers.Cookie;
  if (typeof cookieHeader === "string" && cookieHeader.trim() !== "") {
    //La cookie entera, no solo OFAPI_TOKEN: cambia el resto de cookies, cambia la identidad.
    return `cookie:${sha(cookieHeader.trim())}`;
  }

  const cookie = request?.cookies?.OFAPI_TOKEN || headers["ofapi-token"];
  if (typeof cookie === "string" && cookie.trim() !== "") {
    return `cookie:${sha(cookie.trim())}`;
  }

  return "anonymous";
}

function sha(value) {
  return createHash("sha256").update(String(value)).digest("hex").slice(0, 32);
}

/**
 * Entrada que se pasa a `object-hash` para construir la clave.
 *
 * @param {{method?: string, body?: unknown, query?: unknown, headers?: object, cookies?: object}} request
 * @param {string} endpoint_key
 */
export function buildCacheKeyInput(request, endpoint_key) {
  return {
    method: String(request?.method || "GET").toUpperCase(),
    identity: requestIdentity(request),
    body: request?.body ?? null,
    query: request?.query ?? null,
    url_key: endpoint_key,
  };
}