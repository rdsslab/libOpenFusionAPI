import { Op } from "sequelize";
import {
  Application,
  AppVars,
  Endpoint,
  Bot,
  IntervalTask,
  ApiClient,
  ApiKey,
} from "./models.js";
import { getEndpointByIdApp, upsertEndpoint } from "./endpoint.js";
import { getAppVarsByIdApp, upsertAppVar, ensureAppVarOnce } from "./appvars.js";
import { upsertBot, BOT_RUNTIME_ATTRIBUTES } from "./bot.js";
import {
  upsertIntervalTask,
  INTERVAL_TASK_RUNTIME_ATTRIBUTES,
  esUUIDTask,
} from "./interval_task.js";
import { upsertApiClient } from "./apiclient.js";
import { upsertApiKey } from "./apikey.js";
import { resolveAppJwtKey } from "./appJwtKey.js";
import { default_apps } from "./default/index.js";
import { mapConCierre, crearCierraDePaso, limiteDesdeEntorno } from "./concurrency.js";
import { system_app } from "./default/system.js";
import { validateEndpointCode } from "../validation/codeValidator.js";
import { parseAppVarBoolean } from "./appvarType.js";
import { applyAttributesToOptions, stableStringify } from "./utils.js";

/**
 * Puerta de paso de las escrituras del arranque.
 *
 * ## Por que una sola puerta y no un limite por bucle
 *
 * `defaultApps` lanza las apps en paralelo, asi que un limite por bucle es un limite
 * por app: con las 2 apps por defecto, un tope de 4 en el bucle de endpoints era un
 * tope real de 8, que es exactamente el pico medido (4 x 2). Con 5 apps seria 20 —el
 * `pool.max` de la plataforma— y con 6 lo superaria, momento en el que el unico freno
 * pasaria a ser el reintento del H34. El pool es de la plataforma, luego el limite
 * tiene que ser de la plataforma.
 *
 * ## Por que una sola puerta para las cinco escrituras
 *
 * AppVars, endpoints, backups de endpoint, bots y tareas de intervalo se restauran en
 * el mismo arranque y sobre las mismas tablas, y el deadlock no lo produce una tabla
 * concreta sino que dos MERGE se pisen. Un limite que acota el bucle de endpoints y
 * deja el de appvars sin acotar no acota el arranque: solo mueve el problema al bucle
 * que nadie miraba. Medido en el arranque real: 35 sentencias en vuelo de 40, todas
 * `MERGE INTO [ofapi_appvars]`, y eran las que dejaban 20 deadlocks por delante.
 *
 * ## Lo que NO puede hacer
 *
 * Ninguna operacion que pase por esta puerta puede pedir la puerta otra vez: se
 * quedaria esperando un hueco que ella misma ocupa, y eso aparece como un arranque
 * parado, no como un error. Ninguna lo hace hoy; si alguna empieza, el sintoma es que
 * esto no termina y no habra ninguna exception que lo explique.
 */
const cierreEscrituras = crearCierraDePaso(limiteDesdeEntorno("OFAPI_RESTORE_CONCURRENCY", 4));


function replaceUFETCH(str) {
  if (typeof str !== "string") str = String(str);
  return str.replace(/\$_UFETCH_/g, "uFetch");
}

function replaceTELEGRAM(str) {
  if (typeof str !== "string") str = String(str);
  return str.replace(/\$_TELEGRAM_/g, "ofapi.telegram");
}

function replaceSERVER(str) {
  if (typeof str !== "string") str = String(str);
  return str.replace(/\$_SERVER_/g, "ofapi.server");
}

function replaceREQUEST(str) {
  if (typeof str !== "string") str = String(str);
  return str.replace(/\$_REQUEST_/g, "request");
}

function replaceRESPONSE(str) {
  if (typeof str !== "string") str = String(str);
  return str.replace(/\$_RESPONSE_/g, "reply");
}

function replaceREPLY(str) {
  if (typeof str !== "string") str = String(str);
  return str.replace(/\$_REPLY_/g, "reply");
}

function replaceGET_INTERNAL_URL(str) {
  if (typeof str !== "string") str = String(str);
  return str.replace(/\$_GET_INTERNAL_URL_/g, "uFetchAutoEnv.auto");
}

function replace_URL_AUTO_ENV_(str) {
  if (typeof str !== "string") str = String(str);
  return str.replace(/\$_URL_AUTO_ENV_/g, "uFetchAutoEnv");
}

function replace_SEQUENTIAL_PROMISES(str) {
  if (typeof str !== "string") str = String(str);
  return str.replace(/\$_SECUENTIAL_PROMISES_/g, "PromiseSequence");
}

function replace_GENTOKEN(str) {
  if (typeof str !== "string") str = String(str);
  return str.replace(/\$_GEN_TOKEN_/g, "ofapi.genToken");
}

function replace_NODEMAILER(str) {
  if (typeof str !== "string") str = String(str);
  return str.replace(/\$_NODEMAILER_/g, "nodemailer");
}

function replace_Old_FUNCTIONS_NAMES(code) {
  code = replaceUFETCH(code);
  code = replaceGET_INTERNAL_URL(code);
  code = replace_SEQUENTIAL_PROMISES(code);
  code = replaceREQUEST(code);
  code = replaceRESPONSE(code);
  code = replaceREPLY(code);
  code = replace_URL_AUTO_ENV_(code);
  code = replaceTELEGRAM(code);
  code = replaceSERVER(code);
  code = replace_GENTOKEN(code);
  code = replace_NODEMAILER(code);
  return code;
}

/**
 * Parsea el `params` de una tarea (objeto, string JSON o vacío) a un objeto comparable.
 * @param {unknown} raw
 * @returns {object}
 */
function normalizeTaskParams(raw) {
  if (raw === undefined || raw === null || raw === "") return {};
  if (typeof raw === "object") return raw;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Tareas que ya existen en el endpoint dado y cuyo `params` es equivalente al del seed.
 *
 * La equivalencia operativa de una tarea es (idendpoint + params): es lo que viaja al
 * endpoint y lo que decide qué hace. La comparación usa `stableStringify` porque el
 * orden de las claves de un objeto JSON no es parte del valor.
 *
 * @param {string} idendpoint
 * @param {unknown} params
 * @returns {Promise<Array<{idtask: string, note?: string}>>}
 */
async function findEquivalentIntervalTasks(idendpoint, params) {
  const rows = await IntervalTask.findAll({
    where: { idendpoint },
    attributes: ["idtask", "note", "params"],
  });

  const want = stableStringify(normalizeTaskParams(params));

  return rows
    .map((r) => (r.toJSON ? r.toJSON() : r))
    .filter((r) => stableStringify(normalizeTaskParams(r.params)) === want);
}

/**
 * Restaura las tareas (interval tasks) que vienen al nivel raíz del backup,
 * en el mismo nivel que endpoints (app.tasks), no anidadas en cada endpoint.
 *
 * Solo upsertea las tareas que vienen en el backup. Las tareas que ya
 * existen en base de datos pero no vienen en el backup NO se eliminan.
 *
 * Cada tarea se remapea al idendpoint real: upsertEndpoint puede reutilizar
 * el idendpoint de un endpoint existente con el mismo
 * (idapp + environment + resource + method), por lo que el idendpoint del
 * backup no necesariamente es el que quedó en base de datos. Lo mismo aplica al
 * `idkey`, que se reapunta con el mapa devuelto por restoreApiKeys.
 *
 * `idtask` es un UUID que viaja en el backup, así que la fila destino se resuelve sin
 * ambigüedad: si el `idtask` del backup existe y apunta al endpoint remapeado, esa es la
 * tarea; si no existe, se inserta HONRANDO ese id. Honrarlo es lo que hace que seed y
 * base concuerden desde el primer arranque y que un segundo arranque del seed no cree
 * duplicados.
 *
 * Antes esto necesitaba una clave natural laxa —(idendpoint + `note`)— porque `idtask` era
 * autoincremental y el mismo número designaba tareas distintas según el lado que se
 * preguntara. Un autoincremental solo es único dentro de una base en un instante, y una
 * identidad que tiene que valer entre instancias no puede serlo. `note` no era una clave
 * natural: es texto libre, opcional y duplicable, así que dos tareas sin nota colapsaban en
 * la misma búsqueda (`note IS NULL`, sin `ORDER BY`) y el restore pisaba la fila que le
 * tocara, heredándole el `idtask` y dejando el historial de `ofapi_intervaltask_run`
 * apuntando a la tarea equivocada. Ese arbitraje ya no existe porque no hay nada que
 * arbitrar.
 *
 * Un `idtask` entero en el backup es de una base pre-UUID. No se busca: `WHERE idtask = 1`
 * sobre una columna `uuid` es `ERROR 22P02` en PostgreSQL, y como las promesas se acumulan
 * y se esperan al final, una sola fila inválida tumba el restore entero. Se descarta y la
 * tarea se inserta con un UUID nuevo.
 *
 * La telemetría del scheduler (INTERVAL_TASK_RUNTIME_ATTRIBUTES) se descarta: es estado
 * observado, no configuración.
 *
 * @param {Array} tasks - tareas provenientes del backup (app.tasks)
 * @param {Map<string, string>} idendpoint_map - idendpoint del backup -> idendpoint real
 * @param {Map<number, number>} idkey_map - idkey del backup -> idkey real
 * @param {{adopt_equivalent_tasks?: boolean}} [options] - `adopt_equivalent_tasks` solo se
 *   activa en el camino del seed (y de `checkSystemApp(restore)`): antes de insertar una
 *   tarea cuyo UUID no existe, se busca una fila equivalente por (idendpoint + params).
 *   Un restore de usuario NO lo usa: para él, identidad es el UUID y un UUID ausente es
 *   una tarea nueva.
 * @returns {Promise<Array>}
 */
async function restoreIntervalTasks(tasks, idendpoint_map, idkey_map = new Map(), options = {}) {
  const { adopt_equivalent_tasks = false } = options;

  if (!Array.isArray(tasks) || tasks.length === 0) {
    return [];
  }

  const pending = [];
  const skipped = [];
  const orphan_keys = [];
  const adopted_tasks = [];
  const ambiguous_tasks = [];

  for (const t of tasks) {
    const target = idendpoint_map.get(t.idendpoint) || t.idendpoint;

    if (!target) {
      skipped.push(t);
      continue;
    }

    // Si el endpoint no vino en el backup, validar que exista en base de datos
    // para no violar la FK idendpoint -> endpoint.
    if (!idendpoint_map.has(t.idendpoint)) {
      const exists = await Endpoint.findByPk(target, {
        attributes: ["idendpoint"],
      });
      if (!exists) {
        skipped.push(t);
        continue;
      }
    }

    const data = { ...t, idendpoint: target };

    for (const field of INTERVAL_TASK_RUNTIME_ATTRIBUTES) delete data[field];

    if (t.idkey != null) {
      const target_key = idkey_map.get(Number(t.idkey));

      if (target_key != null) {
        data.idkey = target_key;
      } else {
        // Mejor sin credencial (la tarea falla con "Missing credentials" y se ve en el
        // historial) que apuntando a la key de otra app.
        const exists = await ApiKey.findByPk(t.idkey, { attributes: ["idkey"] });

        if (!exists) {
          data.idkey = null;
          orphan_keys.push({ idtask: t.idtask, idkey: t.idkey });
        }
      }
    }

    // `idtask` de la era UUID: es la identidad, y basta. Si la fila existe pero apunta
    // a otro endpoint, no es esta tarea —el UUID pudo venir de otra app en un restore
    // cruzado— y se inserta aparte en vez de pisarla.
    //
    // Ya no hace falta el segundo paso que comparaba `note`. Ese paso solo existía
    // porque el `idtask` autoincremental no podía servir de identidad: el seed declaraba
    // idtask 2..6 pero el seeder descartaba esos ids y dejaba que la base asignara 1..5,
    // así que el idtask=3 del seed ("events scan") encontraba la fila idtask=3, que
    // contenía el digest —el endpoint coincidía, así que la guarda no lo impedía— y la
    // pisaba. Con un UUID el seed declara el id que la fila tiene, no uno que espera
    // asignar, y ese escenario no es representable.
    let existing = null;

    if (esUUIDTask(t.idtask)) {
      const byId = await IntervalTask.findByPk(t.idtask, {
        attributes: ["idtask", "idendpoint"],
      });
      if (byId && byId.idendpoint === target) existing = byId;
    }

    if (existing) {
      data.idtask = existing.idtask;
    } else if (esUUIDTask(t.idtask)) {
      // Guarda anti-duplicados del seed. Una base migrada de la era autoincremental
      // conserva sus tareas con UUID aleatorio (el seed declaraba ids 2..6 y la base
      // asignaba otros), así que `findByPk(5eed…)` no las encuentra y el seed insertaría
      // una copia de una tarea que ya existe. El planificador ejecutaría las dos con el
      // mismo cursor y el endpoint recibiría el doble de corridas.
      //
      // Solo se adopta con UNA equivalencia: con varias, elegir una sería arbitrario y
      // borrar la otra perdería la única copia de esa configuración. En ese caso no se
      // inserta nada y se avisa para que un humano decida (por eso existe también el
      // endpoint `list_interval_task_duplicates`).
      let adopted = null;
      let ambiguous = false;

      if (adopt_equivalent_tasks) {
        const equivalents = await findEquivalentIntervalTasks(target, t.params);

        if (equivalents.length === 1) {
          adopted = equivalents[0];
        } else if (equivalents.length > 1) {
          ambiguous = true;
          ambiguous_tasks.push({
            idendpoint: target,
            note: t.note,
            idtasks: equivalents.map((r) => r.idtask),
          });
        }
      }

      if (ambiguous) continue;

      if (adopted) {
        // Se actualiza la fila existente en su sitio: conserva su `idtask` y con él el
        // historial de `ofapi_intervaltask_run` que ya apunta a esa tarea.
        data.idtask = adopted.idtask;
        adopted_tasks.push({ idtask: adopted.idtask, idendpoint: target, note: t.note });
      } else {
        // Se inserta honrando el UUID del backup. Es lo que hace que el restore sea
        // idempotente y que el seed no se realinee: si el UUID no existe, la tarea es
        // nueva y ese UUID es su identidad desde ahora.
        data.idtask = t.idtask;
      }
    } else {
      // Sin `idtask` utilizable: la base asigna uno.
      delete data.idtask;
    }

    // El rechazo se informa en el `allSettled` del final. Este `catch` no cambia
    // el resultado: solo evita que Node vea la promesa sin manejador en el turno
    // en que rechaza, que es lo que tumba el proceso. Sin él, el fallo de una
    // tarea cualquiera mataba la plataforma entera, y el `allSettled` de más
    // abajo llega demasiado tarde para recogerlo.
    //
    // `upsertIntervalTask` es un MERGE con HOLDLOCK en MSSQL, asi que pasa por la
    // puerta: las tareas se acumulan en `pending` mientras este bucle sigue, y sin
    // la puerta salen todas a la vez.
    // `permitirIdDeclarado` habilita el alta con el UUID que trae el backup, que es lo
    // que mantiene seed y restore consistentes. Sin él, `upsertIntervalTask` rechaza un
    // id inexistente con 404 — el contrato público de `upsert_interval_task` — y el
    // restore de una tarea nueva fallaría en vez de crearla.
    const promesa = cierreEscrituras.ejecutar(() =>
      upsertIntervalTask(data, { permitirIdDeclarado: true }),
    );
    promesa.catch(() => {});
    pending.push(promesa);
  }

  if (orphan_keys.length > 0) {
    console.warn(
      `[restoreIntervalTasks] ${orphan_keys.length} task(s) restored without idkey: the api key was not part of the backup and does not exist in this instance`,
      orphan_keys
    );
  }

  if (skipped.length > 0) {
    console.warn(
      `[restoreIntervalTasks] ${skipped.length} task(s) skipped: idendpoint not found`,
      skipped.map((t) => ({ idtask: t.idtask, idendpoint: t.idendpoint }))
    );
  }

  if (adopted_tasks.length > 0) {
    console.info(
      `[restoreIntervalTasks] ${adopted_tasks.length} seed task(s) adopted an existing equivalent row (same idendpoint + params); their idtask was kept so the run history stays attached`,
      adopted_tasks
    );
  }

  if (ambiguous_tasks.length > 0) {
    console.warn(
      `[restoreIntervalTasks] ${ambiguous_tasks.length} seed task(s) skipped: several existing rows share the same idendpoint + params, so there is no single equivalence to adopt. Remove the duplicates (see interval task duplicates detection) before they are seeded`,
      ambiguous_tasks
    );
  }

  const results = await Promise.allSettled(pending);

  results.forEach((r, index) => {
    if (r.status === "rejected") {
      console.error(
        `[restoreIntervalTasks] Error restoring task ${index}:`,
        r.reason
      );
    }
  });

  return results;
}

/**
 * Restaura los bots de mensajería que vienen al nivel raíz del backup (app.bots).
 *
 * `upsertBot` resuelve sólo por `idbot`, así que restaurar en una instancia donde el bot
 * lógico ya existe con otro UUID creaba una segunda fila y el BotLifecycleTask podía
 * arrancar las dos contra el mismo token del provider. La fila destino se resuelve antes
 * por (idapp + environment + name), que es lo estable entre instancias.
 *
 * El estado de runtime es observado, no configuración: restaurar un `QUARANTINED` o un
 * `next_retry_at` viejo haría que un bot recién restaurado arrancara con un backoff que ya
 * no corresponde a nada.
 *
 * Solo upsertea los bots que vienen en el backup; los que existen en base de datos y no
 * vienen NO se eliminan.
 *
 * @param {Array} bots - bots provenientes del backup (app.bots)
 * @param {string} idapp - idapp destino
 * @returns {Promise<Array>}
 */
async function restoreBots(bots, idapp) {
  if (!Array.isArray(bots) || bots.length === 0) {
    return [];
  }

  const pending = [];

  for (const bot of bots) {
    const data = { ...bot, idapp };

    for (const field of BOT_RUNTIME_ATTRIBUTES) delete data[field];

    if (data.name) {
      const existing = await Bot.findOne({
        where: {
          idapp,
          environment: data.environment || "prd",
          name: data.name,
        },
        attributes: ["idbot", "enabled", "disabled_by", "disabled_reason"],
      });

      if (existing) {
        data.idbot = existing.idbot;
        // Respeta la intención explícita del usuario: un bot deshabilitado por
        // usuario no debe reactivarse por un restore/seed del sistema.
        if (existing.disabled_by === "user") {
          data.enabled = existing.enabled;
          data.disabled_by = existing.disabled_by;
          data.disabled_reason = existing.disabled_reason;
        }
      }
    }

    // Mismo motivo que en `restoreIntervalTasks`: el rechazo se recoge en el
    // `allSettled`, pero hay que engancharlo en el turno en que ocurre. La
    // variable no puede llamarse `bot`: ese nombre ya es el del `for`.
    const promesa = cierreEscrituras.ejecutar(() => upsertBot(data));
    promesa.catch(() => {});
    pending.push(promesa);
  }

  const results = await Promise.allSettled(pending);

  results.forEach((r, index) => {
    if (r.status === "rejected") {
      console.error(`[restoreBots] Error restoring bot ${index}:`, r.reason);
    }
  });

  return results;
}

/**
 * Restaura los usuarios externos (ApiClient) que vienen al nivel raíz del
 * backup (app.clients).
 *
 * `username` es único a nivel global, así que si ya existe un cliente con ese
 * username pero otro idclient (p.ej. restaurando un backup de otra instancia)
 * se reutiliza el idclient existente en lugar de insertar una fila que
 * violaría la restricción de unicidad. El mapeo resultante se usa para
 * reapuntar las api keys.
 *
 * Solo upsertea los clientes que vienen en el backup; los que existen en base
 * de datos y no vienen NO se eliminan.
 *
 * @param {Array} clients - clientes provenientes del backup (app.clients)
 * @returns {Promise<Map<string, string>>} idclient del backup -> idclient real
 */
async function restoreApiClients(clients) {
  const idclient_map = new Map();

  if (!Array.isArray(clients) || clients.length === 0) {
    return idclient_map;
  }

  for (const c of clients) {
    try {
      const data = { ...c };

      if (data.username) {
        const existing = await ApiClient.findOne({
          where: { username: data.username },
          attributes: ["idclient"],
        });

        if (existing && existing.idclient !== data.idclient) {
          if (data.idclient) {
            idclient_map.set(data.idclient, existing.idclient);
          }
          data.idclient = existing.idclient;
        }
      }

      const res = await upsertApiClient(data);

      if (c.idclient && res?.result?.idclient) {
        idclient_map.set(c.idclient, res.result.idclient);
      }
    } catch (error) {
      console.error(
        `[restoreApiClients] Error restoring client ${c?.username || c?.idclient}:`,
        error
      );
    }
  }

  return idclient_map;
}

/**
 * Restaura las api keys que vienen al nivel raíz del backup (app.keys).
 *
 * - Todas las keys se fuerzan al idapp que se está restaurando.
 * - El idclient se remapea con el mapa devuelto por restoreApiClients; si el
 *   cliente no vino en el backup se valida que exista en base de datos para no
 *   violar la FK idclient.
 * - `idkey` es autoincremental, por lo que un idkey de otra instancia puede
 *   corresponder a la key de otra app en el destino. Para no sobrescribirla, la
 *   fila destino se resuelve por (idapp + idclient + token) y, si no existe, se
 *   inserta dejando que la base asigne un idkey nuevo.
 *
 * Solo upsertea las keys que vienen en el backup; las que existen en base de
 * datos y no vienen NO se eliminan.
 *
 * Como el idkey destino casi nunca coincide con el del backup, se devuelve el mapeo:
 * las interval tasks lo necesitan para reapuntar su `idkey` (el Bearer con el que el
 * scheduler llama al endpoint). Sin ese mapeo la tarea quedaba autenticándose con la key
 * que por casualidad ocupara ese id en el destino.
 *
 * @param {Array} keys - api keys provenientes del backup (app.keys)
 * @param {string} idapp - idapp destino
 * @param {Map<string, string>} idclient_map - idclient del backup -> idclient real
 * @returns {Promise<Map<number, number>>} idkey del backup -> idkey real
 */
async function restoreApiKeys(keys, idapp, idclient_map) {
  const idkey_map = new Map();

  if (!Array.isArray(keys) || keys.length === 0) {
    return idkey_map;
  }

  const skipped = [];

  for (const k of keys) {
    const target_client = idclient_map.get(k.idclient) || k.idclient;

    if (!target_client || !k.token) {
      skipped.push(k);
      continue;
    }

    // Si el cliente no vino en el backup, validar que exista en base de datos
    // para no violar la FK idclient -> api_client.
    if (!idclient_map.has(k.idclient)) {
      const exists = await ApiClient.findOne({
        where: { idclient: target_client },
        attributes: ["idclient"],
      });
      if (!exists) {
        skipped.push(k);
        continue;
      }
    }

    try {
      const data = { ...k, idapp, idclient: target_client };

      const existing = await ApiKey.findOne({
        where: { idapp, idclient: target_client, token: data.token },
        attributes: ["idkey"],
      });

      if (existing) {
        data.idkey = existing.idkey;
      } else {
        // Deja que la base asigne el idkey para no pisar una key ajena
        delete data.idkey;
      }

      const res = await upsertApiKey(data);
      const real_idkey = res?.result?.idkey ?? data.idkey;

      if (k.idkey != null && real_idkey != null) {
        idkey_map.set(Number(k.idkey), Number(real_idkey));
      }
    } catch (error) {
      console.error(
        `[restoreApiKeys] Error restoring key ${k?.idkey} for client ${target_client}:`,
        error
      );
    }
  }

  if (skipped.length > 0) {
    console.warn(
      `[restoreApiKeys] ${skipped.length} key(s) skipped: client not found or missing token`,
      skipped.map((k) => ({ idkey: k.idkey, idclient: k.idclient }))
    );
  }

  return idkey_map;
}

function safeParseJson(value) {
  if (value == null) return null;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

/**
 * Resuelve los endpoints existentes que entran en conflicto de nombre MCP con el
 * endpoint que se va a restaurar, y hay dos casos distintos que antes se trataban
 * como uno solo:
 *
 * - El que tiene el nombre es un endpoint DEL PROPIO BACKUP (una version anterior lo
 *   dejo en otra ruta y conserva el mcp.name). Ahi el backup es la fuente de verdad y
 *   el antiguo se borra, que es lo que hacia esta funcion desde siempre.
 *
 * - El que tiene el nombre es un endpoint PROPIO del operador, que no viene en el
 *   backup. Medido: un operador que borra un endpoint del seed por la API y crea el
 *   suyo con el mismo mcp.name (tambien por la API) perdi`a su endpoint en el
 *   siguiente arranque, en silencio. El backup no puede borrar endpoints que no
 *   trae: los que no estan en el backup se mantienen. Ahi lo que se hace es quitarle
 *   el mcp.name en disputa y desactivar su MCP; la fila se conserva y el operador
 *   ve el endpoint entre los endpoints pero ya no expuesto como herramienta.
 *
 * `name` solo no basta para dejar de exponerlo: el listado de herramientas MCP
 * filtra por `mcp.enabled` (src/lib/server/endpoint/handlerBuild/mcp.js), asi que
 * un `enabled` sin `name` apareceria como herramienta con el nombre vacio.
 *
 * @param {Set<string>} idendpointDelBackup los idendpoint que trae el backup, para
 *   poder distinguir "endpoint del seed que se movio de ruta" de "endpoint del
 *   operador". Sin ese dato los dos casos son indistinguibles.
 */
async function resolverConflictoMcpNombre(appId, environment, endpointData, idendpointDelBackup) {
  if (!appId || !environment || !endpointData) return;

  const mcp = safeParseJson(endpointData.mcp);
  if (!mcp?.enabled || !mcp?.name) return;

  const targetName = String(mcp.name).trim();
  if (!targetName) return;

  const where = {
    idapp: appId,
    environment: String(environment).toLowerCase(),
  };

  if (endpointData.idendpoint) {
    where.idendpoint = { [Op.ne]: endpointData.idendpoint };
  }

  const existing = await Endpoint.findAll({
    where,
    attributes: ["idendpoint", "mcp", "resource", "method", "environment"],
  });

  const delBackup = [];
  const delOperador = [];
  for (const ep of existing) {
    const plain = ep.toJSON ? ep.toJSON() : ep;
    const currentMcp = safeParseJson(plain.mcp);
    if (
      currentMcp?.enabled &&
      String(currentMcp.name).trim() === targetName
    ) {
      // Del backup si su idendpoint viene en el backup que se esta restaurando.
      if (idendpointDelBackup instanceof Set && idendpointDelBackup.has(plain.idendpoint)) {
        delBackup.push(plain);
      } else {
        delOperador.push(plain);
      }
    }
  }

  if (delBackup.length > 0) {
    console.log(
      `[restoreAppFromBackup] Removing ${delBackup.length} endpoint(s) with conflicting MCP name '${targetName}' before restore:`,
      delBackup.map((ep) => ({ idendpoint: ep.idendpoint }))
    );
    await Endpoint.destroy({ where: { idendpoint: delBackup.map((ep) => ep.idendpoint) } });
  }

  for (const ep of delOperador) {
    const currentMcp = safeParseJson(ep.mcp) || {};
    // Se quita el `name` y se desactiva: sin nombre ni esta funcion ni
    // `ensureUniqueEnabledMcpName` vuelven a mirar el endpoint, asi que el conflicto
    // no se repite en cada arranque.
    const { name: _nameCedido, ...mcpResto } = currentMcp;
    const mcpNuevo = { ...mcpResto, enabled: false };
    await Endpoint.update({ mcp: mcpNuevo }, { where: { idendpoint: ep.idendpoint } });
    // Se deja traza con resource y method y no solo el idendpoint: el mensaje tiene
    // que decir DE QUIEN era el endpoint que ha cambiado, que es lo que el operador
    // necesita para saber cual reponer.
    console.log(
      `[restoreAppFromBackup] MCP name '${targetName}' is taken by the backup: ` +
      `endpoint '${ep.resource}' ${ep.method} ${ep.environment} of app '${appId}' ` +
      `(${ep.idendpoint}) keeps its row but is no longer exposed as an MCP tool ` +
      `(mcp.enabled=false and its mcp.name removed). Restore it with another mcp.name.`
    );
  }
}

export const getAppWithEndpoints = async (
  /** @type {any} */ where,
  /** @type {boolean} */ raw
) => {
  return Application.findAll({
    where: where,
    attributes: [
      "idapp",
      "app",
      "enabled",
      "vars",
      "description",
      "rowkey",
      "params",
      "createdAt",
      "updatedAt",
    ],
    include: {
      model: Endpoint,
      as: "endpoints",
      //required: true, // INNER JOIN
      attributes: [
        "idendpoint",
        "enabled",
        "access",
        "ctrl",
        "environment",
        "resource",
        "method",
        "handler",
        "cors",
        "code",
        "description",
        "keywords",
        "title",
        "timeout",
        "json_schema",
        "headers_test",
        "data_test",
        "rowkey",
        "cache_time",
        "mcp",
        "createdAt",
        "updatedAt",
      ],
      order: [
        ["resource", "ASC"],
        ["environment", "ASC"],
        ["method", "ASC"],
      ],
    },
    raw: raw,
    nest: false,
  });
};

// READ
export const getAppFullById = async (
  /** @type {import("sequelize").Identifier} */ idapp,
  raw = false
) => {
  try {
    const app = await getAppWithEndpoints({ idapp: idapp }, raw);

    return app;
  } catch (error) {
    console.error("Error retrieving app:", error);
    throw error;
  }
};

export const getAllApps = async (attributes = null) => {
  try {
    const options = applyAttributesToOptions({}, attributes, Application);
    const apps = await Application.findAll(options);
    return apps;
  } catch (error) {
    console.error("Error retrieving apps:", error);
    throw error;
  }
};

// Orden canónico de entornos para el catálogo (el resto va después, alfabético).
const ENV_CATALOG_ORDER = ["dev", "qa", "prd"];

const sortCatalogEnvironments = (envs) =>
  [...envs].sort((a, b) => {
    const ia = ENV_CATALOG_ORDER.indexOf(a);
    const ib = ENV_CATALOG_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || String(a).localeCompare(String(b));
  });

export const getAppsCatalog = async (filters = {}) => {
  const { app, enabled, limit, offset } = filters;

  try {
    const where = {};

    if (typeof app === "string" && app.trim() !== "") {
      where.app = app.toLowerCase();
    }

    if (enabled !== null && enabled !== undefined) {
      where.enabled = enabled;
    }

    const parsedLimit = Number(limit);
    const parsedOffset = Number(offset);

    const apps = await Application.findAll({
      where,
      attributes: [
        "idapp",
        "app",
        "enabled",
        "description",
        "createdAt",
        "updatedAt",
      ],
      order: [["app", "ASC"]],
      ...(Number.isFinite(parsedLimit) && parsedLimit > 0 ? { limit: parsedLimit } : {}),
      ...(Number.isFinite(parsedOffset) && parsedOffset >= 0 ? { offset: parsedOffset } : {}),
    });

    // Entornos con endpoints habilitados por app (una sola consulta agregada).
    const endpointEnvs = await Endpoint.findAll({
      attributes: ["idapp", "environment"],
      where: { enabled: true },
      raw: true,
    });
    const envByApp = new Map();
    for (const row of endpointEnvs || []) {
      if (!row?.environment) continue;
      const id = String(row.idapp);
      if (!envByApp.has(id)) envByApp.set(id, new Set());
      envByApp.get(id).add(String(row.environment));
    }

    return (apps || []).map((appRow) => {
      const plain = appRow.toJSON ? appRow.toJSON() : appRow;
      return {
        ...plain,
        environments: sortCatalogEnvironments(
          envByApp.get(String(plain.idapp)) || new Set()
        ),
      };
    });
  } catch (error) {
    console.error("Error retrieving apps catalog:", error);
    throw error;
  }
};

// UPSERT
export const upsertApp = async (
  /** @type {import("sequelize").Optional<any, string>} */ appData,
  /** @type {undefined} */ transaction
) => {
  try {
    let [app] = await Application.upsert(appData, transaction);

    return app;
  } catch (error) {
    console.error("Error performing UPSERT on app:", error);
    throw error;
  }
};

/**
 * Vuelve a firmar los tokens de las API keys de una app tras rotar su `jwt_key`.
 *
 * Los tokens de API key se guardan ya firmados en `ofapi_apikey.token`
 * (`fnSaveApiKey`), no se generan al leerlos. Si la clave rota y no se re-firman,
 * todas las keys existentes dejan de validar. Los tokens incluyen solo
 * `idapp`/`idclient`, no el `idkey`, asi que basta con re-generarlos para cada
 * fila con sus propias fechas de vigencia.
 *
 * `GenTokenJWT` se importa de forma dinamica: `functionVars.js` arrastra todas las
 * librerias de los handlers y no debe cargarse desde la capa de base de datos
 * durante un arranque normal.
 *
 * Un fallo al re-firmar no revierte la rotacion (la clave nueva ya esta escrita):
 * se registra para que el operador sepa que debe regenerar esas keys a mano.
 */
async function resignAppApiKeys(idapp, jwtKey) {
  try {
    const { GenTokenJWT } = await import("../server/functionVars.js");
    const rows = await ApiKey.findAll({ where: { idapp } });

    for (const row of rows) {
      const plain = row.toJSON ? row.toJSON() : row;
      if (!plain?.idclient) continue;

      const token = GenTokenJWT(
        { apikey: { idapp, idclient: plain.idclient } },
        plain.startAt,
        plain.endAt,
        jwtKey,
      );

      await row.update({ token });
    }
  } catch (error) {
    console.error(
      `[security] Could not re-sign ApiKeys for app ${idapp} after jwt_key rotation:`,
      error?.message || error,
    );
  }
}

/*
 * DESHABILITADO (H35): saveAppWithEndpoints
 *
 * Se comenta entero y no se arregla. Es decision, y de las dos alternativas posibles
 * conviene decir cual se eligio: **no tiene ningun llamador vivo**. Su unico, `fnSaveApp`
 * (`src/lib/server/functions/system/prd/app/index.js`), lleva comentado desde antes de
 * esta serie, asi que hoy no se puede alcanzar desde ninguna parte. Arreglarla seria
 * trabajo sobre codigo inalcanzable, y un arreglo que nadie ejercita tampoco esta probado.
 *
 * Que le faltaba, para cuando se levante el comentario. Todo esto estaba leido del
 * codigo, no supuesto:
 *
 * - Dos bucles sin cota. El primero borra los endpoints que se fueron de la app; el
 *   segundo hace un `Promise.allSettled` sobre TODOS los endpoints. Con los 209 endpoints
 *   de la app por defecto serian 209 MERGE simultaneos, y el MERGE de Sequelize en MSSQL
 *   es `MERGE ... WITH(HOLDLOCK)`: es exactamente el patron que produjo el error 1205 de
 *   deadlock. La puerta global de 13.11.12 (OFAPI_RESTORE_CONCURRENCY) acota el camino
 *   vivo, que es `defaultApps` y `restoreAppFromBackup`, pero esta funcion se lo salta
 *   entera: escribe con `Endpoint.upsert()` sin pasar por la puerta.
 *
 * - El borrado va en un `try`/`catch` que se traga el error con un `console.error`, y el
 *   guardado en otro que lo relanza. Si el borrado falla, la app se guarda igual y quedan
 *   endpoints huerfanos de una fila que ya no existe. Y no hay transaccion que ate las dos
 *   mitades: para cuando el guardado falla, el borrado ya ocurrio y no hay vuelta atras.
 *
 * - `if (app.idapp)` se lee dos veces con propositos distintos: al principio para
 *   comprobar si la app existe, y al final para saber si hay que propagar el id a los
 *   endpoints. Si la app es nueva el primer `if` no se cumple, y el segundo no continua
 *   de la misma comprobacion sino que arranca de nuevo.
 *
 * - El `else` final tira un error generico ("App could not be saved") cuando `data.idapp`
 *   vuelve vacio, que es lo que devuelve un upsert que no inserta. El mensaje no dice ni
 *   que fallo ni donde, y el `catch` que lo envuelve solo lo relanza sin anadir nada.
 *
 * Que no se haya roto nada desde que `fnSaveApp` esta comentado es la prueba de que no
 * hace falta: si algo lo llamara, el arranque habria fallado antes. Cuando se reactive,
 * el orden es: pasar por `cierreEscrituras` como el resto, meter las dos mitades en una
 * transaccion, y anadir pruebas que lo ejecuten de verdad. Sin las tres, esto vuelve a
 * ser el mismo hallazgo.
 *
 * Los imports que solo esta funcion usaba (`deleteEndpoint` y `uuidv4`) se retiraron al
 * comentar el bloque. Al levantarlo, hay que volver a importarlos.
    export const saveAppWithEndpoints = async (app) => {
      try {
        if (app.idapp) {
          // Obtener la app actual
          let array_current_app = await getAppById(app.idapp, false);

          if (array_current_app.length > 0) {
            let current_app = array_current_app[0];

            // Buscar los endpoints que no están en la app actual
            let endpoints_to_delete = current_app.endpoints.filter(
              (ep) => !app.endpoints.find((e) => e.idendpoint === ep.idendpoint)
            );

            // Eliminar los endpoints que no están en la app actual
            let promises_delete = endpoints_to_delete.map((ep) => {
              return deleteEndpoint(ep.idendpoint);
            });
            await Promise.allSettled(promises_delete);
          }
        }
      } catch (error) {
        console.error("Error saveAppWithEndpoints:", error);
      }

      try {
        // Actualizar la app y sus endpoints
        let data = await upsertApp(app);

        if (data.idapp) {
          // Inserta / Actualiza los endpoints
          let promises_upsert = app.endpoints.map((ep) => {
            ep.idapp = data.idapp;
            if (!ep.idendpoint) {
              ep.idendpoint = uuidv4();
            }
            if (!ep.handler) {
              ep.handler = "";
            }

            return Endpoint.upsert(ep, { returning: true });
          });

          let result_endpoints = await Promise.allSettled(promises_upsert);
          // console.log("result_endpoints ==>>>", result_endpoints);
          //TODO: mejorar el retorno del upsert de lo endpoints
          return { app: data, endpoints: result_endpoints };
        } else {
          throw new Error("App could not be saved");
        }
      } catch (error) {
        throw error;
      }
    };
 */

/**
 * Restaura una app (seed o backup) sobre la instancia.
 *
 * @param {object} app
 * @param {{adopt_equivalent_tasks?: boolean}} [options] - `adopt_equivalent_tasks` se pasa
 *   a `restoreIntervalTasks`. Lo usan el seed (`defaultApps`) y el auto-reparado de la app
 *   system (`checkSystemApp(true)`), que sí pueden encontrarse tareas anteriores a la
 *   migración a UUID. Un restore de usuario no lo pasa: para él, un UUID ausente es una
 *   tarea nueva.
 */
export const restoreAppFromBackup = async (app, options = {}) => {
  try {
    if (app.idapp) {
      // Si ya existe una app con el mismo nombre pero con un idapp distinto
      // (p.ej. restaurando un backup exportado de otro ambiente/instancia),
      // se reutiliza el idapp existente para actualizar esa misma app en
      // lugar de intentar insertar una fila nueva que violaría la restricción
      // de unicidad del campo "app".
      let existing_app_row = null;
      if (app.app) {
        const existing_app = await Application.findOne({
          where: { app: String(app.app).toLowerCase() },
        });
        existing_app_row = existing_app;

        if (existing_app && existing_app.idapp !== app.idapp) {
          const old_idapp = app.idapp;
          app.idapp = existing_app.idapp;

          if (Array.isArray(app.endpoints)) {
            app.endpoints.forEach((ep) => {
              if (ep.idapp === old_idapp) {
                ep.idapp = existing_app.idapp;
              }
            });
          }

          if (Array.isArray(app.vrs)) {
            app.vrs.forEach((v) => {
              if (v.idapp === old_idapp) {
                v.idapp = existing_app.idapp;
              }
            });
          }

          if (Array.isArray(app.bots)) {
            app.bots.forEach((b) => {
              if (b.idapp === old_idapp) {
                b.idapp = existing_app.idapp;
              }
            });
          }

          if (Array.isArray(app.keys)) {
            app.keys.forEach((k) => {
              if (k.idapp === old_idapp) {
                k.idapp = existing_app.idapp;
              }
            });
          }
        }
      } else {
        existing_app_row = await Application.findByPk(app.idapp);
      }

      // La `jwt_key` de una app es un secreto por instalación: nunca debe venir
      // del seed ni de un backup. `restoreAppFromBackup` se ejecuta en cada
      // arranque, así que si se dejara el valor del backup, cualquier rotación
      // manual se revertiría en el siguiente boot. Se conserva la clave local
      // (salvo que sea una de las filtradas del seed, que se rotan) y se genera
      // una nueva si la app es nueva.
      const jwt_resolution = resolveAppJwtKey(existing_app_row?.jwt_key);
      app = { ...app, jwt_key: jwt_resolution.key };
      if (jwt_resolution.rotated) {
        const label = app.app || app.idapp;
        if (existing_app_row?.jwt_key) {
          console.log(
            `[security] Rotated compromised jwt_key for app "${label}".`,
          );
        } else {
          console.log(
            `[security] Generated new jwt_key for app "${label}".`,
          );
        }
      }

      // Solo la app `system` protege sus AppVars (create-once): su configuración
      // (SMTP, tokens, flags) la ajusta el dueño del despliegue y no debe volver al
      // valor del seed en cada boot/restore. Cualquier otra aplicación se restaura
      // completa, tal como se entregó el backup, incluidas sus variables. El corte es
      // por nombre para sobrevivir al remapeo de idapp que ocurrió más arriba.
      const protectAppVars =
        String(app?.app || "").trim().toLowerCase() === "system" ||
        app?.idapp === SYSTEM_APP_ID;

      // Upsert a la tabla de aplicaciones
      let restore_app = await upsertApp(app);

      let migration_report = {};
      // Variables de aplicación que el restore no pudo guardar (típicamente por
      // no cumplir la convención de nombre `$_VAR_NOMBRE`). Antes se perdían:
      // los dos bucles hacían `Promise.allSettled` y descartaban el resultado,
      // así que un backup se restauraba a medias sin avisar a nadie.
      let appvars_rejected = [];
      // Endpoints que el restore no pudo guardar. `upsertEndpoint` registra el error en
      // su catch y devuelve `undefined` en vez de lanzar, así que aquí no hay rechazo
      // que recoger: sin esto, un restore con endpoints caidos devuelve exactamente la
      // misma respuesta que uno completo.
      let endpoints_rejected = [];

      /**
       * Recoge los rechazos de un `mapConCierre` sobre upserts de AppVars.
       *
       * El codigo se desdobla en dos listas —`fuente` y `detalle`— porque el mensaje de
       * error no dice QUE variable fallo, y un rechazo sin nombre obliga a abrir el
       * backup entero para saber a que apuntaba. Ademas, en el formato antiguo
       * (`app.vars`) el `value` puede ser un objeto y no un escalar, y un `${value}`
       * ahi imprimiría `[object Object]`, que es el error que se_BUSCA hecho ilegible.
       */
      const collectAppVarRejections = (settled, sources) => {
        settled.forEach((outcome, index) => {
          if (outcome.ok) {
            return;
          }

          const source = sources[index] || {};
          const detail = {
            name: source.name,
            environment: source.environment,
            error: outcome.error?.message || String(outcome.error),
            ...(outcome.error?.code ? { code: outcome.error.code } : {}),
            ...(outcome.error?.details?.suggestion
              ? { suggestion: outcome.error.details.suggestion }
              : {}),
          };

          appvars_rejected.push(detail);
          console.error(
            `[restoreAppFromBackup] AppVar "${detail.name}" (${detail.environment}) rejected: ${detail.error}`,
          );
        });
      };

      if (restore_app.idapp == app.idapp) {
        // Restaurado, se procede a cargar el resto de tablas relacionadas

        // Para la version anterior del backup
        // TODO: Esto se debe eliminar despues de la migración
        if (app.vars && typeof app.vars === "object") {
          // Aplanar el formato antiguo (entorno -> nombre -> valor) a una lista antes
          // de tocar la base. Antes se acumulaban dos arrays en paralelo —`sources` y
          // `promises`— que solo se entendian si los dos bucles quedaban sincronizados;
          // un `continue` en el interior desalineaba el reporte de rechazos sin que
          // nada fallara. Aplanar antes deja una lista y un solo bucle.
          const sources_vars = [];
          for (const env_name of Object.keys(app.vars)) {
            for (const name_var of Object.keys(app.vars[env_name] ?? {})) {
              sources_vars.push({
                idapp: app.idapp,
                name: name_var,
                environment: env_name,
                value: app.vars[env_name][name_var],
              });
            }
          }

          collectAppVarRejections(
            await mapConCierre(
              sources_vars,
              (v) => (protectAppVars ? ensureAppVarOnce(v) : upsertAppVar(v)),
              cierreEscrituras,
            ),
            sources_vars,
          );
        }

        if (Array.isArray(app.vrs) && app.vrs.length > 0) {
          collectAppVarRejections(
            await mapConCierre(
              app.vrs,
              (v) => (protectAppVars ? ensureAppVarOnce(v) : upsertAppVar(v)),
              cierreEscrituras,
            ),
            app.vrs,
          );
        }

        await restoreBots(app.bots, app.idapp);

        // Restaurar los usuarios externos y sus api keys. Los clientes van
        // primero por la FK idclient de las api keys.
        const idclient_map = await restoreApiClients(app.clients);

        // idkey del backup -> idkey real. Se declara fuera del if para que las
        // interval tasks puedan consultarlo aunque el backup no traiga keys.
        let idkey_map = new Map();

        if (Array.isArray(app.keys) && app.keys.length > 0) {
          idkey_map = await restoreApiKeys(app.keys, app.idapp, idclient_map);
        }

        // Los tokens de API key se guardan ya firmados: si la clave de la app
        // acaba de rotar, hay que re-firmarlos o todas las keys existentes
        // dejarían de validar. Se hace después de restaurar `app.keys` para
        // cubrir también las que vengan del backup.
        if (jwt_resolution.rotated) {
          await resignAppApiKeys(app.idapp, app.jwt_key);
        }

        // idendpoint del backup -> idendpoint real luego del upsert.
        // Se declara aquí para que esté disponible al restaurar app.tasks
        // incluso si el backup no trae endpoints.
        let idendpoint_map = new Map();

        if (Array.isArray(app.endpoints) && app.endpoints.length > 0) {

          // H34: esto iba con `Promise.allSettled` sobre un `map`, o sea TODOS los
          // endpoints del backup a la vez. En un arranque real se observaron 77
          // operaciones simultaneas y 30 faltas 1205: cada `upsertEndpoint` abre su
          // propia transaccion y escribe en `ofapi_endpoint` y `ofapi_endpoint_bkp`,
          // y en MSSQL el `MERGE` del `upsert` sale con `WITH(HOLDLOCK)`, que es un
          // SERIALIZABLE disfrazado. Con 77 a la vez, el motor no bloquea: rompe el
          // deadlock, y el resultado eran 6 endpoints sin restaurar y 5 backups
          // perdidos, en silencio, con el arranque imprimiendo que todo iba bien.
          //
          // Acotar la concurrencia es lo que evita el 1205, no lo amortigua. La razon
          // de que sea 4 y no 1 es que el bucle tambien valida codigo de endpoints JS
          // y parsea backups de versiones antiguas, y eso no usa conexion pero tarda
          // mas que la sentencia: en serie se pierde ese solapamiento. Y que el limite
          // viva en `cierreEscrituras` y no aqui es lo que lo hace global: con las apps
          // en paralelo, un limite en este bucle es un limite por app.

          // Que idendpoint trae el backup. Lo necesita `resolverConflictoMcpNombre`
          // para distinguir un endpoint del seed que cambio de ruta (se borra, el
          // backup manda) de uno propio del operador que le copio el mcp.name (no se
          // borra, se le desactiva el MCP). Se construye una vez y se lee por
          // referencia en cada llamada.
          const idendpointDelBackup = new Set(
            app.endpoints
              .map((ep) => ep?.idendpoint)
              .filter((idendpoint) => typeof idendpoint === "string" && idendpoint.length > 0)
          );

          const promesa_endpoint = async (ep) => {
            // Capturar el idendpoint original ANTES del upsert: upsertEndpoint
            // reescribe ep.idendpoint in-place cuando encuentra un endpoint
            // existente con el mismo (idapp + environment + resource + method).
            const source_idendpoint = ep.idendpoint;

            if (!ep.idapp) {
              ep.idapp = app.idapp;
            }

            if (ep.handler == "JS" || ep.handler == "MONGODB") {
              // Este bloque es para compatibilidad con versiones antiguas del backup
              ep.code = replace_Old_FUNCTIONS_NAMES(ep.code);

              // Detecta y autocorrige llamadas a APIs de librerías desactualizadas
              // (ej. uFetch.GET -> uFetch.get). No bloquea el restore: lo que no se
              // puede autocorregir queda documentado en el reporte para revisión manual.
              try {
                const validation = await validateEndpointCode({
                  handler: ep.handler,
                  code: ep.code,
                  custom_data: ep.custom_data,
                  dryRun: false,
                });

                if (validation.applicable && validation.findings.length > 0) {
                  if (validation.autofixed) {
                    ep.code = validation.fixed_code;
                  }
                  migration_report[ep.idendpoint || ep.resource] = validation;
                }
              } catch (validationError) {
                console.error("Error validating endpoint code during restore:", validationError);
              }
            } else if (ep.handler == "SOAP") {
              try {
                // Este bloque permite subir un backup de un endpoint SOAP de una version anterior
                ep.custom_data = JSON.parse(ep.code);
              } catch (error) {
                // Deja como está porque se debe estar usando una variable de aplicación
                // Informativo: código SOAP antiguo que no es JSON válido (se usa variable de app)
                console.debug("[migration] SOAP endpoint code is not JSON (expected for app-var endpoints):", error.message);
              }
            }else if(ep.handler == "SQL" || ep.handler == "HANA"){
              try {
                // Este bloque permite subir un backup de un endpoint SQL de una version anterior
                let params = JSON.parse(ep.code);
                ep.code = params.query;
                ep.custom_data = params.config;
              } catch (error) {
                // Deja como está porque se debe estar usando una variable de aplicación
                // Informativo: código SQL antiguo que no es JSON válido (se usa variable de app)
                console.debug("[migration] SQL/HANA endpoint code is not JSON (expected for app-var endpoints):", error.message);
              }
            }else if(ep.handler == "TEXT"){
              try {
                // Este bloque permite subir un backup de un endpoint TEXT de una version anterior
                let params = JSON.parse(ep.code);
                ep.code = typeof params.payload === "string"
                  ? params.payload
                  : typeof params.content === "string"
                    ? params.content
                    : ep.code;
                ep.custom_data = {
                  ...(ep.custom_data && typeof ep.custom_data === "object" ? ep.custom_data : {}),
                  ...(typeof params.mimeType === "string" && params.mimeType.length > 0
                    ? { mimeType: params.mimeType }
                    : {}),
                  ...(typeof params.mime === "string" && params.mime.length > 0
                    ? { mimeType: params.mime }
                    : {}),
                };
              } catch (error) {
                // Deja como está porque puede tratarse del formato actual: code=texto, custom_data=config
                console.debug("[migration] TEXT endpoint code is not JSON (expected for current raw-text endpoints):", error.message);
              }
            }else if(ep.handler == "SQL_BULK_I"){
              try {
                // Este bloque permite subir un backup de un endpoint SQL de una version anterior
                let params = JSON.parse(ep.code);
                ep.code = params.table_name;
                ep.custom_data = params.config;
              } catch (error) {
                // Deja como está porque se debe estar usando una variable de aplicación
                console.log("Backup Endpoint SQL_BULK_I Error parsing code. Only by old version. Error:", error);
              }
            }

            // Antes de restaurar el endpoint, resolver los que compartan su mismo
            // nombre MCP en el mismo (idapp + environment). Esto permite que el
            // backup reemplace una ruta obsoleta sin violar la unicidad de nombres
            // MCP, y que un endpoint del operador que copio ese nombre conserve su
            // fila en vez de desaparecer.
            await resolverConflictoMcpNombre(app.idapp, ep.environment, ep, idendpointDelBackup);

            // Restaurar el endpoint. Si ya existe un endpoint con el mismo
            // (idapp + environment + resource + method), upsertEndpoint lo
            // reemplaza por completo con los datos del backup.
            let res = await upsertEndpoint(ep);

            return { res, source_idendpoint };
          };

          let result_endpoints = await mapConCierre(app.endpoints, promesa_endpoint, cierreEscrituras);

          // Los fallos se contaban y nada mas. `upsertEndpoint` registra el error en su
          // catch y devuelve `undefined`, asi que un endpoint que no se restaura no
          // lanza nada aqui: sin este recuento, un backup con seis endpoints caidos
          // devolvia exactamente la misma respuesta que uno completo, y el
          // `restoreAllAppsFromBackup` lo marcaba como `ok: true`.
          const endpoints_fallidos = result_endpoints.filter((r) => !r.ok);
          if (endpoints_fallidos.length > 0) {
            console.error(
              `Error restoring ${endpoints_fallidos.length} endpoint(s) of app ${app.idapp} ` +
                `(${result_endpoints.length - endpoints_fallidos.length}/${result_endpoints.length} restored):`,
              endpoints_fallidos.map((r) => r.error),
            );
          }

          for (const r of result_endpoints) {
            if (!r.ok || !r.valor?.res?.result) continue;
            const { res, source_idendpoint } = r.valor;
            if (source_idendpoint) {
              idendpoint_map.set(source_idendpoint, res.result.idendpoint);
            }
          }

          // Un endpoint caido deja su backup viejo intacto y, si el backup traia
          // interval tasks que apuntan a el, esas tareas tampoco se pueden restaurar
          // porque `idendpoint_map` no tiene su entrada. Se reporta con la misma forma
          // que `appvars_rejected`: un restore que no dice lo que no restauro es un
          // backup que parece bueno y no lo es, y el que lo pidio no tiene forma de
          // saberlo salvo que vaya a contarlo endpoint por endpoint.
          endpoints_rejected = result_endpoints.flatMap((r, indice) => {
            if (r.ok) return [];
            const ep = app.endpoints[indice];
            return [
              {
                idendpoint: ep?.idendpoint ?? null,
                resource: ep?.resource ?? null,
                method: ep?.method ?? null,
                error: r.error?.message || String(r.error),
              },
            ];
          });
        }

        // Restaurar las interval tasks del backup. Vienen al mismo nivel que
        // endpoints (app.tasks) y se procesan DESPUÉS de los endpoints por la
        // FK idendpoint. Las tareas que existan en BD pero no estén en el
        // backup NO se eliminan; solo se upsertean las que vienen en él.
        if (Array.isArray(app.tasks) && app.tasks.length > 0) {
          await restoreIntervalTasks(app.tasks, idendpoint_map, idkey_map, options);
        }
      }

      let new_backup = await getAppBackupById(app.idapp);
      return {
        ...new_backup,
        ...(Object.keys(migration_report).length > 0 ? { migration_report } : {}),
        // Se reporta para que quien restaure sepa que el backup quedó incompleto
        // en lugar de asumir que se restauró todo.
        ...(appvars_rejected.length > 0 ? { appvars_rejected } : {}),
        ...(endpoints_rejected.length > 0 ? { endpoints_rejected } : {}),
      };
    }
  } catch (error) {
    console.error("Error restoring backup app:", error);
    return error;
  }
};

export const defaultApps = async () => {
  let promises = default_apps.map(async (app) => {
    try {
      let r = await restoreAppFromBackup(app, { adopt_equivalent_tasks: true });
      return { app: app, result: r };
    } catch (error) {
      console.log("Error defaultApps:", error);
      return { app: app, error: error };
    }
  });

  return await Promise.all(promises);
};

export const getAppById = async (
  /** @type {import("sequelize").Identifier} */ idapp,
  raw = false
) => {
  try {
    const app = await Application.findByPk(idapp);

    return app;
  } catch (error) {
    console.error("Error retrieving app:", error);
    throw error;
  }
};

export async function getAppBackupById(idapp) {
  try {
    // with_clients: el backup incluye los usuarios externos con api key en la
    // app y esas api keys, al mismo nivel que endpoints.
    const data = await getApplicationTreeByFilters({
      idapp: idapp,
      with_clients: true,
    });
    return data;
  } catch (error) {
    console.error("Error al obtener Application:", error);
    throw new Error("No se pudo obtener la aplicación");
  }
}

/**
 * Genera un backup completo del servidor: todas las aplicaciones registradas
 * en una sola llamada. Cada entrada usa el mismo formato que
 * getAppBackupById (endpoints, variables, interval tasks, bots, clientes y
 * api keys), por lo que restoreAllAppsFromBackup puede consumirlo y cada app
 * también puede restaurarse individualmente con restoreAppFromBackup.
 *
 * Si el backup de una app falla no aborta todo: la app queda reportada en
 * `errors` y el resto viaja en `apps`.
 *
 * @returns {Promise<object>} { kind, generated_at, count, apps, errors? }
 */
export async function getAllAppsBackup() {
  try {
    const apps = await getAllApps(["idapp"]);

    const apps_backup = [];
    const errors = [];

    for (const { idapp } of apps) {
      try {
        apps_backup.push(await getAppBackupById(idapp));
      } catch (error) {
        console.error(
          `[getAllAppsBackup] Error getting backup for app ${idapp}:`,
          error
        );
        errors.push({ idapp, error: error?.message || String(error) });
      }
    }

    return {
      kind: "ofapi_full_backup",
      generated_at: new Date().toISOString(),
      count: apps_backup.length,
      apps: apps_backup,
      ...(errors.length > 0 ? { errors } : {}),
    };
  } catch (error) {
    console.error("Error getting full backup:", error);
    throw new Error("No se pudo obtener el backup completo del servidor");
  }
}

/**
 * Restaura un backup completo del servidor generado por getAllAppsBackup.
 *
 * Acepta el objeto completo ({ apps: [...] }) o directamente el array de
 * backups individuales. Cada app se restaura con restoreAppFromBackup, así
 * que aplica toda su semántica: upsert por clave natural, remapeo de ids,
 * telemetría de runtime descartada y registros ausentes NO eliminados.
 *
 * Las apps se procesan en forma secuencial para no competir por la base.
 * Un fallo en una app no detiene las demás: se reporta en el resultado.
 *
 * @param {object|Array} backup - { apps: [...] } o array de backups por app
 * @returns {Promise<object>} { count, restored, failed, results }
 */
export async function restoreAllAppsFromBackup(backup) {
  const apps = Array.isArray(backup)
    ? backup
    : Array.isArray(backup?.apps)
      ? backup.apps
      : null;

  if (!apps) {
    throw new Error(
      "Invalid full backup payload: expected an object with an 'apps' array or a plain array of app backups"
    );
  }

  const results = [];

  for (const app of apps) {
    const idapp = app?.idapp;

    try {
      if (!idapp) {
        throw new Error("Backup entry without idapp");
      }

      const restored = await restoreAppFromBackup(app);

      // restoreAppFromBackup devuelve el Error en lugar de lanzarlo y
      // devuelve undefined si la entrada no tiene idapp.
      if (restored instanceof Error) {
        throw restored;
      }
      if (!restored || !restored.idapp) {
        throw new Error("restoreAppFromBackup returned no result");
      }

      results.push({ idapp: restored.idapp, ok: true });
    } catch (error) {
      console.error(
        `[restoreAllAppsFromBackup] Error restoring app ${idapp}:`,
        error
      );
      results.push({
        idapp: idapp ?? null,
        ok: false,
        error: error?.message || String(error),
      });
    }
  }

  return {
    count: results.length,
    restored: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    results,
  };
}

function ValidateEndpoint(default_endpoints, system_endpoints) {
  let result = { valid: true, message: "All endpoints are correct.", differences: [] };

  for (let index = 0; index < default_endpoints.length; index++) {
    const element = default_endpoints[index];

    let dif = system_endpoints.find((item) => {
      return item.resource === element.resource
        && item.method === element.method
        && item.environment === element.environment;
    });

    if (!dif) {
      result.valid = false;
      result.differences.push({
        type: "missing",
        endpoint: element,
        message: `Endpoint ${element.resource} ${element.method} (${element.environment}) not found`,
      });
      continue;
    }

    let field_diff = [];

    if (
      JSON.stringify(element.json_schema) !== JSON.stringify(dif.json_schema)
    ) {
      field_diff.push("json_schema");
    }
    if (element.enabled !== dif.enabled) {
      field_diff.push("enabled");
    }
    if (element.idapp !== dif.idapp) {
      field_diff.push("idapp");
    }
    if (element.environment !== dif.environment) {
      field_diff.push("environment");
    }
    if (element.resource !== dif.resource) {
      field_diff.push("resource");
    }
    if (element.title !== dif.title) {
      field_diff.push("title");
    }
    if (element.description !== dif.description) {
      field_diff.push("description");
    }
    if (element.keywords !== dif.keywords) {
      field_diff.push("keywords");
    }
    if (element.method !== dif.method) {
      field_diff.push("method");
    }
    if (element.handler !== dif.handler) {
      field_diff.push("handler");
    }
    if (element.access !== dif.access) {
      field_diff.push("access");
    }
    if (JSON.stringify(element.ctrl) !== JSON.stringify(dif.ctrl)) {
      field_diff.push("ctrl");
    }
    if (JSON.stringify(element.cors) !== JSON.stringify(dif.cors)) {
      field_diff.push("cors");
    }
    if (JSON.stringify(element.mcp) !== JSON.stringify(dif.mcp)) {
      field_diff.push("mcp");
    }
    if (JSON.stringify(element.code) !== JSON.stringify(dif.code)) {
      field_diff.push("code");
    }
    if (element.cache_time !== dif.cache_time) {
      field_diff.push("cache_time");
    }

    if (field_diff.length > 0) {
      result.valid = false;
      result.differences.push({
        type: "modified",
        endpoint: element,
        fields: field_diff,
        message: `Endpoint ${element.resource} ${element.method} (${element.environment}) has modified fields: ${field_diff.join(", ")}`,
      });
    }
  }

  if (!result.valid && result.differences.length > 0) {
    result.message = result.differences.map((d) => d.message).join("; ");
  }

  return result;
}

const SYSTEM_APP_ID = "cfcd2084-95d5-65ef-66e7-dff9f98764da";

/**
 * Validación de existencia (solo presencia) de las AppVars del seed.
 * NUNCA compara contenido: las variables guardan configuración del dueño
 * del despliegue y su valor puede (y debe) diferir del seed.
 */
async function validateSystemAppVars(seed_vrs, db_vrs) {
  const result = { valid: true, differences: [] };
  if (!Array.isArray(seed_vrs) || seed_vrs.length === 0) return result;

  const existing = new Set(
    (db_vrs || []).map(
      (v) => `${String(v.environment).trim().toLowerCase()}::${v.name}`,
    ),
  );

  for (const sv of seed_vrs) {
    const key = `${String(sv.environment).trim().toLowerCase()}::${sv.name}`;
    if (!existing.has(key)) {
      result.valid = false;
      result.differences.push({
        type: "missing",
        name: sv.name,
        environment: sv.environment,
        message: `AppVar ${sv.name} (${sv.environment}) not found`,
      });
    }
  }
  return result;
}

/**
 * Validación de existencia de los bots sembrados por (name + environment).
 * No compara código ni token.
 */
function validateSystemBots(seed_bots, db_bots) {
  const result = { valid: true, differences: [] };
  if (!Array.isArray(seed_bots) || seed_bots.length === 0) return result;

  const names = (db_bots || []).map(
    (b) => `${String(b.environment).trim().toLowerCase()}::${b.name}`,
  );

  for (const sb of seed_bots) {
    const key = `${String(sb.environment).trim().toLowerCase()}::${sb.name}`;
    if (!names.includes(key)) {
      result.valid = false;
      result.differences.push({
        type: "missing",
        name: sb.name,
        environment: sb.environment,
        message: `Bot ${sb.name} (${sb.environment}) not found`,
      });
    }
  }
  return result;
}

/**
 * Validación de existencia de las interval tasks sembradas, por su `idtask`.
 *
 * El seed declara UUIDs fijos, así que la identidad es directa y estable entre
 * instancias. Antes se armaba una clave con `${idendpoint}::${note}` dentro de un
 * `Set`, lo que tenía dos fallos: dos tareas del seed comparten endpoint —"Admin
 * Alerts - events scan" y "Admin Alerts - system digest" van a `a1b2c3d4`—, así que
 * la clave dependía del texto de la nota; y dos tareas con la misma nota colapsaban
 * en una sola entrada del `Set`, con lo que el chequeo daba `valid` aunque faltara
 * una. `note` queda como etiqueta y solo aparece en el mensaje.
 */
function validateSystemTasks(seed_tasks, db_tasks) {
  const result = { valid: true, differences: [] };
  if (!Array.isArray(seed_tasks) || seed_tasks.length === 0) return result;

  const presentes = new Set((db_tasks || []).map((t) => t.idtask));

  for (const st of seed_tasks) {
    if (!presentes.has(st.idtask)) {
      result.valid = false;
      result.differences.push({
        type: "missing",
        idtask: st.idtask,
        idendpoint: st.idendpoint,
        note: st.note ?? "",
        message: `Interval task ${st.idtask} for endpoint ${st.idendpoint} (${st.note || "no note"}) not found`,
      });
    }
  }
  return result;
}

async function buildSystemCheckReport() {
  const data = await getApplicationTreeByFilters({ idapp: SYSTEM_APP_ID });

  const diff = {
    endpoints: ValidateEndpoint(
      system_app.endpoints,
      data?.endpoints || [],
    ),
    appvars: await validateSystemAppVars(system_app.vrs, data?.vrs || []),
    bots: validateSystemBots(system_app.bots, data?.bots || []),
    tasks: validateSystemTasks(system_app.tasks, data?.tasks || []),
  };

  const differences = Object.values(diff).flatMap(
    (section) => (Array.isArray(section.differences) ? section.differences : []),
  );

  const valid = Object.values(diff).every((section) => section.valid !== false);

  return {
    valid,
    message: differences.length
      ? differences.map((d) => d.message).join("; ")
      : "All system resources are correct.",
    differences,
    diff,
  };
}

export async function checkSystemApp(restore = false, endpoint_class = null) {
  try {
    let result = await buildSystemCheckReport();

    // Si se solicita sincronizar, restaurar lo que falte y volver a verificar.
    if (restore && !result.valid) {
      const restored = await restoreAppFromBackup(system_app, {
        adopt_equivalent_tasks: true,
      });

      // Invalidar caché en memoria para que el servidor sirva lo restaurado
      if (endpoint_class?.deleteEndpointsByIdApp) {
        endpoint_class.deleteEndpointsByIdApp(SYSTEM_APP_ID);
      }

      result = await buildSystemCheckReport();
      result.restored = true;
      if (restored instanceof Error) {
        result.restore_error = String(restored.message || restored);
      }
    }

    return result;
  } catch (error) {
    console.error("Error al verificar los datos del sistema:", error);
    throw new Error("The system endpoints could not be verified");
  }
}

export function parseAppVar(appvar) {
  let v;

  try {
    switch (appvar.type) {
      case "number":
        v =
          typeof appvar.value === "number"
            ? appvar.value
            : parseFloat(appvar.value);
        break;

      case "json":
        v =
          typeof appvar.value === "object"
            ? appvar.value
            : JSON.parse(appvar.value);
        break;
      case "object":
        v =
          typeof appvar.value === "object"
            ? appvar.value
            : JSON.parse(appvar.value);
        break;
      case "js":
        v =
          typeof appvar.value === "object"
            ? appvar.value
            : JSON.parse(appvar.value);
        break;
      case "boolean":
        // Un `boolean` se entrega como boolean DE VERDAD, nunca como la cadena que
        // hay en la columna. El seed de `system` siembra estos flags con el string
        // "true", y `ensureAppVarOnce` no sobrescribe una fila ya existente, asi que
        // en cualquier instalacion real la columna suele contener texto. Sin esta
        // rama el runtime recibia "false" —una cadena que en JavaScript es truthy—
        // y un flag apagado se leia como encendido. Ver src/lib/db/appvarType.js.
        v = parseAppVarBoolean(appvar.value);
        break;
      default:
        // `string`, `none` y cualquier tipo desconocido (html, sql, xml...).
        // El valor ya viene deserializado por el modelo, así que se devuelve tal
        // cual. Antes era `JSON.stringify(appvar.value)`, que devolvia la cadena
        // CON comillas: un `$_VAR_X` de tipo string con valor `caracol` llegaba al
        // runtime como `"caracol"`. Como el backup de la app serializa el árbol ya
        // parseado y el restore lo escribe de vuelta en la columna `json`, cada
        // ciclo backup+restore añadia un par de comillas mas al valor.
        v = appvar.value;
        break;
    }
  } catch (error) {
    v = appvar.value;
  }
  return v;
}

/**
 * Obtiene la información completa de las Application con sus AppVars y Endpoints,
 * filtrando por app, method, environment y resource (opcionales).
 *
 * @param {object} filters
 * @param {string=} filters.app
 * @param {string=} filters.method
 * @param {string=} filters.environment
 * @param {string=} filters.resource
 * @returns {Promise<object|null>}
 */
export async function getApplicationsTreeByFilters(filters = {}) {
  const { idapp, app, enabled, endpoint } = filters;
  try {
    const appWhere = {};
    const endpointWhere = {};

    if (idapp) {
      appWhere.idapp = idapp;
    }

    if (enabled !== null && enabled !== undefined) {
      appWhere.enabled = enabled;
    }

    if (app) {
      appWhere.app = app.toLowerCase();
    }

    if (endpoint?.idendpoint) {
      endpointWhere.idendpoint = endpoint.idendpoint;
    }

    if (endpoint?.method) {
      endpointWhere.method = endpoint.method.toUpperCase();
    }

    if (endpoint?.handler) {
      endpointWhere.handler = endpoint.handler.toUpperCase();
    }

    if (endpoint?.environment) {
      endpointWhere.environment = endpoint.environment;
    }

    if (endpoint?.resource) {
      endpointWhere.resource = endpoint.resource;
    }

    if (endpoint?.enabled !== null && endpoint?.enabled !== undefined) {
      endpointWhere.enabled = endpoint.enabled;
    }

    const data = await Application.findAll({
      where: appWhere,
      include: [
        {
          model: AppVars,
          as: "vrs",
          required: false,
        },
        {
          model: Endpoint,
          as: "endpoints",
          required: Object.keys(endpointWhere).length > 0,
          where:
            Object.keys(endpointWhere).length > 0 ? endpointWhere : undefined,
        },
      ],
    });

    if (!data) return [];

    const appData = data.map((item) => {
      const appItem = item.toJSON();
      appItem.vrs = appItem.vrs.map((v) => {
        v.value = parseAppVar(v);
        return v;
      });
      return appItem;
    });

    return appData;
  } catch (error) {
    console.error("Error en getApplicationsTreeByFilters:", error);
    throw error;
  }
}

/**
 * Obtiene el árbol completo de una aplicación: datos de la app, variables,
 * bots, endpoints, interval tasks y (opcionalmente) los usuarios externos
 * con sus api keys. Todas las colecciones se devuelven al mismo nivel.
 * Usado por getAppBackupById para generar el backup exportable de una app.
 *
 * @param {object} filters
 * @param {boolean} [filters.with_clients] - Incluye `clients` (ApiClient) y
 *   `keys` (ApiKey) en el resultado. Solo para el backup: estas colecciones
 *   contienen credenciales (password hasheada y token), por lo que NO deben
 *   viajar en el árbol que consume el runtime.
 */
export async function getApplicationTreeByFilters(filters = {}) {
  const { idapp, app, enabled, endpoint, with_clients = false } = filters;
  try {
    const appWhere = {};
    const endpointWhere = {};

    if (idapp) {
      appWhere.idapp = idapp;
    }

    if (enabled !== null && enabled !== undefined) {
      appWhere.enabled = enabled;
    }

    if (app) {
      appWhere.app = app.toLowerCase();
    }

    if (endpoint?.idendpoint) {
      endpointWhere.idendpoint = endpoint.idendpoint;
    }

    if (endpoint?.method) {
      endpointWhere.method = endpoint.method.toUpperCase();
    }

    if (endpoint?.handler) {
      endpointWhere.handler = endpoint.handler.toUpperCase();
    }

    if (endpoint?.environment) {
      endpointWhere.environment = endpoint.environment;
    }

    if (endpoint?.resource) {
      endpointWhere.resource = endpoint.resource;
    }

    if (endpoint?.enabled !== null && endpoint?.enabled !== undefined) {
      endpointWhere.enabled = endpoint.enabled;
    }

    const include = [
      {
        model: AppVars,
        as: "vrs",
        required: false,
      },
      {
        model: Bot,
        as: "bots",
        required: false,
      },
      {
        model: Endpoint,
        as: "endpoints",
        required: Object.keys(endpointWhere).length > 0,
        where:
          Object.keys(endpointWhere).length > 0 ? endpointWhere : undefined,
        include: [
          {
            model: IntervalTask,
            as: "tasks",
            required: false,
          }
        ],
      },
    ];

    if (with_clients) {
      // Las api keys de la app traen anidado su usuario externo (ApiClient);
      // ambos se aplanan más abajo a keys / clients.
      include.push({
        model: ApiKey,
        as: "keys",
        required: false,
        include: [
          {
            model: ApiClient,
            as: "client",
            required: false,
          },
        ],
      });
    }

    const data = await Application.findOne({
      where: appWhere,
      include,
    });

    if (!data) return {};

    const appData = data.toJSON();

    // Las interval tasks se exponen al mismo nivel que endpoints (app.tasks),
    // no anidadas dentro de cada endpoint.
    const flat_tasks = [];
    appData.endpoints = (appData.endpoints || []).map((ep) => {
      const { tasks, ...endpoint } = ep;
      if (Array.isArray(tasks) && tasks.length > 0) {
        flat_tasks.push(...tasks);
      }
      return endpoint;
    });
    appData.tasks = flat_tasks;

    if (with_clients) {
      // Los usuarios externos se exponen al mismo nivel que keys (app.clients),
      // deduplicados: un mismo cliente puede tener varias api keys en la app.
      const clients = new Map();
      appData.keys = (appData.keys || []).map((k) => {
        const { client, ...key } = k;
        if (client && !clients.has(client.idclient)) {
          clients.set(client.idclient, client);
        }
        return key;
      });
      appData.clients = [...clients.values()];
    }

    appData.vrs = (appData.vrs || []).map((item) => {
      item.value = parseAppVar(item);
      return item;
    });

    return appData;
  } catch (error) {
    console.error("Error en getApplicationTreeByFilters:", error);
    throw error;
  }
}

export async function getApplicationEndpointByRoute(filters = {}) {
  const {
    idapp,
    app,
    enabled = true,
    endpoint = {},
  } = filters;

  try {
    const appWhere = {};
    const endpointWhere = {};

    if (idapp) {
      appWhere.idapp = idapp;
    }

    if (app) {
      appWhere.app = app.toLowerCase();
    }

    if (enabled !== null && enabled !== undefined) {
      appWhere.enabled = enabled;
    }

    if (endpoint.idendpoint) {
      endpointWhere.idendpoint = endpoint.idendpoint;
    }

    if (endpoint.method) {
      endpointWhere.method = endpoint.method.toUpperCase();
    }

    if (endpoint.environment) {
      endpointWhere.environment = endpoint.environment.toLowerCase();
    }

    if (endpoint.resource) {
      endpointWhere.resource = endpoint.resource.toLowerCase();
    }

    if (endpoint.handler) {
      endpointWhere.handler = endpoint.handler.toUpperCase();
    }

    if (endpoint.enabled !== null && endpoint.enabled !== undefined) {
      endpointWhere.enabled = endpoint.enabled;
    } else {
      endpointWhere.enabled = true;
    }

    const data = await Application.findOne({
      where: appWhere,
      include: [
        {
          model: AppVars,
          as: "vrs",
          required: false,
        },
        {
          model: Endpoint,
          as: "endpoints",
          required: true,
          where: endpointWhere,
          limit: 1,
        },
      ],
    });

    if (!data) return {};

    const appData = data.toJSON();
    appData.vrs = (appData.vrs || []).map((item) => {
      item.value = parseAppVar(item);
      return item;
    });

    if (Array.isArray(appData.endpoints) && appData.endpoints.length > 1) {
      appData.endpoints = [appData.endpoints[0]];
    }

    return appData;
  } catch (error) {
    console.error("Error en getApplicationEndpointByRoute:", error);
    throw error;
  }
}


