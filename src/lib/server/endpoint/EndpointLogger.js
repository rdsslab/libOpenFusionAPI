import { Buffer } from "node:buffer";
import { getIPFromRequest } from "../utils.js";
import { getLogLevelForStatus } from "./utils.js";
import { getCorrectedNow } from "../timeSync.js";
import { isUuid } from "../validation.js";
import { LOG_SENSITIVE_KEYS, redactSecrets } from "../redactSecrets.js";

const DEFAULT_ID_APP = "62a03367-e2d5-459c-b236-b6878f546142";

/**
 * Manages log generation, data truncation, and log persistence.
 * Decoupled from EventEmitter via an injected emit callback.
 */
export class EndpointLogger {
  /**
   * @param {(event: string, data: any) => void} emitFn - Bound emit from the parent EventEmitter.
   */
  constructor(emitFn, dependencies = {}) {
    this._emit = emitFn;
    this._createLog = dependencies.createLog;
  }

  async pushLog(log) {
    try {
      const data = await this._createLog(log);
      return { data, error: undefined };
    } catch (err) {
      return { data: undefined, error: err };
    }
  }

  getDataLog(log_level, request, reply) {
    let handler_param = request?.openfusionapi?.handler?.params || {};

    let iduser = undefined;
    let idclient = undefined;
    if (request.openfusionapi?.user?.admin?.iduser) {
      iduser = request.openfusionapi.user.admin.iduser;
    } else if (request.openfusionapi?.user?.apikey?.idclient) {
      idclient = request.openfusionapi.user.apikey.idclient;
    }

    let data_log = {
      // Solo un UUID es válido para la columna `trace_id`. Si llega otra cosa
      // (p. ej. un header manipulado), se deja undefined para que el modelo
      // aplique su UUID por defecto en lugar de hacer fallar el INSERT.
      trace_id: isUuid(request.headers["ofapi-trace-id"])
        ? request.headers["ofapi-trace-id"].trim()
        : undefined,
      // getCorrectedNow() en vez de new Date(): este timestamp se persiste y alimenta
      // las gráficas de logs del dashboard (Requests per minute, Response Time per
      // Request, Requests by Status, Top error endpoints); si el reloj del
      // host/contenedor está desincronizado, esas gráficas quedarían corridas respecto
      // a la hora real aunque el valor se serialice con un sufijo UTC ('Z') válido.
      timestamp: new Date(getCorrectedNow()),
      idapp: handler_param?.idapp ?? DEFAULT_ID_APP,
      idendpoint: handler_param?.idendpoint ?? DEFAULT_ID_APP,
      environment: handler_param?.environment ?? "prd",
      method: request.method,
      price_by_request: handler_param?.price_by_request ?? 0,
      price_kb_request: handler_param?.price_kb_request ?? 0,
      price_kb_response: handler_param?.price_kb_response ?? 0,
      status_code: reply.statusCode,
      user_agent: undefined,
      client: undefined,
      req_headers: undefined,
      res_headers: undefined,
      query: undefined,
      body: undefined,
      params: undefined,
      iduser,
      idclient,
      response_time: reply?.openfusionapi?.lastResponse?.responseTime,
      response_data: undefined,
      // El objeto de excepción llega entero (message, data de contexto, statusCode) y el
      // `data` de un $_EXCEPTION_ puede ser el body completo: se recorta como el resto de
      // los campos grandes en vez de entrar sin límite a la columna. También pasa por la
      // redacción: una excepción que rebotó el body del caller no debe persistirlo.
      message: this.truncateData(
        this.redactLogData(reply?.openfusionapi?.lastResponse?.exception)
      ),
      url: new URL(request.url, "http://localhost").pathname,
      log_level,
    };

    data_log.client = getIPFromRequest(request);

    if (log_level > 0) {
      if (log_level >= 2) {
        data_log.query = this.redactLogData(request.query);
        data_log.user_agent = request.headers["user-agent"];

        // eslint-disable-next-line no-unused-vars
        const { data_test, headers_test, description, rowkey, ctrl, ...safeParams } =
          handler_param;
        data_log.params = this.redactLogData(safeParams);
        data_log.body = this.truncateData(this.redactLogData(request.body));
      }

      if (log_level >= 3) {
        // `request.headers` incluye `authorization` y `cookie` (el JWT de sesión).
        // Se enmascaran las credenciales, no se quitan las cabeceras: hacen falta
        // para depurar.
        data_log.req_headers = this.redactHead(this.redactLogData(request.headers));
        data_log.res_headers = this.redactHead(this.redactLogData(reply.getHeaders()));
        data_log.response_data = this.truncateData(
          this.redactLogData(reply?.openfusionapi?.lastResponse?.data)
        );
      }
    } else {
      // Level 0: Disabled
      return undefined;
    }

    return data_log;
  }

  /**
   * Redacta secretos por nombre de clave antes de persistir. Es el mismo
   * criterio que usa la auditoría (`auditService.sanitizeForAudit`), con las
   * cabeceras propias de una petición HTTP añadidas: sin esto, un login fallido
   * guardaba la contraseña en claro y el nivel 3 guardaba el `Authorization`
   * completo, legibles desde `GET /system/log` con `logs:read`.
   *
   * No muta el original y devuelve el valor tal cual si no hay nada que
   * redactar, para no convertir cada Buffer en un objeto.
   */
  redactLogData(value) {
    return redactSecrets(value, { keys: LOG_SENSITIVE_KEYS });
  }

  /**
   * Normaliza las cabeceras a minúsculas: Fastify las entrega así, pero un
   * valor construido a mano (`reply.setHeader("Authorization", ...)`) puede no
   * estarlo, y la redacción compara en minúsculas.
   */
  redactHead(headers) {
    if (!headers || typeof headers !== "object") return headers;
    if (Array.isArray(headers)) return headers;

    const out = {};
    for (const [key, value] of Object.entries(headers)) {
      out[key.toLowerCase()] = value;
    }
    return out;
  }

  truncateData(data, maxLength = 10240) {
    if (!data) return undefined;

    try {
      if (typeof data === "string") {
        if (data.length > maxLength) {
          return data.substring(0, maxLength) + "...[TRUNCATED]";
        }
        return data;
      }

      if (Buffer.isBuffer(data)) {
        if (data.length > maxLength) {
          return "[BUFFER TOO LARGE...TRUNCATED]";
        }
        return "[BUFFER]";
      }

      if (typeof data === "object") {
        const str = JSON.stringify(data);
        if (str.length > maxLength) {
          return { _truncated: true, message: "Data too large to log" };
        }
        return data;
      }
    } catch (e) {
      return "[ERROR TRUNCATING DATA]";
    }

    return data;
  }

  saveLog(request, reply) {
    try {
      let param_log =
        request?.openfusionapi?.handler?.params?.ctrl?.log ?? {};
      const category = getLogLevelForStatus(reply.statusCode);
      const DEFAULT_LOG_LEVELS = {
        info: 1,
        success: 1,
        redirect: 1,
        client_error: 2,
        server_error: 3,
      };
      const level =
        param_log[`status_${category}`] ?? DEFAULT_LOG_LEVELS[category] ?? 1;

      const save_log = this.getDataLog(level, request, reply);

      if (save_log) {
        this._emit("log", save_log);
      }
    } catch (error) {
      console.error(error);
    }
  }
}
