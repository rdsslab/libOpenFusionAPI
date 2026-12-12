import {
  getIntervalTask,
  upsertIntervalTask,
  deleteIntervalTask,
  runNowIntervalTask,
  resetIntervalTaskAttempts,
  getIntervalTaskById,
  esUUIDTask,
} from "../../../../../db/interval_task.js";
import { findDuplicateTaskGroups } from "../../../../../db/interval_task_duplicates.js";
import { getIntervalTaskRuns } from "../../../../../db/interval_task_run.js";
import { getEndpointById } from "../../../../../db/endpoint.js";
import { validateCron, describeTaskTimeoutMismatch } from "../../../../../timer/schedule.js";
import { toStringList } from "../../../../../db/utils.js";
import { readIntervalTaskSkill } from "../../../../intervalTaskDocs.js";
import {
  recordAudit,
  AUDIT_ACTIONS,
  AUDIT_ENTITY_TYPES,
} from "../../../../audit/auditService.js";

function wakeIntervalTaskWorker(params) {
  params?.reply?.openfusionapi?.server?.TasksInterval?.wake?.();
}

/**
 * Compara el `exec_time_limit` guardado con el `timeout` real del endpoint
 * apuntado. Devuelve null cuando no hay nada que avisar, incluido el caso en que
 * el endpoint ya no existe o no se puede leer: un aviso que falla al construirse
 * no debe tumbar un upsert que sí es válido.
 *
 * @param {object} task
 * @returns {Promise<string|null>}
 */
async function collectTimeoutMismatchWarning(task) {
  const idendpoint = task?.idendpoint;
  if (!idendpoint) return null;

  try {
    const endpoint = await getEndpointById(idendpoint);
    if (!endpoint) return null;
    const plain = typeof endpoint?.get === "function" ? endpoint.get({ plain: true }) : endpoint;
    return describeTaskTimeoutMismatch(task, plain?.timeout);
  } catch (error) {
    console.warn(
      `[interval_tasks] Could not compare exec_time_limit with the endpoint timeout: ${error.message}`,
    );
    return null;
  }
}

export async function fnGetIntervalTasksByIdApp(params) {
  let r = { code: 200, data: undefined };
  try {
    r.data = await getIntervalTask({
      app: { idapp: params.request.query.idapp },
    });
    r.code = 200;
  } catch (error) {
    console.log(error);

    r.data = error;
    r.code = 500;
  }
  return r;
}

/**
 * Detecta tareas que llaman al mismo endpoint con los mismos `params` (identidad
 * operativa `idendpoint + params`). Solo lectura.
 *
 * No es un error por sí mismo: la misma llamada programada a horas distintas puede
 * ser intencional, y por eso cada grupo trae `same_schedule`. `same_schedule: true`
 * (mismo horario) es el patrón del seed duplicado en bases anteriores a la migración
 * a UUID; `false` suele ser una decisión deliberada y no requiere acción.
 *
 * `idapp` es opcional: sin él se revisan todas las aplicaciones, que es lo que quiere
 * un operador revisando el servidor. Con `idapp`, solo esa aplicación.
 */
export async function fnListIntervalTaskDuplicates(params) {
  let r = { code: 200, data: undefined };
  try {
    const query = params?.request?.query || {};
    const body = params?.request?.body || {};
    const idapp = String(query.idapp || body.idapp || "").trim();

    const tasks = await getIntervalTask(idapp ? { app: { idapp } } : {});
    const groups = findDuplicateTaskGroups(tasks);

    r.data = {
      idapp: idapp || null,
      total_tasks: tasks.length,
      duplicate_groups: groups.length,
      duplicate_tasks: groups.reduce((total, group) => total + group.count, 0),
      groups,
    };
    r.code = 200;
  } catch (error) {
    console.error("[fnListIntervalTaskDuplicates]", error);
    r.data = { error: error?.message || String(error) };
    r.code = 500;
  }
  return r;
}

export async function fnUpsertIntervalTask(params) {
  let r = { data: undefined, code: 204 };
  try {
    const body = params.request.body || {};

    // `idendpoint` sólo es obligatorio al crear: en un UPDATE parcial se conserva el de la
    // fila. No puede expresarse en el json_schema porque el normalizador de MCP descarta
    // `if`/`then`, así que la condición vive aquí.
    if (body.idtask === undefined || body.idtask === null) {
      if (!body.idendpoint) {
        r.data = {
          error: "idendpoint is required to create an interval task",
          code: "MISSING_IDENDPOINT",
        };
        r.code = 400;
        await recordAudit(params, {
          action: AUDIT_ACTIONS.CREATE,
          entity_type: AUDIT_ENTITY_TYPES.INTERVAL_TASK,
          entity_id: body.idtask || null,
          idapp: body.idapp || null,
          status: false,
          result_code: 400,
          message: r.data.error,
        });
        return r;
      }
    }

    // Una expresión cron inválida dejaría la tarea sin próxima ejecución y sin ningún
    // aviso: se rechaza al guardar, no al ejecutar.
    if (body.schedule_mode === "cron") {
      if (!body.cron) {
        r.data = { error: "cron is required when schedule_mode is 'cron'" };
        r.code = 400;
        await recordAudit(params, {
          action: AUDIT_ACTIONS.UPDATE,
          entity_type: AUDIT_ENTITY_TYPES.INTERVAL_TASK,
          entity_id: body.idtask || null,
          idapp: body.idapp || null,
          status: false,
          result_code: 400,
          message: r.data.error,
        });
        return r;
      }

      const check = validateCron(body.cron, body.timezone);
      if (!check.valid) {
        r.data = { error: `Invalid cron expression: ${check.error}` };
        r.code = 400;
        await recordAudit(params, {
          action: AUDIT_ACTIONS.UPDATE,
          entity_type: AUDIT_ENTITY_TYPES.INTERVAL_TASK,
          entity_id: body.idtask || null,
          idapp: body.idapp || null,
          status: false,
          result_code: 400,
          message: r.data.error,
        });
        return r;
      }
    }

    const upserted = await upsertIntervalTask(body);
    r.data = { result: upserted.result, created: upserted.created };
    r.code = 200;
    wakeIntervalTaskWorker(params);

    // Aviso, no rechazo: la incoherencia entre `exec_time_limit` y el timeout del
    // endpoint es legal y a veces intencionada, pero hace que `exec_time_limit`
    // parezca una red de seguridad que no puede llegar a activarse. Se devuelve
    // dentro del 200 para que un cliente que ignore el campo no se rompa.
    const mismatch = await collectTimeoutMismatchWarning(upserted.result);
    if (mismatch) {
      r.data.warnings = [mismatch];
      console.warn(`[interval_tasks] ${mismatch}`);
    }

    await recordAudit(params, {
      action: upserted.previous ? AUDIT_ACTIONS.UPDATE : AUDIT_ACTIONS.CREATE,
      entity_type: AUDIT_ENTITY_TYPES.INTERVAL_TASK,
      entity_id: upserted.result.idtask,
      idapp: upserted.result.idapp,
      environment: upserted.result.environment || null,
      before: upserted.previous,
      after: upserted.result,
      status: true,
      result_code: 200,
    });
  } catch (error) {
    if (error?.code === "INVALID_TASK_SCHEDULE") {
      r.data = { error: error.message, code: error.code };
      r.code = 400;
      await recordAudit(params, {
        action: AUDIT_ACTIONS.UPDATE,
        entity_type: AUDIT_ENTITY_TYPES.INTERVAL_TASK,
        entity_id: params?.request?.body?.idtask || null,
        idapp: params?.request?.body?.idapp || null,
        status: false,
        result_code: 400,
        message: error.message,
      });
      return r;
    }

    if (error?.code === "INTERVAL_TASK_NOT_FOUND") {
      r.data = { error: error.message, code: error.code };
      r.code = 404;
      await recordAudit(params, {
        action: AUDIT_ACTIONS.UPDATE,
        entity_type: AUDIT_ENTITY_TYPES.INTERVAL_TASK,
        entity_id: params?.request?.body?.idtask || null,
        idapp: params?.request?.body?.idapp || null,
        status: false,
        result_code: 404,
        message: error.message,
      });
      return r;
    }

    r.data = error;
    r.code = 500;
    await recordAudit(params, {
      action: AUDIT_ACTIONS.UPDATE,
      entity_type: AUDIT_ENTITY_TYPES.INTERVAL_TASK,
      entity_id: params?.request?.body?.idtask || null,
      idapp: params?.request?.body?.idapp || null,
      status: false,
      result_code: 500,
      message: error?.message || String(error),
    });
  }
  return r;
}

export async function fnGetIntervalTaskSkill(params) {
  let r = { code: 204, data: undefined };
  try {
    r.data = await readIntervalTaskSkill();
    r.code = 200;
  } catch (error) {
    console.error("[fnGetIntervalTaskSkill] error:", error);
    r.data = { error: error?.message || String(error) };
    r.code = 500;
  }
  return r;
}

export async function fnGetIntervalTaskRuns(params) {
  let r = { code: 200, data: undefined };
  try {
    const query = params.request.query || {};
    const body = params.request.body || {};
    const merged = { ...query, ...body };
    r.data = await getIntervalTaskRuns(merged.idtask, {
      limit: merged.limit,
      status: merged.status !== undefined ? Number(merged.status) : undefined,
      include_response: merged.include_response === true,
    });
    r.code = 200;
  } catch (error) {
    console.log(error);

    r.data = error;
    r.code = 500;
  }
  return r;
}

export async function fnRunIntervalTaskNow(params) {
  let r = { code: 200, data: undefined };
  try {
    const body = params.request.body || {};
    const result = await runNowIntervalTask(body.idtask);

    r.data = result;
    // `runNowIntervalTask` fija `code: 409` cuando la tarea está apagada o suspendida,
    // para que el rechazo sea legible por máquina (`reason: TASK_DISABLED` si la apagó
    // el usuario, `reason: TASK_SUSPENDED` si la suspendió el planificador) y no se
    // confunda con un error genérico. El resto de rechazos (no existe, en ejecución)
    // conservan 400.
    r.code = result.success ? 200 : result.code || 400;
    if (result.success) wakeIntervalTaskWorker(params);
  } catch (error) {
    r.data = error;
    r.code = 500;
  }
  return r;
}

export async function fnResetIntervalTaskAttempts(params) {
  let r = { code: 200, data: undefined };
  try {
    const body = params.request.body || {};
    const result = await resetIntervalTaskAttempts(body.idtask);

    r.data = result;
    r.code = result.success ? 200 : 400;
    if (result.success) wakeIntervalTaskWorker(params);
  } catch (error) {
    r.data = error;
    r.code = 500;
  }
  return r;
}

export async function fnStopIntervalTaskRun(params) {
  let r = { code: 200, data: undefined };
  try {
    const body = params.request.body || {};
    const idtask = body.idtask;

    if (idtask === undefined || idtask === null) {
      r.data = { error: "idtask is required", code: "MISSING_IDTASK" };
      r.code = 400;
      return r;
    }

    // El `idtask` de una tarea es un string UUID. Consultar la columna uuid con un
    // entero heredado de antes de la migración lanza 22P02 en PostgreSQL y tumbaría la
    // llamada entera, así que un id no-UUID se responde igual que uno inexistente.
    if (!esUUIDTask(idtask)) {
      r.data = {
        error: `Interval task ${idtask} not found`,
        code: "INTERVAL_TASK_NOT_FOUND",
      };
      r.code = 404;
      return r;
    }

    const task = await getIntervalTaskById(idtask);
    if (!task) {
      r.data = {
        error: `Interval task ${idtask} not found`,
        code: "INTERVAL_TASK_NOT_FOUND",
      };
      r.code = 404;
      return r;
    }

    // La orden va al worker a través del supervisor de tareas (`TasksInterval`), que es
    // quien habla con el hilo que ejecuta los fetch. El resultado tiene que ser
    // conservador: si no llega ack, no se promete un aborto que no se confirmó.
    const tasksInterval = params?.reply?.openfusionapi?.server?.TasksInterval;
    const outcome = tasksInterval?.abortRun
      ? await tasksInterval.abortRun(idtask)
      : { stopped: false, reason: "WORKER_UNAVAILABLE" };

    r.data = {
      stopped: outcome.stopped === true,
      reason: outcome.reason || null,
      message: outcome.stopped
        ? "The in-flight execution was stopped."
        : "The task has no in-flight execution to stop.",
    };
    r.code = 200;
  } catch (error) {
    r.data = error;
    r.code = 500;
  }
  return r;
}

export async function fndeleteIntervalTask(params) {
  let r = { code: 204, data: undefined };
  try {
    // El body es `{ idtask }` con un id o un array de ids. Antes se pasaba el
    // body entero como valor del `where`, lo que obligaba a enviar el id pelado
    // y hacía imposible declarar un json_schema de objeto para la tool MCP.
    // Se acepta el body crudo como respaldo para los clientes HTTP antiguos.
    //
    // Un endpoint DELETE nunca llega por MCP con body: el handler de MCP (mcp.js)
    // usa uFetch, que para GET/HEAD/DELETE serializa el payload como query string.
    // Si no se lee también de `request.query`, `idtask` es siempre undefined y la
    // tool `delete_interval_task` falla con "invalid undefined value".
    const body = params.request.body;
    const raw =
      (body && typeof body === "object" && !Array.isArray(body) ? body.idtask : body)
      ?? params.request.query?.idtask;

    // Normaliza array o CSV a lista antes de la auditoria: sin esto, el CSV de un
    // DELETE en lote se registraba como un unico `entity_id: "a,b"`.
    const idtask = toStringList(raw);

    r.data = await deleteIntervalTask(idtask);
    r.code = 200;
    if (r.data) wakeIntervalTaskWorker(params);

    const ids = idtask || [];
    await recordAudit(params, {
      action: AUDIT_ACTIONS.DELETE,
      entity_type: AUDIT_ENTITY_TYPES.INTERVAL_TASK,
      entity_id: ids.length === 1 ? ids[0] : null,
      idapp: null,
      status: Boolean(r.data),
      result_code: r.data ? 200 : 404,
      message: ids.length > 1 ? `Deleted ${ids.length} interval task(s)` : null,
    });
  } catch (error) {
    r.data = error;
    r.code = 500;
    await recordAudit(params, {
      action: AUDIT_ACTIONS.DELETE,
      entity_type: AUDIT_ENTITY_TYPES.INTERVAL_TASK,
      entity_id: null,
      status: false,
      result_code: 500,
      message: error?.message || String(error),
    });
  }
  return r;
}

/**
 * Endpoint interno para que los handlers consulten si un abortToken fue abortado.
 * GET /system/interval-tasks/abort-check/:token
 * Responde 204 si no abortado, 410 si abortado (Gone).
 *
 * El token ES el secreto (UUID v4 por corrida) y la ruta está restrictida a
 * loopback: quien lo tiene ya es un proceso de la máquina. Ver src/lib/index.js.
 */
export async function fnAbortCheck(params) {
  let r = { code: 204, data: undefined };
  try {
    const token = params.request.params?.token;
    if (!token) {
      r.data = { error: "token required" };
      r.code = 400;
      return r;
    }

    const abortTokenCache = globalThis.__ofapi_abort_token_cache;
    if (!abortTokenCache) {
      // Cache no existe = no hay aborto pendiente
      r.code = 204;
      return r;
    }

    const tokenData = abortTokenCache.get(token);
    if (!tokenData) {
      // Token no encontrado = no hay aborto pendiente (puede que ya expiró)
      r.code = 204;
      return r;
    }

    if (tokenData.aborted) {
      r.code = 410; // Gone = abortado
      r.data = { aborted: true };
    } else {
      r.code = 204; // No Content = no abortado
    }
    return r;
  } catch (error) {
    r.data = error;
    r.code = 500;
    return r;
  }
}

/**
 * Endpoint de monitoreo para inspeccionar el estado del cache de abort tokens.
 * GET /system/interval-tasks/abort-cache
 *
 * Restringido a loopback por la ruta (ver src/lib/index.js): no pasa por el
 * router de endpoints y por tanto no lleva autenticación de plataforma.
 * Devuelve agregados (total, abortados, activos, TTL) y, por token, solo
 * aborted/expired/ttl_remaining_ms: nunca material identificable del token.
 */
export async function fnAbortCacheStatus(params) {
  let r = { code: 200, data: undefined };
  try {
    const abortTokenCache = globalThis.__ofapi_abort_token_cache;
    if (!abortTokenCache) {
      r.data = {
        cache_exists: false,
        total_tokens: 0,
        aborted_tokens: 0,
        active_tokens: 0,
        ttl_ms: 300000, // 5 min default
        tokens: [],
      };
      return r;
    }

    const now = Date.now();
    const ttlMs = 300000; // 5 min (same as worker.js)
    let total = 0;
    let aborted = 0;
    let active = 0;
    const tokens = [];

    for (const [token, data] of abortTokenCache.entries()) {
      total++;
      const isExpired = now > (data.expires || 0);
      const isAborted = data.aborted === true;

      if (isAborted) aborted++;
      if (!isExpired && !isAborted) active++;

      // Sin identificador del token, ni truncado. Con los 8 primeros caracteres y
      // las marcas temporales, quien tiene un token parcial puede confirmarlo
      // contra este endpoint; los agregados cuentan lo mismo sin ese riesgo.
      tokens.push({
        aborted: isAborted,
        expired: isExpired,
        ttl_remaining_ms: data.expires ? Math.max(0, data.expires - now) : 0,
      });
    }

    r.data = {
      cache_exists: true,
      total_tokens: total,
      aborted_tokens: aborted,
      active_tokens: active,
      ttl_ms: ttlMs,
      tokens: tokens,
    };
    return r;
  } catch (error) {
    r.data = error;
    r.code = 500;
    return r;
  }
}
