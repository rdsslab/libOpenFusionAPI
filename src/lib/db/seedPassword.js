/**
 * Contraseña y cuentas sembradas por defecto (usuarios y api clients).
 *
 * Las claves ya NO van literales en el código: con `admin/Adm1n@0penFusion!` o
 * `apiuser/apiuser` en el repositorio, un despliegue recién instalado quedaba
 * accesible para cualquiera que lo hubiera leído. Ahora:
 *
 *  - `OFAPI_ADMIN_PASSWORD` definida => se usa esa (desarrollo y CI, que
 *    necesitan credenciales conocidas; también el aprovisionamiento automatizado,
 *    que es quien conoce la clave y se la entrega al cliente por su canal).
 *  - Si no, se genera una aleatoria por cuenta, se imprime UNA sola vez al
 *    crearla y queda marcada para cambio obligatorio.
 *
 * Aprovisionamiento como servicio: con `OFAPI_ADMIN_USER`, `OFAPI_ADMIN_EMAIL`,
 * `OFAPI_SEED_ACCOUNTS=admin` y `OFAPI_FORCE_PASSWORD_CHANGE=true` el
 * provisionador deja el servidor con UNA sola cuenta, nombrada y con el email
 * del cliente, con una clave que él generó y que el cliente debe rotar al
 * entrar. El cliente no necesita acceso al servidor para nada de eso.
 */

import { CreateRandomPassword } from "../server/auth.js";

/** Usuario canónico del admin por defecto (el que se renombra con OFAPI_ADMIN_USER). */
export const ADMIN_SEED_ENTRY = "admin";

/** Valor de OFAPI_SEED_ACCOUNTS que siembra solo la cuenta admin. */
export const SEED_ACCOUNTS_ADMIN = "admin";
/** Valor que siembra todas las cuentas por defecto (comportamiento clásico). */
export const SEED_ACCOUNTS_ALL = "all";

/** Lee un flag booleano de entorno: "true"/"1"/"yes" (en cualquier caso). */
export function isFlagEnabled(raw) {
  return ["true", "1", "yes"].includes(String(raw ?? "").trim().toLowerCase());
}

/** ¿Solo la cuenta admin? Cualquier otro valor (incluido vacío) siembra todas. */
export function isSeedOnlyAdmin() {
  return (
    String(process.env.OFAPI_SEED_ACCOUNTS ?? "").trim().toLowerCase() ===
    SEED_ACCOUNTS_ADMIN
  );
}

/**
 * Resuelve la contraseña de las cuentas sembradas.
 *
 * @returns {{password: string, explicit: boolean, force: boolean}} `explicit`
 * indica que la clave vino de la variable de entorno (la eligió el operador o el
 * provisionador, no se generó al azar); `force` que el cambio en el primer login
 * es obligatorio aunque la clave venga del entorno.
 */
export const resolveSeedPassword = () => {
  const fromEnv = process.env.OFAPI_ADMIN_PASSWORD;
  const force = isFlagEnabled(process.env.OFAPI_FORCE_PASSWORD_CHANGE);

  if (typeof fromEnv === "string" && fromEnv.trim() !== "") {
    return { password: fromEnv.trim(), explicit: true, force };
  }
  return { ...CreateRandomPassword(), explicit: false, force };
};

/**
 * ¿Es esta definición la cuenta admin sembrada? Se marca en DEFAULT_USERS con
 * `adminEntry: true`, y NO se busca por nombre: `OFAPI_ADMIN_USER` la renombra,
 * así que buscarla por "admin" dejaría el recorte sin cuenta que sembrar (un
 * servidor sin ninguna, que es justo el fallo que no debe pasar desapercibido).
 */
const isAdminEntry = (def) =>
  def?.adminEntry === true ||
  (def?.adminEntry === undefined && def?.username === ADMIN_SEED_ENTRY);

/**
 * Aplica los overrides del admin sembrado:
 *  - `OFAPI_ADMIN_USER`: renombra la cuenta admin.
 *  - `OFAPI_ADMIN_EMAIL`: fija su email (la recuperación OTP y los avisos lo usan).
 *
 * Devuelve una copia; no muta la lista original.
 */
export const applyAdminOverrides = (defs = []) => {
  const username = String(process.env.OFAPI_ADMIN_USER ?? "").trim();
  const email = String(process.env.OFAPI_ADMIN_EMAIL ?? "").trim();

  if (username === "" && email === "") return defs;

  return defs.map((def) => {
    if (!isAdminEntry(def)) return def;
    return {
      ...def,
      ...(username !== "" ? { username } : {}),
      data: {
        ...def.data,
        ...(email !== "" ? { email } : {}),
      },
    };
  });
};

/**
 * Filtra las cuentas a sembrar según `OFAPI_SEED_ACCOUNTS`.
 * Con `admin` se siembra únicamente la cuenta admin (la canónica o la renombrada):
 * ni `client_api` (acceso total), ni `demo`, ni el api client `apiuser`.
 */
export const selectSeedAccounts = (defs = []) => {
  if (!isSeedOnlyAdmin()) return defs;

  const admin = defs.find((def) => isAdminEntry(def));
  return admin ? [admin] : [];
};

/**
 * Aviso con la clave. Se imprime cuando la clave es aleatoria (única forma de
 * entrar a un servidor recién instalado) o cuando el operador/provisionador
 * pidió cambio obligatorio, para que quede también en el log de la instancia.
 */
export const logSeedPassword = (kind, username, seed) => {
  if (seed.explicit && !seed.force) return;
  console.warn(
    `[${new Date().toISOString()}] [security] Seed: ${kind} '${username}' creado con contraseña ` +
      `${seed.explicit ? "de OFAPI_ADMIN_PASSWORD" : "aleatoria"} ` +
      `(se muestra UNA sola vez): ${seed.password} — cámbiala desde POST /user/changepassword. ` +
      `Para fijar una propia usa OFAPI_ADMIN_PASSWORD.`
  );
};