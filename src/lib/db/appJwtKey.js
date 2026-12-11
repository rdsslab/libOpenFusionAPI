import { randomUUID } from "node:crypto";

/**
 * Claves `jwt_key` que viajaron hardcodeadas en los seeds de `system` y `demo`
 * hasta la version 15.0.0. Son publicas (estan en el historial del repositorio),
 * asi que cualquier instalacion que aun las conserve puede tener tokens de API
 * forjados. Se detectan y se rotan en el primer arranque tras el fix.
 *
 * No se eliminan de esta lista aunque ya no se usen: siguen siendo el unico
 * dato que permite reconocer una instalacion heredada.
 */
export const COMPROMISED_APP_JWT_KEYS = new Set([
  "a6c042e9-5516-484f-a502-051fa8906331", // system
  "f30ce432-7b32-4267-8af3-3dfd7c0f7ed6", // demo
]);

/**
 * Decide la `jwt_key` que debe tener una aplicacion al restaurarse.
 *
 * Reglas:
 *  - Si ya existe una clave local que no esta comprometida, se conserva. Esto
 *    permite rotarla a mano desde la GUI sin que el siguiente arranque la pise.
 *  - Si no existe, o es una de las claves filtradas del seed, se genera una
 *    nueva con `randomUUID()`.
 *
 * @param {unknown} previousKey valor de `jwt_key` de la fila existente, si la hay.
 * @returns {{ key: string, rotated: boolean }} clave a usar y si hubo rotacion.
 */
export function resolveAppJwtKey(previousKey) {
  const current = typeof previousKey === "string" ? previousKey.trim() : "";

  if (current.length > 0 && !COMPROMISED_APP_JWT_KEYS.has(current)) {
    return { key: current, rotated: false };
  }

  return { key: randomUUID(), rotated: true };
}
