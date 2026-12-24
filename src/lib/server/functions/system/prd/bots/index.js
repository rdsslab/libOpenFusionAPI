import {
  getBotCatalog,
  getBotById,
  getBotListingById,
  upsertBot,
  updateBotParams,
  deleteBot,
  enableBot,
  disableBot,
  restoreBotFromBackup,
} from "../../../../../db/bot.js";
import {
  getBotBackupByIdBot,
  getBotBackupByIdBotLightweight,
} from "../../../../../db/bot_backup.js";
import { getBotLogs } from "../../../../../db/bot_log.js";
import { parseBooleanFlag } from "../../../../parseBooleanFlag.js";
import { getAppVarsByIdApp } from "../../../../../db/appvars.js";
import { readBotSkill, readBotProviderSkill } from "../../../../botDocs.js";
import {
  recordAudit,
  AUDIT_ACTIONS,
  AUDIT_ENTITY_TYPES,
} from "../../../../audit/auditService.js";
import { hasPermission } from "../../../../permissions.js";
import {
  maskBotToken,
  maskBotTokens,
  maskBotSnapshot,
} from "../../../../runtime/botSecretPolicy.js";
import {
  validateBotParams,
  deepEqual,
} from "../../../../bot-manager/botParamsPolicy.js";

/**
 * ¿Puede este llamador ver el token de un bot en claro?
 *
 * El permiso es `bots:secrets` (o `as_admin`). No depende del parámetro
 * `include_token`: eso es lo que pide el cliente, no lo que le autoriza. Sin el
 * permiso, el token se devuelve enmascarado y el cliente lo sabe por
 * `token_revealed: false` + el motivo, para que la GUI pueda avisar en lugar de
 * quedarse en silencio.
 */
function botTokenRevealAllowed(params) {
  const user = params?.request?.openfusionapi?.user;
  // Un usuario interno viaja como `{admin: {...}}`; una API key como `{apikey: {...}}`.
  // El ctrl está dentro de `admin`: leerlo de `user.ctrl` daba siempre undefined y
  // el permiso nunca se concedía.
  const ctrl = user?.admin?.ctrl || user?.ctrl || null;
  const environment = params?.request?.openfusionapi?.handler?.params?.environment;
  const allowed = hasPermission(ctrl, environment, "bots", "secrets");
  return { allowed, ctrl, environment };
}

export async function fnGetAllBots(params) {
  let r = { code: 204, data: undefined };
  try {
    r.data = await getBotCatalog();
    r.code = 200;
  } catch (error) {
    r.data = error;
    r.code = 500;
  }
  return r;
}

export async function fnListBots(params) {
  let r = { code: 200, data: undefined };
  try {
    const query = params.request.query || {};
    const wants = (v) => v === "true" || v === true;

    // El token en claro es cosa de `bots:secrets`, no de `bots:read`.
    const reveal = botTokenRevealAllowed(params);
    const includeToken = wants(query.include_token) && reveal.allowed;
    if (wants(query.include_token) && !reveal.allowed) {
      await recordAudit(params, {
        action: AUDIT_ACTIONS.SECRET_REVEAL,
        entity_type: AUDIT_ENTITY_TYPES.BOT,
        entity_id: query.idbot || null,
        status: false,
        result_code: 200,
        message: "bot token reveal denied (bots:secrets required); masked",
      });
    }

    // If idbot is provided, return a single bot (GET /bots?idbot=...).
    //
    // El camino por idbot usa la MISMA proyección que el catálogo, para que `token` y `code`
    // sigan siendo cosa que hay que pedir explícitamente. Antes llamaba a `getBotById`, que
    // hace `findByPk` sin restringir atributos y por tanto devolvía la fila completa: el
    // mismo endpoint entregaba la credencial del bot en el detalle y la ocultaba en la lista.
    if (query.idbot) {
      const bot = await getBotListingById(query.idbot, {
        include_code: wants(query.include_code),
        include_token: includeToken,
      });
      if (!bot) {
        r.code = 404;
        r.data = { success: false, error: "Bot not found" };
      } else {
        r.data = {
          success: true,
          data: includeToken ? bot : maskBotToken(bot),
          token_revealed: includeToken,
          ...(includeToken ? {} : { token_masked_reason: "bots:secrets required" }),
        };
      }
      return r;
    }

    const {
      idapp,
      environment,
      provider,
      enabled,
      include_code,
      limit,
      offset,
    } = query;

    const bots = await getBotCatalog({
      idapp,
      environment,
      provider,
      enabled:
        enabled !== undefined
          ? enabled === "true" || enabled === true
          : undefined,
      include_code: include_code === "true" || include_code === true,
      include_token: includeToken,
      limit,
      offset,
    });

    r.data = {
      success: true,
      data: includeToken ? bots : maskBotTokens(bots),
      token_revealed: includeToken,
      ...(includeToken ? {} : { token_masked_reason: "bots:secrets required" }),
    };
  } catch (error) {
    console.error("[fnListBots] error:", error);
    r.data = { success: false, error: error?.message || String(error) };
    r.code = 500;
  }
  return r;
}

// Kept for backward compatibility; prefer GET /bots?idbot=<idbot>.
export async function fnGetBotData(params) {
  let r = { code: 200, data: undefined };
  try {
    const idbot = params.request.query?.idbot;
    const query = params.request.query || {};
    const wants = (v) => v === "true" || v === true;
    const reveal = botTokenRevealAllowed(params);
    const includeToken = wants(query.include_token) && reveal.allowed;
    // Antes usaba getBotById, que es un findByPk sin attributes: devolvía la fila
    // completa, token incluido, sin que nadie lo pidiera. Ahora pasa por la misma
    // proyección (y la misma política) que el catálogo.
    const bot = await getBotListingById(idbot, {
      include_code: wants(query.include_code),
      include_token: includeToken,
    });
    if (!bot) {
      r.code = 404;
      r.data = { success: false, error: "Bot not found" };
    } else {
      r.data = {
        success: true,
        data: includeToken ? bot : maskBotToken(bot),
        token_revealed: includeToken,
        ...(includeToken ? {} : { token_masked_reason: "bots:secrets required" }),
      };
    }
  } catch (error) {
    console.error("[fnGetBotData] error:", error);
    r.data = { success: false, error: error?.message || String(error) };
    r.code = 500;
  }
  return r;
}

/**
 * Si el token es una referencia a una variable de aplicación (`$_...`), avisa cuando
 * esa variable todavía no existe para el ambiente destino. No bloquea el upsert: la
 * variable puede crearse después, y el bot solo la necesita al arrancar.
 *
 * @returns {Promise<string|undefined>} mensaje de advertencia, o undefined si todo ok.
 */
async function checkBotTokenAppVar(data) {
  const token = String(data.token ?? "").trim();
  if (!token.startsWith("$_")) return undefined;

  const environment = String(data.environment || "prd").toLowerCase();

  try {
    const vars = await getAppVarsByIdApp(data.idapp);
    const found = (vars || []).some((v) => {
      const plain = v?.toJSON ? v.toJSON() : v;
      return (
        plain?.name === token &&
        String(plain?.environment || "").toLowerCase() === environment
      );
    });

    if (found) return undefined;

    return (
      `Token references the application variable '${token}', but it is not defined for ` +
      `environment '${environment}'. Create it with appvar_upsert or the bot will fail to ` +
      `start with a bot_token_error log.`
    );
  } catch (error) {
    console.error("[fnUpsertBot] token appvar check failed:", error);
    return undefined;
  }
}

/**
 * Accede al BotManager vivo para descartar el backoff en memoria de un bot.
 *
 * Habilitar o editar un bot es una petición explícita de reintento inmediato. Sin esto,
 * el `cooldownUntil` que dejó el último fallo seguía vigente y `startBot` rechazaba el
 * arranque con `BOT_COOLDOWN`, de modo que ni siquiera la intervención manual servía
 * hasta que venciera la espera.
 *
 * @param {Object} params contexto de la función de sistema
 * @param {string} idbot
 * @param {string} reason
 */
function resetBotBackoff(params, idbot, reason) {
  try {
    const task =
      params?.reply?.openfusionapi?.server?.backgroundTasks?.botLifecycleTask;
    if (!task) return;
    task.manager.resetFailureState(idbot, reason);
    // Sincroniza de inmediato en lugar de esperar al ciclo de 10 s.
    task.runOnce().catch((err) => {
      console.error("[bots] runOnce after backoff reset failed:", err);
    });
  } catch (error) {
    // Nunca debe tumbar la respuesta HTTP: es una optimización de latencia.
    console.error("[bots] resetBotBackoff failed:", error);
  }
}

/**
 * Si el bot había sido apagado POR EL SISTEMA tras fallos permanentes y el usuario acaba
 * de cambiar el token o el código, se re-habilita solo.
 *
 * Corregir la causa es el remedio natural; exigir además un toggle manual convierte un
 * error ya resuelto en una tarea pendiente. Un bot apagado por el usuario
 * (`disabled_by = 'user'`) nunca se re-habilita solo: esa decisión es suya.
 *
 * @param {Object} data payload del upsert, mutado en sitio
 * @returns {Promise<string|undefined>} nota informativa para la respuesta
 */
async function reviveSystemDisabledBot(data) {
  if (!data.idbot) return undefined;
  // Un `enabled` explícito en el payload manda: no adivinar por encima del usuario.
  if (data.enabled !== undefined) return undefined;

  const existing = await getBotById(data.idbot);
  if (!existing) return undefined;

  const plain = existing.toJSON ? existing.toJSON() : existing;
  if (plain.enabled || plain.disabled_by !== "system") return undefined;

  const configChanged =
    (data.token !== undefined && data.token !== plain.token) ||
    (data.code !== undefined && data.code !== plain.code);
  if (!configChanged) return undefined;

  data.enabled = true;
  data.disabled_by = null;
  data.disabled_reason = null;
  data.failure_count = 0;
  data.runtime_status = "STOPPED";
  data.next_retry_at = null;

  return (
    `Bot was auto-disabled by the system (${plain.disabled_reason || "permanent failure"}). ` +
    `Its token/code changed, so it was re-enabled automatically and will start on the next cycle.`
  );
}

export async function fnUpsertBot(params) {
  let r = { code: 200, data: undefined };
  try {
    const data = params.request.body || {};

    // ── Parche parcial de params: { idbot, params } ─────────────────────────
    // Re-parameterizar un bot sin reenviar idapp/token/code/name (lo necesitan
    // la GUI, los agentes y el runtime del propio bot vía ofapi.botParams).
    // Solo se aceptan ESAS dos claves; cualquier otra forma cae en el upsert
    // completo de abajo, cuyo contrato no cambia. Los params pasan por la misma
    // política que el helper del sandbox (sin claves sensibles, JSON seguro,
    // tamaño acotado) y el resultado es idempotente: escribir params idénticos
    // no crea versión ni reinicia el worker (el hash de configuración cambiaría).
    const dataKeys = Object.keys(data);
    const isParamsPatch =
      typeof data.idbot === "string" &&
      data.idbot.length > 0 &&
      data.params !== undefined &&
      dataKeys.length === 2 &&
      dataKeys.includes("idbot") &&
      dataKeys.includes("params");

    if (isParamsPatch) {
      const existing = await getBotById(data.idbot);
      if (!existing) {
        r.code = 404;
        r.data = { success: false, error: "Bot not found" };
        return r;
      }
      const plain = existing.toJSON ? existing.toJSON() : existing;

      const validation = validateBotParams(data.params);
      if (!validation.ok) {
        r.code = 400;
        r.data = { success: false, error: validation.error };
        return r;
      }

      const currentParams =
        plain.params && typeof plain.params === "object" && !Array.isArray(plain.params)
          ? plain.params
          : {};

      if (deepEqual(currentParams, validation.value)) {
        // Idempotente: sin escritura no hay versión nueva ni reinicio por hash.
        r.data = {
          success: true,
          data: { idbot: data.idbot, params: validation.value, changed: false },
          created: false,
        };
        return r;
      }

      const updated = await updateBotParams(data.idbot, validation.value);
      if (!updated) {
        // Carrera: el bot se borró entre la lectura y la escritura.
        r.code = 404;
        r.data = { success: false, error: "Bot not found" };
        return r;
      }

      // El parche versiona el cambio como toda escritura de configuración del
      // bot (snapshot completo con los params nuevos; dedup por hash). Un fallo
      // del respaldo nunca tumba la respuesta, igual que en upsertBot.
      try {
        const { createBotBackup } = await import("../../../../../db/bot_backup.js");
        await createBotBackup({
          data: { ...plain, params: validation.value },
          idbot: data.idbot,
        });
      } catch (backupError) {
        console.error("[fnUpsertBot] Error creating bot backup for params patch:", backupError);
      }

      // Un cambio de params es un cambio de configuración: petición implícita
      // de reintento, igual que el upsert completo (el hash reiniciará el
      // worker, pero solo si el cooldown no lo bloquea).
      resetBotBackoff(params, data.idbot, "params_changed");

      r.data = {
        success: true,
        data: { idbot: data.idbot, params: validation.value, changed: true },
        created: false,
      };

      await recordAudit(params, {
        action: AUDIT_ACTIONS.UPDATE,
        entity_type: AUDIT_ENTITY_TYPES.BOT,
        entity_id: data.idbot,
        idapp: plain.idapp,
        environment: plain.environment || null,
        before: { params: currentParams },
        after: { params: validation.value },
        status: true,
        result_code: 200,
      });
      return r;
    }

    // ── Upsert completo (contrato sin cambios) ──────────────────────────────
    if (!data.idapp || !data.token || !data.code || !data.name) {
      r.code = 400;
      r.data = {
        success: false,
        error: "Missing required fields: idapp, token, code, name",
      };
      return r;
    }
    if (!data.provider) {
      data.provider = "telegram";
    }
    // Sequelize upsert on SQLite may return created=null; infer from request.
    const requestedIdBot = data.idbot;
    const warning = await checkBotTokenAppVar(data);
    const revived = await reviveSystemDisabledBot(data);
    const { result, created, previous } = await upsertBot(data);
    const wasCreated = typeof created === "boolean" ? created : !requestedIdBot;
    // Un cambio de configuración es una petición implícita de reintento: el hash de
    // config del manager reiniciará el worker, pero solo si el cooldown no lo bloquea.
    if (requestedIdBot) resetBotBackoff(params, requestedIdBot, "config_changed");
    // El cliente acaba de enviar el token: devolvérselo no aporta nada y lo deja
    // en el historial de la respuesta.
    r.data = { success: true, data: maskBotToken(result), created: wasCreated };
    if (warning) r.data.warning = warning;
    if (revived) r.data.info = revived;

    await recordAudit(params, {
      action: previous ? AUDIT_ACTIONS.UPDATE : AUDIT_ACTIONS.CREATE,
      entity_type: AUDIT_ENTITY_TYPES.BOT,
      entity_id: result.idbot,
      idapp: data.idapp,
      environment: result.environment || data.environment || null,
      before: previous,
      after: result,
      status: true,
      result_code: 200,
    });
  } catch (error) {
    console.error("[fnUpsertBot] error:", error);
    r.data = { success: false, error: error?.message || String(error) };
    r.code = 500;
    await recordAudit(params, {
      action: AUDIT_ACTIONS.UPDATE,
      entity_type: AUDIT_ENTITY_TYPES.BOT,
      entity_id: params?.request?.body?.idbot || null,
      idapp: params?.request?.body?.idapp || null,
      before: null,
      after: null,
      status: false,
      result_code: 500,
      message: error?.message || String(error),
    });
  }
  return r;
}

export async function fnDeleteBot(params) {
  let r = { code: 200, data: undefined };
  try {
    const idbot = params.request.query?.idbot || params.request.body?.idbot;
    const previousBot = await getBotById(idbot);
    const success = await deleteBot(idbot);
    if (!success) {
      r.code = 404;
      r.data = { success: false, error: "Bot not found" };
    } else {
      r.data = { success: true };
    }
    await recordAudit(params, {
      action: AUDIT_ACTIONS.DELETE,
      entity_type: AUDIT_ENTITY_TYPES.BOT,
      entity_id: idbot,
      idapp: previousBot?.idapp || null,
      environment: previousBot?.environment || null,
      before: previousBot,
      after: null,
      status: success,
      result_code: success ? 200 : 404,
    });
  } catch (error) {
    console.error("[fnDeleteBot] error:", error);
    r.data = { success: false, error: error?.message || String(error) };
    r.code = 500;
    await recordAudit(params, {
      action: AUDIT_ACTIONS.DELETE,
      entity_type: AUDIT_ENTITY_TYPES.BOT,
      entity_id: params?.request?.query?.idbot || params?.request?.body?.idbot || null,
      before: null,
      after: null,
      status: false,
      result_code: 500,
      message: error?.message || String(error),
    });
  }
  return r;
}

export async function fnEnableDisableBot(params) {
  let r = { code: 200, data: undefined };
  try {
    const idbot = params.request.query?.idbot || params.request.body?.idbot;
    const { enabled } = params.request.body || {};
    if (enabled === undefined) {
      r.code = 400;
      r.data = { success: false, error: "Missing required field: enabled" };
      return r;
    }
    const shouldEnable = enabled === true || enabled === "true";
    let success = false;
    if (shouldEnable) {
      success = await enableBot(idbot);
    } else {
      // `by: "user"` es lo que impide que el sistema lo vuelva a encender solo: un
      // apagado deliberado del operador se respeta siempre.
      success = await disableBot(idbot, { by: "user" });
    }
    if (!success) {
      r.code = 404;
      r.data = { success: false, error: "Bot not found" };
    } else {
      // `Bot.update` en bloque no dispara el hook de invalidación, así que el reintento
      // inmediato hay que pedirlo aquí de forma explícita.
      if (shouldEnable) resetBotBackoff(params, idbot, "manual_enable");
      r.data = { success: true, enabled: shouldEnable };
    }
    await recordAudit(params, {
      action: shouldEnable ? AUDIT_ACTIONS.ENABLE : AUDIT_ACTIONS.DISABLE,
      entity_type: AUDIT_ENTITY_TYPES.BOT,
      entity_id: idbot,
      status: success,
      result_code: success ? 200 : 404,
      after: { enabled: shouldEnable },
    });
  } catch (error) {
    console.error("[fnEnableDisableBot] error:", error);
    r.data = { success: false, error: error?.message || String(error) };
    r.code = 500;
    await recordAudit(params, {
      action: AUDIT_ACTIONS.DISABLE,
      entity_type: AUDIT_ENTITY_TYPES.BOT,
      entity_id: params?.request?.query?.idbot || params?.request?.body?.idbot || null,
      status: false,
      result_code: 500,
      message: error?.message || String(error),
    });
  }
  return r;
}

/**
 * Historial de versiones de la configuración de un bot.
 *
 * Por defecto responde en modo ligero: el snapshot completo contiene el token del bot,
 * así que solo se devuelve cuando se pide `lightweight: false` explícitamente.
 */
export async function fnGetBotBackupByIdBot(params) {
  let r = { code: 200, data: undefined };
  try {
    const query = params.request.query || {};
    const body = params.request.body || {};
    const idbot = query.idbot || body.idbot;

    if (!idbot) {
      r.code = 400;
      r.data = { success: false, error: "Missing required field: idbot" };
      return r;
    }

    const rawLightweight =
      query.lightweight !== undefined ? query.lightweight : body.lightweight;
    const lightweight =
      rawLightweight === undefined
        ? true
        : rawLightweight === true || rawLightweight === "true";

    const reveal = botTokenRevealAllowed(params);
    if (lightweight) {
      r.data = await getBotBackupByIdBotLightweight(idbot);
    } else {
      const snapshot = await getBotBackupByIdBot(idbot);
      // El snapshot completo contiene el token del bot igual que la fila: sin el
      // permiso sale redactado.
      r.data = reveal.allowed
        ? snapshot
        : { ...maskBotSnapshot(snapshot), token_revealed: false, token_masked_reason: "bots:secrets required" };
    }
  } catch (error) {
    console.error("[fnGetBotBackupByIdBot] error:", error);
    r.data = { success: false, error: error?.message || String(error) };
    r.code = 500;
  }
  return r;
}

/**
 * Rollback de un bot a una versión concreta del historial.
 */
export async function fnBotRestoreBackup(params) {
  let r = { code: 200, data: undefined };
  try {
    const idbackup =
      params?.request?.query?.idbackup || params?.request?.body?.idbackup;

    if (!idbackup) {
      r.code = 400;
      r.data = { success: false, error: "Missing required field: idbackup" };
      return r;
    }

    const result = await restoreBotFromBackup(idbackup);
    // Igual que en el upsert: restaurar es un cambio de configuración y por tanto una
    // petición implícita de reintento, así que el worker debe reiniciarse ya.
    resetBotBackoff(params, result.idbot, "config_changed");
    r.data = result;
  } catch (error) {
    console.error("[fnBotRestoreBackup] error:", error);
    r.data = { success: false, error: error?.message || String(error) };
    r.code = 500;
  }
  return r;
}

export async function fnGetBotSkill(params) {
  let r = { code: 204, data: undefined };
  try {
    r.data = await readBotSkill();
    r.code = 200;
  } catch (error) {
    console.error("[fnGetBotSkill] error:", error);
    r.data = { error: error?.message || String(error) };
    r.code = 500;
  }
  return r;
}

export async function fnGetBotProviderSkill(params) {
  let r = { code: 204, data: undefined };
  try {
    const provider = String(
      params.request.query?.provider ?? params.request.body?.provider ?? ""
    )
      .trim()
      .toLowerCase();

    if (!provider) {
      r.code = 400;
      r.data = {
        error:
          "Parameter 'provider' is required. Call get_bot_skill to list the documented providers.",
      };
      return r;
    }

    r.data = await readBotProviderSkill(provider);
    r.code = 200;
  } catch (error) {
    const message = error?.message || String(error);
    console.error("[fnGetBotProviderSkill] error:", message);
    r.data = { error: message };
    if (/not found/i.test(message)) {
      r.code = 404;
    } else if (/invalid|denied/i.test(message)) {
      r.code = 400;
    } else {
      r.code = 500;
    }
  }
  return r;
}

export async function fnGetBotLogs(params) {
  let r = { code: 204, data: undefined };
  try {
    const query = params.request.query || {};
    const body = params.request.body || {};
    const merged = { ...query, ...body };

    // Normalizar `lightweight` a booleano real: por query string llega como
    // "true"/"false" (string truthy que rompía `lightweight=false` y dejaba
    // `message`, `metadata` y `provider_response` fuera de la respuesta). El
    // body JSON puede traerlo como booleano real y tiene prioridad. Si no se
    // envía se deja sin tocar para que getBotLogs aplique su default (true).
    if (query.lightweight !== undefined || body.lightweight !== undefined) {
      const raw =
        body.lightweight !== undefined
          ? body.lightweight
          : query.lightweight;
      merged.lightweight = parseBooleanFlag(raw);
    }

    const {
      idbot,
      idapp,
      event,
      environment,
      provider,
      error_type,
      trace_id,
      log_level,
      last_hours,
      limit,
      offset,
      start_date,
      end_date,
      order,
      orderDirection,
      lightweight,
    } = merged;

    if (!idbot) {
      r.code = 400;
      r.data = { success: false, error: "Missing required field: idbot" };
      return r;
    }

    const logs = await getBotLogs({
      idbot,
      idapp,
      event,
      environment,
      provider,
      error_type,
      trace_id,
      log_level: log_level !== undefined ? Number(log_level) : undefined,
      last_hours: last_hours !== undefined ? Number(last_hours) : 24,
      limit: limit !== undefined ? Number(limit) : 200,
      offset: offset !== undefined ? Number(offset) : 0,
      start_date,
      end_date,
      order,
      orderDirection,
      lightweight,
    });

    r.data = { success: true, data: logs };
    r.code = 200;
  } catch (error) {
    console.error("[fnGetBotLogs] error:", error);
    r.data = { success: false, error: error?.message || String(error) };
    r.code = 500;
  }
  return r;
}
