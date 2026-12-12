/**
 * Cabeceras que NUNCA salen de la plataforma (módulo puro).
 *
 * Los handlers FETCH y SOAP reenvían cabeceras de la petición a un destino
 * configurado, que puede ser un tercero. Copiar el `request.headers` tal cual
 * entregaba a ese destino las credenciales del llamador: el `Authorization`
 * (JWT de sesión) y la `Cookie: OFAPI_TOKEN`. Con un token de sesión en manos
 * de otro servidor, la sesión queda comprometida.
 *
 * El handler SOAP ya tenía su lista; el FETCH no tenía ninguna. Esta es la lista
 * compartida, y es la unión de las dos razonadas:
 *
 *  - Credenciales: authorization, cookie, set-cookie, proxy-authorization,
 *    x-api-key y el token interno de aborto (`x-ofapi-abort-token`).
 *  - Hop-by-hop (RFC 7230 §6.1): dejan de tener sentido en el siguiente salto.
 *  - Cuerpo: las gestiona el cliente HTTP; sobreescribirlas corrompe el payload.
 *  - Enrutado: host, origin y x-forwarded-* deben resolverse contra el destino,
 *    no contra el llamador original.
 *
 * La traza distribuida (`ofapi-trace-id`) SÍ se propaga a propósito: es un
 * identificador de correlación, no una credencial.
 */

/** Cabeceras que no se reenvían nunca, en minúsculas. */
export const NEVER_FORWARDED_HEADERS = new Set([
  // Credenciales
  "authorization",
  "cookie",
  "set-cookie",
  "proxy-authorization",
  "proxy-authenticate",
  "x-api-key",
  "x-ofapi-abort-token",
  // Hop-by-hop
  "connection",
  "keep-alive",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  // Cuerpo
  "content-type",
  "content-length",
  "content-encoding",
  // Enrutado
  "host",
  "origin",
  "x-forwarded-for",
  "x-forwarded-host",
  "x-forwarded-proto",
  "x-real-ip",
  "forwarded",
]);

/** Prefijo de las pistas de seguridad del navegador: tampoco viajan. */
export const SEC_HEADER_PREFIX = "sec-";

/**
 * Normaliza y filtra las cabeceras a reenviar.
 *
 * - Las claves bajan a minúsculas: la comparación es en minúsculas, y una
 *   cabecera con mayúsculas se colaría si no.
 * - Los valores no se tocan.
 *
 * @param {Record<string, unknown>} headers
 * @returns {Record<string, unknown>} copia filtrada (no muta el original).
 */
export function sanitizeForwardedHeaders(headers) {
  const out = {};
  if (!headers || typeof headers !== "object") return out;

  for (const [key, value] of Object.entries(headers)) {
    if (value === undefined) continue;
    const lower = key.toLowerCase();
    if (NEVER_FORWARDED_HEADERS.has(lower) || lower.startsWith(SEC_HEADER_PREFIX)) {
      continue;
    }
    out[lower] = value;
  }
  return out;
}

/**
 * ¿Es una URL interna al propio servidor? Solo entonces se propaga el token de
 * aborto: es un token de la plataforma, y un tercero no tiene por qué verlo.
 *
 * @param {string} url
 * @param {{port?: string|number}} [context]
 */
export function isInternalDestination(url, context = {}) {
  try {
    const parsed = new URL(String(url));
    const port = parsed.port || (parsed.protocol === "https:" ? "443" : "80");
    const host = parsed.hostname;
    const loopback = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(host);

    const platformPort = String(context.port ?? "");
    return loopback && (platformPort === "" || platformPort === port);
  } catch (e) {
    return false;
  }
}

/** Hosts que apuntan a la red interna o a la propia máquina. */
const PRIVATE_HOSTS = [
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "[::1]",
];

/**
 * ¿El host apunta a un rango privado/link-local? Se usa solo cuando el operador
 * activa el bloqueo explícitamente (`FETCH_BLOCK_PRIVATE_DESTINATIONS=true`):
 * hay despliegues que apuntan sus endpoints a servicios internos a propósito y
 * bloquearlo por defecto los rompería.
 *
 * @param {string} hostname
 */
export function isPrivateHost(hostname) {
  const host = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
  if (PRIVATE_HOSTS.includes(host)) return true;

  // IPv4 privados/link-local
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (v4) {
    const [, a, b] = v4.map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 169 && b === 254) return true; // link-local
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  }

  return false;
}