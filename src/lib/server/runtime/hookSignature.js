/**
 * Firma de los hooks internos de base de datos (módulo puro).
 *
 * `POST /database/hooks` recibe eventos de los hooks de modelo de Sequelize. El
 * emisor legítimo es el propio servidor contra `localhost`, y el endpoint es de
 * acceso restringido (`access: 4`), pero eso no cubre dos casos: un despliegue
 * distribuido donde el emisor vive en otro host, y un proceso local que quiera
 * falsear un hook.
 *
 * Con `OFAPI_DB_HOOK_SECRET` definida, el emisor firma el cuerpo:
 * `signature = HMAC-SHA256(secret, `${timestamp}.${rawBody}`)` y manda
 * `x-ofapi-hook-ts` + `x-ofapi-hook-signature`. El receptor recalcula y compara
 * en tiempo constante. El timestamp va en la firma y se limita a una ventana:
 * sin él, una firma capturada serviría para siempre.
 */

import { createHmac, timingSafeEqual } from "node:crypto";

/** Ventana de aceptación del timestamp (ms). Un reloj desviado rompe la firma. */
export const HOOK_SIGNATURE_WINDOW_MS = 5 * 60 * 1000;

/** Nombre de la variable con el secreto compartido. */
export const HOOK_SECRET_ENV = "OFAPI_DB_HOOK_SECRET";

export function getHookSecret() {
  const raw = process.env[HOOK_SECRET_ENV];
  return typeof raw === "string" && raw.trim() !== "" ? raw.trim() : null;
}

/**
 * Firma un cuerpo.
 * @param {string|object} body cuerpo tal como se envía (se serializa si es objeto).
 * @param {string} secret
 * @param {number} [timestamp] epoch ms; por defecto ahora.
 */
export function signHookBody(body, secret, timestamp = Date.now()) {
  const payload = serializeBody(body);
  return {
    ts: timestamp,
    signature: createHmac("sha256", secret)
      .update(`${timestamp}.${payload}`)
      .digest("hex"),
  };
}

/** Serialización canérica: mismo cuerpo => misma firma. */
export function serializeBody(body) {
  if (body === undefined || body === null) return "";
  if (typeof body === "string") return body;
  return JSON.stringify(body);
}

/**
 * Verifica una firma.
 * @returns {{ok: boolean, reason?: string}} `reason` explica el fallo para el log.
 */
export function verifyHookSignature(body, headers = {}, now = Date.now(), secret = getHookSecret()) {
  if (!secret) {
    // Sin secreto configurado no hay nada que verificar: el otro control es el
    // acceso restringido (loopback). No se inventa un error aquí.
    return { ok: true, reason: "no_secret" };
  }

  const ts = Number(headers["x-ofapi-hook-ts"] ?? headers["x-ofapi-hook-timestamp"]);
  const signature = String(
    headers["x-ofapi-hook-signature"] ?? headers["x-ofapi-hook-sig"] ?? "",
  ).toLowerCase();

  if (!Number.isFinite(ts) || ts <= 0) {
    return { ok: false, reason: "missing_timestamp" };
  }
  if (signature === "") {
    return { ok: false, reason: "missing_signature" };
  }
  if (Math.abs(now - ts) > HOOK_SIGNATURE_WINDOW_MS) {
    return { ok: false, reason: "timestamp_out_of_window" };
  }

  const expected = createHmac("sha256", secret)
    .update(`${ts}.${serializeBody(body)}`)
    .digest("hex");

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, reason: "signature_mismatch" };
  }

  return { ok: true };
}