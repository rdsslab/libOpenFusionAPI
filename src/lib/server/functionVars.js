import crypto from "crypto";
import { Blob } from "node:buffer";
import PromiseSequence from "@rdsslab/sequential-promises";
import mongoose from "mongoose";
import * as luxon from "luxon";
import * as sequelize from "sequelize";
import * as agentKit from "@rdsslab/agentkit";
import {
  createBatteriesAgent,
  createBatteriesTools,
  batteriesSystemPrompt,
} from "@rdsslab/agentkit/tools/batteries.js";
// AgentKit >= 1.3.0 movió createBatteriesRuntime fuera de tools/ (en
// compose/): la prueba de arquitectura del paquete exige que las tools solo
// importen src/core o src/contracts, y orquestar src/runtime es papel de un
// compositor. En 1.2.x vivía en tools/batteries.js; al importar de más de un
// subpath con un helper inexistente, ESM rompe TODO el módulo (no solo esa
// variable), así que la ruta debe ser la correcta en la versión instalada.
import { createBatteriesRuntime } from "@rdsslab/agentkit/compose/batteries-runtime.js";
// Mismo módulo: `autoLimitsFromProvider` deriva (SÍNCRONO, desde memoria) los
// límites de tiempo de lo que el provider ya sabe, y `createBatteriesRuntimeAsync`
// refresca antes las capacidades del provider (Ollama: tamaño real y ventana de
// contexto) para que el "auto" sea completo. Sin esta segunda, el auto se resuelve
// en el constructor y por tanto NO ve la detección que el núcleo hace en el
// primer turno: se quedaría en el perfil safe-default.
import {
  autoLimitsFromProvider,
  createBatteriesRuntimeAsync,
} from "@rdsslab/agentkit/compose/batteries-runtime.js";
// Puente MCP de AgentKit 1.4.0 (tools/mcp/, fuera del núcleo): expone las tools
// de un servidor MCP —remoto por Streamable HTTP o local por stdio— como tools
// nativas del core. Depende de @modelcontextprotocol/sdk (dependencia del propio
// paquete, resuelta por npm dentro de su carpeta).
import { createMcpTools } from "@rdsslab/agentkit/tools/mcp/index.js";
import {
  createVideoFrameExtractor,
  prepareVideoAttachments,
} from "@rdsslab/agentkit/tools/media/frames/index.js";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import nodemailer from "nodemailer";
import * as xmlCrypto from "xml-crypto";
import * as xmldom from "@xmldom/xmldom";
import * as forge from "node-forge";
import * as uuid from "uuid";
import Zod from "zod";
import * as XLSX from "xlsx";
//import * as xlsx_style from "xlsx-js-style";
import { JSDOM } from "jsdom";
const dom = new JSDOM();
global.window = dom.window;
global.document = dom.window.document;
global.self = global;

import xlsx_style from "xlsx-js-style";
import { QRCodeStyling as QRCodeStylingBase } from "qr-code-styling/lib/qr-code-styling.common.js";
import canvas from "canvas";

/**
 * Wrapper de QRCodeStyling para Node.js.
 * La build browser de qr-code-styling se cuelga en Node porque no encuentra
 * canvas/DOM. La build common permite inyectar nodeCanvas y JSDOM.
 */
class QRCodeStylingNode {
  constructor(options = {}) {
    return new QRCodeStylingBase({
      nodeCanvas: canvas,
      jsdom: JSDOM,
      ...options,
    });
  }
}


import {
  createImage as createImageFromHTML,
  createPDF as createPDFFromHTML,
} from "../server/pdf-generator.js";
import { isValidHttpStatusCode } from "../handler/utils.js";
import { default_port } from "./utils_path.js";
import { createLog } from "../db/log.js";
import { createBotParamsHelper } from "./bot-manager/botParamsSandbox.js";
import uFetch from "@rdsslab/uFetch";
import jwt from "jsonwebtoken";
import { getCorrectedNowSeconds } from "./timeSync.js";
import { PUBLIC_ERROR_DATA } from "./errorPayload.js";
import xmlFormatter from "xml-formatter";
import xml2js from "xml2js";
import dnsPromises from "dns/promises";
import OpenAI from "openai";
import * as ldaptsModule from "ldapts";
import SftpClient from "ssh2-sftp-client";
import * as archiver from "archiver";
import { spawn } from "node:child_process";

const { PORT, JWT_KEY } = process.env;

// JWT_KEY es OBLIGATORIA en todos los entornos: no existe fallback ni clave por
// defecto. Si falta, configHealth lo loguea y el servidor arranca en modo
// degradado (la raíz / muestra el error y la API responde 503).
export const JWTKEY = process.env.JWT_KEY;

const sanitizeNodemailerMailOptions = (mailOptions) => {
  if (!mailOptions || typeof mailOptions !== "object") {
    return mailOptions;
  }

  if (
    mailOptions.envelope &&
    typeof mailOptions.envelope === "object" &&
    Object.hasOwn(mailOptions.envelope, "size")
  ) {
    const safeEnvelope = { ...mailOptions.envelope };
    delete safeEnvelope.size;
    return { ...mailOptions, envelope: safeEnvelope };
  }

  return mailOptions;
};

const wrapNodemailerTransport = (transporter) => {
  if (!transporter || typeof transporter.sendMail !== "function") {
    return transporter;
  }

  return {
    ...transporter,
    sendMail(mailOptions, ...args) {
      return transporter.sendMail(
        sanitizeNodemailerMailOptions(mailOptions),
        ...args
      );
    },
  };
};

const nodemailerSafe = {
  ...nodemailer,
  createTransport(...args) {
    return wrapNodemailerTransport(nodemailer.createTransport(...args));
  },
};

const FFMPEG_BINARIES = new Set(["ffmpeg", "ffprobe"]);

const appendCapped = (state, chunk) => {
  if (!chunk) return;
  const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
  state.totalBytes += buffer.length;

  if (state.chunks.length === 0 && buffer.length <= state.maxBytes) {
    state.chunks.push(buffer);
    state.bytes = buffer.length;
    return;
  }

  if (state.bytes >= state.maxBytes) {
    state.truncated = true;
    return;
  }

  const remaining = state.maxBytes - state.bytes;
  if (buffer.length <= remaining) {
    state.chunks.push(buffer);
    state.bytes += buffer.length;
  } else {
    state.chunks.push(buffer.subarray(0, remaining));
    state.bytes += remaining;
    state.truncated = true;
  }
};

const finalizeCaptured = (state, encoding = "utf8") => {
  const data = Buffer.concat(state.chunks, state.bytes);
  return {
    data: encoding === "buffer" ? data : data.toString(encoding),
    bytes: state.bytes,
    totalBytes: state.totalBytes,
    truncated: state.truncated,
  };
};

/**
 * Safe wrapper around ffmpeg/ffprobe using child_process.spawn (no shell).
 * - Forces shell:false and argument-array execution to prevent command injection.
 * - Streams stdio into capped buffers to avoid exec/maxBuffer crashes on verbose output.
 * - Assumes ffmpeg/ffprobe are installed and available in PATH.
 */
const runMediaBinary = (binary, args = [], options = {}) =>
  new Promise((resolve, reject) => {
    try {
      if (!FFMPEG_BINARIES.has(binary)) {
        throw new Error(
          `Unsupported binary "${String(binary)}". Allowed binaries: ffmpeg, ffprobe.`,
        );
      }

      if (!Array.isArray(args) || args.some((a) => typeof a !== "string")) {
        throw new TypeError(
          "args must be an array of strings. Do not pass a command string.",
        );
      }

      const {
        cwd,
        env,
        timeoutMs = 120000,
        maxStdoutBytes = 10 * 1024 * 1024,
        maxStderrBytes = 2 * 1024 * 1024,
        stdoutEncoding = "utf8",
        stderrEncoding = "utf8",
        stdin,
        windowsHide = true,
      } = options || {};

      if (options && options.shell === true) {
        throw new Error(
          "shell:true is not allowed. Use args as an array to prevent command injection.",
        );
      }

      const child = spawn(binary, args, {
        cwd,
        env: env ? { ...process.env, ...env } : process.env,
        shell: false,
        windowsHide,
        stdio: ["pipe", "pipe", "pipe"],
      });

      const stdoutState = { chunks: [], bytes: 0, totalBytes: 0, maxBytes: Math.max(0, Number(maxStdoutBytes) || 0), truncated: false };
      const stderrState = { chunks: [], bytes: 0, totalBytes: 0, maxBytes: Math.max(0, Number(maxStderrBytes) || 0), truncated: false };

      let settled = false;
      let timedOut = false;
      let timeoutId;

      const cleanup = () => {
        if (timeoutId) clearTimeout(timeoutId);
      };

      const fail = (error) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(error);
      };

      const finish = (code, signal) => {
        if (settled) return;
        settled = true;
        cleanup();
        const stdout = finalizeCaptured(stdoutState, stdoutEncoding);
        const stderr = finalizeCaptured(stderrState, stderrEncoding);
        resolve({
          ok: code === 0 && !timedOut,
          code,
          signal: signal || null,
          timedOut,
          stdout: stdout.data,
          stderr: stderr.data,
          stdoutBytes: stdout.bytes,
          stderrBytes: stderr.bytes,
          stdoutTotalBytes: stdout.totalBytes,
          stderrTotalBytes: stderr.totalBytes,
          stdoutTruncated: stdout.truncated,
          stderrTruncated: stderr.truncated,
        });
      };

      child.stdout.on("data", (chunk) => appendCapped(stdoutState, chunk));
      child.stderr.on("data", (chunk) => appendCapped(stderrState, chunk));

      child.on("error", (error) => {
        if (error && error.code === "ENOENT") {
          fail(
            new Error(
              `${binary} binary not found in PATH. Install ${binary} on the server and ensure it is available in PATH. Original error: ${error.message}`,
            ),
          );
          return;
        }
        fail(error);
      });

      child.on("close", (code, signal) => {
        finish(code, signal);
      });

      // A large stdin buffer keeps writing after the child is gone whenever it
      // exits early (ffprobe stops once it has the header, ffmpeg after
      // `-frames:v`, or a timeout kill). Node then emits `error` with EPIPE on
      // child.stdin; with no listener that is an uncaught exception that takes
      // down the whole handler/bot worker, even though the caller awaits this
      // promise. The exit code is reported through `close`, so ignore it here.
      child.stdin.on("error", () => {});

      if (stdin !== undefined && stdin !== null) {
        try {
          child.stdin.end(stdin);
        } catch (e) {
          // ignore stdin write/end errors; process result/error handlers will settle
        }
      } else {
        child.stdin.end();
      }

      const ms = Number(timeoutMs);
      if (Number.isFinite(ms) && ms > 0) {
        timeoutId = setTimeout(() => {
          timedOut = true;
          try {
            child.kill("SIGKILL");
          } catch (e) {
            // ignore
          }
        }, ms);
      }
    } catch (error) {
      reject(error);
    }
  });

const createFfmpegTool = (binary) => ({
  binary,
  /**
   * Run ffmpeg/ffprobe with an argument array (no shell).
   * @param {string[]} args
   * @param {object} [options]
   */
  run(args = [], options = {}) {
    return runMediaBinary(binary, args, options);
  },
});

const ffmpegTool = createFfmpegTool("ffmpeg");
const ffprobeTool = createFfmpegTool("ffprobe");

/**
 * Agent-kit helpers exposed to JS handlers.
 *
 * They are thin wrappers so the handler API stays small and stable even if the
 * internal modules are reorganised. Each wrapper keeps the same semantics as the
 * @param {any} data
 */
/**
 * Emite un JWT de sesión.
 *
 * `token_version` viaja dentro del payload y es la contraparte del campo
 * `token_version` de la fila del usuario (o del api client): si la fila sube,
 * todo token con versión inferior queda revocado. Se emite con 0 por defecto,
 * que es también el valor que se asume a un token antiguo sin el claim.
 * Ver src/lib/server/runtime/tokenVersionPolicy.js.
 */
export function GenToken(data, exp_seconds = 3600 * 2 /* 2 horas */, key = JWTKEY, token_version = 0) {
  const seconds = Number.isFinite(Number(exp_seconds)) && Number(exp_seconds) > 0
    ? Number(exp_seconds)
    : 3600 * 2;
  const iat = getCorrectedNowSeconds();
  let exp = iat + seconds;
  return jwt.sign(
    { data: { ...data, _rnd_: Math.random(), token_version: Number(token_version) || 0 }, iat, exp: exp },
    key,
  );
}

/**
 * Genera un JWT firmado con fechas de inicio y fin explícitas.
 * @param {any} data - Datos a incluir en el token.
 * @param {Date|string} [startAt] - Fecha/hora de inicio. Por defecto: ahora.
 * @param {Date|string} [endAt]   - Fecha/hora de expiración. Por defecto: ahora + 1 hora.
 * @param {string} [key]          - Clave de firma. Por defecto: JWTKEY.
 * @returns {string} JWT firmado.
 */
export function GenTokenJWT(data, startAt, endAt, key = JWTKEY) {
  const now = new Date(getCorrectedNowSeconds() * 1000);

  const start = startAt ? new Date(startAt) : now;
  const end = endAt ? new Date(endAt) : new Date(start.getTime() + 3600 * 1000);

  // Validations
  if (isNaN(start.getTime())) {
    throw new Error("startAt is not a valid date");
  }

  if (isNaN(end.getTime())) {
    throw new Error("endAt is not a valid date");
  }

  if (end <= start) {
    throw new Error("endAt must be greater than startAt");
  }

  const iat = Math.floor(start.getTime() / 1000);
  const exp = Math.floor(end.getTime() / 1000);
  const nbf = iat; // actual validity start

  return jwt.sign(
    {
      data: { ...data },
      iat,
      exp,
      nbf
    },
    key,
  );
}

/** Endpoints a los que ya se les avisó de la firma obsoleta, para no inundar la consola. */
const deprecatedThrowWarned = new Set();

/** Identifica el endpoint en el aviso de obsolescencia. */
function describeEndpointForWarning(request) {
  const params = request?.openfusionapi?.handler?.params;

  if (!params) return request?.url || "unknown endpoint";

  return `[${params.method || "?"}] /api/${params.app || "?"}${params.resource || ""}/${params.environment || "?"}`;
}

function warnDeprecatedThrowSignature(fnName, request) {
  const endpoint = describeEndpointForWarning(request);
  const key = `${fnName}::${endpoint}`;

  if (deprecatedThrowWarned.has(key)) return;
  deprecatedThrowWarned.add(key);

  console.warn(
    `DeprecationWarning: ${endpoint} llama a ${fnName}() con argumentos posicionales. ` +
      `Usa ${fnName}({ message, statusCode, data: { log, public } }); ` +
      `solo lo que va en data.public se devuelve al cliente.`,
  );
}

/**
 * Separa el contexto de log del detalle público.
 *
 * Un `data` sin `log` ni `public` se trata entero como log: es el comportamiento
 * histórico y el seguro, así que migrar una llamada a la forma de objeto sin pensar en la
 * separación no expone nada por accidente.
 */
function splitErrorData(data) {
  const isEnvelope =
    data &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    (Object.prototype.hasOwnProperty.call(data, "log") ||
      Object.prototype.hasOwnProperty.call(data, "public"));

  if (isEnvelope) return { log: data.log, publicData: data.public };

  return { log: data, publicData: undefined };
}

/**
 * Interrumpe la ejecución del endpoint con un error controlado.
 *
 * Forma recomendada:
 *   jsException({ message, statusCode, data: { log: {...}, public: {...} } })
 *
 * Forma obsoleta (se mantiene por compatibilidad; todo su `data` es contexto de log):
 *   jsException(message, data, statusCode)
 *
 * @param {string|{message: string, statusCode?: number, data?: any}} messageOrOptions
 * @param {any} [data] solo en la forma obsoleta
 * @param {number} [http_statusCode] solo en la forma obsoleta
 * @param {{request?: any, fnName?: string}} [context] para el aviso de obsolescencia
 */
export const jsException = (
  messageOrOptions,
  data,
  http_statusCode = 500,
  context = {},
) => {
  const usesObjectSignature =
    messageOrOptions &&
    typeof messageOrOptions === "object" &&
    !Array.isArray(messageOrOptions);

  if (!usesObjectSignature) {
    warnDeprecatedThrowSignature(context.fnName || "$_EXCEPTION_", context.request);
  }

  const options = usesObjectSignature
    ? messageOrOptions
    : { message: messageOrOptions, data, statusCode: http_statusCode };

  const requested = options.statusCode ?? options.http_statusCode ?? 500;
  const status = isValidHttpStatusCode(requested) ? requested : 500;
  const { log, publicData } = splitErrorData(options.data);

  throw {
    message: options.message,
    data: log,
    date: new Date(),
    statusCode: status,
    [PUBLIC_ERROR_DATA]: publicData,
  };
};

const ENV_SUFFIX_REGEX = /\/(auto|env)$/;

/**
 * Clase para manejar URLs con entornos auto y env
 */
export class URLAutoEnvironment {

  constructor({ environment, port = default_port, baseUrl = "http://localhost", headers = new Headers() }) {
    this.environment = environment;
    this.base = `${baseUrl}:${port}`;
    this.headers = headers;
  }

  isAbsoluteUrl = (url) => {
    // 1. Filtro rápido: Si no tiene ':', no puede ser absoluta (evita el try/catch)
    if (typeof url !== "string" || !url.includes(":")) return false;

    try {
      // 2. El constructor URL lanza error si no es válida
      // new URL() acepta rutas relativas si se le da una base,
      // pero si solo le pasas un string, valida si parece absoluta.
      // Para ser 100% seguros de que es absoluta, verificamos el protocolo.
      const parsed = new URL(url);
      // ws:, wss:, http:, https:, ftp:, etc.
      return parsed.protocol.length > 0;
    } catch (e) {
      return false;
    }
  };

  /**
   * Punto de entrada principal
   */
  create(url, shouldApplyAuto = true) {
    let uF;
    // Si es absoluta, devolvemos uFetch directo
    if (this.isAbsoluteUrl(url)) {
      uF = new uFetch(url);
    }

    if (!uF) {
      // Si es relativa, procesamos
      const finalPath = shouldApplyAuto ? this._applyEnvironment(url) : url;
      uF = new uFetch(this._buildFullUrl(finalPath));
    }

    if (this.headers) {

      for (const key of this.headers.keys()) {
        uF.addHeader(key, this.headers.get(key));
      }
    }

    return uF;
  }

  auto(url) {
    return this.create(url, true);
  }

  /**
   * Construye la URL completa
   * @private
   */
  _buildFullUrl(path) {
    // Aseguramos que el path empiece con /
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${this.base}${normalizedPath}`;
  }

  /**
   * Aplica la lógica de reemplazo de sufijos
   * @private
   */
  _applyEnvironment(path) {
    // Reemplaza /auto o /env permitiendo query strings o hash al final
    // Ejemplo: /api/auto?q=1 -> /api/prd?q=1
    return path.replace(/\/(auto|env)(\?|#|$)/, `/${this.environment}$2`);
  }
}

export const json_to_xlsx_buffer = (
  data = { filename: "file", sheets: [{ sheet: "Sheet1", data: [] }] },
) => {
  try {
    //let resultBuffer = null;
    // Paso 1: Crear un nuevo libro (workbook)
    const workbook = XLSX.utils.book_new();

    if (Array.isArray(data.sheets)) {
      for (let index = 0; index < data.sheets.length; index++) {
        const sheetInfo = data.sheets[index];
        const sheetName = sheetInfo.sheet || `Sheet${index + 1}`;
        const jsonData = sheetInfo.data || [];
        // Convertir el array de objetos a una hoja de cálculo (worksheet)
        // - `json_to_sheet` convierte automáticamente los objetos a una hoja.
        // - Property names (a, b) become the column headers.
        const worksheet = XLSX.utils.json_to_sheet(jsonData);

        // Definir los estilos
        const headerStyle = {
          fill: {
            fgColor: { rgb: "D3D3D3" }, // Fondo gris claro para el encabezado
          },
          font: {
            bold: true,
          },
        };

        // Aplicar estilo al encabezado (primera fila)
        if (worksheet["!ref"]) {
          const range = XLSX.utils.decode_range(worksheet["!ref"]);
          for (let col = range.s.c; col <= range.e.c; col++) {
            const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
            if (worksheet[cellAddress]) {
              worksheet[cellAddress].s = headerStyle;
            }
          }
        }

        // Añadir la hoja al libro
        // - Primer parámetro: la hoja creada
        // - Segundo parámetro: el nombre de la hoja (aparecerá en la pestaña abajo)
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      }
    }

    // Obtenemos el Buffer directamente en memoria, sin guardar nada en disco
    const buffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "buffer",
      compression: true,
    });
    return {
      buffer: Buffer.from(buffer),
      filename: data.filename || "data.xlsx",
      contentDisposition: `attachment; filename="${data.filename || "data.xlsx"}"`,
      ContentType:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    };
  } catch (error) {
    console.error("Error generating XLSX:", error);
    // Return empty buffer or handle as needed, for now just returning error structure or similar might be better but 
    // strictly, the caller expects a buffer object. Let's return a safe failure object or rethrow.
    // Given the context (likely used in an API response), returning specific error might be handled by caller if they check properties.
    // But to be safe and consistent with previous behavior (which crashed), let's swallow and return null or throw. 
    // The previous code crashed. Rethrowing with a clearer message is better.
    throw new Error("Failed to generate XLSX: " + error.message);
  }
};

export const xlsx_body_to_json = async (request) => {
  let result = [];

  const contentType = request.headers["content-type"];

  // Identifica el tipo de dato que llega y extrae los valores
  if (contentType && contentType.includes("multipart/form-data")) {
    // Multipart (archivos, streams, etc)
    for (let name in request.body) {
      //console.log("Processing body field:", name);
      let element = request.body[name];

      if (Array.isArray(element)) {
        // Es una lista de archivos con el mismo nombre
        //console.log(`Field ${name} is an array with ${element.length} items.`);

        for (let index = 0; index < element.length; index++) {
          const file = element[index];
          if (file && file.type === "file") {
            let buffer = await file.toBuffer();
            result.push({
              filename: file.filename,
              sheets: xlsx_buffer_to_json(buffer),
            });
          }
        }
      } else if (element && element.type === "file") {
        //console.log(`Field ${name} is a file of type ${element.mimetype}.`);
        let buffer = await element.toBuffer();
        result.push({
          filename: element.filename,
          sheets: xlsx_buffer_to_json(buffer),
        });
      }
    }
  }

  return result;
};

const xlsx_buffer_to_json = (buffer) => {
  let sheets = [];
  try {
    let workbook = XLSX.read(buffer, { type: "buffer" });

    let sheet_names = workbook.SheetNames;
    for (let index = 0; index < sheet_names.length; index++) {
      let sheet_name = sheet_names[index];
      const worksheet = workbook.Sheets[sheet_name];
      let out_json = XLSX.utils.sheet_to_json(worksheet, {
        header: 0,
        raw: false,
      });
      sheets.push({ sheet: sheet_name, data: out_json });
    }
  } catch (error) {
    console.error("Error processing XLSX buffer:", error);
  }

  return sheets;
};

export const functionsVars = (request, reply, environment) => {
  let fnVars = listFunctionsVars(request, reply, environment);
  let fnResult = {};
  let keys = Object.keys(fnVars);

  try {
    for (let index = 0; index < keys.length; index++) {
      const k = keys[index];
      fnResult[k] = fnVars[k].fn;
    }
  } catch (error) {
    console.error(error);
  }

  return fnResult;
};

export const listFunctionsVars = (request, reply, environment) => {

  let headers = new Headers();

  if (request) {
    let trace_id = request.headers?.["ofapi-trace-id"];
    if (trace_id) {
      headers.append("ofapi-trace-id", trace_id);
    }
  }

  const fnUrlae = new URLAutoEnvironment({ environment, port: PORT, headers });

  const own_repo = "https://github.com/rdsslab/libOpenFusionAPI";

  // idbot del bot dueño de este sandbox: solo lo inyecta worker.js
  // (`openfusionapi.bot = { idbot }`). Define si `ofapi.botParams` existe; en el
  // sandbox de endpoints HTTP no hay bot dueño y la clave no aparece.
  const botSandboxId = request?.openfusionapi?.bot?.idbot || null;

  const ofapi = {
    server: reply ? reply?.openfusionapi?.server : undefined,
    genToken: request && reply ? GenToken : undefined,

    // Forma recomendada: ofapi.throw({ message, statusCode, data: { log, public } }).
    // La posicional se mantiene por compatibilidad, con su orden histórico
    // (message, statusCode, data), distinto al de $_EXCEPTION_: justamente por eso la
    // forma de objeto es la única que conviene usar de aquí en adelante.
    throw: (messageOrOptions, http_statusCode = 500, data = null) => {
      const usesObjectSignature =
        messageOrOptions &&
        typeof messageOrOptions === "object" &&
        !Array.isArray(messageOrOptions);

      if (usesObjectSignature) {
        jsException(messageOrOptions, undefined, undefined, {
          request,
          fnName: "ofapi.throw",
        });
        return;
      }

      jsException(messageOrOptions, data, http_statusCode, {
        request,
        fnName: "ofapi.throw",
      });
    },

    log: (message, data = null, level = "info") => {
      try {
        const trace_id = request?.headers?.["ofapi-trace-id"] || request?.headers?.get?.("ofapi-trace-id") || crypto.randomUUID();
        const idapp = request?.openfusionapi?.handler?.params?.idapp || null;
        const idendpoint = request?.openfusionapi?.handler?.params?.idendpoint || null;
        
        let status_code = 200;
        let log_level = 2; // INFO
        
        const lvl = String(level).toLowerCase();
        if (lvl === "debug") {
          log_level = 1;
        } else if (lvl === "warn" || lvl === "warning") {
          log_level = 3;
          status_code = 400; // soft warning status
        } else if (lvl === "error" || lvl === "fatal") {
          log_level = 4;
          status_code = 500; // error status
        }

        const logData = {
          trace_id,
          timestamp: new Date(),
          idapp,
          idendpoint,
          method: request?.method || "LOG",
          url: request?.url || "custom-log",
          status_code,
          log_level,
          client: request?.ip || "localhost",
          message: {
            log: message,
            data
          },
          response_time: 0
        };

        const pushLogFn = reply?.openfusionapi?.server?.TasksInterval?.pushLog;

        if (typeof pushLogFn === "function") {
          pushLogFn.call(reply.openfusionapi.server.TasksInterval, logData);
        } else {
          console.warn("[URGENTE] deofapi: La cola de logs asíncrona (TasksInterval) no está disponible. Guardando directamente en BD.");
          if (typeof createLog === "function") {
            createLog(logData).catch((err) => {
              console.error("[URGENTE] deofapi: Error crítico al guardar log de fallback en la base de datos:", err);
            });
          } else {
            console.error("[URGENTE] deofapi: La función 'createLog' de base de datos no está disponible. No se pudo guardar el log.");
          }
        }
      } catch (err) {
        console.error("[URGENTE] deofapi: Error inesperado en ofapi.log:", err);
      }
    },

    // Solo existe dentro del worker de un bot: el helper nace acotado al `idbot`
    // de este worker, así que un bot solo puede leer/escribir SUS propios params.
    // Ver src/lib/server/bot-manager/botParamsSandbox.js.
    ...(botSandboxId
      ? { botParams: createBotParamsHelper({ idbot: botSandboxId, request }) }
      : {}),
  };

  return {
    OpenAI: {
      fn: request && reply ? OpenAI : undefined,
      description: "Official OpenAI SDK for calling language, reasoning, and multimodal models from JS handlers.",
      web: "https://github.com/openai/openai-node",
      return: "OpenAI client instance",
      notes: [
        "Requires a valid API key, typically injected through App Vars or environment variables.",
        "Outbound network access must be available from the server running the JS handler.",
      ],
      agentGuidance: [
        "Use this when the endpoint must call an external OpenAI model directly instead of delegating to another internal endpoint.",
        "Return only the relevant subset of the SDK response unless the caller explicitly needs raw provider metadata.",
      ],
      example: `
const client = new OpenAI({
  apiKey: endpointEnv.OPENAI_API_KEY,
});

const response = await client.responses.create({
  model: 'gpt-4.1-mini',
  input: 'Summarize in one sentence what OpenFusionAPI does.',
});

$_RETURN_DATA_ = {
  text: response.output_text,
  id: response.id,
};
      `,
    },
    ofapi: {
      fn: request && reply ? ofapi : undefined,
      description: "OpenFusionAPI runtime helpers exposed to JS handlers.",
      web: own_repo,
      return: {
        type: "object",
        description: "Utility object with server context and helper methods.",
        object: [
          { name: "server", type: "object", description: "Runtime server information when available." },
          { name: "genToken", type: "function", description: "Signs a JWT token for OpenFusionAPI usage." },
          { name: "throw", type: "function", description: "Throws a controlled HTTP exception." },
          { name: "log", type: "function", description: "Saves a log entry asynchronously in the high-performance log queue (accepts message, data, level)." },
          { name: "botParams", type: "object", description: "Messaging-bot workers only (never present in endpoint handlers): read/persist this bot's own non-sensitive params. Async get() and update(patch); update shallow-merges the patch over the persisted params, rejects sensitive keys and oversized payloads, is idempotent (an unchanged result writes nothing) and audits every write. A params change restarts the bot worker, so never store volatile values (timestamps, counters) there." },
        ],
      },
      notes: [
        "Use ofapi.throw when you need a structured HTTP error from JS handler code.",
        "ofapi.botParams exists only inside messaging-bot workers, scoped to the bot's own idbot (a bot cannot read or modify another bot's params). Secrets never go in params: they live in the bot token or in AppVars.",
      ],
    },
    xmlCrypto: {
      fn: request && reply ? xmlCrypto : undefined,
      description: "It is a Node.js package that allows working with XML digital signatures, facilitating the signing and verification of XML documents using the XML Signature specification, ideal for applications that handle security and data validation in this format, using private and public keys.",
      web: "https://github.com/node-saml/xml-crypto",
      return: "Read documentation",
      example: `
const xml = fs.readFileSync('my-xml-doc.xml');
const sig = new xmlCrypto.SignedXml();

sig.addReference(
  '//*[local-name(.)="Invoice"]',
  ['http://www.w3.org/2000/09/xmldsig#enveloped-signature'],
  'http://www.w3.org/2001/10/xml-exc-c14n#'
);

sig.loadXml(xml);

const key = fs.readFileSync('my-key.pem');
sig.signingKey = key;

sig.computeSignature();

const signedXml = sig.getSignedXml();
$_RETURN_DATA_ = signedXml;
      `,
    },
    xmlFormatter: {
      fn: request && reply ? xmlFormatter : undefined,
      description: "Formats XML into a readable, pretty-printed string.",
      web: "https://github.com/chrisbottin/xml-formatter",
      return: "Formatted XML string",
      notes: [
        "Useful for debugging SOAP/XML payloads before returning them or saving them to logs.",
      ],
      example: `
const xml = '<root><child>Hello</child></root>';
const formattedXml = xmlFormatter(xml, { indentation: '  ' });
$_RETURN_DATA_ = formattedXml;
      `,
    },
    xmldom: {
      fn: request && reply ? xmldom : undefined,
      description: "A JavaScript implementation of W3C DOM for Node.js, Rhino and the browser. Fully compatible with W3C DOM level2; and some compatible with level3.",
      web: "https://github.com/xmldom/xmldom",
      return: "Read documentation",
      example: `
const parser = new xmldom.DOMParser();
const doc = parser.parseFromString('<root><child>Hello</child></root>', 'text/xml');
$_RETURN_DATA_ = doc;
      `,
    },
    dnsPromises: {
      fn: request && reply ? dnsPromises : undefined,
      description: "The DNS module enables name resolution functions. It contains methods for performing DNS queries of various types, as well as utility functions for converting between IP addresses in text and binary forms.",
      web: "https://nodejs.org/api/dns.html",
      return: "Read documentation",
      example: `
const addresses = await dnsPromises.resolve4('example.com');
$_RETURN_DATA_ = addresses;
      `,
    },
    ldap: {
      fn: request && reply ? ldaptsModule : undefined,
      description:
        "Modern Promise-based LDAP client for connecting to LDAP v3 and Active Directory servers directly from JS handlers. Supports bind (validating user credentials), search, add, modify, delete, and password changes (Change with modify).",
      web: "https://ldapts.js.org/",
      params: [
        {
          name: "new Client({ url, tlsOptions? })",
          description:
            "Creates an LDAP client. `url` uses the `ldap://` or `ldaps://` scheme, e.g. `ldaps://dc.example.com:636`. `tlsOptions` is optional and only applies when the URL uses `ldaps://`.",
          required: false,
          type: "function",
        },
        {
          name: "client.bind(userDN, password, controls?)",
          description:
            "Authenticates against the directory. `userDN` is the full distinguished name (e.g. `CN=svc-api,OU=Service Accounts,DC=example,DC=com`) or a UPN such as `user@example.com`. On failure it rejects with an LDAP-specific error.",
          required: false,
          type: "function",
        },
        {
          name: "client.search(baseDN, { scope?, filter?, attributes?, sizeLimit?, timeLimit?, paged? })",
          description:
            "Searches entries below `baseDN`. Returns `{ searchEntries, searchReferences }`. `scope` is `base`, `one`, or `sub`; `filter` is an LDAP filter string; `attributes` limits returned attributes; `sizeLimit` caps results; `paged: true` requests paged results.",
          required: false,
          type: "function",
        },
        {
          name: "client.add(dn, attributes) / client.modify(dn, changes) / client.del(dn)",
          description:
            "Writes entries. `modify` receives an array of `Change` objects (e.g. `new ldap.Change({ operation: 'replace', modification: new ldap.Attribute({ type: 'mail', values: ['new@example.com'] }) })`).",
          required: false,
          type: "function",
        },
        {
          name: "client.unbind()",
          description:
            "Gracefully closes the connection. Always call it in a `finally` block after bind/search work is done.",
          required: false,
          type: "function",
        },
        {
          name: "ldap.Filter.escape(value)",
          description:
            "Escapes special LDAP filter characters in a single untrusted string so it cannot inject LDAP filter syntax. Use it on any value interpolated into a filter.",
          required: false,
          type: "function",
        },
        {
          name: "ldap.escapeFilter`(attr=${value})` (tagged template)",
          description:
            "Tagged template literal that builds a filter string escaping every interpolated value via the same RFC 4515 rules as Filter.escape. Only safe when used as a template tag; a plain function call like escapeFilter(x) does NOT escape (it returns the first character).",
          required: false,
          type: "function",
        },
      ],
      return: {
        type: "object",
        description:
          "ldapts module exposing the Client class, filter constructors (AndFilter, OrFilter, EqualityFilter, etc.), Attribute, Change, and error classes.",
        object: [
          {
            name: "Client",
            type: "class",
            description: "LDAP client instance built with `new Client({ url })`.",
          },
          {
            name: "Attribute",
            type: "class",
            description: "Attribute definition used in add/modify operations.",
          },
          {
            name: "Change",
            type: "class",
            description: "Modification descriptor used with `modify`. Operations: add, delete, replace, increment.",
          },
          {
            name: "Filter.escape",
            type: "function",
            description: "Escapes a single value for safe inclusion inside an LDAP filter string (RFC 4515).",
          },
          {
            name: "escapeFilter",
            type: "function",
            description: "Tagged template escaping interpolated values inside a filter string. Only valid as a template tag (escapeFilter`(uid=${value})`), not as a plain call.",
          },
        ],
      },
      notes: [
        "This module is the `ldapts` npm package exposed under the short alias `ldap`.",
        "All operations return Promises, so they work inside the async wrapper of the JS handler.",
        "Never hardcode credentials. Read bind DN/password from Application Variables, e.g. $_APP_VARS_['$_VAR_LDAP_URL'].",
        "Always call `client.unbind()` in a `finally` block to release the connection.",
        "Prefer `ldaps://` (LDAP over TLS) in production; plain `ldap://` sends credentials in clear text.",
        "To validate a user's password you normally find the user DN first and then `bind()` with that DN and the typed password.",
        "Escape untrusted filter input with `ldap.Filter.escape(value)` (or the tagged template `ldap.escapeFilter\\`(uid=${value})\\`) to prevent LDAP injection.",
        "Use `sizeLimit` in searches to cap result sets and avoid memory-heavy responses.",
      ],
      agentGuidance: [
        "Use `ldap` (alias `ldapts`) when the endpoint must query LDAP/Active Directory or validate user credentials against the directory.",
        "Pull host, bind credentials and base DN from Application Variables in the form $_APP_VARS_['$_VAR_...']; never inline secrets in the endpoint code.",
        "Structure the flow as: new Client -> bind() -> search()/write ops -> unbind() in a finally block.",
        "For authentication checks, do not return the bind password or the full DN to the caller; return only a boolean or safe identity fields.",
        "Escape all user-supplied values used inside filters with ldap.Filter.escape(value) or ldap.escapeFilter`...${value}...` to avoid LDAP injection.",
        "Avoid unrestricted 'sub' searches without sizeLimit; always cap results and requested attributes.",
        "Prefer read-only service accounts unless the handler genuinely must create/modify directory entries.",
      ],
      example: `
const client = new ldap.Client({
  url: $_APP_VARS_['$_VAR_LDAP_URL'], // e.g. 'ldaps://dc.example.com:636'
});

try {
  await client.bind(
    $_APP_VARS_['$_VAR_LDAP_BIND_DN'],
    $_APP_VARS_['$_VAR_LDAP_BIND_PASSWORD'],
  );

  // Filter input coming from the caller is untrusted: escape it.
  const nameFilter = request.query?.name
    ? ldap.escapeFilter\`(cn=*\${request.query.name}*)\`
    : '(objectClass=person)';

  const { searchEntries } = await client.search(
    $_APP_VARS_['$_VAR_LDAP_BASE_DN'],
    {
      scope: 'sub',
      filter: nameFilter,
      attributes: ['cn', 'mail', 'memberOf'],
      sizeLimit: 100,
    },
  );

  $_RETURN_DATA_ = searchEntries;
} finally {
  await client.unbind();
}
      `,
    },
    ldapts: {
      fn: request && reply ? ldaptsModule : undefined,
      description:
        "Alias of `ldap` for the `ldapts` npm package. Both variables expose the same Promise-based LDAP client for connecting to LDAP v3 and Active Directory servers.",
      web: "https://ldapts.js.org/",
      notes: [
        "Alias kept for the real package name. Prefer the short key `ldap` in new endpoint code.",
      ],
      agentGuidance: [
        "Use `ldapts` only in code already written against the package name; prefer `ldap` for new code.",
      ],
      example: `
const client = new ldapts.Client({ url: $_APP_VARS_['$_VAR_LDAP_URL'] });
try {
  await client.bind(
    $_APP_VARS_['$_VAR_LDAP_BIND_DN'],
    $_APP_VARS_['$_VAR_LDAP_BIND_PASSWORD'],
  );
  const { searchEntries } = await client.search(
    $_APP_VARS_['$_VAR_LDAP_BASE_DN'],
    { scope: 'sub', filter: '(objectClass=person)', sizeLimit: 50 },
  );
  $_RETURN_DATA_ = searchEntries;
} finally {
  await client.unbind();
}
      `,
    },
    sftpClient: {
      fn: request && reply ? SftpClient : undefined,
      description:
        "SFTP client based on ssh2-sftp-client for secure file transfers (list/put/get/mkdir/mkdelf) over SSH. Connects to a remote SSH/SFTP server from within a JS handler.",
      web: "https://github.com/jemedieg/ssh2-sftp-client",
      return: {
        type: "object",
        description: "ssh2-sftp-client module exposing the SFTPClient class and helper error types.",
        object: [
          { name: "SFTPClient (new SFTPClient())", type: "class", description: "SFTP client instance to connect and run file operations." },
          { name: "ClientError", type: "class", description: "Error thrown by the client when a connection or operation fails." },
        ],
      },
      notes: [
        "ssh2-sftp-client is a Promise-based wrapper over ssh2; SFTP runs on TCP 22 (or a custom port) via SSH, not TLS.",
        "The SSH socket is persistent: you MUST call await sftp.end() in a finally block, otherwise the connection leaks across requests.",
        "Never trust host/port/user/path coming from request.body; source credentials and targets from $_APP_VARS_ (or an allowlist).",
        "Use $_APP_VARS_['$_VAR_SFTP_*'] for credentials. Keys: use private key with options.privateKey.",
        "Long-running or very large transfers are not isolated in a worker_threads here (unlike the SQL/HIVE drivers); keep timeouts short and use sftp.fastPut with small files.",
        "For very large uploads/downloads consider delegating to a dedicated endpoint that returns a signed URL instead of holding the socket in-process.",
      ],
      agentGuidance: [
        "Use sftpClient when an endpoint must move/list/delete files on an SFTP server as part of its business logic.",
        "Always wrap connect/operations in try/finally and call await sftp.end() in finally to release the socket.",
        "Read host, port, username and keys from $_APP_VARS_, never inline in endpoint code.",
        "Sanitize remote paths before using them in list/get/put. Prefix or resolve against a base dir to avoid path traversal.",
        "Do not expose raw sftpClient behavior blindly; validate that the requested path is within an allowed scope.",
      ],
      example: `
const sftp = new sftpClient();
try {
  await sftp.connect({
    host: $_APP_VARS_['$_VAR_SFTP_HOST'],
    port: Number($_APP_VARS_['$_VAR_SFTP_PORT'] || 22),
    username: $_APP_VARS_['$_VAR_SFTP_USER'],
    // password: $_APP_VARS_['$_VAR_SFTP_PASS'],
    // privateKey: $_APP_VARS_['$_VAR_SFTP_KEY'],
  });

  const incoming = await sftp.list('/incoming');
  const data = await sftp.get('/incoming/report.csv');
  await sftp.put(Buffer.from('hello'), '/out/hello.txt');

  $_RETURN_DATA_ = { files: incoming, downloaded: data.toString('utf8') };
} finally {
  await sftp.end();
}
      `,
    },
    archiver: {
      fn: request && reply ? archiver : undefined,
      description: "Streaming interface for archive generation, exposed as the ESM namespace of the `archiver` package. Builds ZIP, TAR, TAR+GZIP and JSON archives from buffers, strings, streams or files entirely inside a JS handler, returning the result as a Buffer.",
      web: "https://www.archiverjs.com/docs/",
      params: [
        {
          name: "new archiver.ZipArchive({ comment?, store?, forceZip64?, namePrependSlash?, zlib?: { level } })",
          description: "Creates a ZIP archive instance. `zlib.level` (0-9) sets the compression level; `store: true` disables compression entirely (STORE method).",
          required: false,
          type: "class",
        },
        {
          name: "new archiver.TarArchive({ gzip?, gzipOptions? })",
          description: "Creates a TAR archive instance. Set `gzip: true` (with optional `gzipOptions`) to produce a .tar.gz.",
          required: false,
          type: "class",
        },
        {
          name: "new archiver.JsonArchive({ ... })",
          description: "Creates an archive in `json` format, with the same append/file/directory/glob contract as the ZIP and TAR instances.",
          required: false,
          type: "class",
        },
        {
          name: "archive.append(source, { name, date?, mode?, prefix?, type? })",
          description: "Appends a Buffer, a string or a stream as an entry. `name` is the internal path inside the archive and is required.",
          required: false,
          type: "function",
        },
        {
          name: "archive.file(filepath, data) / archive.directory(dirpath, destpath, data) / archive.glob(pattern, options, data) / archive.symlink(filepath, target, mode)",
          description: "Filesystem-backed appends. Paths are resolved on the server that runs the handler; never pass untrusted request paths straight into them.",
          required: false,
          type: "function",
        },
        {
          name: "await archive.finalize()",
          description: "Closes the archive and resolves when every appended source has drained. Returns a Promise.",
          required: false,
          type: "function",
        },
      ],
      return: {
        type: "object",
        description: "`archiver` ESM namespace exposing the archive classes.",
        object: [
          { name: "ZipArchive", type: "class", description: "ZIP archive instance." },
          { name: "TarArchive", type: "class", description: "TAR archive instance; `gzip: true` produces .tar.gz." },
          { name: "JsonArchive", type: "class", description: "Archive in JSON format." },
          { name: "Archiver", type: "class", description: "Base class without an assigned format. Do not instantiate it directly: it cannot produce output." },
        ],
      },
      notes: [
        "archiver@8 is ESM-only and exposes classes, NOT the old `archiver('zip')` factory from earlier majors: always `new archiver.ZipArchive()` or `new archiver.TarArchive()`.",
        "Creating an archive is streaming work: register the `data` and `error` listeners BEFORE appending, otherwise chunks are lost and failures surface as nothing.",
        "`finalize()` returns a Promise; await it together with the completion event of the destination to be certain the archive is whole.",
        "archiver only CREATES archives. It cannot extract one; extraction workflows belong outside the sandbox.",
        "In-memory generation keeps the whole archive in RAM: cap the number and size of the appended sources and delegate very large artifacts to a dedicated endpoint.",
        "Compression is CPU-bound: `zlib.level: 9` over large payloads can exhaust the endpoint timeout. Lower the level, or use `store: true`, for big inputs.",
      ],
      agentGuidance: [
        "Use `archiver` when the endpoint must package several payloads into a single downloadable artifact: a ZIP of reports, a TAR.GZ of logs, and so on.",
        "Collect the `data` events and register the `error` handler before appending anything; then await `finalize()` and the completion promise before returning.",
        "Return the archive as a Buffer in `$_RETURN_DATA_`, with `Content-Type` and `Content-Disposition` set in `$_CUSTOM_HEADERS_` so the browser downloads it.",
        "Never pass request-supplied file paths to `file()`, `directory()` or `glob()`: resolve them against an allowlisted base directory to avoid path traversal.",
        "Prefer a moderate `zlib.level` (or `store: true`) for large payloads so compression does not consume the endpoint timeout.",
        "Read the archive entry names you append from validated data, never raw from `request.body`, so caller input cannot control paths inside the archive.",
      ],
      example: `
const archive = new archiver.ZipArchive({ zlib: { level: 6 } });

// A ZIP is a stream: capture it in memory before returning it.
const chunks = [];
archive.on('data', (chunk) => chunks.push(Buffer.from(chunk)));

const finished = new Promise((resolve, reject) => {
  archive.on('end', resolve);
  archive.on('error', reject);
});

archive.append(Buffer.from('hello world'), { name: 'hello.txt' });
archive.append(JSON.stringify({ created: true, rows: 2 }), { name: 'data.json' });

await archive.finalize();
await finished;

$_CUSTOM_HEADERS_.set('Content-Type', 'application/zip');
$_CUSTOM_HEADERS_.set(
  'Content-Disposition',
  'attachment; filename="files.zip"',
);

$_RETURN_DATA_ = Buffer.concat(chunks);
      `,
    },
    xml2js: {
      fn: request && reply ? xml2js : undefined,
      description: "Simple XML to JavaScript object converter. It supports bi-directional conversion.",
      web: "https://github.com/Leonidas-from-XIV/node-xml2js",
      return: "Read documentation",
      example: `
const parser = new xml2js.Parser();
const result = await parser.parseStringPromise('<root><child>Hello</child></root>');
$_RETURN_DATA_ = result;
      `,
    },
    forge: {
      fn: request && reply ? forge.default : undefined,
      description: "A native implementation of TLS (and various other cryptographic tools) in JavaScript.",
      web: "https://github.com/digitalbazaar/forge",
      return: "Read documentation",
      example: `
const pki = forge.pki;
const keys = pki.rsa.generateKeyPair(2048);
const pem = pki.encryptRsaPrivateKey(keys.privateKey, 'password');
$_RETURN_DATA_ = pem;
      `,
    },
    json_to_xlsx_buffer: {
      fn: request && reply ? json_to_xlsx_buffer : undefined,
      description: "Builds an XLSX workbook in memory and returns the binary buffer plus download metadata.",
      web: own_repo,
      params: [
        {
          name: "data",
          info: "Workbook definition. Example: { filename: 'report.xlsx', sheets: [{ sheet: 'Sheet1', data: [{ id: 1 }] }] }",
          type: "object",
        },
      ],
      return: {
        type: "object",
        description: "Workbook binary and download metadata.",
        object: [
          { name: "buffer", type: "Buffer", description: "XLSX binary content." },
          { name: "filename", type: "string", description: "Suggested filename." },
          { name: "contentDisposition", type: "string", description: "Download header value." },
          { name: "ContentType", type: "string", description: "MIME type for XLSX." },
        ],
      },
      notes: [
        "This helper does not send the file by itself; you still need to assign headers and return the buffer.",
      ],
      agentGuidance: [
        "If the endpoint should download a file, set $_CUSTOM_HEADERS_ from the returned metadata and assign only result.buffer to $_RETURN_DATA_.",
      ],
      example: `
const data = {
  filename: 'users.xlsx',
  sheets: [
    {
      sheet: 'Users',
      data: [
        { name: 'John', age: 30 },
        { name: 'Jane', age: 25 },
      ],
    },
  ],
};

const result = json_to_xlsx_buffer(data);

$_CUSTOM_HEADERS_.set('Content-Type', result.ContentType);
$_CUSTOM_HEADERS_.set('Content-Disposition', result.contentDisposition);

$_RETURN_DATA_ = result.buffer;
      `,
    },
    request_xlsx_body_to_json: {
      fn: request && reply ? xlsx_body_to_json : undefined,
      description: "Reads uploaded XLSX files from a multipart/form-data request and converts their sheets into JSON rows.",
      web: own_repo,
      params: [
        {
          name: "request",
          description: "Fastify request object containing multipart form-data files.",
          required: true,
          type: "object",
        },
      ],
      return: "Array of objects with the data of each sheet of each Excel file.",
      notes: [
        "Only multipart file fields are processed; regular text fields remain available on request.body.",
      ],
      agentGuidance: [
        "Use this helper only when the endpoint receives an uploaded spreadsheet; do not use it for plain JSON requests.",
      ],
      example: `
const files = await request_xlsx_body_to_json(request);
const firstWorkbook = files[0];

$_RETURN_DATA_ = {
  filename: firstWorkbook?.filename,
  sheets: firstWorkbook?.sheets,
};
      `
    },
    canvas: {
      fn: request && reply ? canvas : undefined,
      description: "Node canvas library required for qr-code-styling.",
      web: "https://github.com/Automattic/node-canvas",
      return: "Canvas module",
    },
    crypto: {
      fn: request && reply ? crypto : undefined,
      description: "Node.js crypto module",
      web: "https://nodejs.org/api/crypto.html",
      return: "Read documentation",
      example: `
const hash = crypto.createHash('sha256');
hash.update('hello world');
const hex = hash.digest('hex');
$_RETURN_DATA_ = hex;
      `,
    },
    $_ENV_: { fn: environment, description: "Current runtime environment (dev, qa, prd)", web: own_repo, return: "string", notes: ["This variable is injected automatically based on the server environment and can be used for environment-specific logic in handlers."], example: `if ($_ENV_ === 'dev') { /* dev-only code */ }` },
    $_RETURN_DATA_: {
      fn: {},
      description: "Primary output slot for JS handlers. Assign the final payload here instead of using return.",
      web: own_repo,
      return: "Any values",
      notes: [
        "This is the supported JS handler response contract.",
      ],
      agentGuidance: [
        "Prefer assigning to $_RETURN_DATA_ over calling reply.send() directly unless you need low-level Fastify control.",
      ],
      example: `
$_RETURN_DATA_ = { name: 'John', age: 30 };
      `,
    },
    $_CUSTOM_HEADERS_: {
      fn: new Map(),
      description: "Map of custom response headers to send together with $_RETURN_DATA_.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map",
      return: "Map object with custom headers",
      notes: [
        "Useful for downloads, custom content types, caching headers, and content disposition.",
      ],
      agentGuidance: [
        "Set headers here before assigning binary or special response payloads to $_RETURN_DATA_.",
      ],
      example: `
$_CUSTOM_HEADERS_.set("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
$_CUSTOM_HEADERS_.set(
  "Content-Disposition",
  'attachment; filename="file.xlsx"',
);
      `,
    },
    $_RETURN_STATUS_: {
      // El centinela de "sin asignar" es `undefined`, no `{}` como en
      // `$_RETURN_DATA_`. El sandbox lee la variable con
      // `typeof $_RETURN_STATUS_ !== "undefined"`, y cualquier otro valor —incluido
      // el objeto vacío del placeholder— cuenta como "el endpoint lo asignó": el
      // `fn` que se inyecta es la propia variable, no un valor por defecto que el
      // código pueda ignorar. Con `{}` el endpoint que nunca asigna el status
      // devolvía `{}` como statusCode, `resolveSuccessStatus` lo rechazaba y salía
      // el warning «$_RETURN_STATUS_ = [object Object] ... Falling back to 200» en
      // cada petición de cada endpoint JS que no lo usara.
      fn: undefined,
      description: "Optional success status for JS and MONGODB handlers. Assign an integer between 200 and 399 to answer with something other than 200; leaving it unset keeps 200.",
      web: own_repo,
      return: "number (200-399)",
      notes: [
        "The response body is unchanged: it still goes in $_RETURN_DATA_.",
        "Assign a number, not a string. \"201\" is rejected and falls back to 200 with a warning, because a string a Number() would silently convert would hide the mistake.",
        "4xx and 5xx are NOT accepted here. Raise errors with $_EXCEPTION_ so the body keeps the standard error shape with its trace_id.",
        "An out-of-range or non-integer value degrades to 200, not to 500: the endpoint produced valid data and the caller should not pay for a mistyped number. The log carries a warning.",
        "204 and 304 send no body, because the protocol forbids one; whatever is in $_RETURN_DATA_ is discarded.",
        "The status survives response caching, so an endpoint that answered 203 answers 203 from cache instead of degrading to 200 on the second identical request.",
      ],
      agentGuidance: [
        "Use it whenever 200 would be a lie about what happened: 201 when something was created, 200 when it was a duplicate, 202 when work was only enqueued, 204 on delete.",
        "Do not use it to signal an error. That is what $_EXCEPTION_ is for.",
      ],
      example: `
const created = [];
for (const ev of request.body?.events ?? []) {
  if (await insertIfNew(ev)) created.push(ev.id);
}
$_RETURN_DATA_ = { created: created.length };
$_RETURN_STATUS_ = created.length > 0 ? 201 : 200;
      `,
    },
    reply: {
      fn: request && reply ? reply : undefined,
      description: "Fastify Reply object for low-level response control.",
      web: "https://fastify.dev/docs/latest/Reference/Reply/#introduction",
      return: "Fastify Reply object",
      notes: [
        "Once you send a response manually with reply.send(), avoid also assigning a different value to $_RETURN_DATA_.",
      ],
      agentGuidance: [
        "Use reply directly only when $_RETURN_DATA_ and $_CUSTOM_HEADERS_ are not enough for the desired response behavior.",
      ],
      example: `
reply.code(200).send({ name: 'John', age: 30 });
      `,
    },
    request: {
      fn: request && reply ? request : undefined,
      description: "Fastify Request object with body, query, headers, params, and request metadata.",
      web: "https://fastify.dev/docs/latest/Reference/Request/",
      return: "Fastify Request object",
      notes: [
        "For GET endpoints, use request.query. For JSON POST endpoints, use request.body.",
      ],
      example: `
$_RETURN_DATA_ = {
  query: request.query,
  body: request.body,
  headers: request.headers,
};
      `,
    },
    uFetch: {
      fn: request && reply ? uFetch : undefined,
      // El generador (generateDocs.js) emite la description tal cual y despues
      // la seccion **Notes**, sin ningun mecanismo para bloques de aviso. Por eso
      // el bloque CAUTION vive aqui, al final de la description, y no como campo
      // aparte: es la unica forma de que aparezca en el markdown generado.
      description: [
        "Universal HTTP client for Node.js and browsers. Primary use is standard fetch-style requests (get/post/put/patch/delete); batch adds controlled parallel processing for large input sets.",
        "",
        "> [!CAUTION]",
        "> **Deprecated API — Do NOT use uppercase method names.**",
        "> Previous versions of uFetch exposed method wrappers as `GET`, `POST`, `PUT`, `PATCH`, `DELETE` (uppercase).",
        "> **These no longer exist in the current version and will throw a runtime error.**",
        "> Always use the lowercase equivalents: `get`, `post`, `put`, `patch`, `delete`.",
        "> This applies both to direct calls (`api.get(...)`) and to the `method` field of the `batch()` configuration object (use `'POST'` as a string value there, not a method call). Note that `method` belongs to that configuration object, never to the individual items.",
      ].join("\n"),
      web: "https://github.com/rdsslab/uFetch",
      params: [
        {
          name: "constructor(url?, redirect_in_unauthorized?, timeoutOptions?)",
          description: "Creates an instance with optional base URL for relative paths. In browser mode, redirect_in_unauthorized can redirect on 401. timeoutOptions configures default timeout behavior.",
          required: false,
          type: "function",
        },
        {
          name: "request(url, method, data, headers, options, body, timeout)",
          description: "Low-level request method used by all wrappers.",
          required: false,
          type: "function",
        },
        {
          name: "get|post|put|patch|delete({ url, data, body, headers, options, timeout })",
          description: "Convenience wrappers for common HTTP methods.",
          required: false,
          type: "function",
        },
        {
          name: "batch({ url, method, items, headers, options, config })",
          description: "Parallel fail-safe processor. Receives a single options object and returns one result per item without failing the whole batch.",
          required: false,
          type: "function",
        },
        {
          name: "batch_old(url, method, items, headers, options, config)",
          description: "Legacy compatibility wrapper for positional batch calls.",
          required: false,
          type: "function",
        },
      ],
      return: {
        type: "object",
        description: "uFetch instance with request wrappers and auth helpers.",
        object: [
          { name: "request", type: "function", description: "Core request primitive." },
          { name: "get|post|put|patch|delete", type: "function", description: "HTTP method wrappers using opts object." },
          { name: "batch", type: "function", description: "Fail-safe batch execution with configurable concurrency." },
          { name: "setTimeouts", type: "function", description: "Updates global timeout defaults for this instance." },
          { name: "setAbortTimeout", type: "function", description: "Convenience helper to update only global timeout." },
          { name: "setBasicAuthorization", type: "function", description: "Sets persistent Basic auth header for the instance." },
          { name: "setBearerAuthorization", type: "function", description: "Sets persistent Bearer auth header for the instance." },
          { name: "abort", type: "function", description: "Aborts active in-flight requests for this instance." },
        ],
      },
      notes: [
        "Use uFetch when the target URL is absolute or belongs to another system.",
        "Primary workflow: use get/post/put/patch/delete for single requests or simple request chains.",
        "Quick decision: one request => get/post/put/patch/delete.",
        "Quick decision: list/lote of requests with controlled parallel workers => batch({ items, config: { concurrency, ... } }).",
        "For GET or HEAD, data is serialized as query string. For non-GET methods, object data is serialized as JSON automatically.",
        "Method wrappers accept body to force payload in HTTP body and timeout to override request duration.",
        "Use setTimeouts({ timeout, headersTimeout, bodyTimeout, socketTimeout }) to configure default timeouts at instance level.",
        "Use setAbortTimeout(timeout) as a shortcut when only abort timeout must be adjusted.",
        "Use batch() when you must process many calls from a list and split the workload into concurrent workers/blocks.",
        "batch() returns per-item result objects and is designed to continue even if some items fail; always inspect isError per item.",
        "batch() signature: batch({ url, method, items, headers, options, timeout, config: { concurrency, onProgress, responseParser, includeResponse } }).",
        "Every item in items shares the exact same url/method/headers/options/timeout — there is no per-item override. items must be either a plain array (each element sent verbatim as data for every request) or an object wrapper { data: [...] } / { body: [...] } to choose how the whole batch is sent. An item object containing keys like url/method/timeout is NOT inspected or extracted — it is sent as-is as the payload.",
        "If different payloads need a different url/method/timeout, do not use batch(); use Promise.all with individual get/post/put/patch/delete calls instead.",
        "Positional signature batch(url, method, items, headers, options, config) is not accepted by batch(); use batch_old(...) for legacy compatibility.",
        "Each batch result item has shape by default: { isError, httpCode, data?, error? }.",
        "If config.includeResponse is true, each result may also include response.",
        "Authorization helpers persist at instance level. Create a fresh instance when different credentials must be isolated.",
      ],
      agentGuidance: [
        "For internal OpenFusionAPI endpoints in the same instance, prefer uFetchAutoEnv instead of hardcoding dev/qa/prd URLs.",
        "**NEVER use uppercase method wrappers**: `GET`, `POST`, `PUT`, `PATCH`, `DELETE` are deprecated and removed. Always use `get`, `post`, `put`, `patch`, `delete` (lowercase).",
        "Start with get/post/put/patch/delete and switch to batch only when you have a collection of inputs to process concurrently.",
        "If you need per-item fault tolerance and progress in a large workload, prefer batch over Promise.all.",
        "Prefer method wrappers with opts object for readability: get/post/put/patch/delete({ url, data, body, headers, options, timeout }).",
        "Use request(url, method, data, headers, options, body, timeout) only when method must be computed dynamically.",
        "For bulk operations, prefer batch() over Promise.all to avoid failing the full operation due to a single request error.",
        "Prefer the object signature of batch(); use batch_old() only while migrating legacy positional code.",
      ],
      example: `
const api = new uFetch('https://api.example.com');

api.setBearerAuthorization(endpointEnv.API_TOKEN);

const usersRes = await api.get({
  url: '/users',
  data: { role: 'admin', page: 1 },
});

const createRes = await api.post({
  url: '/users',
  data: { username: 'johndoe' },
  timeout: 30000,
});

api.setAbortTimeout(90000);

const batchResults = await api.batch({
  url: '/users',
  method: 'POST',
  timeout: 60000,
  items: [
    { username: 'a' },
    { username: 'b' },
    { username: 'c' },
  ],
  config: {
    concurrency: 5,
    includeResponse: false,
  },
});

$_RETURN_DATA_ = {
  users: await usersRes.json(),
  created: await createRes.json(),
  batch: batchResults.map((r) => ({
    isError: r.isError,
    httpCode: r.httpCode,
    hasData: typeof r.data !== 'undefined',
  })),
};
      `,
    },
    uFetchAutoEnv: {
      fn: request && reply ? fnUrlae : undefined,
      description: `OpenFusionAPI helper that wraps uFetch for same-instance calls. Use it mainly with get/post/put/patch/delete and optionally with batch for parallelized internal fan-out. It resolves /auto or /env suffixes to the current runtime environment.`,
      web: "https://github.com/rdsslab/uFetch",
      params: [
        {
          name: "create(url, shouldApplyAuto = true)",
          description: "Creates a uFetch instance for the given URL/path. Relative paths are resolved against current server base URL and port.",
          required: false,
          type: "function",
        },
        {
          name: "auto(url)",
          description: "Shortcut for create(url, true).",
          required: false,
          type: "function",
        },
      ],
      return: {
        type: "object",
        description: "URLAutoEnvironment instance exposing create() and auto() that return uFetch instances.",
        object: [
          { name: "create", type: "function", description: "Builds uFetch instance from relative/absolute URL with optional environment replacement." },
          { name: "auto", type: "function", description: "Always applies environment suffix replacement for /auto and /env." },
        ],
      },
      notes: [
        "For relative paths, this helper builds a full URL using current base URL and server port.",
        "If the path contains /auto or /env suffix before query/hash, it is replaced by the current environment (dev, qa, prd).",
        "Absolute URLs bypass environment replacement and are sent as-is.",
        "Most endpoints should start with get/post/put/patch/delete; batch is for list-driven parallel calls with controlled concurrency.",
        "Quick decision: if you need N calls to the same internal endpoint with a lote, use create('/api/.../auto') + batch({ method, items, config }).",
        "create()/auto() return a uFetch instance, so batch({ ...opts }) is also available for internal fan-out calls.",
        "Request trace header ofapi-trace-id is propagated automatically when available.",
      ],
      agentGuidance: [
        "Prefer relative internal URLs such as /api/myapp/resource/auto instead of hardcoded localhost URLs.",
        "Use auto() for environment-agnostic internal calls and keep endpoint code portable across dev/qa/prd.",
        "Use create(path, false) when you must preserve a literal path and avoid automatic /auto or /env replacement.",
        "After obtaining the uFetch instance, use standard uFetch methods like get/post/put/patch/delete with opts object.",
      ],
      example: `
const sumFetch = uFetchAutoEnv.auto('/api/datetime_app/sum-array/auto');
const sumResponse = await sumFetch.post({
  data: { numbers: [4, 12, 9] },
});

const usersFetch = uFetchAutoEnv.create('/api/myapp/users/env?active=true#view');
const usersResponse = await usersFetch.get();

const soapFetch = uFetchAutoEnv.create('/api/demo/ofapi/soap/example01/auto');
const items = Array.from({ length: 40 }, (_, i) => ({ dNum: i + 1 }));
const batch = await soapFetch.batch({
  method: 'GET',
  items,
  config: {
    concurrency: 5,
  },
});

$_RETURN_DATA_ = {
  sum: await sumResponse.json(),
  users: await usersResponse.json(),
  batchSummary: batch.map((r) => ({ isError: r.isError, httpCode: r.httpCode })),
};
      `,
    },
    PromiseSequence: {
      fn: request && reply ? PromiseSequence : undefined,
      description: "Utility for processing async tasks sequentially or in controlled batches.",
      web: "https://github.com/rdsslab/sequential-promises",
      notes: [
        "Useful when you must avoid flooding an external API or database with too many parallel calls.",
      ],
      agentGuidance: [
        "Use this when order matters or when downstream systems require throttled execution.",
      ],
      example: `
function processBlock(block) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data: block * 2 });
    }, 250);
  });
}

const data = [1, 2, 3, 4, 5];
const batchSize = 2;

const result = await PromiseSequence.ByItems(processBlock, batchSize, data);
$_RETURN_DATA_ = result;
      `,
    },
    sequentialPromises: {
      fn: request && reply ? PromiseSequence : undefined,
      description: "Legacy alias of PromiseSequence kept for backward compatibility.",
      web: "https://github.com/rdsslab/sequential-promises",
      notes: [
        "Deprecated alias. Prefer PromiseSequence in new endpoint code.",
      ],
      example: `
const result = await sequentialPromises.ByBlocks(async (item) => item, 2, [1, 2, 3, 4]);
$_RETURN_DATA_ = result;
      `,
    },
    uuid: {
      fn: request && reply ? uuid : undefined,
      description: "UUID package to generate RFC4122 UUIDs.",
      web: "https://www.npmjs.com/package/uuid",
      example: `
const result_uuid = uuid.v4();
$_RETURN_DATA_ = result_uuid;
      `,
    },
    mongoose: {
      fn: request && reply ? mongoose : undefined,
      description: "MongoDB ODM for defining schemas, models, and queries with validation support.",
      web: "https://mongoosejs.com",
      notes: [
        "Long-lived connections should be reused carefully; close temporary connections when the job is done.",
      ],
      agentGuidance: [
        "Prefer MONGODB handlers for direct data access endpoints; use mongoose in JS handlers when you need schema logic, orchestration, or mixed business rules.",
      ],
      example: `
await mongoose.connect('mongodb://127.0.0.1:27017/test');

const Cat = mongoose.model('Cat', { name: String });
await Cat.create({ name: 'Zildjian' });

const cats = await Cat.find().lean();
await mongoose.disconnect();

$_RETURN_DATA_ = cats;
      `,
    },
    $_EXCEPTION_: {
      // Se pasa el request para poder nombrar el endpoint que todavía usa la firma
      // posicional en el aviso de obsolescencia.
      fn:
        request && reply
          ? (messageOrOptions, data, http_statusCode = 500) =>
              jsException(messageOrOptions, data, http_statusCode, {
                request,
                fnName: "$_EXCEPTION_",
              })
          : undefined,
      description:
        "Interrupts the program flow and throws an exception with a specific message and status code.",
      web: own_repo,
      notes: [
        "`options.message` <string, required> is the only text returned to the client.",
        "`options.statusCode` <integer, default 500> is the HTTP status of the response.",
        "`options.data.log` <any> is persisted in the log and NEVER sent to the client: put here bodies, credentials or application variables.",
        "`options.data.public` <any> is added to the HTTP response as `data`: put here only what the caller needs in order to fix the problem.",
        "A `data` object without `log`/`public` keys is treated entirely as `log`, which is the safe default.",
        "The positional form `$_EXCEPTION_(message, data, statusCode)` is DEPRECATED. It still works and keeps the old behaviour (the whole `data` is log-only), but prints a deprecation warning naming the endpoint that uses it.",
      ],
      agentGuidance: [
        "If the caller can fix the error (invalid field, business rule), say so in `message` and put the offending values in `data.public`.",
        "Never put application variables, tokens or full request bodies in `data.public`; that material belongs in `data.log`.",
      ],
      params: [
        {
          name: "options",
          description:
            "Object with the error definition: { message, statusCode, data: { log, public } }.",
          required: true,
          type: "object",
          default: null,
        },
      ],
      return: {
        type: "void",
        description: "Throws an exception object that stops execution.",
        object: [
          {
            name: "error",
            description: "The error message, in the HTTP response body.",
            type: "string",
          },
          {
            name: "trace_id",
            description: "Trace identifier of the request, in the HTTP response body.",
            type: "string",
          },
          {
            name: "data",
            description:
              "Only present when `options.data.public` was provided; it is that value, truncated if very large.",
            type: "any",
          },
        ],
      },
      example: `// simple usage
$_EXCEPTION_({ message: "Invalid input parameter", statusCode: 400 });

// context for the log only (nothing of this reaches the client)
$_EXCEPTION_({
  message: "User not found",
  statusCode: 404,
  data: { log: { userId: 123, body: request.body } },
});

// tell the caller what to fix, keeping the sensitive context private
$_EXCEPTION_({
  message: "The employee's email address is not valid.",
  statusCode: 422,
  data: {
    log: { body: request.body },
    public: { field: "Email", value: "davi88-@hotmail.com" },
  },
});

// DEPRECATED positional form: the whole \`data\` is log-only
$_EXCEPTION_("User not found", { userId: 123 }, 404);`,
    },
    jwt: {
      fn: request && reply ? jwt : undefined,
      description: "An implementation of JSON Web Tokens.",
      web: "https://github.com/auth0/node-jsonwebtoken",
      example: `
      const token = jwt.sign({ foo: 'bar' }, 'shhhhh');
      $_RETURN_DATA_ = token;
      `
    },
    luxon: {
      fn: request && reply ? luxon : undefined,
      description: "Friendly wrapper for JavaScript dates and times",
      web: "https://moment.github.io/luxon",
      example: `
      const dt = luxon.DateTime.now();
      $_RETURN_DATA_ = dt;
      `
    },
    pdfjs: {
      fn: request && reply ? pdfjs : undefined,
      description: "PDF parsing library for reading text, metadata, and page structure from PDF documents.",
      web: "https://mozilla.github.io/pdf.js/",
      notes: [
        "This is useful for extraction and inspection, not for generating PDFs.",
      ],
      agentGuidance: [
        "Use this when the endpoint must inspect uploaded or downloaded PDFs; do not use it for PDF generation workflows.",
      ],
      example: `
const fileResponse = await fetch('https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf');
const fileBuffer = Buffer.from(await fileResponse.arrayBuffer());

const doc = await pdfjs.getDocument({ data: fileBuffer }).promise;
const page = await doc.getPage(1);
const content = await page.getTextContent();

$_RETURN_DATA_ = {
  pages: doc.numPages,
  firstPageTextItems: content.items.length,
};
      `
    },
    agentKit: {
      fn: request && reply ? agentKit : undefined,
      description: "Namespace of @rdsslab/agentkit, exposed as a library for JS handlers.",
      web: "https://github.com/rdsslab/libAgentKit",
      notes: [
        "Provides the @rdsslab/agentkit public API as a namespace import (`import * as agentKit from \"@rdsslab/agentkit\"`).",
        "Helpers that live outside the package core are NOT part of this namespace; the sandbox exposes the ready-to-use ones as separate variables: `createBatteriesAgent`, `createBatteriesTools`, `batteriesSystemPrompt`, `createVideoFrameExtractor` and `prepareVideoAttachments` (`tools/...`), `createBatteriesRuntime` (`compose/batteries-runtime.js` since AgentKit 1.3.0) and `createMcpTools` (`tools/mcp/index.js` since AgentKit 1.4.0).",
        "Since AgentKit 1.5.0 the core also exports the timeout calibration helpers `suggestLimits`, `suggestLimitsForOllamaModel` and `detectHostHints`: use them to size `limits` (turn and provider deadlines stay aligned) instead of inventing numbers.",
        "Since AgentKit 1.6.0 the Ollama provider diagnoses context overflow instead of hiding it in `PROVIDER_PROTOCOL`: a context 400 becomes `PROVIDER_CONTEXT_OVERFLOW` (recoverable) with `details: { httpStatus, requestedTokens, servedTokens }`, and every HTTP provider error carries `details.httpStatus`. `provider.loadedContext()` reports what the loaded instance really serves (`/api/ps`, best-effort, never throws) and `provider.ensureContext(numCtx)` unloads with `keep_alive: 0` so the next call reloads with the requested `num_ctx`. `createOllamaProvider({ contextMismatch: \"reload\" })` (default `\"error\"`) additionally unloads and retries once on that 400; a second failure reports `details.reloaded: true`. Auto-healing is a host decision, not a default.",
        "Since AgentKit 1.6.1 `createOllamaProvider` sends model parameters (`num_ctx`, `num_predict`, `repeat_penalty`, ...) nested in `body.options`, which is where `/api/chat` reads them: before, they were flattened to the root and Ollama silently ignored them (the model ran at its default context). `keep_alive`, `format` and `think` stay at the root; an already-nested `options` object is still accepted (merged, documented flat keys win). Also since 1.6.1 `limits.retainAttachmentBytes: true` is honored by the persisted state (attachments keep `bytesBase64`); the default `false` keeps attachment bytes out of the state.",
        "Fixed in AgentKit 1.7.0 (`a63a1ca`): the default `web_search` unwraps Bing's `bing.com/ck/a?...&u=...` redirect wrappers to the real destination (wrappers without a valid target are dropped) and `autoWebSearch` falls back to DuckDuckGo when Bing leaves no usable rows; `EMPTY_RESPONSE` now treats whitespace-only text as empty (no invisible block is added and the warning is emitted). Both are additive fixes.",
        "Since AgentKit 1.7.0 the turn can force a tool: `session.send()`/`runtime.send()` accept `requireTool` (a registered tool name) and `requireToolRounds` (default 1). During those rounds the tool menu is filtered to that single tool, a system nudge is injected if the model does not call it, and a turn that still does not call it ends with the `REQUIRE_TOOL_UNMET` warning. An unknown name or invalid rounds fail with `INPUT_INVALID` before spending the turn (Ollama has no `tool_choice`: the kit enforces it). Also opt-in: `limits.finalAnswerWithoutTools: true` adds ONE final call with `tools: []` when `maxToolRounds` is exhausted (the turn stays `TOOL_LIMIT_ROUNDS`), and `createRuntime({ fingerprint: { includeTools: false } })` keeps tool-set changes from triggering `SESSION_RESET`. `ATTACHMENTS_TRUNCATED.details` now includes `reason` (`maxAttachmentsPerMessage` | `maxAttachmentBytesPerMessage`) and `droppedNames` (up to 10).",
        "Since AgentKit 1.7.4 (additive, no sandbox-surface change): `send()` accepts `hostPrefix` (ephemeral scaffold prepended to the model turn, not persisted in history/summaries) and `confirm(envelope)` (reject before commit → `RESPONSE_REJECTED`, no history/summary poisoning); both forwarded by `runtime.send()`.",
        "Since AgentKit 1.8.0 (additive envelope v2): namespace exports `STATUS_REASON` (`timeout|tool_limit|empty|cancelled|provider_error|context_overflow|rejected`); envelope adds `statusReason`/`statusDetail`, `rejected`/`rejectReason` (`confirm_false|confirm_threw`), `sources` (stable source index with `url`/`title`/`snippet` and `sourceIds` on json blocks). New limits: `attachmentOverflow: \"reject\"` → `ATTACHMENTS_OVERFLOW` before provider, `garbledText: \"warn\"` → `RESPONSE_GARBLED`. Default `finalAnswerWithoutTools` → `true`. `session.limits`/`runtime.limits()` for preflight. `EMPTY_RESPONSE` exposes `statusReason: \"empty\"` + `statusDetail`.",
        "Since AgentKit 1.10.0 (additive, issues #11-#14): `send()` adds `timeoutMs` (per-turn override), `searchIntent` (`off|force|ask` + `searchIntentTool`), `tools[]` (per-turn subset via `registry.subset()`); envelope adds `language` (`es|en|other`), `sources[].text` (bounded extracted text), `fetch_page` returns `title`/`description`; limit `toolSimulationRetries` (default 1) for `TOOL_SIMULATED_IN_TEXT` retries; namespace exports `ENVELOPE_LANGUAGES`. Fixes 1.8.1-1.8.6 for tool simulation, empty turns, cancel/error cleanup, `REQUIRE_TOOL_UNMET` markers, garbled text multilingual, non-imitative no-response marker.",
        "Since AgentKit 1.11.0 (additive, issue #15): `limits.emptyRetries` (default 0) retries with a neutral nudge when a turn yields no deliverable text (`RESPONSE_RETRIED` warning); `limits.autoTimeoutByAttachments` (default false) reduces turn budget to 150s when attachments >200kB are sent (`TIMEOUT_REDUCED`); `limits.continuations` (default 0) continues truncated code blocks; `runtime.switchModel(scopeId, { model, keepHistory, provider })` switches provider/model per scope (keepHistory default true, D-05; persists across eviction/reload); `createRuntime({ createProvider })` enables model switching. Core exports `kitCapabilities()` / `KIT_CAPABILITIES` for declared capabilities (booleans, not value probes).",
        "Since AgentKit 1.12.0 (additive, issue #16): `batteriesSystemPrompt(tools)` generates the measured default system prompt (English, no phantom tools) from registered tools; `createBatteriesRuntime`/`createBatteriesAgent` apply it by default (replace with `system: ...`, disable with `system: null`). `createAgent({ system })` is now the session default (no longer silently discarded). All kit tools described in English; `fetch_page` description/params in English.",
        "Since AgentKit 1.14.0 (additive, issues #17/#18): `limits.attachmentImageMaxEdge` (default 0=off) + warnings `ATTACHMENT_IMAGE_DOWNSCALED` / `ATTACHMENT_IMAGE_UNRESIZED`; `PROVIDER_REPEAT_ABORT` → `statusReason repeat_abort`; histéresis de compactación; `RESPONSE_STUCK_REPEAT` + `SUMMARY_DERIVED` con `details { summaryChars, compactedEntries, activeEntries }`.",
        "Since AgentKit 1.15.0 (additive, issues #20/#21): `limits.languageRetries` (default 0) reintenta con consigna neutra el desvío de idioma (`LANGUAGE_RETRIED`); `limits.stuckRetries` (default 0) reintenta `RESPONSE_STUCK_REPEAT` (`STUCK_RETRIED`, nunca resetea la sesión); `limits.garbledText: \"reject\"` descarta el galimatías con `rejectReason: \"garbled_text\"`; `send({ language: \"auto\" })` y `detectConservativeLanguage` para hosts que gestionan la sesión directamente.",
        "Since AgentKit 1.16.0 (additive, issue #22): `runtime.switchModel(scopeId, { ..., limits })` y `session.setLimits(overrides)` re-ajustan el presupuesto del scope con merge validado (un `timeoutMs` arrastra `providerTimeoutMs`), sobreviven a eviction y no resetean la conversación; `kitCapabilities().switchModelLimitsRefit` permite retirar mitigaciones del host.",
        "Since AgentKit 1.17.0 (additive, issue #23): `limits.actionClaims: \"warn\"` + warning `ACTION_CLAIM_UNBACKED` detecta acciones de tool afirmadas sin ejecución real; `limits.claimRetries` (default 0, exige `actionClaims`) reintenta con consigna neutra; `send({ intents: [\"file\",\"search\",\"calc\"] })` fuerza tools por intención genérica; `batteriesSystemPrompt(tools, { fewShot, toolsLast })` con ambos default-off.",
        "Since AgentKit 1.18.0 (additive, issue #23): router de intenciones en dos etapas: `intentProvider` (config o instancia), `intentRouting: auto|on|off` (default auto, se evalúa por turno); `switchModel` a modelo grande desactiva la pasada sin estado extra; paso 1 con artefactos medidos + prompt v2 (énfasis NONE); clasificación basada en `parameterSizeB` (grande bien menú, tiny/small/desconocido →rutear).",
        "Since AgentKit 1.19.0 (additive, issue #23): capa de decisión parametrizada `intentBackend decision|chat|off`; el routing activa en TODOS los turnos sin flags (default true al inyectar); sin él, comportamiento histórico. Evaluación por turno con switchModel a modelo grande que desactiva la pasada sin estado extra.",
        "Since AgentKit 1.20.0 (additive, issues #24-#26): la pasada de clasificación usa `think:false` en Ollama y avisa `INTENT_CLASSIFY_EMPTY` si vuelve vacía; `send({ requireTools: [...] })` fuerza varias tools EN SECUENCIA (`REQUIRE_TOOL_UNMET.details { tools, unmet }`, `statusDetail.forcedBy`); `limits.maxToolExecutionsPerTurn` (default null) acota ejecuciones acumuladas entre reintentos, con warning `TOOL_BUDGET_EXHAUSTED` y `statusReason: \"tool_budget\"`; `envelope.toolExecutions` acumula entre intentos.",
        "Since AgentKit 1.21.0 (additive, issue #27): `send({ attachmentIsolation: true })` (default off) inyecta una nota para que el modelo use SOLO los adjuntos del turno actual; no se activa si el gate descartó los adjuntos.",
        "Since AgentKit 1.22.0 (additive, issues #28/#29): `attachmentIsolation: \"strict\"` retira del contexto la descripción de adjuntos de turnos anteriores (nota reforzada); `limits.repeatInAnswer: \"off|warn|reject\"` detecta bucles dentro de la respuesta final (`REPEAT_IN_ANSWER`, `rejectReason: \"repeat_in_answer\"`).",
        "Since AgentKit 1.23.0 (additive, issue #30): `send({ threadId })` da contexto POR HILO sobre una base compartida (overlay por hilo; los crudos de otros hilos nunca entran); `session.threadClose(threadId)` / `runtime.threadClose(scopeId, threadId)` pliegan el hilo en la base y emiten `thread.closed`; `exportState`/`importState` conservan los hilos.",
        "AgentKit 1.23.1 (sin cambios en la superficie del sandbox): ids de `envelope.sources` secuenciales y únicos; lotes de tools con ids repetidos ya no se pisan; ids `tool_call` balanceados; `web_search` tolera entidades HTML fuera de rango; la caché de `fetch_page` incluye el `prompt`; `markMessage` funciona dentro de hilos. Visibles para el host: los strings que ve el modelo y `noResponse.reason` están en inglés, la validación de adjuntos corre antes de consumir cuota/cerrar preguntas y `parseSessionState` valida `summary`/`pendingQuestion` (`STATE_INVALID`).",
        "Since AgentKit 1.24.0 (additive, issue #31): structured user forms. `createAgent({ askUserForm: true })` enables the v2 `ask_user` menu (`questions`/typed fields); tools can also emit v2 via `ctx.askUser({ questions: [...] })`. Resume with `send({ answers, replyToMessageId })` (validated against the pending form snapshot; invalid answers are re-emitted up to `limits.formRetries`, default 2, then accepted leniently with `FORM_FIELD_INVALID`). A raw-text reply to a form is accepted with `FORM_RAW_ANSWER`.",
        "Since AgentKit 1.25.0 (additive, D-17): multi-agent orchestration in the core namespace. `createOrchestrator({ provider, workers, ... })` returns a normal agent that delegates to specialists via `delegate_<worker>` tools; `createDelegateTool({ session|agent })` is the reusable lower-level tool. Delegation emits `delegate.started`/`delegate.finished` (metadata only) and the child turn inherits the parent AbortSignal. Workers are stateless by default and depth 1 (no delegate tools / no ask_user on workers built by the orchestrator).",
        "Since AgentKit 1.26.0 (additive, issues #33-#35): `createAgent({ currentDate: true|false|string })` injects the current UTC date as a separate system message by default (opt out with `false`); `limits.bareUrlAnswer: \"off\"|\"warn\"|\"reject\"` guards answers that are only a bare URL when sources exist (`BARE_URL_ANSWER`); `limits.contextOverflowRetries` (default 0) compacts and retries on `PROVIDER_CONTEXT_OVERFLOW` (`CONTEXT_OVERFLOW_RETRIED`).",
        "AgentKit 1.26.1 (fix, issue #36): `send({ tools })` no longer silently drops `ask_user` from the turn menu (it is exempt when clarification is enabled); opt out only with `clarification: false`. No sandbox-surface change.",
      ],
      agentGuidance: [
        "Inspect `Object.keys(agentKit)` to confirm the available exports for the installed version before relying on a specific API.",
        "For bots with reply chains or topics pass `threadId` to `send()` and close it with `runtime.threadClose(scopeId, threadId)`; use `requireTools: [...]` for double-intent turns and `limits.maxToolExecutionsPerTurn` to stop recovery retries from multiplying tool calls.",
        "With small vision models use `send({ attachmentIsolation: \"strict\" })` and `limits.repeatInAnswer: \"warn\"`; read warnings as data instead of parsing model prose (model-facing strings are English since 1.23.1).",
        "For structured follow-up questions enable `askUserForm: true` (or emit `ctx.askUser({ questions })` from a tool) and resume with `send({ answers, replyToMessageId })`; use `createOrchestrator`/`createDelegateTool` (core namespace) for master-worker delegation instead of hand-rolling child sessions.",
      ],
      example: `
const runtime = createBatteriesRuntime({
  provider: agentKit.createOllamaProvider({ model: "qwen3.5:0.8b" }),
  limits: { maxToolExecutionsPerTurn: 8, repeatInAnswer: "warn" },
});
const result = await runtime.send({
  scopeId: "user-42",
  threadId: "topic-7",
  text: "Busca ese producto y genera un archivo de texto",
  requireTools: ["web_search", "create_file"],
  attachmentIsolation: "strict",
});
$_RETURN_DATA_ = {
  envelope: result.envelope,
  thread: await runtime.threadClose("user-42", "topic-7"),
};
await runtime.close();
      `
    },

    createBatteriesAgent: {
      fn: request && reply ? createBatteriesAgent : undefined,
      description: "Creates an AgentKit agent already configured with the standard tool set (`calculator`, `web_search`, `fetch_page`, `create_file` by default), without wiring each tool by hand.",
      web: "https://github.com/rdsslab/libAgentKit",
      notes: [
        "Source: `@rdsslab/agentkit/tools/batteries.js` (outside the package core, so it is not in `Object.keys(agentKit)`).",
        "Each tool accepts `true` (enable with defaults), `false`/`null` (disable: it is not registered, so the model cannot call it) or an options object forwarded to that tool's factory.",
        "`runCommand`, `transcribeAudio` and `speak` are disabled by default and require a configuration object: `runCommand` needs e.g. `{ allowedBinaries: [...] }`; `transcribeAudio`/`speak` need `{ baseUrl, ... }` or a prebuilt `transcriber`/`speaker`.",
        "`extraTools` (and its alias `tools`) appends your own tool definitions; `agentOptions` forwards the remaining `createAgent` options (`limits`, `clarification`, `onEvent`, `permissions`, etc.).",
        "Returns the same object as `createAgent`: call `agent.createSession()` to obtain an `AgentSession` with `send()`.",
        "Since AgentKit 1.7.0 `session.send({ text, requireTool, requireToolRounds })` filters the tool menu to that single tool while it is required (unknown name → `INPUT_INVALID`; never calling it → `REQUIRE_TOOL_UNMET`), and `limits.finalAnswerWithoutTools: true` adds one final tools-free call when `maxToolRounds` is exhausted.",
      ],
      agentGuidance: [
        "Prefer this factory when the endpoint needs a ready-to-run agent with standard tools; use `createBatteriesTools` if you only need the tool array.",
        "Never pass `true` to `runCommand`, `transcribeAudio` or `speak`: they need explicit configuration and throw a `TypeError` otherwise.",
      ],
      params: [
        {
          name: "provider",
          description: "AgentKit provider instance, e.g. `createOllamaProvider({ model: 'qwen3.5:4b' })` or `createOpenAICompatibleProvider({ ... })`.",
          required: true,
          type: "object",
          default: null,
        },
        {
          name: "calculator",
          description: "Exact BigInt arithmetic tool.",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "webSearch",
          description: "Web search tool; pass `false` to disable or an options object (`search`, SearXNG `baseUrl`, ...). Since AgentKit 1.3.0 an injected `search` also receives the tool context as a second argument (`{scopeId, sessionId, messageId, callId, signal}`), so providers can capture results per conversation.",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "fetchPage",
          description: "Reads a public URL and extracts text (SSRF guard).",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "createFile",
          description: "Creates file artifacts with the core contract.",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "runCommand",
          description: "Executes allowlisted binaries. Disabled by default; requires an options object such as `{ allowedBinaries: ['ls'] }`.",
          required: false,
          type: "object",
          default: false,
        },
        {
          name: "transcribeAudio",
          description: "Whisper local STT. Requires `{ baseUrl, ... }` or `{ transcriber }`.",
          required: false,
          type: "object",
          default: false,
        },
        {
          name: "speak",
          description: "Supertonic local TTS. Requires `{ baseUrl, ... }` or `{ speaker }`.",
          required: false,
          type: "object",
          default: false,
        },
        {
          name: "extraTools",
          description: "Additional tool definitions created by the caller.",
          required: false,
          type: "array",
          default: "[]",
        },
        {
          name: "tools",
          description: "Alias of `extraTools` (both arrays are concatenated).",
          required: false,
          type: "array",
          default: "[]",
        },
        {
          name: "agentOptions",
          description: "Remaining `createAgent` options: `limits`, `clarification`, `onEvent`, `onPermissionAsk`, `permissions`, `summarizer`, `context`. `limits: \"auto\"` (AgentKit >= 1.5.0) resolves synchronously from what the provider already knows in memory; for full auto, derive it first with `autoLimitsFromProvider` after `await provider.refreshCapabilities()`.",
          required: false,
          type: "object",
          default: null,
        },
      ],
      return: {
        type: "object",
        description: "Agent object returned by `createAgent`, with a `createSession(options?)` method that returns an `AgentSession`.",
      },
      example: `
const agent = createBatteriesAgent({
  provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }),
  webSearch: false, // calculator, fetchPage and createFile stay enabled
  limits: { maxRounds: 4 },
});

const session = agent.createSession({ system: "Answer briefly." });
const envelope = await session.send({ text: "What is 2 + 2?" });

$_RETURN_DATA_ = envelope;
      `
    },

    createBatteriesRuntime: {
      fn: request && reply ? createBatteriesRuntime : undefined,
      description: "Creates an AgentKit runtime already configured with the standard tool set (`calculator`, `web_search`, `fetch_page`, `create_file` by default), for multi-conversation hosts.",
      web: "https://github.com/rdsslab/libAgentKit",
      notes: [
        "Source: `@rdsslab/agentkit/compose/batteries-runtime.js` (outside the package core, so it is not in `Object.keys(agentKit)`). In AgentKit 1.2.x it lived in `tools/batteries.js`; 1.3.0 moved it to `compose/` so that `tools/` only imports `src/core`/`src/contracts` (a missing export on a static import breaks the whole module, not just this variable).",
        "Returns a runtime (not an Agent): use it for multi-conversation hosts (Telegram/Slack bots) and scope state with `scopeId` on each `send()`.",
        "Each tool accepts `true` (enable with defaults), `false`/`null` (disable) or an options object forwarded to that tool's factory. `runCommand`, `transcribeAudio` and `speak` are disabled by default and require explicit configuration.",
        "`runtimeOptions` forwards the remaining `createRuntime` options (`store`, `queue`, `lifecycle`, `hooks`, `fingerprint`, `createAgentFor`, `limits`, `clarification`, `permissions`, `summarizer`, `context`, `system`, `onEvent`, etc.).",
        "Since AgentKit 1.7.0 `runtime.send({ scopeId, text, requireTool, requireToolRounds })` filters the menu to that single tool while it is required (unknown name → `INPUT_INVALID`; never calling it → `REQUIRE_TOOL_UNMET`), `limits.finalAnswerWithoutTools: true` adds one final tools-free call when `maxToolRounds` is exhausted, and `fingerprint: { includeTools: false }` keeps tool-set changes from triggering `SESSION_RESET`.",
      ],
      agentGuidance: [
        "Use this for bot/multi-user hosts that need isolated scopes; use `createBatteriesAgent` when a single in-memory session is enough.",
        "Never pass `true` to `runCommand`, `transcribeAudio` or `speak`: they need explicit configuration and throw a `TypeError` otherwise.",
      ],
      params: [
        {
          name: "provider",
          description: "AgentKit provider instance, e.g. `createOllamaProvider({ model: 'qwen3.5:4b' })` or `createOpenAICompatibleProvider({ ... })`.",
          required: true,
          type: "object",
          default: null,
        },
        {
          name: "calculator",
          description: "Exact BigInt arithmetic tool.",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "webSearch",
          description: "Web search tool; pass `false` to disable or an options object (`search`, SearXNG `baseUrl`, ...). Since AgentKit 1.3.0 an injected `search` also receives the tool context as a second argument (`{scopeId, sessionId, messageId, callId, signal}`), so providers can capture results per conversation.",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "fetchPage",
          description: "Reads a public URL and extracts text (SSRF guard).",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "createFile",
          description: "Creates file artifacts with the core contract.",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "runCommand",
          description: "Executes allowlisted binaries. Disabled by default; requires an options object such as `{ allowedBinaries: ['ls'] }`.",
          required: false,
          type: "object",
          default: false,
        },
        {
          name: "transcribeAudio",
          description: "Whisper local STT. Requires `{ baseUrl, ... }` or `{ transcriber }`.",
          required: false,
          type: "object",
          default: false,
        },
        {
          name: "speak",
          description: "Supertonic local TTS. Requires `{ baseUrl, ... }` or `{ speaker }`.",
          required: false,
          type: "object",
          default: false,
        },
        {
          name: "extraTools",
          description: "Additional tool definitions created by the caller.",
          required: false,
          type: "array",
          default: "[]",
        },
        {
          name: "tools",
          description: "Alias of `extraTools` (both arrays are concatenated).",
          required: false,
          type: "array",
          default: "[]",
        },
        {
          name: "runtimeOptions",
          description: "Remaining `createRuntime` options: `store`, `queue`, `lifecycle`, `hooks`, `fingerprint`, `createAgentFor`, `limits`, `clarification`, `permissions`, `summarizer`, `context`, `system`, `onEvent`, etc. `limits: \"auto\"` (AgentKit >= 1.5.0) resolves **synchronously** from what the provider already knows in memory; use `createBatteriesRuntimeAsync` for full auto.",
          required: false,
          type: "object",
          default: null,
        },
      ],
      return: {
        type: "object",
        description: "Runtime object returned by `createRuntime`, with `send()`, `getSession()`, `deleteScope()`, `sweepNow()`, `stats()`, `close()`, etc.",
      },
      example: `
const runtime = createBatteriesRuntime({
  provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }),
  webSearch: false,
  system: "Answer briefly.",
});

const envelope = await runtime.send({
  scopeId: "telegram:chat-42",
  text: "What is 2 + 2?",
});

$_RETURN_DATA_ = envelope;
      `
    },

    autoLimitsFromProvider: {
      fn: request && reply ? autoLimitsFromProvider : undefined,
      description: "Derives the turn timeouts (and provider-call deadline) from what the provider already knows in memory: model size, context window and host hints. Returns an object ready to pass as `limits`.",
      web: "https://github.com/rdsslab/libAgentKit",
      notes: [
        "Source: `@rdsslab/agentkit/compose/batteries-runtime.js` (same module as `createBatteriesRuntime`; outside the package core, so it is not in `Object.keys(agentKit)`).",
        "**Synchronous and memory-only**: it reads `provider.modelInfo()` and `provider.capabilities()`. An Ollama provider freshly built has not detected anything yet (`modelInfo()` returns nulls), so this returns the conservative safe-default profile (360 s on this host class) instead of the model's real profile.",
        "Equivalent to `agentKit.suggestLimits({ parameterSizeB, contextLength, capabilities, host }).limits`, so it needs no network call.",
        "To inspect what it would resolve, run it and return the value: the numbers (timeoutMs, providerTimeoutMs, maxRounds, ...) are the ones the agent will actually run with.",
      ],
      agentGuidance: [
        "Use it to log or adapt to the limits that will be applied (`limits: autoLimitsFromProvider(provider)`), or to pass explicit values with full knowledge instead of copying numbers.",
        "Do not expect model-derived numbers here unless capabilities were already detected: for that, use `createBatteriesRuntimeAsync` or call `await provider.refreshCapabilities()` first.",
      ],
      params: [
        {
          name: "provider",
          description: "AgentKit provider instance, e.g. `agentKit.createOllamaProvider({ model: 'qwen3.5:4b' })`.",
          required: true,
          type: "object",
          default: null,
        },
      ],
      return: {
        type: "object",
        description: "Limits object (`timeoutMs`, `providerTimeoutMs`, `maxRounds`, ...) suitable for the `limits` option of `createBatteriesAgent`, `createBatteriesRuntime` or `createAgent`.",
      },
      example: `
const provider = agentKit.createOllamaProvider({ model: "qwen3.5:4b" });
const limits = autoLimitsFromProvider(provider); // sync: sin deteccion previa = perfil safe-default

const runtime = createBatteriesRuntime({
  provider,
  limits,
  webSearch: false,
});

$_RETURN_DATA_ = { limits };
      `
    },

    createBatteriesRuntimeAsync: {
      fn: request && reply ? createBatteriesRuntimeAsync : undefined,
      description: "Same as `createBatteriesRuntime` but with `limits: \"auto\"` fully applied: it first refreshes the provider's real capabilities (Ollama: model size and context window, best-effort) and then resolves the timeouts from the detected profile. Returns a Promise of the runtime.",
      web: "https://github.com/rdsslab/libAgentKit",
      notes: [
        "Source: `@rdsslab/agentkit/compose/batteries-runtime.js` (outside the package core, so it is not in `Object.keys(agentKit)`).",
        "It exists because `createBatteriesRuntime` resolves `limits: \"auto\"` synchronously, in its constructor: it cannot see the detection the core performs lazily on the first turn of a session. This variant refreshes BEFORE resolving, so the numbers match the real model (e.g. a 4B model on a CPU-only host gets 600 s) instead of the safe-default profile.",
        "The refresh is best-effort: if the Ollama endpoint is down or the provider cannot refresh, it falls back to the safe-default profile and **never throws**.",
        "With an explicit `limits` object it is exactly equivalent to `createBatteriesRuntime` (no detection runs in that case).",
        "Since AgentKit 1.6.1 the model parameters of `createOllamaProvider({ options })` (`num_ctx`, `num_predict`, `repeat_penalty`, ...) really reach Ollama (nested in `body.options`): in 1.5.x/1.6.0 they were flattened to the request root and Ollama silently ignored them, so the served context could be much smaller than the detected one.",
        "Since AgentKit 1.7.0 the returned runtime supports `send({ scopeId, text, requireTool, requireToolRounds })`, `limits.finalAnswerWithoutTools` and `fingerprint: { includeTools: false }` (same contract as `createBatteriesRuntime`).",
      ],
      agentGuidance: [
        "Prefer this over `createBatteriesRuntime({ limits: \"auto\" })` when the endpoint should run with limits derived from the model that is actually loaded.",
        "Keep `await` (it is async) and remember that it does one extra network call to the provider endpoint on the first construction.",
      ],
      params: [
        {
          name: "options",
          description: "Same options as `createBatteriesRuntime` (`provider`, tool config, `extraTools`, `runtimeOptions`). `limits: \"auto\"` is the case it adds value to.",
          required: true,
          type: "object",
          default: null,
        },
      ],
      return: {
        type: "Promise<object>",
        description: "Promise of the `createRuntime` object (`send`, `getSession`, `deleteScope`, `sweepNow`, `close`, `stats`). `await` it before using it.",
      },
      example: `
const runtime = await createBatteriesRuntimeAsync({
  provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }),
  limits: "auto", // detecta tamaño/ventana reales y deriva los timeouts
  webSearch: false,
});

const envelope = await runtime.send({
  scopeId: "telegram:chat-42",
  text: "What is 2 + 2?",
});

$_RETURN_DATA_ = envelope;
      `
    },

    createMcpTools: {
      fn: request && reply ? createMcpTools : undefined,
      description: "Connects to an MCP (Model Context Protocol) server and returns its tools already mapped to the AgentKit core contract, ready to spread into `createAgent({ tools: [...] })` / `createRuntime` / `createBatteriesTools({ extraTools })`.",
      web: "https://github.com/rdsslab/libAgentKit",
      notes: [
        "Source: `@rdsslab/agentkit/tools/mcp/index.js` (AgentKit >= 1.4.0, outside the package core, so it is not in `Object.keys(agentKit)`).",
        "Async: returns `{ tools, warnings, serverInfo, close }`. Spread the tools (`...mcp.tools`) and call `await mcp.close()` when the endpoint finishes; a stdio transport owns a child process and leaks it if `close()` is never called.",
        "Transports (choose exactly one): `url` for Streamable HTTP — the OpenFusionAPI MCP gateway itself, `http://127.0.0.1:3000/api/{app}/mcp/server/{env}` — and `command` + `args` for a local stdio MCP server. `headers` carries host secrets (auth tokens) and is never logged.",
        "Tool naming is sanitized and ALWAYS prefixed with the server name (`{server}__{tool}`), so a remote MCP server can never shadow a native tool or `ask_user`. `resource` is set to `mcp:{server}:{tool}` for permission rules.",
        "MCP `annotations` are hints: without `readOnlyHint: true` the bridge treats a tool as destructive. `isError` results become a structured `{ error }` payload for the model instead of failing the turn.",
        "Server URL/command is HOST-configured (same trust level as the provider `baseUrl`); the model never chooses it. Results are untrusted input, bounded by the loop's result limits like any other tool.",
        "`maxTools` (default 32) caps how many tools of a big server reach the model's context window; extras are skipped and listed in `warnings`.",
      ],
      agentGuidance: [
        "Use it to give an agent the endpoints of this very platform as tools (`/api/{app}/mcp/server/{env}`) or to consume external MCP servers; prefer the HTTP transport for remote servers and stdio only for servers you installed yourself.",
        "Always `close()` the bridge (in a `try/finally`): forgetting it leaks the child process of a stdio server.",
        "Do not pass a URL chosen by the model: the endpoint author configures it, like a provider `baseUrl`.",
      ],
      params: [
        {
          name: "server",
          description: "Logical server name: prefix of every tool name (`{server}__{tool}`) and part of the permission `resource` (`mcp:{server}:{tool}`).",
          required: false,
          type: "string",
          default: "mcp",
        },
        {
          name: "url",
          description: "Streamable HTTP endpoint, e.g. `http://127.0.0.1:3000/api/demo/mcp/server/dev` (this platform's own MCP gateway) or `https://mcp.deepwiki.com/mcp`. Exactly one of `url` / `command` is required.",
          required: false,
          type: "string",
          default: null,
        },
        {
          name: "headers",
          description: "Extra HTTP headers for `url` (auth token, `X-Org-Id`, ...). Host secrets: never logged and never included in error messages.",
          required: false,
          type: "object",
          default: null,
        },
        {
          name: "command",
          description: "Executable of a local stdio MCP server (`node`, `npx`, ...). Exactly one of `url` / `command` is required.",
          required: false,
          type: "string",
          default: null,
        },
        {
          name: "args",
          description: "argv for `command`.",
          required: false,
          type: "array",
          default: null,
        },
        {
          name: "env",
          description: "Extra environment variables for `command` (merged over the SDK's sanitized default: only PATH/HOME-style vars are inherited).",
          required: false,
          type: "object",
          default: null,
        },
        {
          name: "cwd",
          description: "Working directory for `command`.",
          required: false,
          type: "string",
          default: null,
        },
        {
          name: "timeoutMs",
          description: "Ceiling for the handshake and default ceiling for later tool calls.",
          required: false,
          type: "number",
          default: 30000,
        },
        {
          name: "maxTools",
          description: "Maximum number of tools registered from this server; extras are skipped and reported in `warnings`.",
          required: false,
          type: "number",
          default: 32,
        },
      ],
      return: {
        type: "object",
        description: "`{ tools, warnings, serverInfo, close }`: `tools` are core tool definitions (`{name, description, parameters, handler, resource}`) to spread into an agent; `close()` shuts the transport down.",
      },
      example: `
// El propio gateway MCP de OpenFusionAPI como fuente de tools
const mcp = await createMcpTools({
  server: "ofapi",
  url: \$_VAR_MCP_BASE_URL + "/api/system/mcp/server/prd",
  headers: $_VAR_MCP_HEADERS_JSON ? JSON.parse(\$_VAR_MCP_HEADERS_JSON) : undefined,
});

try {
  const runtime = createBatteriesRuntime({
    provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }),
    extraTools: mcp.tools,
  });

  const envelope = await runtime.send({
    scopeId: "telegram:chat-42",
    text: "List the apps and tell me which one has an endpoint that returns the time.",
  });

  $_RETURN_DATA_ = envelope;
} finally {
  await mcp.close();
}
      `
    },

    createBatteriesTools: {
      fn: request && reply ? createBatteriesTools : undefined,
      description: "Returns the standard AgentKit tool list according to configuration, ready for `createAgent` or `createRuntime`.",
      web: "https://github.com/rdsslab/libAgentKit",
      notes: [
        "Source: `@rdsslab/agentkit/tools/batteries.js` (outside the package core, so it is not in `Object.keys(agentKit)`).",
        "Default enabled tools: `calculator`, `web_search`, `fetch_page`, `create_file`. `runCommand`, `transcribeAudio` and `speak` are disabled unless an explicit options object is provided.",
        "`false`/`null` disables a tool; `true` enables it with defaults; an object is forwarded as that tool's options. `extraTools` appends caller-defined tools.",
      ],
      agentGuidance: [
        "Use this when you already manage the agent/session yourself and only need the standard tool array.",
        "Do not rely on disabled tools being callable: they are not registered, so the model cannot see them.",
      ],
      params: [
        {
          name: "calculator",
          description: "Exact BigInt arithmetic tool.",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "webSearch",
          description: "Web search tool; options are forwarded to its factory.",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "fetchPage",
          description: "Reads a public URL and extracts text (SSRF guard).",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "createFile",
          description: "Creates file artifacts with the core contract.",
          required: false,
          type: "boolean|object",
          default: true,
        },
        {
          name: "runCommand",
          description: "Executes allowlisted binaries. Disabled by default; requires an options object such as `{ allowedBinaries: ['ls'] }`.",
          required: false,
          type: "object",
          default: false,
        },
        {
          name: "transcribeAudio",
          description: "Whisper local STT. Requires `{ baseUrl, ... }` or `{ transcriber }`.",
          required: false,
          type: "object",
          default: false,
        },
        {
          name: "speak",
          description: "Supertonic local TTS. Requires `{ baseUrl, ... }` or `{ speaker }`.",
          required: false,
          type: "object",
          default: false,
        },
        {
          name: "extraTools",
          description: "Additional tool definitions created by the caller.",
          required: false,
          type: "array",
          default: "[]",
        },
      ],
      return: {
        type: "array",
        description: "Array of AgentKit tool objects ready for `createAgent({ provider, tools })` or `createRuntime({ tools })`.",
      },
      example: `
const tools = createBatteriesTools({
  calculator: false,
  extraTools: [myCustomTool],
});

const agent = agentKit.createAgent({
  provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }),
  tools,
});

$_RETURN_DATA_ = tools.map((tool) => tool.name);
      `
    },

    batteriesSystemPrompt: {
      fn: request && reply ? batteriesSystemPrompt : undefined,
      description: "Generates the measured system prompt for small models from the registered batteries tools (English, no phantom tools).",
      web: "https://github.com/rdsslab/libAgentKit",
      notes: [
        "Source: `@rdsslab/agentkit/tools/batteries.js` (outside the package core, so it is not in `Object.keys(agentKit)`). Also re-exported by `compose/batteries-runtime.js`.",
        "Since AgentKit 1.12.0: `createBatteriesRuntime` and `createBatteriesAgent` use this prompt by default (generated from the actual registered tools). Pass `system: \"...\"` to replace it or `system: null` to disable it.",
        "The prompt is generated from the tools you pass: only registered tools are mentioned (no phantom tool instructions), unknown/extra tools are listed by name, and sections for tools/search are omitted when there are no tools.",
        "The prompt is in English (measured to work better for small models) but instructs the model to reply in the user's language.",
        "The system prompt is NOT part of the runtime policy fingerprint by default (`includeSystem: false`), so changing it does not reset conversations. Imported session state keeps its original prompt.",
      ],
      agentGuidance: [
        "Use this when you build an agent/runtime manually with `createBatteriesTools()` and want the same measured default prompt.",
        "Do not hardcode a tool list that doesn't match the registered tools; generate the prompt from the same tools array you pass to the agent.",
      ],
      params: [
        {
          name: "tools",
          description: "Array of AgentKit tool definitions (the same array you pass to `createAgent`/`createRuntime`). Defaults to `[]` (no-tool prompt).",
          required: false,
          type: "array",
          default: "[]",
        },
      ],
      return: {
        type: "string",
        description: "System prompt string tailored to the provided tools.",
      },
      example: `
const tools = createBatteriesTools();
const system = batteriesSystemPrompt(tools);

const agent = agentKit.createAgent({
  provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }),
  tools,
  system, // same prompt batteries use by default
});

$_RETURN_DATA_ = { system, tools: tools.map((t) => t.name) };
      `
    },

    createVideoFrameExtractor: {
      fn: request && reply ? createVideoFrameExtractor : undefined,
      description: "Extracts a bounded sequence of JPEG frames from a video with FFmpeg, for models that accept images but not native video input.",
      web: "https://github.com/rdsslab/libAgentKit",
      notes: [
        "Source: `@rdsslab/agentkit/tools/media/frames/index.js` (outside the package core, so it is not in `Object.keys(agentKit)`).",
        "Requires the `ffmpeg` binary in `PATH`; inject `implementation` to replace it (tests or custom hosts).",
        "Sampling is uniform and bounded: `maxFrames` 6, `maxDurationSec` 60 and `width` 512 by default. It does NOT guarantee that every event in the video is captured.",
        "Audio is not analyzed unless a `transcriber` (STT adapter with `transcribe({ data, mimeType, signal })`) is injected.",
        "This package provides NO dedicated image-analysis/image-generation helper beyond this adapter and `createImageFromHTML`.",
      ],
      agentGuidance: [
        "Use this when a vision-capable model must inspect a video: extract frames, then call `prepareVideoAttachments` and send the returned image attachments with its `contextText`.",
        "Never claim native video understanding: the honest strategy is `frames` (or `frames+stt` when a transcriber is injected).",
      ],
      params: [
        {
          name: "implementation",
          description: "Optional injectable extractor used instead of FFmpeg.",
          required: false,
          type: "function",
          default: null,
        },
        {
          name: "transcriber",
          description: "Optional STT adapter with `transcribe({ data, mimeType, signal })`; makes the strategy `frames+stt`.",
          required: false,
          type: "object",
          default: null,
        },
        {
          name: "maxFrames",
          description: "Maximum number of frames to extract.",
          required: false,
          type: "number",
          default: 6,
        },
        {
          name: "maxDurationSec",
          description: "Maximum sampled window, in seconds.",
          required: false,
          type: "number",
          default: 60,
        },
        {
          name: "width",
          description: "Downscale width of each frame, in pixels.",
          required: false,
          type: "number",
          default: 512,
        },
      ],
      return: {
        type: "object",
        description: "Extractor object with `extractFrames({ data, mimeType })`, `strategy` and `service`.",
      },
      example: `
const extractor = createVideoFrameExtractor({ maxFrames: 4, width: 512 });
const extracted = await extractor.extractFrames({
  data: videoBuffer,
  mimeType: "video/mp4",
});

const { attachments, contextText } = prepareVideoAttachments(extracted, { label: "clip.mp4" });

$_RETURN_DATA_ = {
  strategy: extractor.strategy,
  frames: extracted.frames.length,
  attachments: attachments.length,
  contextText,
};
      `
    },

    prepareVideoAttachments: {
      fn: request && reply ? prepareVideoAttachments : undefined,
      description: "Turns a video frame extraction result into image attachments and context text that an AgentKit session can send to a vision-capable model.",
      web: "https://github.com/rdsslab/libAgentKit",
      notes: [
        "Source: `@rdsslab/agentkit/tools/media/frames/index.js` (outside the package core, so it is not in `Object.keys(agentKit)`).",
        "Returns `{ attachments, contextText }`; each attachment is an image block with its frame timestamp.",
        "The caller sends `{ text: contextText, attachments }` to `session.send()`; the core drops the images with a `CAPABILITY_UNSUPPORTED` warning when the model has no vision support.",
      ],
      agentGuidance: [
        "Use it immediately after `createVideoFrameExtractor`; do not hand-build frame attachments when this helper is available.",
        "Keep the `contextText` in the prompt: it declares the sampling strategy honestly and carries the frame timestamps.",
      ],
      params: [
        {
          name: "extracted",
          description: "Result object returned by `extractor.extractFrames(...)`.",
          required: true,
          type: "object",
          default: null,
        },
        {
          name: "label",
          description: "Human-readable source label used in the context text.",
          required: false,
          type: "string",
          default: "video.mp4",
        },
      ],
      return: {
        type: "object",
        description: "`{ attachments, contextText }`: image attachments ready for `session.send()` plus the context text that declares the sampling strategy.",
      },
      example: `
const { attachments, contextText } = prepareVideoAttachments(extracted, { label: "clip.mp4" });

const envelope = await session.send({
  text: \`Describe the video.\\n\\n\${contextText}\`,
  attachments,
});
      `
    },

    QRCodeStyling: {
      fn: request && reply ? QRCodeStylingNode : undefined,
      // [2026-08-13] Descripcion y notas recuperadas del markdown generado: se
      // habian escrito a mano en src/docs/handlers/JS/libraries/QRCodeStyling.md
      // sin traerlas aqui, asi que la siguiente regeneracion las borraba. En
      // particular se perdia el aviso de no pasar nodeCanvas/jsdom a mano.
      description: "Library to generate styled QR codes. In the OpenFusionAPI JS handler this is the Node-compatible build (`qr-code-styling/lib/qr-code-styling.common.js`), with `node-canvas` and `jsdom` injected automatically.",
      web: "https://qr-code-styling.com/",
      agentGuidance: [
        "Use this for generating customized and styled QR codes.",
      ],
      notes: [
        "`getRawData` returns a `Buffer` in Node.js.",
        "Do not pass `nodeCanvas` or `jsdom` manually; they are provided by the runtime."
      ],
      example: `
const qrCode = new QRCodeStyling({
  width: 300,
  height: 300,
  data: "https://www.example.com",
  dotsOptions: { color: "#4267b2", type: "rounded" },
  backgroundOptions: { color: "#e9ebee" }
});
const buffer = await qrCode.getRawData("png");

$_CUSTOM_HEADERS_.set("Content-Type", "image/png");
$_RETURN_DATA_ = buffer;
      `
    },

    createImageFromHTML: {
      fn: request && reply ? createImageFromHTML : undefined,
      description: "Renders HTML content or a URL into an image buffer.",
      web: own_repo,
      params: [
        {
          name: "html",
          description: "String HTML",
          required: false,
          value_type: "string",
          default_value: "",
        },
        {
          name: "url",
          description: "URL resource",
          required: false,
          value_type: "string",
          default_value: "",
        },
        {
          name: "type",
          description: "Output type",
          required: false,
          value_type: "string",
          default_value: "png",
        },
        {
          name: "quality",
          description: "quality",
          required: false,
          value_type: "integer",
          default_value: 90,
        },
        {
          name: "fullPage",
          description: "fullPage",
          required: false,
          type: "boolean",
          default_value: true,
        },
      ],
      return: "NodeJS.ArrayBufferView",
      notes: [
        "Pass either html or url. If both are provided, your wrapper implementation defines precedence.",
        "Supports both positional arguments style (html, url, type, quality, fullPage) and single object parameter style ({ html, url, type, quality, fullPage }).",
      ],
      agentGuidance: [
        "Use this when the endpoint must return a screenshot-like image artifact generated on demand.",
      ],
      example: `
const image = await createImageFromHTML('<html><body><h1>Hello</h1></body></html>', '', 'png');

$_CUSTOM_HEADERS_.set("Content-Type", "image/png");
$_CUSTOM_HEADERS_.set(
  "Content-Disposition",
  'attachment; filename="file.png"',
);

$_RETURN_DATA_ = image;
      `,
    },

    createPDFFromHTML: {
      fn: request && reply ? createPDFFromHTML : undefined,
      description: "Generates a PDF document from an HTML string or a URL.",
      web: own_repo,
      params: [
        {
          name: "html",
          description: "Raw HTML content to render.",
          required: false,
          type: "string",
          default: "",
        },
        {
          name: "url",
          description: "URL of the page to convert to PDF.",
          required: false,
          type: "string",
          default: "",
        },
        {
          name: "format",
          description: "Paper format (e.g., 'A4', 'Letter').",
          required: false,
          type: "string",
          default: "A4",
        },
        {
          name: "landscape",
          description: "Whether to print in landscape mode.",
          required: false,
          type: "boolean",
          default: false,
        },
        {
          name: "margin",
          description: "Page margins (e.g., '10mm').",
          required: false,
          type: "string",
          default: "10mm",
        },
        {
          name: "printBackground",
          description: "Whether to print background graphics.",
          required: false,
          type: "boolean",
          default: true,
        },
      ],
      return: "NodeJS.ArrayBufferView",
      notes: [
        "Pass either html or url depending on whether the content is already available in memory.",
        "Supports both positional arguments style (html, url, format, landscape, margin, printBackground) and single object parameter style ({ html, url, format, landscape, margin, printBackground }).",
      ],
      agentGuidance: [
        "Use this for report exports, tickets, or printable documents assembled inside the handler.",
      ],
      example: `
const pdf = await createPDFFromHTML('<html><body><h1>Monthly Report</h1></body></html>');

$_CUSTOM_HEADERS_.set("Content-Type", "application/pdf");
$_CUSTOM_HEADERS_.set(
  "Content-Disposition",
  'attachment; filename="file.pdf"',
);

$_RETURN_DATA_ = pdf;
      `,
    },

    sequelize: {
      fn: request && reply ? sequelize : undefined,
      description: "Sequelize is a modern TypeScript and Node.js ORM for Oracle, Postgres, MySQL, MariaDB, SQLite and SQL Server, and more.",
      web: "https://sequelize.org/",
      notes: [
        "Useful for ad hoc relational DB operations inside JS handlers, but prefer the SQL handler when the endpoint is mostly a database proxy.",
      ],
      agentGuidance: [
        "Choose sequelize here only when you need transactions, model logic, or multi-step orchestration in JS instead of a single SQL statement.",
      ],
      example: `
const seq = new sequelize.Sequelize({
  dialect: "sqlite",
  storage: ":memory:",
  logging: false,
});

try {
  await seq.authenticate();
  await seq.query("CREATE TABLE users (iduser INTEGER PRIMARY KEY, name TEXT, email TEXT);");
  await seq.query("INSERT INTO users (iduser, name, email) VALUES (1, 'Juan', 'juan@mail.com'), (2, 'Ana', 'ana@mail.com');");

  const result = await seq.query(
    "SELECT * FROM users WHERE iduser = $iduser",
    {
      bind: { iduser: 1 },
      type: sequelize.QueryTypes.SELECT,
    }
  );

  $_RETURN_DATA_ = result;
} finally {
  await seq.close();
}

      `
    },
    z: {
      fn: request && reply ? Zod : undefined,
      description: "Zod schema builder and validator, exposed in the JS handler as the variable z.",
      web: "https://zod.dev/?id=introduction",
      notes: [
        "The runtime key is z, even though the imported module is named Zod in this source file.",
      ],
      example: `
const schema = z.object({
  name: z.string(),
  age: z.number().int().nonnegative(),
});

const result = schema.parse({ name: 'John', age: 30 });
$_RETURN_DATA_ = result;
      `
    },
    nodemailer: {
      fn: request && reply ? nodemailerSafe : undefined,
      description: "Nodemailer makes sending email from a Node.js application straightforward and secure, without pulling in a single runtime dependency.",
      web: "https://nodemailer.com/",
      notes: [
        "The runtime wrapper strips mailOptions.envelope.size before sendMail() so untrusted request bodies cannot inject that SMTP parameter.",
      ],
      example: `
      const transporter = nodemailer.createTransport({
        host: 'smtp.example.com',
        port: 587,
        secure: false,
        auth: {
          user: 'username',
          pass: 'password'
        }
      });
      const mailOptions = {
        from: 'sender@example.com',
        to: 'recipient@example.com',
        subject: 'Test Email',
        text: 'This is a test email sent using Nodemailer.'
      };
      const info = await transporter.sendMail(mailOptions);
      $_RETURN_DATA_ = info;
      `
    },
    xlsx: {
      fn: request && reply ? XLSX : undefined,
      description: "SheetJS Community Edition offers battle-tested open-source solutions for extracting useful data from almost any complex spreadsheet and generating new spreadsheets that will work with legacy and modern software alike.",
      web: "https://docs.sheetjs.com/docs/",
      agentGuidance: [
        "Use xlsx when you need direct workbook/worksheet operations. Use json_to_xlsx_buffer when you only need a quick downloadable XLSX file.",
      ],
      example: `
const rows = [
  { name: 'John', age: 30 },
  { name: 'Jane', age: 25 },
];

const worksheet = xlsx.utils.json_to_sheet(rows);
const workbook = xlsx.utils.book_new();
xlsx.utils.book_append_sheet(workbook, worksheet, 'Users');

const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

$_CUSTOM_HEADERS_.set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
$_CUSTOM_HEADERS_.set('Content-Disposition', 'attachment; filename="users.xlsx"');
$_RETURN_DATA_ = Buffer.from(buffer);
      `
    },
    xlsx_style: {
      fn: request && reply ? xlsx_style : undefined,
      description: "Styled XLSX builder based on SheetJS, useful when the exported workbook needs fonts, fills, borders, or alignment.",
      web: "https://github.com/gitbrent/xlsx-js-style",
      notes: [
        "Prefer xlsx_style over xlsx when presentation matters in the generated spreadsheet.",
      ],
      example: `
const wb = xlsx_style.utils.book_new();

let row = [
	{ v: "Courier: 24", t: "s", s: { font: { name: "Courier", sz: 24 } } },
	{ v: "bold & color", t: "s", s: { font: { bold: true, color: { rgb: "FF0000" } } } },
	{ v: "fill: color", t: "s", s: { fill: { fgColor: { rgb: "E9E9E9" } } } },
	{ v: "line\nbreak", t: "s", s: { alignment: { wrapText: true } } },
];
const ws = xlsx_style.utils.aoa_to_sheet([row]);
xlsx_style.utils.book_append_sheet(wb, ws, "Styled Demo");

const buffer = xlsx_style.write(wb, { type: 'buffer', bookType: 'xlsx' });

$_CUSTOM_HEADERS_.set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
$_CUSTOM_HEADERS_.set('Content-Disposition', 'attachment; filename="styled-demo.xlsx"');
$_RETURN_DATA_ = Buffer.from(buffer);
      `
    },
    setTimeout: {
      fn: setTimeout,
      description: "Schedules execution of a one-time callback after delay milliseconds.",
      web: "https://developer.mozilla.org/en-US/docs/Web/API/setTimeout",
      return: "Timeout ID"
    },
    clearTimeout: {
      fn: clearTimeout,
      description: "Cancels a timeout previously established by calling setTimeout().",
      web: "https://developer.mozilla.org/en-US/docs/Web/API/clearTimeout"
    },
    clearInterval: {
      fn: clearInterval,
      description: "Cancels a timed, repeating action which was previously established by a call to setInterval().",
      web: "https://developer.mozilla.org/en-US/docs/Web/API/clearInterval"
    },
    AbortController: {
      fn: AbortController,
      description: "A controller object that allows you to abort one or more Web APIs (like fetch requests).",
      web: "https://developer.mozilla.org/en-US/docs/Web/API/AbortController",
      return: "AbortController constructor"
    },
    console: {
      fn: console,
      description: "Provides access to the browser/runtime debugging console.",
      web: "https://developer.mozilla.org/en-US/docs/Web/API/console"
    },
    Date: {
      fn: Date,
      description: "Constructor for creating and managing dates.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date",
      return: "Date instance or current timestamp"
    },
    Math: {
      fn: Math,
      description: "A built-in object that has properties and methods for mathematical constants and functions.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math"
    },
    JSON: {
      fn: JSON,
      description: "A built-in object that contains methods for parsing JavaScript Object Notation (JSON) and converting values to JSON.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON"
    },
    Array: {
      fn: Array,
      description: "Global Array constructor.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array"
    },
    Object: {
      fn: Object,
      description: "Global Object constructor.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object"
    },
    String: {
      fn: String,
      description: "Global String constructor.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String"
    },
    Number: {
      fn: Number,
      description: "Global Number constructor.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number"
    },
    Boolean: {
      fn: Boolean,
      description: "Global Boolean constructor.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean"
    },
    Promise: {
      fn: Promise,
      description: "Global Promise constructor.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise"
    },
    FormData: {
      fn: FormData,
      description: "Global FormData constructor.",
      web: "https://developer.mozilla.org/en-US/docs/Web/API/FormData"
    },
    Blob: {
      fn: Blob,
      description: "Global Blob constructor.",
      web: "https://developer.mozilla.org/en-US/docs/Web/API/Blob"
    },
    Buffer: {
      fn: Buffer,
      description: "Global Buffer constructor (Node.js).",
      web: "https://nodejs.org/api/buffer.html"
    },
    RegExp: {
      fn: RegExp,
      description: "Global RegExp constructor.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp"
    },
    parseInt: {
      fn: parseInt,
      description: "Parses a string argument and returns an integer of the specified radix.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt",
      return: "Integer"
    },
    parseFloat: {
      fn: parseFloat,
      description: "Parses a string argument and returns a floating point number.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseFloat",
      return: "Floating point number"
    },
    setInterval: {
      fn: setInterval,
      description: "Schedules execution of a repeating callback after every delay milliseconds.",
      web: "https://nodejs.org/api/timers.html#setintervalcallback-delay-args",
      return: "Interval ID"
    },
    Map: {
      fn: Map,
      description: "Standard JavaScript Map constructor for key-value collections.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map",
      return: "Map instance"
    },
    Set: {
      fn: Set,
      description: "Standard JavaScript Set constructor for collections of unique values.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set",
      return: "Set instance"
    },
    WeakMap: {
      fn: WeakMap,
      description: "Standard JavaScript WeakMap constructor for collections of key-value pairs where keys must be objects.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap",
      return: "WeakMap instance"
    },
    WeakSet: {
      fn: WeakSet,
      description: "Standard JavaScript WeakSet constructor for collections of unique objects.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet",
      return: "WeakSet instance"
    },
    URL: {
      fn: URL,
      description: "Standard Web API URL constructor to parse, construct, and validate URLs (available globally in Node.js).",
      web: "https://nodejs.org/api/url.html#class-url",
      return: "URL instance"
    },
    URLSearchParams: {
      fn: URLSearchParams,
      description: "Standard Web API URLSearchParams constructor to work with query string parameters of a URL (available globally in Node.js).",
      web: "https://nodejs.org/api/url.html#class-urlsearchparams",
      return: "URLSearchParams instance"
    },
    TextEncoder: {
      fn: TextEncoder,
      description: "Standard Web API TextEncoder constructor to encode a string into a stream of bytes (Uint8Array) using UTF-8 (available globally in Node.js).",
      web: "https://nodejs.org/api/util.html#class-textencoder",
      return: "TextEncoder instance"
    },
    TextDecoder: {
      fn: TextDecoder,
      description: "Standard Web API TextDecoder constructor to decode a stream of bytes into a string (available globally in Node.js).",
      web: "https://nodejs.org/api/util.html#class-textdecoder",
      return: "TextDecoder instance"
    },
    encodeURIComponent: {
      fn: encodeURIComponent,
      description: "Encodes a Uniform Resource Identifier (URI) component by replacing certain characters with UTF-8 escape sequences.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent",
      return: "Encoded string"
    },
    decodeURIComponent: {
      fn: decodeURIComponent,
      description: "Decodes a Uniform Resource Identifier (URI) component previously created by encodeURIComponent.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent",
      return: "Decoded string"
    },
    encodeURI: {
      fn: encodeURI,
      description: "Encodes a complete Uniform Resource Identifier (URI).",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURI",
      return: "Encoded string"
    },
    decodeURI: {
      fn: decodeURI,
      description: "Decodes a Uniform Resource Identifier (URI) previously created by encodeURI.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURI",
      return: "Decoded string"
    },
    btoa: {
      fn: btoa,
      description: "Creates a Base64-encoded ASCII string from a string of binary data (available globally in Node.js).",
      web: "https://nodejs.org/api/globals.html#btoa",
      return: "Base64-encoded string"
    },
    atob: {
      fn: atob,
      description: "Decodes a string of data which has been encoded using Base64 encoding (available globally in Node.js).",
      web: "https://nodejs.org/api/globals.html#atob",
      return: "Decoded string"
    },
    ArrayBuffer: {
      fn: ArrayBuffer,
      description: "Global ArrayBuffer constructor.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer"
    },
    Uint8Array: {
      fn: Uint8Array,
      description: "Global Uint8Array typed array constructor.",
      web: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array"
    },
    ffmpeg: {
      fn: request && reply ? ffmpegTool : undefined,
      description:
        "Safe wrapper to run the system `ffmpeg` binary from JS handlers. Executes with `child_process.spawn` (`shell:false`) and an argument array, capturing stdout/stderr with size limits (no streaming/progress callbacks).",
      web: "https://ffmpeg.org/ffmpeg.html",
      params: [
        {
          name: "run(args, options?)",
          description:
            "Runs `ffmpeg` with the provided argument array. `args` must be `string[]` (never a command string). Returns a Promise with execution result.",
          required: true,
          type: "function",
        },
        {
          name: "args",
          description:
            "FFmpeg arguments as an array, e.g. ['-y','-i','/tmp/in.mp4','-vn','/tmp/out.mp3']. Do not include the binary name.",
          required: true,
          type: "string[]",
        },
        {
          name: "options.timeoutMs",
          description: "Maximum execution time in milliseconds before the process is killed.",
          required: false,
          type: "integer",
          default: 120000,
        },
        {
          name: "options.cwd",
          description: "Working directory for the spawned process.",
          required: false,
          type: "string",
        },
        {
          name: "options.env",
          description: "Extra environment variables merged over process.env.",
          required: false,
          type: "object",
        },
        {
          name: "options.stdin",
          description: "Optional data written to stdin (string or Buffer).",
          required: false,
          type: "string|Buffer",
        },
        {
          name: "options.maxStdoutBytes",
          description: "Maximum captured stdout bytes. Extra output is truncated to protect memory.",
          required: false,
          type: "integer",
          default: 10485760,
        },
        {
          name: "options.maxStderrBytes",
          description: "Maximum captured stderr bytes. Extra output is truncated to protect memory.",
          required: false,
          type: "integer",
          default: 2097152,
        },
        {
          name: "options.stdoutEncoding",
          description: "Output encoding for stdout (`utf8` by default). Use `buffer` to receive a Buffer.",
          required: false,
          type: "string",
          default: "utf8",
        },
        {
          name: "options.stderrEncoding",
          description: "Output encoding for stderr (`utf8` by default). Use `buffer` to receive a Buffer.",
          required: false,
          type: "string",
          default: "utf8",
        },
      ],
      return: {
        type: "object",
        description: "Execution result (Promise resolves; it does not throw for non-zero exit codes).",
        object: [
          { name: "ok", type: "boolean", description: "True when exit code is 0 and the process was not killed by timeout." },
          { name: "code", type: "number|null", description: "Process exit code." },
          { name: "signal", type: "string|null", description: "Termination signal when applicable." },
          { name: "timedOut", type: "boolean", description: "True if the process exceeded timeoutMs and was killed." },
          { name: "stdout", type: "string|Buffer", description: "Captured stdout (possibly truncated)." },
          { name: "stderr", type: "string|Buffer", description: "Captured stderr/log output (possibly truncated)." },
          { name: "stdoutBytes", type: "integer", description: "Captured stdout size in bytes." },
          { name: "stderrBytes", type: "integer", description: "Captured stderr size in bytes." },
          { name: "stdoutTruncated", type: "boolean", description: "True if stdout exceeded maxStdoutBytes." },
          { name: "stderrTruncated", type: "boolean", description: "True if stderr exceeded maxStderrBytes." },
        ],
      },
      notes: [
        "Requires the `ffmpeg` binary installed on the server and available in PATH. If missing, `run()` rejects with a clear `ENOENT` error: `ffmpeg binary not found in PATH. Install ffmpeg on the server...`.",
        "Uses `spawn` with `shell:false` (not `exec`) to avoid shell command injection and to stream verbose ffmpeg logs without `exec` maxBuffer crashes.",
        "No streaming/progress callbacks are exposed to the handler; output is collected into capped buffers and returned when the process finishes.",
        "Non-zero exit codes are reported in the resolved result (`ok:false`, `code`, `stderr`) so callers can inspect ffmpeg errors; spawn/start failures (e.g. ENOENT, invalid args type) reject the Promise.",
      ],
      agentGuidance: [
        "Always pass arguments as a string array and never build a shell command string. Treat file paths/options derived from request input as untrusted: validate/allowlist them before use.",
        "Check `result.ok` (or `result.code === 0`) before using outputs; include `result.stderr` in logs/errors for diagnostics.",
        "Set an appropriate `timeoutMs` for long transcodes and ensure output paths are writable/isolated for the handler's execution context.",
        "Use `stdoutEncoding:'buffer'` only when intentionally piping binary data to stdout; otherwise keep text encoding and file outputs.",
      ],
      example: `
const input = '/tmp/input.mp4';
const output = '/tmp/output.mp3';

const result = await ffmpeg.run([
  '-y',
  '-i', input,
  '-vn',
  '-acodec', 'libmp3lame',
  output,
], { timeoutMs: 180000 });

if (!result.ok) {
  throw new Error(\`ffmpeg failed (code=\${result.code}, timedOut=\${result.timedOut}): \${result.stderr}\`);
}

$_RETURN_DATA_ = {
  output,
  code: result.code,
  stderrBytes: result.stderrBytes,
  stderrTruncated: result.stderrTruncated,
};
      `,
    },
    ffprobe: {
      fn: request && reply ? ffprobeTool : undefined,
      description:
        "Safe wrapper to run the system `ffprobe` binary from JS handlers. Executes with `child_process.spawn` (`shell:false`) and an argument array, capturing stdout/stderr with size limits.",
      web: "https://ffmpeg.org/ffprobe.html",
      params: [
        {
          name: "run(args, options?)",
          description:
            "Runs `ffprobe` with the provided argument array. `args` must be `string[]` (never a command string). Returns a Promise with execution result.",
          required: true,
          type: "function",
        },
        {
          name: "args",
          description:
            "FFprobe arguments as an array, e.g. ['-v','error','-show_format','-show_streams','-of','json','/tmp/in.mp4'].",
          required: true,
          type: "string[]",
        },
        {
          name: "options.timeoutMs",
          description: "Maximum execution time in milliseconds before the process is killed.",
          required: false,
          type: "integer",
          default: 120000,
        },
        {
          name: "options.cwd",
          description: "Working directory for the spawned process.",
          required: false,
          type: "string",
        },
        {
          name: "options.env",
          description: "Extra environment variables merged over process.env.",
          required: false,
          type: "object",
        },
        {
          name: "options.maxStdoutBytes",
          description: "Maximum captured stdout bytes. Extra output is truncated to protect memory.",
          required: false,
          type: "integer",
          default: 10485760,
        },
        {
          name: "options.maxStderrBytes",
          description: "Maximum captured stderr bytes. Extra output is truncated to protect memory.",
          required: false,
          type: "integer",
          default: 2097152,
        },
        {
          name: "options.stdoutEncoding",
          description: "Output encoding for stdout (`utf8` by default). Use `buffer` to receive a Buffer.",
          required: false,
          type: "string",
          default: "utf8",
        },
        {
          name: "options.stderrEncoding",
          description: "Output encoding for stderr (`utf8` by default). Use `buffer` to receive a Buffer.",
          required: false,
          type: "string",
          default: "utf8",
        },
      ],
      return: {
        type: "object",
        description: "Execution result (Promise resolves; it does not throw for non-zero exit codes).",
        object: [
          { name: "ok", type: "boolean", description: "True when exit code is 0 and the process was not killed by timeout." },
          { name: "code", type: "number|null", description: "Process exit code." },
          { name: "signal", type: "string|null", description: "Termination signal when applicable." },
          { name: "timedOut", type: "boolean", description: "True if the process exceeded timeoutMs and was killed." },
          { name: "stdout", type: "string|Buffer", description: "Captured stdout (possibly truncated)." },
          { name: "stderr", type: "string|Buffer", description: "Captured stderr output (possibly truncated)." },
          { name: "stdoutBytes", type: "integer", description: "Captured stdout size in bytes." },
          { name: "stderrBytes", type: "integer", description: "Captured stderr size in bytes." },
          { name: "stdoutTruncated", type: "boolean", description: "True if stdout exceeded maxStdoutBytes." },
          { name: "stderrTruncated", type: "boolean", description: "True if stderr exceeded maxStderrBytes." },
        ],
      },
      notes: [
        "Requires the `ffprobe` binary installed on the server and available in PATH. If missing, `run()` rejects with a clear `ENOENT` error: `ffprobe binary not found in PATH. Install ffprobe on the server...`.",
        "Uses `spawn` with `shell:false` and argument arrays to prevent command injection; do not pass a composed shell command.",
        "No streaming/progress callbacks are exposed to the handler; output is collected into capped buffers and returned when the process finishes.",
      ],
      agentGuidance: [
        "For metadata extraction prefer JSON output (`-of json`) and parse `result.stdout` after checking `result.ok`.",
        "Never interpolate untrusted request values into a command string; pass them as validated array elements and restrict accessible paths when possible.",
      ],
      example: `
const mediaPath = '/tmp/input.mp4';

const result = await ffprobe.run([
  '-v', 'error',
  '-show_format',
  '-show_streams',
  '-of', 'json',
  mediaPath,
]);

if (!result.ok) {
  throw new Error(\`ffprobe failed (code=\${result.code}): \${result.stderr}\`);
}

$_RETURN_DATA_ = JSON.parse(result.stdout);
      `,
    },
  };
};

