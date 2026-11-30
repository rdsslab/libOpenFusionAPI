/**
 * Normaliza un flag booleano que puede llegar como booleano real (body JSON) o
 * como string (query string).
 *
 * Por query string llega siempre como texto: `"false"` es truthy, asi que
 * comparar `flag !== false` deja el modo completo inalcanzable. Solo `true` y
 * `"true"` activan el flag; cualquier otro valor, incluido `"false"`, lo
 * desactiva. Es el mismo criterio que ya usa `/logs`.
 *
 * @param {unknown} raw
 * @returns {boolean}
 */
export function parseBooleanFlag(raw) {
  return raw === true || raw === "true";
}
