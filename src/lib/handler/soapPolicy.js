/**
 * Política del handler SOAP (módulo puro).
 *
 * El handler pasaba a `node-soap` las `options` que trajera la configuración del
 * endpoint, tal cual, y descargaba el WSDL desde cualquier URL. Dos
 * consecuencias: cualquiera que pudiera editar un endpoint tenia un SSRF hacia la
 * red interna (WSDL o llamada), y podia apagar la verificación TLS con
 * `rejectUnauthorized: false` sin dejar rastro.
 *
 * Aquí se acotan las dos cosas:
 *  - **`options`**: solo claves conocidas, y dentro de `wsdl_options` solo
 *    `headers`/`timeout`/`rejectUnauthorized`.
 *  - **`rejectUnauthorized: true` siempre**, salvo `SOAP_ALLOW_INSECURE_TLS=true`
 *    (opt-in explícito para servicios con certificado interno no confiado).
 *  - **`wsdl`**: esquema http/https, y bloqueo opcional de hosts privados o de
 *    loopback con `SOAP_BLOCK_PRIVATE_DESTINATIONS=true`. Es opt-in a propósito:
 *    hay despliegues cuyo servicio SOAP vive en la red interna, y bloquearlo por
 *    defecto los rompería.
 */

import { isPrivateHost } from "./forwardedHeaders.js";

/** Claves de `options` que se aceptan (node-soap). */
export const SOAP_OPTION_ALLOWLIST = Object.freeze([
  "wsdl_options",
  "wsdl_headers",
  "overrideRootElement",
  "ignoredNamespaces",
  "forceSoap12Headers",
  "attributesKey",
  "valueKey",
  "xmlKey",
]);

/** Claves aceptadas dentro de `wsdl_options`. */
export const SOAP_WSDL_OPTION_ALLOWLIST = Object.freeze([
  "headers",
  "timeout",
  "rejectUnauthorized",
]);

const ALLOWED_WSDL_SCHEMES = ["http:", "https:"];

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/**
 * Depura las `options` del cliente SOAP.
 *
 * @param {unknown} options lo que traiga la configuración del endpoint.
 * @param {object} [env]
 * @returns {object} opciones filtradas, con TLS verificado por defecto.
 */
export function sanitizeSoapOptions(options, env = process.env) {
  const src = isPlainObject(options) ? options : {};
  const out = {};

  for (const [key, value] of Object.entries(src)) {
    if (!SOAP_OPTION_ALLOWLIST.includes(key)) continue;

    if (key === "wsdl_options") {
      const nested = {};
      for (const [nestedKey, nestedValue] of Object.entries(
        isPlainObject(value) ? value : {},
      )) {
        if (!SOAP_WSDL_OPTION_ALLOWLIST.includes(nestedKey)) continue;
        nested[nestedKey] = nestedValue;
      }
      if (Object.keys(nested).length > 0) out.wsdl_options = nested;
      continue;
    }

    out[key] = value;
  }

  // TLS verificado salvo que se pida lo contrario de forma explícita.
  const allowInsecure =
    String(env.SOAP_ALLOW_INSECURE_TLS ?? "").toLowerCase() === "true";

  out.wsdl_options = { ...(out.wsdl_options || {}), rejectUnauthorized: !allowInsecure };

  return out;
}

/**
 * Valida la URL del WSDL.
 *
 * @param {unknown} url
 * @param {object} [env]
 * @returns {{ok: true, value: string} | {ok: false, error: string}}
 */
export function validateSoapWsdlUrl(url, env = process.env) {
  if (typeof url !== "string" || url.trim() === "") {
    return { ok: false, error: "SOAP wsdl URL is required." };
  }

  let parsed;
  try {
    parsed = new URL(url.trim());
  } catch (e) {
    return { ok: false, error: "SOAP wsdl URL is not valid." };
  }

  if (!ALLOWED_WSDL_SCHEMES.includes(parsed.protocol)) {
    return {
      ok: false,
      error: `SOAP wsdl scheme '${parsed.protocol}' is not allowed (http/https).`,
    };
  }

  if (
    String(env.SOAP_BLOCK_PRIVATE_DESTINATIONS ?? "").toLowerCase() === "true" &&
    isPrivateHost(parsed.hostname)
  ) {
    return {
      ok: false,
      error: `SOAP wsdl host '${parsed.hostname}' is private or loopback (SOAP_BLOCK_PRIVATE_DESTINATIONS).`,
    };
  }

  return { ok: true, value: url.trim() };
}