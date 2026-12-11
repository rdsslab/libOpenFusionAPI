/**
 * Validación y normalización de los hooks de base de datos (módulo puro).
 *
 * `POST /database/hooks` era público y ejecutaba el cuerpo tal cual: cualquiera
 * podía falsear `{model: "ofapi_bot", action: "afterUpsert", data: {...}}` y
 * provocar invalidaciones de caché, resets de estado de bots y un `runOnce()`.
 *
 * Aquí se decide **qué payloads son aceptables** antes de tocar nada:
 *  - forma: objeto con `model` (string), `action` (string) y `data` (objeto o null);
 *  - `model` en la lista blanca de modelos que el servicio sabe interpretar;
 *  - `action` en las acciones que ese modelo declara;
 *  - el evento que se reemite por WebSocket es uno **normalizado**, nunca el
 *    cuerpo del llamador.
 */

/** Modelos que el servicio de invalidación sabe interpretar. */
export const HOOK_MODELS = Object.freeze([
  "ofapi_application",
  "ofapi_appvars",
  "ofapi_endpoint",
  "ofapi_bot",
]);

/** Acciones aceptadas, por modelo. */
export const HOOK_ACTIONS = Object.freeze({
  ofapi_application: ["afterUpsert"],
  ofapi_appvars: ["afterUpsert", "afterDestroy"],
  ofapi_endpoint: ["afterUpsert", "afterDestroy"],
  ofapi_bot: ["afterUpsert", "afterCreate", "afterUpdate", "afterDestroy"],
});

/** Tope del payload: un hook no necesita más que un identificador y unos campos. */
export const HOOK_PAYLOAD_MAX_KEYS = 8;

/**
 * @param {unknown} payload cuerpo recibido.
 * @returns {{ok: true, value: {model: string, action: string, data: object}} | {ok: false, error: string}}
 */
export function validateHookPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, error: "payload must be an object" };
  }

  const keys = Object.keys(payload);
  if (keys.length > HOOK_PAYLOAD_MAX_KEYS) {
    return { ok: false, error: `payload has too many fields (${keys.length})` };
  }

  const model = payload.model;
  const action = payload.action;
  const data = payload.data;

  if (typeof model !== "string" || model.trim() === "") {
    return { ok: false, error: "model must be a non-empty string" };
  }
  if (!HOOK_MODELS.includes(model)) {
    return { ok: false, error: `unknown model '${model}'` };
  }
  if (typeof action !== "string" || !HOOK_ACTIONS[model].includes(action)) {
    return { ok: false, error: `unknown action '${String(action)}' for model '${model}'` };
  }
  if (data !== null && data !== undefined && (typeof data !== "object" || Array.isArray(data))) {
    return { ok: false, error: "data must be an object" };
  }

  return {
    ok: true,
    value: { model, action, data: data && typeof data === "object" ? data : {} },
  };
}

/**
 * Evento que se reemite a los clientes WebSocket. Es un resumen, no el cuerpo:
 * un llamador no debería poder meter texto arbitrario en el canal de eventos.
 *
 * @param {{model: string, action: string, data: object}} hook
 */
export function toHookEvent(hook) {
  const data = hook.data || {};
  return {
    model: hook.model,
    action: hook.action,
    idapp: typeof data.idapp === "string" ? data.idapp : null,
    idendpoint: typeof data.idendpoint === "string" ? data.idendpoint : null,
    idbot: typeof data.idbot === "string" ? data.idbot : null,
    app: typeof data.app === "string" ? data.app : null,
  };
}