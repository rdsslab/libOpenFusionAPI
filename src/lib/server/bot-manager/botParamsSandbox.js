/**
 * @file botParamsSandbox.js
 * @description Helper `ofapi.botParams` para los workers de bots.
 *
 * Da al código del bot una vía SEGURA para leer y re-parameterizar sus propios
 * `params` sin JWT y sin reenviar `code`/`token`: el helper nace acotado al
 * `idbot` del worker que lo invoca (worker.js lo inyecta en la request del
 * sandbox), así que un bot no puede leer ni modificar los params de otro bot.
 *
 * Política (ver botParamsPolicy.js):
 *  - `params` solo guarda configuración NO sensible. Las claves con pinta de
 *    secreto (`token`, `api_key`, `*_TOKEN`, `*_KEY`, …) se rechazan: los
 *    secretos viven en `ofapi_bot.token` o en las AppVars.
 *  - `update(patch)` fusiona `patch` sobre los params actuales (merge superficial)
 *    y valida el resultado (JSON seguro, tope de tamaño, sin claves sensibles).
 *  - Idempotente: si el resultado fusionado es igual a los params actuales NO se
 *    escribe nada. Esto importa porque un cambio de `params` cambia el hash de
 *    configuración y reinicia el worker (configHash.js): un bot que escribiera el
 *    mismo valor en cada mensaje se reiniciaría a sí mismo en bucle.
 *
 * La escritura va directa a la BD desde el hilo del worker: `functionVars.js` ya
 * importa módulos de BD y SQLite (WAL + busyTimeout) serializa a los escritores.
 * Cada escritura exitosa queda auditada con actor `bot`.
 */

import { getBotParams, updateBotParams } from "../../db/bot.js";
import {
  recordAudit,
  AUDIT_ACTIONS,
  AUDIT_ENTITY_TYPES,
} from "../audit/auditService.js";
import {
  validateBotParams,
  mergeBotParams,
  deepEqual,
} from "./botParamsPolicy.js";

const paramsOrEmpty = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};

/**
 * Construye el objeto `ofapi.botParams` de un worker de bot.
 *
 * @param {Object} args
 * @param {string} args.idbot    - UUID del bot dueño del worker (scope del helper)
 * @param {Object} [args.request] - request mock del sandbox (aporta el trace_id a la auditoría)
 * @returns {{get: () => Promise<Object>, update: (patch: Object) => Promise<Object>}}
 */
export const createBotParamsHelper = ({ idbot, request = null }) => ({
  /**
   * Params persistidos actualmente ({} si el bot no tiene).
   *
   * Lee de la BD y no de las globales del sandbox: las globales son la instantánea
   * del arranque y los params pueden haber cambiado después (otro writer, o un
   * `update()` previo de este mismo bot antes del reinicio que lo recargue).
   *
   * @returns {Promise<Object>}
   */
  get: async () => paramsOrEmpty(await getBotParams(idbot)),

  /**
   * Fusiona `patch` sobre los params actuales y persiste el resultado.
   *
   * Devuelve los params fusionados. Si el resultado es idéntico a lo actual no se
   * escribe nada (idempotencia → no reinicia el worker) y se devuelve el mismo
   * objeto. Lanza `Error` con mensaje claro si el patch no es un objeto, el
   * resultado contiene claves sensibles/valores no JSON, excede el tope de
   * tamaño, o el bot ya no existe.
   *
   * @param {Object} patch
   * @returns {Promise<Object>}
   */
  update: async (patch) => {
    if (patch === null || typeof patch !== "object" || Array.isArray(patch)) {
      throw new Error("ofapi.botParams.update(patch): patch must be a plain JSON object");
    }

    const currentParams = paramsOrEmpty(await getBotParams(idbot));
    const merged = mergeBotParams(currentParams, patch);

    const validation = validateBotParams(merged);
    if (!validation.ok) {
      throw new Error(`ofapi.botParams.update rejected: ${validation.error}`);
    }

    if (deepEqual(currentParams, validation.value)) {
      // Idempotente: sin escritura no hay cambio de hash y el worker no se
      // reinicia. El bot recibe los params vigentes.
      return validation.value;
    }

    const updated = await updateBotParams(idbot, validation.value);
    if (!updated) {
      throw new Error(`ofapi.botParams.update: bot ${idbot} no longer exists`);
    }

    // Auditoría best-effort: recordAudit nunca lanza y una auditoría caída no
    // debe revertir un cambio de params que ya ocurrió.
    await recordAudit(
      { request },
      {
        action: AUDIT_ACTIONS.UPDATE,
        entity_type: AUDIT_ENTITY_TYPES.BOT,
        entity_id: idbot,
        actor: { kind: "bot", id: String(idbot), username: null, idclient: null },
        before: { params: currentParams },
        after: { params: validation.value },
        status: true,
        result_code: 200,
        message: "bot params updated from the bot sandbox (ofapi.botParams.update)",
      }
    );

    return validation.value;
  },
});