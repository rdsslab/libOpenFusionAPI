import { customError } from "../server/utils.js";
import {
  EncryptPwd,
  passwordMatches,
  CreateRandomPassword,
  isChangePasswordPending,
  isChangePasswordEnforced,
} from "../server/auth.js";
import { nextTokenVersion } from "../server/runtime/tokenVersionPolicy.js";
import { GenToken, JWTKEY } from "../server/functionVars.js";
import { validatePasswordSecurity } from "./utils.js";
import { validateCtrlSchema, fullAccessCtrl, adminCtrl, emptyCtrl } from "../server/permissions.js";
import { User, PasswordRecovery } from "./models.js";
import dbsequelize from "./sequelize.js";
import { Op } from "sequelize";
import { createHmac, randomInt } from "crypto";
import { getAppVarsByIdApp } from "./appvars.js";
import { parseAppVarBoolean } from "./appvarType.js";
import {
  resolveSeedPassword,
  logSeedPassword,
  applyAdminOverrides,
  selectSeedAccounts,
} from "./seedPassword.js";

/**
 * Vida del token de sesión. Antes 1 h fija; ahora 15 min por defecto y
 * configurable con `OFAPI_TOKEN_TTL_SECONDS`. El motivo es la ventana que ningún
 * logout puede cerrar: una sesión de usuario filtrada sigue siendo válida hasta
 * su `exp` en los endpoints de apps que no son `system` (ahí la fila no se lee).
 * Más corto = ventana más corta; `refresh_token` sigue sin tener endpoint que lo
 * consuma, así que el usuario vuelve a hacer login.
 */
const DEFAULT_TOKEN_SECONDS = (() => {
  const fromEnv = Number(process.env.OFAPI_TOKEN_TTL_SECONDS);
  return Number.isFinite(fromEnv) && fromEnv > 0 ? Math.floor(fromEnv) : 900;
})();
const REFRESH_TOKEN_SECONDS = 3600; // 1 hora

// Recuperación de contraseña (OTP)
const SYSTEM_IDAPP = "cfcd2084-95d5-65ef-66e7-dff9f98764da";
const OTP_TTL_MS = 30 * 60 * 1000; // 30 minutos
const OTP_MAX_ATTEMPTS = 5;
const VAR_SMTP_TRANSPORT = "$_VAR_EMAIL_TRANSPORT";
const VAR_EMAIL_FROM = "$_VAR_EMAIL_FROM";
const VAR_TELEGRAM_TOKEN = "$_VAR_TELEGRAM_TOKEN";
const FLAG_EMAIL = "$_VAR_RESET_EMAIL_ENABLED";
const FLAG_TELEGRAM = "$_VAR_RESET_TELEGRAM_ENABLED";

const findVar = (rows, name, environment) => {
  if (!Array.isArray(rows)) return undefined;
  const env = String(environment || "").trim().toLowerCase();
  return rows.find(
    (row) =>
      row?.name === name &&
      String(row?.environment || "").trim().toLowerCase() === env,
  );
};

const isFlagEnabled = (rows, name, environment) => {
  const row = findVar(rows, name, environment);
  // Una variable ausente o vacia mantiene el comportamiento de siempre (fail-open:
  // la recuperacion de contrasena funciona si nadie ha configurado el flag). Esa es
  // una pregunta de EXISTENCIA de la fila, no de valor, y por eso vive aqui y no en
  // `parseAppVarBoolean`: un flag de recuperacion ausente debe dejar la recuperacion
  // funcionando, mientras que un valor escrito que no se entiende debe ser `false`.
  if (!row || row.value === undefined || row.value === null) return true;
  // El vocabulario "true/1/yes/on" es el mismo que usa `parseAppVarBoolean` para la
  // rama `boolean` de `parseAppVar`, y antes vivia duplicado en los dos sitios: el
  // seed guardaba el string "true", el runtime lo devolvia tal cual, y cualquier
  // consumidor con `if ($_VAR_RESET_...)` veía "false" como truthy.
  return parseAppVarBoolean(row.value);
};

const parseTransport = (value) => {
  if (!value || value === "") return null;
  if (typeof value === "object") return value;
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
  return null;
};

const transportConfigured = (transport) => {
  return (
    !!transport &&
    typeof transport === "object" &&
    typeof transport.host === "string" &&
    transport.host.trim() !== ""
  );
};

const getRecoveryVars = async (environment) => {
  const rows = await getAppVarsByIdApp(SYSTEM_IDAPP);
  const targetEnv = String(environment || "prd").trim().toLowerCase() || "prd";
  const transport = parseTransport(findVar(rows, VAR_SMTP_TRANSPORT, targetEnv)?.value);
  const telegramTokenRow = findVar(rows, VAR_TELEGRAM_TOKEN, targetEnv)?.value;
  const telegramToken =
    typeof telegramTokenRow === "string" && telegramTokenRow.trim() !== ""
      ? telegramTokenRow.trim()
      : null;

  return {
    rows,
    targetEnv,
    transport,
    telegramToken,
  };
};

/**
 * Resuelve la configuración de los canales de recuperación para un environment.
 * Un canal está habilitado cuando su flag lo permite Y su configuración es
 * válida: email requiere transporte SMTP con host, telegram requiere token.
 * La ausencia del flag se interpreta como habilitado por defecto.
 */
export async function getRecoveryChannelConfig(environment = "prd") {
  const { rows, targetEnv, transport, telegramToken } = await getRecoveryVars(environment);

  const emailEnabled =
    isFlagEnabled(rows, FLAG_EMAIL, targetEnv) && transportConfigured(transport);

  const telegramEnabled =
    isFlagEnabled(rows, FLAG_TELEGRAM, targetEnv) && !!telegramToken;

  const emailFromRow = findVar(rows, VAR_EMAIL_FROM, targetEnv);

  return {
    email: {
      enabled: emailEnabled,
      transport: emailEnabled ? transport : null,
      from:
        emailFromRow?.value ||
        transport?.from ||
        transport?.auth?.user ||
        null,
    },
    telegram: {
      enabled: telegramEnabled,
      token: telegramEnabled ? telegramToken : null,
    },
  };
}

export const hashOtp = (otp) =>
  createHmac("sha256", process.env.OTP_HASH_SECRET || `${JWTKEY}::otp`)
    .update(String(otp))
    .digest("hex");

export async function cleanupExpiredRecoveryTokens() {
  const before = new Date();
  const deleted = await PasswordRecovery.destroy({
    where: {
      [Op.or]: [{ used: true }, { expires_at: { [Op.lt]: before } }],
    },
  });
  return { deleted };
}

export const upsertUser = async (
  /** @type {import("sequelize").Optional<any, string>} */ userData
) => {
  try {
    const [user, created] = await User.upsert(userData);
    return { user, created };
  } catch (error) {
    console.error("Error performing UPSERT on user:", error);
    throw error;
  }
};

// READ
export const getUserById = async (
  /** @type {import("sequelize").Identifier | undefined} */ userId
) => {
  try {
    const user = await User.findByPk(userId);
    return user;
  } catch (error) {
    console.error("Error retrieving user:", error);
    throw error;
  }
};

export const getAllUsers = async () => {
  try {
    const users = await User.findAll();
    return users;
  } catch (error) {
    console.error("Error retrieving users:", error);
    throw error;
  }
};

// DELETE
export const deleteUser = async (
  /** @type {import("sequelize").Identifier | undefined} */ userId
) => {
  try {
    const user = await User.findByPk(userId);
    if (user) {
      await PasswordRecovery.destroy({ where: { iduser: userId } });
      await user.destroy();
      return true; // Deletion successful
    }
    return false; // User not found
  } catch (error) {
    console.error("Error deleting user:", error);
    throw error;
  }
};

/**
 * Actualiza un usuario existente por iduser.
 * Si se provee password, se hashea automáticamente.
 * Nunca permite cambiar el iduser ni el username.
 *
 * @param {number} iduser - ID del usuario a actualizar.
 * @param {object} data - Campos a actualizar.
 * @returns {Promise<object>} Usuario actualizado sin password.
 */
export async function updateUser(iduser, data) {
  try {
    if (!iduser) throw new Error("iduser is required.");

    const user = await User.findByPk(iduser);
    if (!user) throw new Error("User not found.");

    // Proteger campos inmutables
    delete data.iduser;
    delete data.username;
    delete data.createdAt;
    delete data.updatedAt;

    // Validar ctrl si se provee
    if (data.ctrl !== undefined) {
      const ctrlCheck = validateCtrlSchema(data.ctrl);
      if (!ctrlCheck.valid) {
        throw new Error("Invalid ctrl: " + ctrlCheck.errors.join("; "));
      }
    }

    // Hashear password si se provee
    if (data.password) {
      data.password = EncryptPwd(data.password);
    }

    // Dar de baja una cuenta debe cerrar sus sesiones, no solo bloque el
    // siguiente login. (En la app system el `enabled` ya se comprueba en cada
    // petición; la versión cubre además el resto de las apps.)
    if (data.enabled === false || data.enabled === "false" || data.enabled === 0) {
      data.token_version = nextTokenVersion(user.get("token_version"));
    }

    await user.update(data);

    let result = user.toJSON();
    result.password = undefined;
    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}

/**
 * Usuarios creados por defecto al arranque. Sus contraseñas YA NO van literales
 * en el código: con ellas en el repositorio, un despliegue recién instalado
 * quedaba accesible con `admin/Adm1n@0penFusion!` para cualquiera que hubiera
 * leído el repo. Las resuelve `seedPassword.js`:
 *
 *  - `OFAPI_ADMIN_PASSWORD` definida => esa para todas las cuentas por defecto
 *    (desarrollo y CI, que necesitan credenciales conocidas). El operador la
 *    eligió, así que no se fuerza el cambio en el primer ingreso.
 *  - Si no => una aleatoria por cuenta, impresa UNA vez al crearla y con
 *    `change_password` activo: la sesión queda restringida hasta rotarla.
 *
 * Seguridad: si la fila existe con la clave vacía/nula, la clave por defecto
 * NO se restaura salvo que se active explícitamente la env var
 * OFAPI_ALLOW_EMPTY_PASSWORD_RESTORE=true (ambientes aislados de demo). La vía
 * normal de recuperación es el flujo OTP (email/telegram) configurado en la
 * app system.
 */
const DEFAULT_USERS = [
  {
    username: "superopenfusionapi",
    systemAdmin: true,
    data: { first_name: "super", last_name: "user", email: "superopenfusionapi@example.com", ctrl: adminCtrl() },
  },
  {
    username: "client_api",
    data: { first_name: "client", last_name: "api", email: "superopenfusionapi@example.com", ctrl: fullAccessCtrl() },
  },
  {
    // `adminEntry`: la cuenta que renombra OFAPI_ADMIN_USER y la única que
    // siembra OFAPI_SEED_ACCOUNTS=admin. No se busca por nombre a propósito.
    adminEntry: true,
    username: "admin",
    systemAdmin: true,
    data: { first_name: "admin", last_name: "user", email: "admin@example.com", ctrl: adminCtrl() },
  },
  {
    username: "demo",
    data: {
      first_name: "demo",
      last_name: "user",
      email: "demo@example.com",
      ctrl: {
        as_admin: false,
        env: {
          dev: {
            users:      { read: true, create: false, edit: false, delete: false },
            apiclients: { read: true, create: false, edit: false, delete: false },
            endpoints:  { read: true, create: false, edit: false, delete: false },
            apps:       { read: true },
            appvars:    { read: true },
            bots:       { read: true },
            logs:       { read: true },
          },
          qa: {},
          prd: {},
        },
      },
    },
  },
];

export const defaultUser = async () => {
  // En producción las cuentas por defecto (con contraseñas conocidas) no deben
  // recrearse en cada arranque. El flag no borra usuarios existentes: solo
  // impide que el seed los cree o repare.
  if (String(process.env.OFAPI_DISABLE_DEFAULT_USERS ?? "").toLowerCase() === "true") {
    console.warn(
      `[${new Date().toISOString()}] Seed: creacion de usuarios por defecto deshabilitada (OFAPI_DISABLE_DEFAULT_USERS=true).`
    );
    return true;
  }

  try {
    const seedPassword = resolveSeedPassword();
    // Overrides de aprovisionamiento (nombre/email del admin) y recorte de
    // cuentas: OFAPI_SEED_ACCOUNTS=admin deja sembrada solo la del admin.
    const seedUsers = selectSeedAccounts(applyAdminOverrides(DEFAULT_USERS));

    for (const def of seedUsers) {
      const existingUser = await User.findOne({
        where: { username: def.username },
        attributes: ["iduser", "password", "ctrl", "change_password"],
      });

      if (!existingUser) {
        // El usuario default no existe, se realiza la inserción.
        const password = seedPassword.password;
        await User.create({
          username: def.username,
          password: EncryptPwd(password),
          // Clave aleatoria => cambio obligatorio. Clave elegida por el operador
          // o el provisionador (OFAPI_ADMIN_PASSWORD) => solo si además se pidió
          // con OFAPI_FORCE_PASSWORD_CHANGE.
          change_password: !seedPassword.explicit || seedPassword.force,
          // Vida de sesión acortada a propósito: es la ventana que ningún logout
          // cierra en las apps distintas de `system` (ahí la fila no se lee).
          exp_time: DEFAULT_TOKEN_SECONDS,
          ...def.data,
        });
        logSeedPassword("usuario", def.username, seedPassword);
        continue;
      }

      // Recuperación extrema de clave: la fila existe pero la clave está
      // vacía/nula (borrada a propósito desde la DB). Por defecto se DENIEGA:
      // una fila sin clave no puede autenticarse y la puerta de entrada es el
      // flujo de recuperación (OTP). Solo se reactiva con el flag explícito.
      if (existingUser.password == null || String(existingUser.password).trim() === "") {
        if (process.env.OFAPI_ALLOW_EMPTY_PASSWORD_RESTORE === "true") {
          await existingUser.update({
            password: EncryptPwd(seedPassword.password),
            change_password: !seedPassword.explicit || seedPassword.force,
          });
          logSeedPassword("usuario", def.username, seedPassword);
          console.warn(
            `[${new Date().toISOString()}] Seed: el usuario default '${def.username}' tenia la clave vacia; se restauro la clave por defecto (flag OFAPI_ALLOW_EMPTY_PASSWORD_RESTORE) con cambio obligatorio.`
          );
        } else {
          console.warn(
            `[${new Date().toISOString()}] Seed: el usuario default '${def.username}' tiene la clave vacia; NO se restauro la clave por defecto. Active OFAPI_ALLOW_EMPTY_PASSWORD_RESTORE=true solo en ambientes aislados.`
          );
        }
      }

      // Las cuentas admin por defecto (superopenfusionapi, admin) deben tener
      // as_admin:true en ctrl. Fila creada en arranques previos al fix queda
      // con as_admin:false y sin acceso a nada; se corrige solo si falta.
      if (def.systemAdmin) {
        const storedCtrl =
          existingUser.getDataValue?.("ctrl") && typeof existingUser.getDataValue("ctrl") === "object"
            ? existingUser.getDataValue("ctrl")
            : {};
        if (storedCtrl.as_admin !== true) {
          await existingUser.update({ ctrl: { ...storedCtrl, as_admin: true } });
          console.warn(
            `[${new Date().toISOString()}] Seed: se otorgo as_admin:true a la cuenta default '${def.username}'.`
          );
        }
      }
    }

    return true;
  } catch (error) {
    console.error("Example error:", error);
    return false;
  }
};

/**
 * Sube la versión de token de un usuario: revoca todas sus sesiones emitidas
 * antes. Lo usa el logout; devuelve false si el usuario no existe o si la
 * escritura falla (un logout que no puede revocar no debe romper la respuesta).
 *
 * @param {number|string} iduser
 * @returns {Promise<boolean>}
 */
export async function bumpUserTokenVersion(iduser) {
  try {
    const user = await User.findByPk(iduser, { attributes: ["iduser", "token_version"] });
    if (!user) return false;
    await user.update({
      token_version: nextTokenVersion(user.get("token_version")),
    });
    return true;
  } catch (error) {
    console.error("bumpUserTokenVersion:", error);
    return false;
  }
}

/**
 * @param {string} username
 * @param {string} password
 */
export async function login(username, password) {
  try {
    let user = await User.findOne({
      where: {
        username: username || "",
        enabled: true,
        start_date: { [Op.lte]: new Date() },
        end_date: { [Op.gte]: new Date() },
      },
    });

    if (!user) {
      return customError(2);
    }

    const { valid, needsRehash } = passwordMatches(String(password ?? ""), user.password);
    if (!valid) {
      return customError(2);
    }

    // Migración perezosa: hash legacy (en claro o con otra JWT_KEY) -> formato actual
    if (needsRehash) {
      await user.update({ password: EncryptPwd(String(password ?? "")) });
    }

    let u = user.toJSON();
    delete u.password;

    // Cambio de contraseña obligatoria. Se emite el token igual (hace falta para
    // llamar a /user/changepassword), pero la respuesta lo dice y la sesión
    // queda restringida a los endpoints de autoservicio mientras el flag siga
    // puesto. Ver `AuthService.check_auth_Bearer`.
    const mustChangePassword =
      isChangePasswordEnforced() && isChangePasswordPending(u.change_password);

    const tokenSeconds =
      Number.isFinite(Number(u.exp_time)) && Number(u.exp_time) > 0
        ? Number(u.exp_time)
        : DEFAULT_TOKEN_SECONDS;

    // El token viaja con la versión de la fila: si alguien la sube (logout,
    // cambio de contraseña, reset, baja), esta sesión queda revocada.
    let token = GenToken({ admin: u }, tokenSeconds, undefined, u.token_version);
    let refresh_token = GenToken(
      {
        api: {
          username: u.username,
          iduser: u.iduser,
          email: u.email,
          now: Date.now(),
        },
      },
      REFRESH_TOKEN_SECONDS
    ); // Válido por una hora

    await user.update({ last_login: new Date() });

    return {
      login: true,
      user: u,
      token: token,
      refresh_token: refresh_token,
      exp_seconds: tokenSeconds,
      // Distinto de la columna `change_password`: dice si la sesión queda
      // restringida de verdad (puede estar desactivado por entorno).
      must_change_password: mustChangePassword,
    };
  } catch (error) {
    return error;
  }
}

/**
 * Actualiza la contraseña de un usuario con validación de la clave anterior
 * @param {string} username - Nombre de usuario
 * @param {string} oldPassword - Contraseña actual
 * @param {string} newPassword - Nueva contraseña
 * @returns {Promise<Object>} - Resultado de la operación
 */
export async function updateUserPassword({
  username,
  oldPassword,
  newPassword,
}) {
  const transaction = await dbsequelize.transaction();

  try {
    // 1. Validar parámetros de entrada
    if (!username || !oldPassword || !newPassword) {
      throw new Error(
        "All parameters are required: username, oldPassword, newPassword"
      );
    }

    if (oldPassword === newPassword) {
      throw new Error("The new password must be different from the old one.");
    }

    let validationSecurity = validatePasswordSecurity(newPassword);
    if (!validationSecurity.isValid) {
      throw new Error(validationSecurity.errors[0]);
    }

    // 2. Buscar usuario y verificar contraseña actual
    const user = await User.findOne({
      where: {
        username,
        enabled: true,
        start_date: { [Op.lte]: new Date() },
        end_date: { [Op.gte]: new Date() },
      },
      transaction,
    });

    if (!user) {
      throw new Error("User not found or inactive");
    }

    const { valid: isCurrentPasswordValid } = passwordMatches(
      String(oldPassword || ""),
      user.password
    );

    if (!isCurrentPasswordValid) {
      throw new Error("The current password is incorrect.");
    }

    // 4. Hashear nueva contraseña
    const hashedNewPassword = EncryptPwd(newPassword);

    // 5. Actualizar contraseña y desactivar la marca de cambio obligatorio
    // Cambiar la contraseña invalida las sesiones abiertas: un token robado
    // seguiría siendo válido hasta su `exp` si no subimos la versión.
    const [affectedRows] = await User.update(
      {
        password: hashedNewPassword,
        change_password: false,
        token_version: nextTokenVersion(user.get("token_version")),
      },
      {
        where: { username },
        transaction,
      }
    );

    if (affectedRows === 0) {
      throw new Error("The password could not be updated.");
    }

    // 6. Confirmar transacción
    await transaction.commit();

    return {
      success: true,
      message: "Password successfully updated",
      username: user.username,
      updatedAt: new Date(),
    };
  } catch (error) {
    // 7. Revertir transacción en caso de error
    await transaction.rollback();

    console.error("Password update error:", error.message);

    return {
      success: false,
      error: error.message,
      username,
    };
  }
}

/**
 * Inserta un nuevo usuario en la tabla User.
 * @param {object} data - Datos del nuevo usuario.
 * @returns {Promise<object>} - Resultado de la operación.
 */
export async function createUser(data) {
  try {
    // Validaciones mínimas
    if (!data.username) {
      throw new Error("El campo 'username' es obligatorio.");
    }

    // Validar ctrl si se provee
    if (data.ctrl !== undefined && data.ctrl !== null) {
      const ctrlCheck = validateCtrlSchema(data.ctrl);
      if (!ctrlCheck.valid) {
        throw new Error("Invalid ctrl: " + ctrlCheck.errors.join("; "));
      }
    }

    // Política de contraseña: si se provee, debe cumplir los requisitos. Si no
    // se provee, se genera una clave temporal segura que se entrega una sola vez
    // y obliga a rotarla en el próximo ingreso (change_password).
    let passwordValue = "";
    let temporaryPassword = null;
    if (String(data.password ?? "").trim() !== "") {
      const validationSecurity = validatePasswordSecurity(String(data.password));
      if (!validationSecurity.isValid) {
        throw new Error("Weak password: " + validationSecurity.errors.join("; "));
      }
      passwordValue = String(data.password);
    } else {
      const rp = CreateRandomPassword();
      temporaryPassword = rp.password;
      passwordValue = rp.password;
    }

    // Crear usuario
    const newUser = await User.create({
      username: data.username,
      password: EncryptPwd(passwordValue),
      first_name: data.first_name || null,
      last_name: data.last_name || null,
      email: data.email || null,
      enabled: data.enabled ?? true,
      ctrl: data.ctrl || {},
      custom_data: data.custom_data ?? {},
      change_password: data.change_password ?? true,
      start_date: data.start_date || "2000-01-01",
      end_date: data.end_date || "9999-12-31",
      exp_time: data.exp_time ?? DEFAULT_TOKEN_SECONDS,
      custom_data: data.custom_data !== undefined ? data.custom_data : null,
    });

    // Retornar estructura limpia
    return {
      success: true,
      message: "Usuario creado correctamente.",
      iduser: newUser.iduser,
      username: newUser.username,
      ...(temporaryPassword ? { temporaryPassword } : {}),
    };
  } catch (err) {
    // Error de username duplicado (unique constraint)
    if (err.name === "SequelizeUniqueConstraintError") {
      return {
        success: false,
        message: `User '${data.username}' already exists.`,
        error: err.errors?.map((e) => e.message) || err.message,
      };
    }

    // Otros errores
    return {
      success: false,
      message: "Error while creating the user.",
      error: err.message,
    };
  }
}

/**
 * Resetea la contraseña de un usuario interno sin validar la clave anterior.
 * A diferencia de updateUserPassword (self-service), esta operación la realiza
 * un administrador: asigna una clave temporal y marca change_password = true
 * para que el usuario deba cambiarla en su próximo ingreso.
 *
 * @param {number} iduser - ID del usuario.
 * @param {string} newPassword - Clave temporal que cumpla la política de seguridad.
 * @returns {Promise<object>} { success, username, message } o { success:false, error }.
 */
export async function resetUserPassword(iduser, newPassword) {
  if (!iduser || !newPassword) {
    return {
      success: false,
      error: "The 'iduser' and 'newPassword' parameters are required.",
    };
  }

  const validationSecurity = validatePasswordSecurity(newPassword);
  if (!validationSecurity.isValid) {
    return { success: false, error: validationSecurity.errors[0] };
  }

  const user = await User.findByPk(iduser);
  if (!user) {
    return { success: false, error: "User not found." };
  }

  await user.update({
    password: EncryptPwd(newPassword),
    change_password: true,
    token_version: nextTokenVersion(user.get("token_version")),
  });

  return {
    success: true,
    message: "Password reset. The user must change it on their next login.",
    username: user.username,
    iduser: user.iduser,
  };
}

/**
 * Localiza un usuario activo y vigente por username.
 * Devuelve null si no existe, está deshabilitado o fuera de su rango de validez.
 */
async function findActiveUserByUsername(username) {
  const clean = String(username || "").trim();
  if (!clean) return null;

  return User.findOne({
    where: {
      username: clean,
      enabled: true,
      start_date: { [Op.lte]: new Date() },
      end_date: { [Op.gte]: new Date() },
    },
  });
}

/**
 * Genera una solicitud de recuperación (OTP de 6 dígitos) para un usuario.
 * Invalida cualquier OTP previo pendiente del usuario. Nunca devuelve datos del
 * usuario si la cuenta no existe (found: false) para no filtrar la existencia.
 *
 * @param {object} input - { username, channel: "email"|"telegram", ttlMs }
 * @returns {Promise<object>} { found, otp?, user? } con user = { iduser, username, email, custom_data }
 */
export async function createPasswordRecovery({
  username,
  channel,
  ttlMs = OTP_TTL_MS,
}) {
  const user = await findActiveUserByUsername(username);
  if (!user) {
    return { found: false };
  }

  await PasswordRecovery.update(
    { used: true },
    { where: { iduser: user.iduser, used: false } },
  );

  const otp = String(randomInt(100000, 999999));
  const row = await PasswordRecovery.create({
    iduser: user.iduser,
    otp_hash: hashOtp(otp),
    channel: String(channel || "").trim() || "email",
    expires_at: new Date(Date.now() + ttlMs),
  });

  return {
    found: true,
    idrecovery: row.idrecovery,
    otp,
    user: {
      iduser: user.iduser,
      username: user.username,
      email: user.email,
      custom_data: user.custom_data || {},
    },
  };
}

/**
 * Actualiza el canal registrado de una solicitud de recuperación (informativo).
 * Se usa cuando la entrega cae en el canal alternativo de respaldo.
 */
export async function updatePasswordRecoveryChannel(idrecovery, channel) {
  if (!idrecovery) return false;
  const [updated] = await PasswordRecovery.update(
    { channel: String(channel || "").trim() || "email" },
    { where: { idrecovery } },
  );
  return updated > 0;
}

/**
 * Consume un OTP y, si es válido, cambia la contraseña del usuario.
 * El OTP es de un solo uso, expira y admite un número limitado de intentos.
 *
 * @param {object} input - { username, otp, newPassword }
 * @returns {Promise<object>} { success, message?, error? }
 */
export async function consumePasswordRecovery({ username, otp, newPassword }) {
  const transaction = await dbsequelize.transaction();

  try {
    const user = await findActiveUserByUsername(username);
    if (!user) {
      await transaction.rollback();
      return { success: false, error: "INVALID_OTP" };
    }

    const row = await PasswordRecovery.findOne({
      where: { iduser: user.iduser, used: false, expires_at: { [Op.gt]: new Date() } },
      order: [["createdAt", "DESC"]],
      transaction,
    });

    if (!row) {
      await transaction.rollback();
      return { success: false, error: "INVALID_OTP" };
    }

    if (row.otp_hash !== hashOtp(otp)) {
      const attempts = Number(row.attempts || 0) + 1;
      await row.update({ attempts }, { transaction });
      if (attempts >= OTP_MAX_ATTEMPTS) {
        await row.update({ used: true }, { transaction });
      }
      await transaction.commit();
      return {
        success: false,
        error: "INVALID_OTP",
        attemptsLeft: Math.max(0, OTP_MAX_ATTEMPTS - attempts),
      };
    }

    const validationSecurity = validatePasswordSecurity(newPassword);
    if (!validationSecurity.isValid) {
      await transaction.rollback();
      return { success: false, error: validationSecurity.errors[0], code: "WEAK_PASSWORD" };
    }

    await user.update(
      { password: EncryptPwd(newPassword), change_password: false },
      { transaction },
    );
    await row.update({ used: true }, { transaction });

    await transaction.commit();

    return {
      success: true,
      message: "Password successfully updated",
      username: user.username,
      updatedAt: new Date(),
    };
  } catch (error) {
    await transaction.rollback();
    console.error("Password recovery consume error:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Vincula el chat_id de Telegram del usuario almacenándolo en su custom_data
 * (sin modificar el modelo). El iduser corresponde al usuario autenticado.
 */
export async function linkTelegramChat(iduser, chatId) {
  const clean = String(chatId || "").trim();
  if (!/^-?\d+$/.test(clean)) {
    return { success: false, error: "Invalid chat_id." };
  }

  const user = await User.findByPk(iduser);
  if (!user) {
    return { success: false, error: "User not found." };
  }

  const customData = { ...(user.custom_data || {}) };
  customData.telegram_chat_id = clean;

  const updated = await updateUser(iduser, { custom_data: customData });
  return {
    success: true,
    message: "Telegram chat linked.",
    user: updated,
  };
}
