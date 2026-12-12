import { getUserPasswordTokenFromRequest } from "../../../../auth.js";
import { buildSessionCookieOptions } from "../../../../runtime/sessionCookiePolicy.js";
import {
  createUser,
  login,
  getAllUsers,
  getUserById,
  updateUserPassword,
  resetUserPassword,
  updateUser,
  deleteUser,
  createPasswordRecovery,
  consumePasswordRecovery,
  linkTelegramChat,
  cleanupExpiredRecoveryTokens,
  updatePasswordRecoveryChannel,
  getRecoveryChannelConfig,
} from "../../../../../db/user.js";
import {
  isRateLimited,
  markRecoveryAttempt,
  deliverOtpByEmail,
  deliverOtpByTelegram,
} from "./recoveryService.js";
import {
  recordAudit,
  AUDIT_ACTIONS,
  AUDIT_ENTITY_TYPES,
} from "../../../../audit/auditService.js";

/**
 * `true` si el `ctrl` de un usuario otorga privilegios reales: bypass global
 * (`as_admin`), acceso autenticado sin permiso granular (`authenticated`), o
 * cualquier acción habilitada en `ctrl.env`.
 *
 * Un `ctrl` vacío o con todas las acciones en `false` (el valor por defecto que
 * envía la GUI al crear/editar) NO otorga nada y debe aceptarse aunque el actor
 * no sea as_admin.
 *
 * @param {unknown} ctrl
 * @returns {boolean}
 */
function ctrlGrantsPrivilege(ctrl) {
  if (!ctrl || typeof ctrl !== "object") return false;
  const c = /** @type {Record<string, unknown>} */ (ctrl);
  if (c.as_admin === true || c.admin === true || c.authenticated === true) {
    return true;
  }
  const env = c.env;
  if (!env || typeof env !== "object") return false;
  for (const resources of Object.values(env)) {
    if (!resources || typeof resources !== "object") continue;
    for (const actions of Object.values(resources)) {
      if (actions === true) return true;
      if (actions && typeof actions === "object") {
        for (const value of Object.values(actions)) {
          if (value === true) return true;
        }
      }
    }
  }
  return false;
}

/**
 * Comparación profunda mínima para decidir si un `ctrl` cambió. El orden de
 * claves no importa.
 *
 * @param {unknown} a
 * @param {unknown} b
 * @returns {boolean}
 */
function sameCtrl(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const recA = /** @type {Record<string, unknown>} */ (a);
  const recB = /** @type {Record<string, unknown>} */ (b);
  const keysA = Object.keys(recA);
  const keysB = Object.keys(recB);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(recB, key)) return false;
    if (!sameCtrl(recA[key], recB[key])) return false;
  }
  return true;
}

export async function fnCreateUser(params) {
  let r = { data: undefined, code: 204 };

  try {
    const body = params?.request?.body || {};

    // Escalada de privilegios: crear una cuenta con `ctrl` (incluido
    // `as_admin: true`) es exclusivo de una cuenta as_admin. Sin este control,
    // cualquier usuario con permiso `users:create` podía crearse un superadmin.
    const actor =
      params?.request?.openfusionapi?.user?.admin ||
      params?.request?.openfusionapi?.user;
    const actorCtrl =
      actor?.ctrl && typeof actor.ctrl === "object" ? actor.ctrl : {};
    const actorIsAdmin = actorCtrl.as_admin === true;

    if (!actorIsAdmin && ctrlGrantsPrivilege(body.ctrl)) {
      r.data = { error: "Permission denied: only an as_admin account may grant user ctrl privileges." };
      r.code = 403;
      await recordAudit(params, {
        action: AUDIT_ACTIONS.CREATE,
        entity_type: AUDIT_ENTITY_TYPES.USER,
        entity_id: body.iduser ?? null,
        target_username: body.username || null,
        status: false,
        result_code: r.code,
        message: r.data.error,
      });
      return r;
    }

    let data = await createUser(body);

    r.data = data;
    r.code = 200;
  } catch (error) {
    r.data = error;
    r.code = 500;
  }
  await recordAudit(params, {
    action: AUDIT_ACTIONS.CREATE,
    entity_type: AUDIT_ENTITY_TYPES.USER,
    entity_id: r?.data?.iduser ?? params?.request?.body?.iduser ?? null,
    target_username: r?.data?.username || params?.request?.body?.username || null,
    status: r?.data?.success ?? r.code === 200,
    result_code: r.code,
    message: r.code === 200 ? null : r?.data?.message || r?.data?.error || String(r.data || ""),
  });
  return r;
}

export async function fnLogin(params) {
  let r = { code: 204, data: undefined };
  let attemptedUsername = "-";
  try {
    let auth_data = getUserPasswordTokenFromRequest(params.request);
    attemptedUsername = auth_data.Basic.username;
    let user = await login(auth_data.Basic.username, auth_data.Basic.password);

    if (user.login) {

      let aut = `Bearer ${user.token}`;
      params.reply.header("Authorization", aut);

      // Política compartida en runtime/sessionCookiePolicy.js: HttpOnly siempre,
      // SameSite=Strict por defecto y Secure forzado. El "secure solo si la
      // petición era https" de antes dejaba la cookie en claro en despliegues
      // sin TLS.
      params.reply.setCookie(
        "OFAPI_TOKEN",
        user.token,
        buildSessionCookieOptions(params.request, { maxAge: user.exp_seconds || 3600 }),
      );

      r.data = user;
      r.code = 200;
    } else {
      r.data = user;
      r.code = 401;
    }
  } catch (error) {
    r.data = error;
    r.code = 500;
  }
  await recordAudit(params, {
    action: r.code === 200 ? AUDIT_ACTIONS.LOGIN : AUDIT_ACTIONS.LOGIN_FAILED,
    entity_type: AUDIT_ENTITY_TYPES.USER,
    target_username: attemptedUsername,
    actor: { kind: "user", id: null, username: attemptedUsername, idclient: null },
    status: r.code === 200,
    result_code: r.code,
    message: r.code === 200 ? "Login succeeded" : "Login failed",
  });
  return r;
}

export async function fnLogout(params) {
  let r = { data: undefined, code: 204 };
  try {
    // Borrar la cookie no invalida el JWT: sigue siendo válido hasta su `exp`.
    // Subir `token_version` sí: todas las sesiones de este usuario emitidas antes
    // quedan fuera (en system se corta aquí; en el resto de apps, al caducar).
    // Ver src/lib/server/runtime/tokenVersionPolicy.js.
    const tokenUser = params?.request?.openfusionapi?.user?.admin;
    let revoked = false;
    if (tokenUser?.iduser) {
      const { bumpUserTokenVersion } = await import("../../../../../db/user.js");
      revoked = await bumpUserTokenVersion(tokenUser.iduser);
    }

    // `reply.set` no existe en Fastify (eso hacía que el logout respondiera 500
    // siempre); @fastify/cookie ofrece clearCookie, que sí borra la cookie.
    try {
      params.reply.clearCookie("OFAPI_TOKEN", { path: "/" });
    } catch (e) {
      console.error("fnLogout clearCookie:", e?.message || e);
    }

    r.data = {
      logout: true,
      sessions_revoked: revoked,
    };
    r.code = 200;
  } catch (error) {
    r.data = error;
    r.code = 500;
  }
  await recordAudit(params, {
    action: AUDIT_ACTIONS.LOGOUT,
    entity_type: AUDIT_ENTITY_TYPES.USER,
    status: r.code === 200,
    result_code: r.code,
  });
  return r;
}

export async function fnGetUsersList(params) {
  let r = { code: 204, data: undefined };
  try {
    let us = await getAllUsers();

    us = us.map((u) => {
      return {
        iduser: u.iduser,
        enabled: u.enabled,
        username: u.username,
        name: u.last_name + " " + u.first_name,
        email: u.email,
        ctrl: u.ctrl
          ? JSON.parse(JSON.stringify(u.ctrl))
          : { as_admin: false, env: {} },
        custom_data: u.custom_data
          ? JSON.parse(JSON.stringify(u.custom_data))
          : {},
      };
    });

    r.data = us;
    r.code = 200;
  } catch (error) {
    r.data = error;
    r.code = 500;
  }
  return r;
}

export async function fnUpdateUserPassword(params) {
  let r = { data: undefined, code: 204 };

  try {
    const data = await updateUserPassword(params?.request?.body);

    r.data = data;
    r.code = data && data.success === false ? 400 : 200;
  } catch (error) {
    r.data = { success: false, error: error?.message || String(error) };
    r.code = 500;
  }
  await recordAudit(params, {
    action: AUDIT_ACTIONS.UPDATE,
    entity_type: AUDIT_ENTITY_TYPES.USER,
    entity_id:
      params?.request?.body?.iduser ??
      params?.request?.query?.iduser ??
      r?.data?.iduser ??
      null,
    status: r.code === 200,
    result_code: r.code,
    message: r.code === 200 ? "Password changed" : r?.data?.message || r?.data?.error || String(r.data || ""),
  });
  return r;
}

export async function fnResetUserPassword(params) {
  let r = { data: undefined, code: 204 };
  try {
    const iduser = params?.request?.body?.iduser || params?.request?.query?.iduser;
    const newPassword = params?.request?.body?.newPassword || params?.request?.query?.newPassword;
    if (!iduser || !newPassword) {
      r.data = { error: "iduser and newPassword are required." };
      r.code = 400;
      await recordAudit(params, {
        action: AUDIT_ACTIONS.UPDATE,
        entity_type: AUDIT_ENTITY_TYPES.USER,
        entity_id: iduser || null,
        status: false,
        result_code: 400,
        message: r.data.error,
      });
      return r;
    }

    // Una cuenta sin as_admin no puede resetear la contraseña de una cuenta
    // as_admin: sería una toma de control directa del superadmin.
    const actor =
      params?.request?.openfusionapi?.user?.admin ||
      params?.request?.openfusionapi?.user;
    const actorCtrl =
      actor?.ctrl && typeof actor.ctrl === "object" ? actor.ctrl : {};
    const actorIsAdmin = actorCtrl.as_admin === true;

    if (!actorIsAdmin) {
      const targetRow = await getUserById(iduser);
      const targetCtrl = targetRow?.toJSON?.().ctrl || targetRow?.ctrl || {};
      if (targetCtrl.as_admin === true) {
        r.data = { error: "Permission denied: cannot reset the password of an as_admin account." };
        r.code = 403;
        await recordAudit(params, {
          action: AUDIT_ACTIONS.UPDATE,
          entity_type: AUDIT_ENTITY_TYPES.USER,
          entity_id: iduser,
          status: false,
          result_code: r.code,
          message: r.data.error,
        });
        return r;
      }
    }

    let data = await resetUserPassword(iduser, newPassword);
    if (data.success) {
      r.data = data;
      r.code = 200;
    } else {
      r.data = data;
      r.code = 400;
    }
  } catch (error) {
    r.data = { error: error.message };
    r.code = 500;
  }
  await recordAudit(params, {
    action: AUDIT_ACTIONS.UPDATE,
    entity_type: AUDIT_ENTITY_TYPES.USER,
    entity_id: params?.request?.body?.iduser || params?.request?.query?.iduser || null,
    status: r.code === 200,
    result_code: r.code,
    message:
      r.code === 200
        ? "Password reset by administrator"
        : r?.data?.message || r?.data?.error || r?.data?.success === false
          ? "Password reset rejected"
          : String(r.data || ""),
  });
  return r;
}

export async function fnUpdateUser(params) {
  let r = { data: undefined, code: 204 };
  const iduserId = params?.request?.body?.iduser || params?.request?.query?.iduser;

  const auditNow = () =>
    recordAudit(params, {
      action: AUDIT_ACTIONS.UPDATE,
      entity_type: AUDIT_ENTITY_TYPES.USER,
      entity_id: iduserId || null,
      before: beforeSnapshot,
      after: r.code === 200 ? r.data : null,
      status: r.code === 200,
      result_code: r.code,
      message:
        r.code === 200 ? null : r?.data?.error || r?.data?.message || String(r.data || ""),
    });

  let beforeSnapshot = null;

  try {
    const iduser = iduserId;
    if (!iduser) {
      r.data = { error: "iduser is required." };
      r.code = 400;
      await auditNow();
      return r;
    }

    const prefetch = await getUserById(iduser);
    if (prefetch) {
      beforeSnapshot = prefetch?.toJSON ? prefetch.toJSON() : prefetch;
    }

    const actor = params?.request?.openfusionapi?.user?.admin || params?.request?.openfusionapi?.user;
    const actorCtrl = actor?.ctrl && typeof actor.ctrl === "object" ? actor.ctrl : {};
    const actorIsAdmin = actorCtrl.as_admin === true;
    const targetId = Number(iduser);

    // Escalada de privilegios: un no-admin puede reenviar el `ctrl` existente
    // (la GUI lo hace siempre) o quitarlo/reducirlo, pero no otorgar
    // privilegios nuevos ni editar los propios.
    if (!actorIsAdmin && params?.request?.body?.ctrl !== undefined) {
      const bodyCtrl = params?.request?.body?.ctrl;
      const currentCtrl =
        beforeSnapshot?.ctrl && typeof beforeSnapshot.ctrl === "object"
          ? beforeSnapshot.ctrl
          : {};
      if (ctrlGrantsPrivilege(bodyCtrl) && !sameCtrl(currentCtrl, bodyCtrl)) {
        r.data = { error: "Permission denied: only an as_admin account may grant user ctrl privileges." };
        r.code = 403;
        await auditNow();
        return r;
      }
    }
    if (!actorIsAdmin && Number(actor?.iduser) === targetId) {
      r.data = { error: "Permission denied: you cannot modify your own access." };
      r.code = 403;
      await auditNow();
      return r;
    }

    // Una cuenta sin as_admin tampoco puede modificar cuentas con as_admin.
    if (!actorIsAdmin) {
      const targetRow = await getUserById(iduser);
      const targetCtrl = targetRow?.toJSON?.().ctrl || targetRow?.ctrl || {};
      if (targetCtrl.as_admin === true) {
        r.data = { error: "Permission denied: cannot modify an as_admin account." };
        r.code = 403;
        await auditNow();
        return r;
      }
    }

    let data = await updateUser(iduser, params?.request?.body);
    r.data = data;
    r.code = 200;
  } catch (error) {
    r.data = { error: error.message };
    r.code = 500;
  }
  await auditNow();
  return r;
}

export async function fnDeleteUser(params) {
  let r = { data: undefined, code: 204 };
  const iduserId = params?.request?.body?.iduser || params?.request?.query?.iduser;

  const auditNow = () =>
    recordAudit(params, {
      action: AUDIT_ACTIONS.DELETE,
      entity_type: AUDIT_ENTITY_TYPES.USER,
      entity_id: iduserId || null,
      before: beforeSnapshot,
      status: r.code === 200 || r.code === 404,
      result_code: r.code,
      message:
        r.code === 200 ? null : r?.data?.error || r?.data?.message || String(r.data || ""),
    });

  let beforeSnapshot = null;

  try {
    const iduser = iduserId;
    if (!iduser) {
      r.data = { error: "iduser is required." };
      r.code = 400;
      await auditNow();
      return r;
    }

    const prefetch = await getUserById(iduser);
    if (prefetch) {
      beforeSnapshot = prefetch?.toJSON ? prefetch.toJSON() : prefetch;
    }

    const actor = params?.request?.openfusionapi?.user?.admin || params?.request?.openfusionapi?.user;
    const actorCtrl = actor?.ctrl && typeof actor.ctrl === "object" ? actor.ctrl : {};
    const actorIsAdmin = actorCtrl.as_admin === true;
    const targetId = Number(iduser);

    // Nadie puede eliminarse a sí mismo (evita dejar la plataforma sin cuentas
    // por accidente o un auto-borrado como abuso).
    if (Number(actor?.iduser) === targetId) {
      r.data = { error: "Permission denied: you cannot delete your own account." };
      r.code = 403;
      await auditNow();
      return r;
    }

    // Una cuenta sin as_admin no puede eliminar cuentas con as_admin.
    if (!actorIsAdmin) {
      const targetRow = await getUserById(iduser);
      const targetCtrl = targetRow?.toJSON?.().ctrl || targetRow?.ctrl || {};
      if (targetCtrl.as_admin === true) {
        r.data = { error: "Permission denied: cannot delete an as_admin account." };
        r.code = 403;
        await auditNow();
        return r;
      }
    }

    let deleted = await deleteUser(iduser);
    if (deleted) {
      r.data = { success: true, message: "User deleted." };
      r.code = 200;
    } else {
      r.data = { success: false, message: "User not found." };
      r.code = 404;
    }
  } catch (error) {
    r.data = { error: error.message };
    r.code = 500;
  }
  await auditNow();
  return r;
}

// ─────────────────────────────────────────────────────────────────────────────
// Recuperación de contraseña (OTP por email / telegram)
// ─────────────────────────────────────────────────────────────────────────────

const RECOVERY_GENERIC_MESSAGE =
  "If the account exists and the selected channel is available, you will receive a verification code.";

const DEFAULT_RECOVERY_ENVIRONMENT = "prd";

const extractClientIp = (request) => {
  const headers = request?.headers || {};
  return (
    headers["x-forwarded-for"] || headers["x-real-ip"] || request?.socket?.remoteAddress || ""
  );
};

/**
 * GET /user/recovery/options
 * Devuelve los canales de recuperación globalmente habilitados (config de la
 * app system), sin información por-usuario para no filtrar la existencia de
 * cuentas. La GUI oculta los canales deshabilitados.
 */
export async function fnRecoveryOptions(params) {
  let r = { data: undefined, code: 204 };
  try {
    const environment =
      params?.request?.query?.environment || DEFAULT_RECOVERY_ENVIRONMENT;
    const config = await getRecoveryChannelConfig(environment);
    r.data = {
      email: { enabled: config.email.enabled },
      telegram: { enabled: config.telegram.enabled },
      environment,
    };
    r.code = 200;
  } catch (error) {
    console.error("[fnRecoveryOptions] error:", error.message);
    r.data = { error: error.message };
    r.code = 500;
  }
  return r;
}

/**
 * POST /user/forgotpassword
 * Body: { username, channel?: "email"|"telegram", environment?: "dev"|"qa"|"prd" }
 *
 * Genera un OTP de 6 dígitos y lo entrega por el canal pedido. Si el canal
 * pedido no es viable (no hay email en la cuenta, no hay Telegram vinculado),
 * cae al otro canal; si falla la entrega, reintenta por el otro canal. Nunca
 * envía por ambos. La respuesta es genérica y siempre 200 para no revelar la
 * existencia de la cuenta ni el resultado del envío.
 */
export async function fnForgotPassword(params) {
  let r = { data: undefined, code: 204 };

  try {
    const body = params?.request?.body || {};
    const username = String(body.username || "").trim();
    if (!username) {
      r.data = { error: "username field is required." };
      r.code = 400;
      return r;
    }

    const ip = extractClientIp(params.request);
    if (isRateLimited(ip, username)) {
      r.data = { success: true, message: RECOVERY_GENERIC_MESSAGE, channel: null };
      r.code = 200;
      return r;
    }
    markRecoveryAttempt(ip, username);

    const environment =
      String(body.environment || "").trim() ||
      params?.request?.query?.environment ||
      DEFAULT_RECOVERY_ENVIRONMENT;
    const config = await getRecoveryChannelConfig(environment);

    const requested = String(body.channel || "").trim().toLowerCase();
    const created = await createPasswordRecovery({
      username,
      channel: requested === "telegram" ? "telegram" : "email",
    });

    if (!created.found) {
      r.data = { success: true, message: RECOVERY_GENERIC_MESSAGE, channel: null };
      r.code = 200;
      return r;
    }

    const { otp, user, idrecovery } = created;
    const emailViable = config.email.enabled && !!user.email;
    const telegramViable =
      config.telegram.enabled && !!user.custom_data?.telegram_chat_id;

    let selected =
      requested === "telegram" ? "telegram" : emailViable ? "email" : "telegram";
    if (selected === "telegram" && !telegramViable && emailViable) selected = "email";
    if (selected === "email" && !emailViable && telegramViable) selected = "telegram";
    if ((selected === "email" && !emailViable) || (selected === "telegram" && !telegramViable)) {
      selected = null;
    }

    let delivery = null;
    if (selected === "email") {
      delivery = await deliverOtpByEmail({
        transport: config.email.transport,
        from: config.email.from,
        to: user.email,
        otp,
        username,
      });
    } else if (selected === "telegram") {
      delivery = await deliverOtpByTelegram({
        token: config.telegram.token,
        chatId: user.custom_data.telegram_chat_id,
        otp,
        username,
      });
    }

    if (!delivery || !delivery.ok) {
      // Fallback al canal alternativo si está disponible.
      if (selected === "email" && telegramViable) {
        delivery = await deliverOtpByTelegram({
          token: config.telegram.token,
          chatId: user.custom_data.telegram_chat_id,
          otp,
          username,
        });
        if (delivery?.ok) selected = "telegram";
        else selected = null;
      } else if (selected === "telegram" && emailViable) {
        delivery = await deliverOtpByEmail({
          transport: config.email.transport,
          from: config.email.from,
          to: user.email,
          otp,
          username,
        });
        if (delivery?.ok) selected = "email";
        else selected = null;
      } else {
        selected = null;
      }
    }

    if (selected) {
      await updatePasswordRecoveryChannel(idrecovery, selected);
      console.log(
        `[fnForgotPassword] OTP entregado por ${selected} para ${username} (ip ${ip})`,
      );
    }

    r.data = { success: true, message: RECOVERY_GENERIC_MESSAGE, channel: selected };
    r.code = 200;
  } catch (error) {
    console.error("[fnForgotPassword] error:", error.message);
    r.data = { success: true, message: RECOVERY_GENERIC_MESSAGE, channel: null };
    r.code = 200;
  }
  return r;
}

/**
 * POST /user/resetpassword/confirm
 * Body: { username, otp, newPassword }
 * Canjea el OTP (válido, no usado, vigente, máx. intentos) y cambia la clave.
 */
export async function fnResetPasswordConfirm(params) {
  let r = { data: undefined, code: 204 };
  try {
    const body = params?.request?.body || {};
    const username = String(body.username || "").trim();
    const otp = String(body.otp || "").trim();
    const newPassword = String(body.newPassword || "");

    if (!username || !otp || !newPassword) {
      r.data = { error: "username, otp and newPassword are required." };
      r.code = 400;
      return r;
    }

    const result = await consumePasswordRecovery({ username, otp, newPassword });
    if (result.success) {
      r.data = result;
      r.code = 200;
    } else {
      r.data = { success: false, error: result.error };
      if (result.code === "WEAK_PASSWORD") {
        r.code = 400;
      } else {
        r.code = 400;
      }
    }
  } catch (error) {
    console.error("[fnResetPasswordConfirm] error:", error.message);
    r.data = { error: error.message };
    r.code = 500;
  }
  await recordAudit(params, {
    action: AUDIT_ACTIONS.UPDATE,
    entity_type: AUDIT_ENTITY_TYPES.USER,
    entity_id: null,
    target_username: String((params?.request?.body || {}).username || "").trim() || null,
    status: r?.data?.success ?? r.code === 200,
    result_code: r.code,
    message:
      r?.data?.success ?? false
        ? "Password recovered via OTP"
        : r?.data?.error || "Password recovery failed",
  });
  return r;
}

/**
 * POST /user/linktelegram
 * Body: { chat_id }
 * Vincular el chat de Telegram a la cuenta autenticada (guarda el chat_id en
 * custom_data.telegram_chat_id). Solo el propio usuario puede vincular su chat.
 */
export async function fnLinkTelegram(params) {
  let r = { data: undefined, code: 204 };
  try {
    const adminUser = params?.request?.openfusionapi?.user?.admin;
    const iduser = adminUser?.iduser;
    if (!iduser) {
      r.data = { error: "Authenticated user is required." };
      r.code = 401;
      return r;
    }

    const chatId = params?.request?.body?.chat_id ?? params?.request?.query?.chat_id;
    if (chatId === undefined || chatId === null || chatId === "") {
      r.data = { error: "chat_id is required." };
      r.code = 400;
      return r;
    }

    const result = await linkTelegramChat(iduser, chatId);
    if (result.success) {
      r.data = result;
      r.code = 200;
    } else {
      r.data = result;
      r.code = 400;
    }
  } catch (error) {
    r.data = { error: error.message };
    r.code = 500;
  }
  await recordAudit(params, {
    action: AUDIT_ACTIONS.UPDATE,
    entity_type: AUDIT_ENTITY_TYPES.USER,
    entity_id: params?.request?.openfusionapi?.user?.admin?.iduser || null,
    status: r.code === 200,
    result_code: r.code,
    message: r.code === 200 ? "Telegram chat linked" : r?.data?.error || String(r.data || ""),
  });
  return r;
}

/**
 * POST /user/telegram/validate
 * Body: { telegram_user_id }
 * Verifica que el telegram_user_id corresponda a un usuario del sistema con su
 * chat de Telegram vinculado (custom_data.telegram_chat_id, que solo se puede
 * establecer tras un login correcto via /user/linktelegram). Es la pieza que
 * permite al bot comprobar que quien ejecuta comandos administrativos en un
 * grupo es un usuario validado, sin exponer custom_data.
 */
export async function fnValidateTelegramUser(params) {
  let r = { data: undefined, code: 204 };
  try {
    const body = params?.request?.body || {};
    const query = params?.request?.query || {};
    const raw = String(body.telegram_user_id ?? query.telegram_user_id ?? "").trim();
    if (!/^-?\d+$/.test(raw)) {
      r.data = { valid: false, error: "telegram_user_id is required." };
      r.code = 400;
      return r;
    }

    const users = (await getAllUsers()) || [];
    const found = users.find(
      (u) =>
        u &&
        u.enabled !== false &&
        String(u.custom_data?.telegram_chat_id ?? "") === raw,
    );
    if (!found) {
      r.data = { valid: false, telegram_user_id: raw };
      r.code = 200;
      return r;
    }

    const ctrl =
      found.ctrl && typeof found.ctrl === "object" && !Array.isArray(found.ctrl)
        ? found.ctrl
        : {};
    const fullName = [found.first_name, found.last_name].filter(Boolean).join(" ").trim();
    r.data = {
      valid: true,
      iduser: found.iduser,
      username: found.username,
      name: fullName || null,
      admin: ctrl.as_admin === true,
    };
    r.code = 200;
  } catch (error) {
    r.data = { valid: false, error: error.message };
    r.code = 500;
  }
  return r;
}

/**
 * POST /user/recoverycleanup
 * Elimina las solicitudes de recuperación expiradas/consumidas (mantenimiento).
 * Se ejecuta por interval task; por ser mantenimiento interno, access Local.
 */
export async function fnCleanupRecoveryTokens(params) {
  let r = { data: undefined, code: 204 };
  try {
    const result = await cleanupExpiredRecoveryTokens();
    r.data = result;
    r.code = 200;
  } catch (error) {
    r.data = { error: error.message };
    r.code = 500;
  }
  return r;
}
