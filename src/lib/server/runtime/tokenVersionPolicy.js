/**
 * Política de versión de tokens (módulo puro, sin base de datos).
 *
 * Un JWT de sesión es intocable mientras su firma sea válida: no hay tabla de
 * revocados y no se quiere una (ni una consulta extra por petición). Lo que sí
 * hay es un campo `token_version` en la fila del usuario y en la del api client
 * —las dos filas que el camino de autorización YA lee—, y el claim viaja dentro
 * del propio token.
 *
 * Regla: **la fila manda**. Si la versión de la fila es mayor que la que trae el
 * token, el token se emitió antes de una revocación (logout, cambio de
 * contraseña, reset, baja del cliente) y queda fuera.
 *
 * La regla deliberada que evita un bloqueo masivo: un token SIN el claim se
 * trata como versión 0. Nunca se rechaza por "claim ausente o raro", solo por
 * "versión inferior a la de la fila". Un bug de formato no puede dejar a todo el
 * mundo fuera; en cambio un bump sí expulsa a quien toque.
 */

/** Versión que se asume a un token que no lleva el claim (emitido antes del fix). */
export const TOKEN_VERSION_DEFAULT = 0;

/**
 * ¿Está este token revocado?
 *
 * @param {unknown} rowVersion valor de `token_version` en la fila (usuario o api client).
 * @param {unknown} claimVersion valor del claim dentro del JWT.
 * @returns {boolean} true => rechazar.
 */
export function isTokenVersionRevoked(rowVersion, claimVersion) {
  const row = normalizeVersion(rowVersion);
  const claim = normalizeVersion(claimVersion);
  return row > claim;
}

/** Convierte a entero seguro; lo no parseable cuenta como la versión por defecto. */
export function normalizeVersion(value) {
  if (value === null || value === undefined || value === "") return TOKEN_VERSION_DEFAULT;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return TOKEN_VERSION_DEFAULT;
  return Math.floor(n);
}

/** Siguiente versión al revocar (un bump expulsa todo lo emitido antes). */
export function nextTokenVersion(value) {
  return normalizeVersion(value) + 1;
}