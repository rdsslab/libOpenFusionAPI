/**
 * Contraseña de las cuentas sembradas por defecto (usuarios y api clients).
 *
 * Las claves ya NO van literales en el código: con `admin/Adm1n@0penFusion!` o
 * `apiuser/apiuser` en el repositorio, un despliegue recién instalado quedaba
 * accesible para cualquiera que lo hubiera leído. Ahora:
 *
 *  - `OFAPI_ADMIN_PASSWORD` definida => se usa esa (desarrollo y CI, que
 *    necesitan credenciales conocidas). El operador la eligió: no se fuerza el
 *    cambio en el primer login.
 *  - Si no, se genera una aleatoria por cuenta, se imprime UNA sola vez al
 *    crearla y queda marcada para cambio obligatorio.
 */

import { CreateRandomPassword } from "../server/auth.js";

/**
 * @returns {{password: string, explicit: boolean}} `explicit` indica que la clave
 * vino de la variable de entorno (operador), no generada al azar.
 */
export const resolveSeedPassword = () => {
  const fromEnv = process.env.OFAPI_ADMIN_PASSWORD;
  if (typeof fromEnv === "string" && fromEnv.trim() !== "") {
    return { password: fromEnv.trim(), explicit: true };
  }
  return { ...CreateRandomPassword(), explicit: false };
};

/**
 * Aviso único con la clave generada. Es la única forma de entrar a un servidor
 * recién instalado, así que se imprime a propósito; a partir de aquí el camino
 * es cambiarla (`POST /user/changepassword`).
 */
export const logSeedPassword = (kind, username, seed) => {
  if (seed.explicit) return;
  console.warn(
    `[${new Date().toISOString()}] [security] Seed: ${kind} '${username}' creado con contraseña aleatoria ` +
      `(se muestra UNA sola vez): ${seed.password} — cámbiala desde POST /user/changepassword. ` +
      `Para fijar una propia usa OFAPI_ADMIN_PASSWORD.`
  );
};