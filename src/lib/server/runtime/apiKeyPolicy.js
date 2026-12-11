/**
 * Política de validez de tokens de API key (módulo puro, sin base de datos).
 *
 * El JWT de una API key solo demuestra que alguien con la `jwt_key` de la app firmó
 * `{apikey:{idapp, idclient}}`. Lo demás —que ese cliente exista, que esté activo,
 * que su key siga habilitada y dentro de su ventana de vigencia— son datos del
 * servidor, y aquí se decide qué combinación de ellos concede acceso.
 *
 * Se mantiene separado de `AuthService.checkApiKeyToken` (que es quien lee la base
 * de datos) para que las reglas se puedan probar sin BD y para que el fail-closed
 * sea explícito: cualquier dato ausente o dudoso devuelve `false`.
 */

/** Estados de ApiClient que pueden usar una API key (los mismos que acepta `loginApiClient`). */
import { isTokenVersionRevoked } from "./tokenVersionPolicy.js";

export const API_CLIENT_STATUS_OK = ["active", "initial"];

/** ¿Está `now` dentro de [startAt, endAt]? Un extremo ausente es abierto. */
export function isWithinWindow(startAt, endAt, now = new Date()) {
  if (startAt && new Date(startAt).getTime() > now.getTime()) return false;
  if (endAt && new Date(endAt).getTime() < now.getTime()) return false;
  return true;
}

/** Cliente utilizable: existe, con status admitido y dentro de su ventana. */
export function isApiClientUsable(client, now = new Date()) {
  if (!client) return false;
  if (!API_CLIENT_STATUS_OK.includes(String(client.status))) return false;
  return isWithinWindow(client.startAt, client.endAt, now);
}

/** Key utilizable: habilitada explícitamente y dentro de su ventana. */
export function isApiKeyUsable(key, now = new Date()) {
  if (!key) return false;
  if (key.enabled !== true) return false;
  return isWithinWindow(key.startAt, key.endAt, now);
}

/**
 * ¿Concede acceso este token de API key?
 *
 * @param {{idapp?: string, idclient?: string}} apikey contenido del JWT.
 * @param {string} endpointIdapp idapp de la app que sirve el endpoint.
 * @param {object|null} client fila de ApiClient del token (null si no existe).
 * @param {Array<object>} keys ApiKeys de ese par (idapp, idclient).
 * @param {Date} [now]
 */
export function isApiKeyTokenUsable(apikey, endpointIdapp, client, keys = [], now = new Date()) {
  // Sin cliente en el token no hay a quién autorizar: basta un idapp coincidente
  // para que el chequeo viejo dejara pasar un token fabricado.
  if (!apikey || !apikey.idapp || !apikey.idclient) return false;

  // Comparación estricta de strings: antes era `==`, que con dos undefined daba true.
  if (String(apikey.idapp) !== String(endpointIdapp)) return false;

  // Revocación por versión: un cliente suspendido, borrado o con la contraseña
  // cambiada invalida los tokens emitidos antes. La fila ya se lee, así que no
  // cuesta ninguna consulta extra.
  if (isTokenVersionRevoked(client?.token_version, apikey.token_version)) {
    return false;
  }

  if (!isApiClientUsable(client, now)) return false;

  // El token no lleva `idkey`, así que se acepta si ALGUNA key del par está
  // habilitada y vigente. Deshabilitar la que corresponde basta para cortarla
  // cuando es la única.
  return (keys || []).some((key) => isApiKeyUsable(key, now));
}