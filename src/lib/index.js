import "dotenv/config";
import { EventEmitter } from "node:events";
import dns from "dns";
import Fastify from "fastify";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import formbody from "@fastify/formbody";
import multipart from "@fastify/multipart";

import websocket from "@fastify/websocket";
import fastifyStatic from "@fastify/static";

import { fileURLToPath } from "url";
import { dirname } from "path";
import Endpoint from "./server/endpoint/index.js";


import { TasksInterval } from "./timer/tasks.js";
import { defaultApiClient } from "./db/apiclient.js";

import dbAPIs from "./db/sequelize.js";
import { ensureBotRuntimeColumns } from "./db/ensureBotRuntimeColumns.js";
import { ensureIntervalTaskColumns } from "./db/ensureIntervalTaskColumns.js";
import { ensureEndpointColumns } from "./db/ensureEndpointColumns.js";
import { ensureEndpointLockTable } from "./db/ensureEndpointLockTable.js";
import { ensureApiClientExpTimeColumn } from "./db/ensureApiClientExpTimeColumn.js";
import { ensureAppVarNoteColumn } from "./db/ensureAppVarNoteColumn.js";
import {
  defaultApps,
  getApplicationTreeByFilters,
  getApplicationEndpointByRoute,
} from "./db/app.js";
import { prefixTableName, modelHooks, BotBackup, BotLog, PasswordRecovery, IntervalTaskRun } from "./db/models.js";
import { createLog } from "./db/log.js";
import { createFunctionVM } from "./server/createFunctionVM.js";
import { CreateMCPHandler } from "./server/endpoint/handlerBuild/mcp.js";
import { verifyHookSignature } from "./server/runtime/hookSignature.js";
import { validateHookPayload, toHookEvent } from "./server/runtime/hookPayload.js";
import { setServerListening } from "./server/utils.js";
import { getCorrectedNow } from "./server/timeSync.js";
import { buildExposureNotice } from "./server/envExposure.js";
import { defaultUser, login } from "./db/user.js";
import { defaultMethods } from "./db/method.js";
//import { defaultHandlers } from "./db/handler.js";
import { AsyncJob } from "./db/async_job.js";
import { runHandler } from "./handler/handler.js";
import { fnPublic, fnSystem } from "./server/functions/index.js";
import { OpenFusionWebsocketClient } from "./server/websocket_client.js";
import { WebSocketManager } from "./server/websocket_manager.js";
import {
  getConfigHealth,
  logConfigHealth,
  renderConfigErrorPage,
} from "./server/configHealth.js";

import {
  getIPFromRequest,
  getFunctionsFiles,
  getUUID,
  getAppVarsObject,
} from "./server/utils.js";
import { getSystemToken } from "./server/auth.js";
import { AuthService } from "./server/auth_service.js";
import { cookieSecurityWarning } from "./server/runtime/sessionCookiePolicy.js";

import { validateSchemaMessageWebSocket } from "./server/schemas/index.js";

import {
  //key_endpoint_method,
  struct_api_path,
  get_url_params,
  urlSystemPath,
  default_port,
  internal_url_ws,
  WebSocketValidateFormatChannelName, url_key
} from "./server/utils_path.js";

import fs from "fs";
import path from "path";
import { getSystemInfoDynamic } from "./server/systeminformation.js";
import { registerCorePlugins } from "./server/runtime/registerCorePlugins.js";
import { registerRequestLifecycle } from "./server/runtime/registerRequestLifecycle.js";
import { EndpointRuntimeService } from "./server/runtime/EndpointRuntimeService.js";
import { FunctionRegistryService } from "./server/runtime/FunctionRegistryService.js";
import { DbHookCacheInvalidationService } from "./server/runtime/DbHookCacheInvalidationService.js";
import { ServerReadyOrchestrator } from "./server/runtime/ServerReadyOrchestrator.js";
import { defaultAuthPolicy, defaultCorsPolicy } from "./server/runtime/policies.js";
import { buildCorsConfig } from "./server/runtime/corsConfig.js";
import { BackgroundTaskManager } from "./server/background_tasks.js";
import { asyncStatusRoute, asyncResultRoute } from "./server/routes/async.js";

const DEFAULT_MAX_FILE_SIZE_UPLOAD = 100 * 1024 * 1024; // Default 100 MB
const {
  PATH_APP_FUNCTIONS,
  JWT_KEY,
  HOST,
  MAX_FILE_SIZE_UPLOAD, // Default 100 MB
} = process.env;

const PORT = process.env.PORT || default_port;

const parseTrustProxy = (value) => {
  if (value === undefined || value === null || value === "") {
    return false;
  }
  const normalized = String(value).trim().toLowerCase();
  if (normalized === "true" || normalized === "1") {
    return true;
  }
  if (normalized === "false" || normalized === "0") {
    return false;
  }
  const numeric = Number(normalized);
  if (Number.isFinite(numeric) && normalized !== "") {
    return numeric;
  }
  return normalized; // "loopback", "linklocal", "uniquelocal", IP/CIDR, etc.
};

const TRUST_PROXY = parseTrustProxy(process.env.TRUST_PROXY);

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

//import { url } from 'node:inspector';
dns.setDefaultResultOrder("ipv4first");

// Este bloque permite convertir un error a String con JSON.stringify
var config = {
  configurable: true,
  value: function () {
    var alt = {};
    var storeKey = function (/** @type {string | number} */ key) {
      // @ts-ignore
      alt[key] = this[key];
    };
    Object.getOwnPropertyNames(this).forEach(storeKey, this);
    return alt;
  },
};
Object.defineProperty(Error.prototype, "toJSON", config);
const dir_fn = path.join(process.cwd(), PATH_APP_FUNCTIONS || "fn");

////////////////////////////////////////////////////////
////////////////////////////////////////////////////////
// TODO: Poner en el header un ID request para crear una traza desde el origen de los request ya que hay endpoints que son llamados desde el localhost y se hace dificil saber quien originó la primera solicitud.
export default class ServerAPI extends EventEmitter {
  constructor({ buildDB = false } = {}) {
    super();
    this.endpoints = new Endpoint({
      dbFetcher: getApplicationTreeByFilters,
      endpointFetcher: getApplicationEndpointByRoute,
      vmFactory: createFunctionVM,
      mcpBuilder: CreateMCPHandler,
      createLog: createLog
    });
    this.functionRegistry = new FunctionRegistryService({
      endpoints: this.endpoints,
      dirFn: dir_fn,
      fs,
      getFunctionsFiles,
    });
    this.endpoints.on("log", (data) => {
      this.TasksInterval.pushLog(data);
      //      this.websocketClientEndpoint.send({ payload: data });
    });

    this.endpoints.cache.on("added", (data) => {
      this._emitEndpointEvent("cache_set", data);
    });

    this.endpoints.cache.on("expired", (data) => {
      this._emitEndpointEvent("cache_released", data);
    });

    this.SERVER_DATE_START;

    this.websocketClientEndpoint = new OpenFusionWebsocketClient(
      internal_url_ws(urlSystemPath.Websocket.EventServer),
      {},
      { autoConnect: false }, // connect only after fastify.listen() resolves
    );

    this.TasksInterval = new TasksInterval();

    // El worker de tareas programadas publica el inicio y el final de cada ejecución;
    // se reenvían por el mismo canal /server/events que consume el GUI.
    this.TasksInterval.onIntervalTaskEvent = (payload) => {
      this._emitEndpointEvent("interval_task", payload);
    };

    this.dbHookCacheInvalidation = new DbHookCacheInvalidationService({
      endpoints: this.endpoints,
      deleteEndpointsByAppName: (appName) => this._deleteEndpointsByAppName(appName),
      applicationModel: prefixTableName("application"),
      appvarsModel: prefixTableName("appvars"),
      endpointModel: prefixTableName("endpoint"),
      botModel: prefixTableName("bot"),
      onBotChanged: (data) => this._onBotChanged(data),
      appInvalidateDelayMs: 5000,
    });

    modelHooks.on("hook", async (data) => {
      this.dbHookCacheInvalidation.handleHookData(data);
      this._emitEndpointEvent("database_hook", data);
    });

    this.maxBodyBytes =
      (parseInt(MAX_FILE_SIZE_UPLOAD, 10) * 1024 * 1024) ||
      DEFAULT_MAX_FILE_SIZE_UPLOAD;

    this.fastify = Fastify({
      logger: false,
      bodyLimit: this.maxBodyBytes,
      trustProxy: TRUST_PROXY,
    });

    this.fastify.addHook("onClose", async () => {
      await this.TasksInterval.stop();
    });

    this.fastify.addHttpMethod("QUERY", { hasBody: true, overrideExisting: true });

    // ── Rutas internas de aborto de tareas ────────────────────────────────
    // NO pasan por el router de endpoints (no son entidades de `ofapi_endpoint`),
    // así que tampoco pasan por la autenticación de la plataforma. Siempre fueron
    // de uso interno: el emisor del token es el worker y quien lo consulta es un
    // handler en la misma máquina. Se restrictan a loopback y, en el caso del
    // monitoreo, se deja de devolver material de tokens.
    this.fastify.get("/system/interval-tasks/abort-check/:token", async (request, reply) => {
      if (!AuthService.isLocalRequest(request)) {
        reply.code(403).send({ error: "internal endpoint (loopback only)" });
        return;
      }
      const { fnAbortCheck } = await import("./server/functions/system/prd/interval_tasks/index.js");
      const params = { request, reply, server_data: this };
      const result = await fnAbortCheck(params);
      reply.code(result.code);
      if (result.data !== undefined) {
        return result.data;
      }
    });

    // Registrar endpoint de monitoreo para cache de abort tokens
    this.fastify.get("/system/interval-tasks/abort-cache", async (request, reply) => {
      if (!AuthService.isLocalRequest(request)) {
        reply.code(403).send({ error: "internal endpoint (loopback only)" });
        return;
      }
      const { fnAbortCacheStatus } = await import("./server/functions/system/prd/interval_tasks/index.js");
      const params = { request, reply, server_data: this };
      const result = await fnAbortCacheStatus(params);
      reply.code(result.code);
      if (result.data !== undefined) {
        return result.data;
      }
    });

    this._build();
  }

  /**
   * Receptor de los hooks de base de datos (`POST /database/hooks`).
   *
   * Tres controles, en este orden: acceso restringido a loopback (lo aplica la
   * capa de autorización con `access: 4`), firma compartida si
   * `OFAPI_DB_HOOK_SECRET` está definida, y validación del payload. Sin payload
   * válido no se invalida ninguna caché ni se emite ningún evento.
   *
   * @returns {Promise<{ok: boolean, error?: string}>}
   */
  async checkwebHookDB(request) {
    const body = request?.body;
    const client = getIPFromRequest(request);

    // 1. Solo el propio servidor: el emisor (`emitHook`) llama a
    // `http://localhost:{PORT}/api/system/database/hooks/prd`. Un llamador remoto
    // no tiene por qué llegar aquí.
    if (!AuthService.isLocalRequest(request)) {
      console.warn(`[security] Hook rechazado (no loopback) desde ${client}`);
      return { ok: false, code: 403, reason: "not_local", error: "hook receiver is local only" };
    }

    // 2. Firma compartida, si está configurada. Cubre el emisor en otro host
    // (despliegue distribuido) y un proceso local que quiera falsear un hook.
    const signature = verifyHookSignature(body, request?.headers || {});
    if (!signature.ok) {
      console.warn(`[security] Hook rechazado (firma: ${signature.reason}) desde ${client}`);
      return {
        ok: false,
        code: 401,
        reason: signature.reason,
        error: `invalid hook signature (${signature.reason})`,
      };
    }

    // 3. Payload: sin forma válida no se invalida ninguna caché ni se emite nada.
    const validation = validateHookPayload(body);
    if (!validation.ok) {
      console.warn(`[security] Hook rechazado (payload: ${validation.error}) desde ${client}`);
      return { ok: false, code: 400, reason: "invalid_payload", error: validation.error };
    }

    const hook = validation.value;
    this.dbHookCacheInvalidation.handleHookData(hook);
    this._emitEndpointEvent("database_hook", toHookEvent(hook));
    return { ok: true, code: 200, event: toHookEvent(hook) };
  }

  async _build() {
    // Salud de configuración: JWT_KEY (y cualquier otra variable obligatoria)
    // debe existir. Sin ella el servidor arranca degradado: se loguea el error,
    // la raíz / muestra qué falta y la API responde 503.
    this.configHealth = logConfigHealth();
    this.dbReady = false;

    if (!this.configHealth.ok) {
      const missing = this.configHealth.missing;

      // Bloquear TODA la API (/api/* y /ws/*) mientras falte configuración.
      // Se registra antes de los plugins y de las rutas para que tenga prioridad.
      this.fastify.addHook("onRequest", async (request, reply) => {
        const url = String(request?.url || "");
        if (url.startsWith("/api/") || url.startsWith("/ws/")) {
          reply.code(503).send({
            statusCode: 503,
            error: "Service Unavailable",
            message: `Missing required environment variable(s): ${missing.join(
              ", ",
            )}. Check the server logs and the .env file.`,
          });
        }
      });

      // La raíz muestra la pantalla de error de configuración. Solo se registra
      // en modo degradado: con config OK la sirve fastify-static (www/index.html).
      this.fastify.get("/", async (request, reply) => {
        reply
          .type("text/html; charset=utf-8")
          .code(503)
          .send(renderConfigErrorPage(missing));
      });
    }

    const www_dir = "www";
    const rutaDirectorio = path.join(process.cwd(), www_dir);

    // Política CORS del despliegue: allowlist explícita o denegar. El valor por
    // defecto antiguo (reflejar cualquier origen con credenciales) era el
    // hallazgo #10; el escape hatch queda registrado en el arranque.
    const deploymentCorsConfig = buildCorsConfig();
    if (deploymentCorsConfig.reflectAny) {
      console.warn(
        "[security] CORS: se está REFLEJANDO cualquier origen (CORS_REFLECT_ANY_ORIGIN / " +
          "CORS_DEFAULT_DENY=false). Cualquier sitio puede hacer peticiones autenticadas con " +
          "las credenciales del navegador del usuario. Usa CORS_ALLOWED_ORIGINS."
      );
    } else if (deploymentCorsConfig.allowedOrigins.length === 0) {
      console.warn(
        "[security] CORS: sin CORS_ALLOWED_ORIGINS se DENIEGA cualquier origen cruzado. " +
          "Si una consola (GUI) llama a la API desde el navegador, añade su origen a la lista."
      );
    }

    const cookieWarning = cookieSecurityWarning();
    if (cookieWarning) {
      console.warn(cookieWarning);
    }

    await registerCorePlugins({
      fastify: this.fastify,
      maxBodyBytes: this.maxBodyBytes,
      jwtKey: JWT_KEY,
      wwwDirPath: rutaDirectorio,
      plugins: {
        formbody,
        multipart,
        cookie,
        cors,
        websocket,
        fastifyStatic,
        fs,
      },
      corsConfig: {
        ...buildCorsConfig(),
        allowedHeaders: ["Content-Type", "Authorization"],
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "QUERY"],
      },
      corsPolicy: defaultCorsPolicy,
    });

    this.webSocketManager = new WebSocketManager(this.fastify);

    // ---- Modo arranque: bloquear API hasta que la BD esté lista ----
    // Permite que el puerto se abra temprano y que healthchecks /
    // load balancers consulten /health sin recibir 500 de tablas
    // que aún no existen.
    this.fastify.addHook("onRequest", async (request, reply) => {
      const url = String(request?.url || "");
      // Siempre permitido: health, raíz, estáticos, favicon
      if (
        url === "/health" ||
        url === "/" ||
        url === "/favicon.ico" ||
        url.startsWith("/_")
      ) {
        return;
      }
      if (!this.dbReady && (url.startsWith("/api/") || url.startsWith("/ws/"))) {
        reply.code(503).send({
          statusCode: 503,
          error: "Service Unavailable",
          message: "Database is still initializing. Try again shortly.",
        });
      }
    });

    this.fastify.get("/health", async (_request, reply) => {
      try {
        await dbAPIs.authenticate();
        reply.code(200).send({
          status: "ready",
          db: true,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        reply.code(503).send({
          status: "starting",
          db: false,
          error: error.message,
          timestamp: new Date().toISOString(),
        });
      }
    });

    // Todo lo que usa fastify.addHook debe registrarse ANTES de listen().
    // endpointRuntimeService referencia this.endpoints por referencia, asiq
    // se llena cuando buildDB() termine de restaurar apps y endpoints.
    const endpointRuntimeService = new EndpointRuntimeService({
      serverApi: this,
      endpoints: this.endpoints,
      getUUID,
      getURLParams: get_url_params,
      authService: AuthService,
      runHandler,
      getIPFromRequest,
      emitEndpointEvent: (event_name, data) => {
        this._emitEndpointEvent(event_name, data);
      },
      authPolicy: defaultAuthPolicy,
    });

    registerRequestLifecycle({
      fastify: this.fastify,
      structApiPath: struct_api_path,
      endpointRuntimeService,
    });

    // Async job status/result routes son endpoints en la app system;
    // no son rutas Fastify directas.

    this.webSocketManager.registerRoutes();

    // Abrir el puerto antes de buildDB: el servidor responde temprano
    // y buildDB corre mientras tanto. Las peticiones a /api/* reciben
    // 503 controlado hasta que this.dbReady se ponga en true.
    const host = HOST || "localhost";
    await this.fastify.listen({ port: PORT, host: host });
    setServerListening(true);

    console.log(
      `Listen on PORT ${PORT} and HOST ${host}`,
      __dirname,
      PORT,
      PATH_APP_FUNCTIONS,
      JWT_KEY,
      HOST,
    );

    const exposureNotice = buildExposureNotice();
    console.log(`[envExposure]\n${exposureNotice}`);

    await this.buildDB();
    this.dbReady = true;
    this.loadFunctionFiles();
    this._addFunctions();

    this.SERVER_DATE_START = Date.now();

    this._runOnReady();

    // Notificación de arranque: si hay un bot de Telegram configurado, avisa a los
    // administradores con los datos generales del servidor (fire-and-forget).
    this._notifyServerStarted();
  }

  _emitEndpointEvent(event_name, data) {
    this.websocketClientEndpoint.send({
      channel: "/server/events",
      payload: {
        event_name: event_name,
        // getCorrectedNow() en vez de new Date(): este timestamp es lo que el frontend
        // recibe como `dateTime` en eventos en tiempo real (ej. request_completed) y usa
        // para las gráficas del dashboard. Sin corrección, un reloj de
        // host/contenedor desincronizado desalinea esas gráficas respecto a la hora real.
        timestamp: new Date(getCorrectedNow()),
        data: data,
      },
    });
  }

  async _runOnReady() {
    const readyOrchestrator = new ServerReadyOrchestrator({
      websocketClientEndpoint: this.websocketClientEndpoint,
      tasksInterval: this.TasksInterval,
      backgroundTaskFactory: () => {
        this.backgroundTasks = new BackgroundTaskManager(this);
        return this.backgroundTasks;
      },
    });

    readyOrchestrator.start();
  }

  /**
   * Notificación de arranque del servidor a los administradores por Telegram.
   * Dispara `fnAdminStartupNotify` (endpoint interno `POST /system/admin/startup`)
   * una sola vez por proceso, con un pequeño retraso para dar margen a que el resto
   * del arranque (tasks, websocket interno) se estabilice. Fire-and-forget: cualquier
   * error se registra en consola sin romper el boot.
   */
  _notifyServerStarted() {
    const fnStartup = fnSystem?.fn_system_prd?.fnAdminStartupNotify;
    if (typeof fnStartup !== "function") {
      console.warn("[startup-notify] fnAdminStartupNotify not registered; skipped.");
      return;
    }
    const startedAt = new Date(this.SERVER_DATE_START).toISOString();
    setTimeout(async () => {
      try {
        const res = await fnStartup({
          request: { body: {} },
          server_data: { started_at: startedAt },
        });
        const d = res?.data || {};
        console.log(
          `[startup-notify] status=${d.status}${d.reason ? ` reason=${d.reason}` : ""}${d.counts ? ` counts=${JSON.stringify(d.counts)}` : ""}`,
        );
      } catch (error) {
        console.error("[startup-notify] error:", error?.message || error);
      }
    }, 5000);
  }


  _addFunctions() {
    this.functionRegistry.addBuiltInFunctions(fnSystem, fnPublic);
  }

  _deleteEndpointsByAppName(app_name) {
    this.endpoints.deleteApp(app_name);
  }

  /**
   * Llamado por DbHookCacheInvalidationService cuando detecta un cambio
   * en la tabla ofapi_bot. Dispara la sincronización inmediata del BotLifecycleTask.
   *
   * @param {Object} data - Datos del hook (model, action, data)
   */
  _onBotChanged(data) {
    // El BotLifecycleTask tiene una referencia a través del BackgroundTaskManager.
    // Accedemos vía this.backgroundTasks si ya está inicializado.
    // Si no, el próximo ciclo del setInterval lo captará.
    try {
      if (
        this.backgroundTasks &&
        this.backgroundTasks.botLifecycleTask
      ) {
        const task = this.backgroundTasks.botLifecycleTask;

        // Un cambio en la fila es una acción explícita del operador y debe surtir efecto
        // ya. Si el bot venía de un fallo, su cooldown en memoria haría que startBot lo
        // rechazara con BOT_COOLDOWN y el arreglo no se aplicaría hasta vencer la espera.
        const idbot = data?.data?.idbot;
        if (idbot) {
          task.manager.resetFailureState(idbot, "bot_row_changed");
        } else {
          // Sin idbot no se sabe cuál cambió; resetear todos es barato y seguro.
          task.manager.resetAllFailureStates("bot_table_changed");
        }

        // runOnce() es async pero el hook no necesita esperar el resultado.
        // El error se maneja internamente dentro de runOnce().
        task.runOnce().catch((err) => {
          console.error("[ServerAPI._onBotChanged] Error in botLifecycleTask.runOnce:", err);
        });
      }

      // Push a real-time event so the frontend refreshes the bot list immediately.
      this._emitEndpointEvent("bot_changed", {
        idbot: data?.data?.idbot || null,
        idapp: data?.data?.idapp || null,
        action: data?.action || null,
      });
    } catch (err) {
      console.error("[ServerAPI._onBotChanged] Error:", err);
    }
  }

  loadFunctionFiles() {
    this.functionRegistry.loadFunctionFiles();
  }

  /**
   * @param {string} filePath
   * @param {string} _app_name
   * @param {string} environment
   */
  async _appendFunctionsFiles(file_app, _app_name, environment) {
    return this.functionRegistry.appendFunctionsFile(
      file_app,
      _app_name,
      environment,
    );
  }

  _appendAppFunction(appname, environment, functionName, fn) {
    this.functionRegistry.appendAppFunction(appname, environment, functionName, fn);
  }

  /**
   * @param {string} appName
   * @param {string} [environment]
   */
  _getFunctions(appName, environment) {
    return this.functionRegistry.getFunctions(appName, environment);
  }

  /**
   * @param {boolean} buildDB
   */
  async buildDB() {
    const logPath = path.join(process.cwd(), "temporales", "database_init.log");
    const log = (msg, err = null) => {
      const timestamp = new Date().toISOString();
      const errStr = err ? `\nError: ${err.message || err}\nStack: ${err.stack || ""}` : "";
      const line = `[${timestamp}] ${msg}${errStr}\n`;
      console.log(msg, err || "");
      try {
        fs.appendFileSync(logPath, line, "utf8");
      } catch (e) {
        // ignore
      }
    };

    let buildDBEnv = process.env.BUILD_DB;
    log(`DEBUG: buildDBEnv value is: ${buildDBEnv}`);
    let buildDB =
      buildDBEnv && buildDBEnv.toString().toUpperCase() == "TRUE"
        ? true
        : false;

    if (buildDB) {
      log("Crea la base de datos");

      try {
        if (dbAPIs.getDialect() === "sqlite") {
          const appTable = prefixTableName("application");
          const backupTable = `${appTable}_backup`;

          // SQLite PRAGMAs are per-connection AND the connection is cached from
          // authenticate(). The afterConnect hook never fires for cached connections,
          // so we must run the PRAGMA directly on the live connection handle.
          const connMgr = dbAPIs.connectionManager;
          const cachedConn =
            connMgr.connections && Object.values(connMgr.connections)[0];
          if (cachedConn && typeof cachedConn.run === "function") {
            await new Promise((resolve, reject) => {
              cachedConn.run("PRAGMA foreign_keys = OFF", (err) =>
                err ? reject(err) : resolve(),
              );
            });
            log("Set PRAGMA foreign_keys = OFF on cached connection");
          } else {
            log("WARNING: could not access cached SQLite connection for PRAGMA");
          }

          log(`DROP TABLE IF EXISTS \`${backupTable}\``);
          await dbAPIs.query(`DROP TABLE IF EXISTS \`${backupTable}\`;`);

          try {
            log("Ensuring app uniqueness by removing duplicate app entries");
            await dbAPIs.query(
              `DELETE FROM \`${appTable}\`
                  WHERE rowid NOT IN (
                    SELECT MIN(rowid)
                    FROM \`${appTable}\`
                    GROUP BY LOWER(app)
                  );`,
            );
          } catch (error) {
            log("First boot may not have the application table yet (skipped uniqueness query).");
          }

          try {
            log("Running dbAPIs.sync({ alter: true })...");
            await dbAPIs.sync({ alter: true });
            log("Database created or updated successfully with alter: true.");
          } catch (alterError) {
            log("WARNING: sync({ alter: true }) failed, attempting fallback sync().", alterError);
            // Fallback to normal sync to ensure missing tables are created
            await dbAPIs.sync();
            log("Database tables created successfully using fallback sync().");
          }

          // Restore FK enforcement on the cached connection.
          if (cachedConn && typeof cachedConn.run === "function") {
            await new Promise((resolve, reject) => {
              cachedConn.run("PRAGMA foreign_keys = ON", (err) =>
                err ? reject(err) : resolve(),
              );
            });
            log("Restored PRAGMA foreign_keys = ON on cached connection");
          }
        } else {
          try {
            log("Running dbAPIs.sync({ alter: true })...");
            await dbAPIs.sync({ alter: true });
            log("Database created or updated successfully with alter: true.");
          } catch (alterError) {
            log("WARNING: sync({ alter: true }) failed, attempting fallback sync().", alterError);
            await dbAPIs.sync();
            log("Database tables created successfully using fallback sync().");
          }
        }
      } catch (error) {
        log("Error creating database tables:", error);
      }
    }

    // Fuera del bloque `buildDB`: un despliegue que arranque sin BUILD_DB también
    // necesita estas columnas, y sin ellas `getActiveBots()` falla en cada ciclo y
    // ningún bot arranca. Es idempotente y solo mira una tabla.
    try {
      await ensureBotRuntimeColumns(log);
    } catch (error) {
      log("Error ensuring bot runtime columns:", error);
    }

    // Misma razón que las columnas de runtime: sin BUILD_DB la tabla del historial de
    // versiones de los bots no se crearía, y aunque el respaldo falla en silencio (nunca
    // rompe un upsert), las tools bot_change_history / bot_restore_version quedarían
    // muertas sin que nadie se entere. `sync()` sobre un solo modelo es un
    // CREATE TABLE IF NOT EXISTS: idempotente y sin tocar nada más.
    try {
      await AsyncJob.sync();
    } catch (error) {
      log("Error ensuring async_jobs table:", error);
    }

    try {
      await BotBackup.sync();
    } catch (error) {
      log("Error ensuring bot backup table:", error);
    }

    try {
      await BotLog.sync();
    } catch (error) {
      log("Error ensuring bot log table:", error);
    }

    // Misma garantía para la tabla de recuperación de contraseña: sin ella los
    // endpoints de forgot/reset fallan. `sync()` es un CREATE TABLE IF NOT EXISTS
    // idempotente, no toca nada más.
    try {
      await PasswordRecovery.sync();
    } catch (error) {
      log("Error ensuring password recovery table:", error);
    }

    // Mismo criterio para las tareas programadas: sin estas columnas el worker de
    // intervalos falla en cada ciclo y ninguna tarea vuelve a ejecutarse.
    try {
      await ensureIntervalTaskColumns(log);
    } catch (error) {
      log("Error ensuring interval task columns:", error);
    }

    // H4: columna `exclusive` en ofapi_endpoint para protección contra llamadas
    // concurrentes (IntervalTask, runNow, GUI Tester, MCP, cliente HTTP directo).
    try {
      await ensureEndpointColumns(log);
    } catch (error) {
      log("Error ensuring endpoint columns:", error);
    }

    // H4: tabla de lock por endpoint `ofapi_endpoint_lock`.
    try {
      await ensureEndpointLockTable(log);
    } catch (error) {
      log("Error ensuring endpoint lock table:", error);
    }

    // La columna exp_time en ofapi_api_client permite configurar la duración del
    // token JWT por cliente. Sin ella, loginApiClient siempre cae al fallback de
    // 3600s. Idempotente y de alcance acotado, se ejecuta en cada arranque.
    try {
      await ensureApiClientExpTimeColumn(log);
    } catch (error) {
      log("Error ensuring ApiClient exp_time column:", error);
    }

    // La columna note en ofapi_appvars permite guardar notas/comentarios del operador
    // sin afectar la resolución de valores. Sin ella, cualquier lectura de AppVars
    // falla en una base ya desplegada ("no such column"). Idempotente y acotada a una
    // tabla, se ejecuta en cada arranque.
    try {
      await ensureAppVarNoteColumn(log);
    } catch (error) {
      log("Error ensuring AppVars note column:", error);
    }

    try {
      await IntervalTaskRun.sync();
    } catch (error) {
      log("Error ensuring interval task run table:", error);
    }

    /*
    try {
      await defaultHandlers();
    } catch (error) {
      console.log(error);
    }
    */

    try {
      await defaultMethods();
    } catch (error) {
      console.log(error);
    }

    try {
      await defaultUser();
    } catch (error) {
      console.log(error);
    }

    try {
      await defaultApiClient();
    } catch (error) {
      console.log(error);
    }

    try {
      await defaultApps();
    } catch (error) {
      console.log(error);
    }

    // Pre-calienta el token de sistema (en memoria) para los endpoints protegidos
    // de la app system y para el worker de interval tasks. Solo si la
    // configuración es válida: sin JWT_KEY la firma lanzaría y mataría el boot.
    if (this.configHealth?.ok !== false) {
      getSystemToken();
    }

    return true;
  }
}
