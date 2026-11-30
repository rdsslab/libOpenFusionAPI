/**
 * Provider layer: it lives in its own package now: `@rdsslab/agentkit`
 * (https://github.com/rdsslab/libAgentKit).
 *
 * This file is only a re-export, so the platform keeps its internal import path
 * (`./ia.js`) and every named export it used before, including the ones only the
 * tests use (`__internalIAForTests`).
 */

// El paquete no declara el subpath "./ia" en `exports`, así que se importa
// por su ruta real dentro del paquete.
import { askIAWithProviderMCP } from "@rdsslab/agentkit/src/ia.js";

export * from "@rdsslab/agentkit/src/ia.js";
export { default } from "@rdsslab/agentkit/src/ia.js";

// agentkit 0.5.0 eliminó los alias de compatibilidad `askAIWithTools()` y
// `askIAWithMCP()`. La plataforma sí los expone a los handlers JS (`functionVars`)
// y bots desplegados los siguen llamando, así que las envolturas viven aquí para
// no romper ese contrato público. No reintroducen lógica duplicada: delegan en
// `askIAWithProviderMCP()`, la API canónica del kit.

/** @type {typeof askIAWithProviderMCP} Alias de la API canónica del kit. */
export const askAIWithTools = askIAWithProviderMCP;

/**
 * Envoltura legacy: renombra `options.ai` a `options.provider` y delega en la API
 * canónica. Conserva el contrato que los handlers antiguos ya usan.
 *
 * @param {object} [options]
 * @param {object} [options.ai] Configuración del proveedor.
 * @returns {Promise<object>} Envelope de diagnóstico con `text`.
 */
export const askIAWithMCP = async ({ ai, ...options } = {}) =>
	askIAWithProviderMCP({ ...options, provider: ai });
