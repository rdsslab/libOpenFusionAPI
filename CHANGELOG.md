# Changelog

Changes in OpenFusion API behavior between versions.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
versioning is [SemVer](https://semver.org/).

Each change is targeted to the audience that can act on it:

| Audience | What matters here |
|---|---|
| **Client calling an endpoint** | Only `Breaking`. |
| **Endpoint author** (human or agent) | `Added` and `Changed`: new capabilities and restrictions. Details in the handler's `AI_SKILL.md` and its `manifest.json`. |
| **Operator** | Environment variables, logs, and schema migrations. Details in `README.md` and `env.example`. |

For questions about older versions or historical migrations of the project structure,
see [MIGRATION.md](./MIGRATION.md).

---

## [16.12.0] - 2026-12-24

### Added

- **Bots – `ofapi.botParams` en el sandbox del bot (issue #43)**: helper asíncrono `get()` / `update(patch)` para que el código del bot persista su propia parametrización **no sensible** sin JWT ni reenviar `code`/`token`. Nace acotado al `idbot` del worker que lo invoca (`worker.js` inyecta `openfusionapi.bot = { idbot }` en la request del sandbox): un bot no puede leer ni modificar los params de otro. `update(patch)` hace merge superficial sobre los params persistidos, aplica la política (`src/lib/server/bot-manager/botParamsPolicy.js`: claves sensibles rechazadas —coincidencia exacta con `SENSITIVE_KEYS` + sufijos `_TOKEN`/`_KEY`/`_SECRET`/`_PASSWORD`, en cualquier nivel—, valores JSON seguros, tope de 64 KB) y es **idempotente**: si el resultado es idéntico a lo persistido no escribe (evita reinicios en bucle, porque un cambio de params cambia el hash de configuración). Cada escritura real queda auditada con actor `bot`. La clave solo existe en workers de bot; en el sandbox de endpoints HTTP no aparece.
- **Bots – parche de params en `upsert_bot` (issue #43)**: `POST /api/system/bots/prd` acepta ahora exactamente `{ idbot, params }` (nada más) y actualiza **solo** los params, sin exigir `idapp`/`token`/`code`/`name`. Idempotente (`changed: false` y sin escritura si el resultado no cambia), versiona el snapshot completo en `ofapi_bot_bkp`, audita `before`/`after` y resetea el backoff del bot (`params_changed`). El modo completo no cambia su contrato. Capa de BD nueva: `getBotParams` / `updateBotParams` en `src/lib/db/bot.js` (la escritura pasa por el setter del modelo, el camino probado por `upsertBot` en todos los dialectos).
- **Bots – `params` dentro de `$_APP_VARS_`**: el objeto agrupado expone ahora AppVars + params (misma precedencia: params ganan), para que el bot lea toda su configuración por un único camino (parte opcional del issue #43).

### Changed

- **Bots – `params` como entrada EXPLÍCITA del hash de configuración (issue #43)**: `buildBotConfigHash` y `BotManager.startBot` reciben `params` aparte. El comportamiento "cambiar params reinicia el worker" ya existía (`BotLifecycleTask` los fusiona en `app_env_vars` antes de hashear —el issue #43 partía de la lectura de un comentario anticuado en `manager.js`), pero el contrato era implícito; ahora no depende de que el merge siga existiendo y está fijado por tests.
- **Bots – serialización determinista en profundidad**: `canonicalize` ordena recursivamente las claves de todos los objetos antes de hashear. Antes solo se ordenaban el primer nivel y `$_APP_VARS_`, así que reordenar claves anidadas (p. ej. dentro de un objeto que el bot persiste en `params`) cambiaba el hash y producía **reinicios espurios**. Las variables de estado/cursor (`*_CURSOR`/`*_CURSORS`) siguen excluidas, ahora también de `params`.
- **Bots – motivo del evento `bot_restarting`**: `"code_changed"` → `"config_changed"` (el reinicio lo provoca cualquier cambio de configuración: token, code, AppVars o params). El nombre del evento no cambia.
- **MCP – `upsert_bot`**: la descripción documenta los dos modos de payload (completo y parche `{idbot, params}`); el esquema de entrada ya no declara `required` de nivel raíz (el conversor JSON-Schema→Zod descarta los combinadores raíz cuando la base es un objeto; `fnUpsertBot` sigue exigiendo los campos del modo completo server-side con un 400 explícito). El seed se reaplica en el arranque (`defaultApps`).

### Docs

- `src/docs/bots/README.md`: nueva sección **Bot params** (política, las dos vías de escritura, reinicio por cambio) y bala "Restart on change" actualizada.
- `src/docs/bots/AI_SKILL.md`: modelo de datos, sandbox (`$_APP_VARS_` con params), política y vías de escritura de params, workflow CRUD y versionado.
- `src/docs/bots/providers/telegram/README.md`, `AI_SKILL.md` y `examples.md` (nueva sección "Persisting bot params") y `manifest.json`: superficie del sandbox actualizada.
- `functionVars.js`: metadato de `ofapi` ampliado con `botParams`; `src/docs/handlers/JS/libraries/ofapi.md` regenerado con `npm run docs:js-api`.
- Tests: nuevo `dev/test/bot_params_policy_test.js` (20 casos, módulo puro) y `dev/test/bot_config_hash_test.js` ampliado a 17 casos (params explícitos, canonización profunda, exclusión de cursores, forma de merge del lifecycle).

---

## [16.11.0] - 2026-12-22

### Changed

- **JS Handler – `@rdsslab/agentkit` 1.23.1 (`0140498`) → 1.26.1 (`77431aa`)**: actualización de dependencia aditiva. La superficie del sandbox **no cambia** (no se añaden variables nuevas en `functionVars`; `agentKit` ya expone el core por namespace y los wrappers batteries/runtime pasan las opciones nuevas). Endpoints existentes no requieren cambios.
- **1.24.0 (issue #31, formularios estructurados)**: `createAgent({ askUserForm: true })` habilita el menú v2 de `ask_user` (campos tipados/opciones con ids estables). `send({ answers, replyToMessageId })` reanuda el formulario; respuestas inválidas se re-emiten hasta `limits.formRetries` (default 2) con `FORM_FIELD_INVALID` sin contaminar historial (`FORM_RAW_ANSWER` para texto crudo).
- **1.25.0 (D-17, multi-agente)**: `agentKit.createOrchestrator({ provider, workers })` y `agentKit.createDelegateTool(...)` (exports del core, disponibles en el namespace) habilitan delegación maestro-trabajadores (`delegate_*`, eventos `delegate.started`/`delegate.finished`, `AbortSignal` propagado). Los workers del orquestador son stateless y profundidad 1 (sin delegación ni `ask_user`).
- **1.26.0 (issues #33-#35)**: `createAgent({ currentDate: true|false|string })` inyecta la fecha UTC actual por defecto (opt-out `false`); `limits.bareUrlAnswer: "off"|"warn"|"reject"` señala respuestas que son solo una URL cuando hay fuentes (`BARE_URL_ANSWER`); `limits.contextOverflowRetries` (default 0) compacta y reintenta ante `PROVIDER_CONTEXT_OVERFLOW`.
- **1.26.1 (fix #36)**: `send({ tools })` ya no excluye en silencio `ask_user` del menú del turno cuando `clarification` está habilitada; opt-out real con `clarification: false`.

### Docs

- `functionVars.js`: notas/`agentGuidance` del namespace `agentKit` actualizadas a 1.24.0-1.26.1 (formularios, orquestación, `currentDate`, `bareUrlAnswer`, `contextOverflowRetries`, fix de subset `ask_user`).
- `src/docs/dependencies/agentkit.md`: versión verificada 1.26.1 (`77431aa`), contrato 1.24.0-1.26.1, guía y tabla de compatibilidad ampliadas.
- `src/docs/handlers/JS/AI_SKILL.md` y `src/docs/handlers/JS/README.md` sincronizados con formularios/orquestación/seguridad 1.24.0-1.26.1.
- `AGENTS.md` actualizado a 16.11.0 / AgentKit 1.26.1.

---

## [16.10.0] - 2026-12-18

### Changed

- **JS Handler – `@rdsslab/agentkit` 1.19.0 (`8c4c90b`) → 1.23.1 (`0140498`)**: actualización de dependencia aditiva. La superficie del sandbox **no cambia** (`Object.keys(agentKit)` intacto, mismas variables/fábricas expuestas, ningún import estático nuevo), así que no hay cambios rupturistas para endpoints existentes. Lo nuevo se usa mediante opciones ya documentadas en `session.send()`/`runtime.send()`, `limits` y métodos de runtime/sesión.
- **1.20.0 (issues #24-#26)**: la pasada de clasificación del router envía `think:false` a Ollama y avisa `INTENT_CLASSIFY_EMPTY` si vuelve vacía; `send({ requireTools: [...] })` fuerza **varias tools en secuencia** (`REQUIRE_TOOL_UNMET.details { tools, unmet }`, `statusDetail.forcedBy`, keywords de `intents` recogen todas las intenciones); `limits.maxToolExecutionsPerTurn` (default `null`) acota las ejecuciones **acumuladas entre reintentos**, con warning `TOOL_BUDGET_EXHAUSTED`, `statusReason: "tool_budget"` y `envelope.toolExecutions` acumulado entre intentos.
- **1.21.0 / 1.22.0 (issues #27-#29)**: `send({ attachmentIsolation: true|"strict" })` (default off) impide que el modelo describa adjuntos de otros turnos; `"strict"` además retira del contexto la respuesta que los describió. `limits.repeatInAnswer: "off"|"warn"|"reject"` detecta bucles **dentro de la respuesta final** (`REPEAT_IN_ANSWER`, `rejectReason: "repeat_in_answer"`).
- **1.23.0 (issue #30)**: hilos nativos. `send({ threadId })` mantiene una base compartida + overlay por hilo (los crudos de otros hilos nunca entran en la ventana); `session.threadClose(threadId)` / `runtime.threadClose(scopeId, threadId)` pliegan el hilo, liberan sus crudos y emiten `thread.closed`. `exportState`/`importState` conservan los hilos; los estados planos antiguos siguen siendo válidos.
- **1.23.1 (ronda de auditoría)**: ids de `envelope.sources` secuenciales y únicos; resultados de lote con ids repetidos guardados por posición; ids `tool_call`/assistant balanceados; `web_search` ya no lanza `RangeError` con entidades HTML fuera de rango; la caché de `fetch_page` incluye el `prompt`; `markMessage` funciona dentro de hilos. **Cambios visibles para el host**: los strings que ve el modelo y `noResponse.reason` están en inglés, la validación de adjuntos corre antes de consumir cuota/cerrar preguntas y `parseSessionState` valida `summary`/`pendingQuestion` (`STATE_INVALID`).

### Docs

- `functionVars.js`: metadatos del namespace `agentKit` ampliados a 1.15.0-1.23.1 (se documentan 1.15-1.17, antes ausentes), guía de uso para hilos, forzado secuencial, budget y aislamiento de adjuntos, e indentación corregida en las notas.
- `src/docs/dependencies/agentkit.md`: versión verificada 1.23.1 (`0140498`), contrato de 1.15-1.23.1, guía para hosts y tabla de compatibilidad ampliadas; `src/docs/handlers/JS/AI_SKILL.md` y `src/docs/handlers/JS/README.md` sincronizados; páginas de librería regeneradas con `npm run docs:js-api`; `AGENTS.md` actualizado.
- `dev/test/agentkit_batteries_functionvars_test.js`: cubre que el sandbox acepta `limits.maxToolExecutionsPerTurn`/`repeatInAnswer`, valida `requireTools`/`attachmentIsolation`, expone `runtime.threadClose` y propaga `REQUIRE_TOOL_UNMET.details.tools`.

---

## [16.5.0] - 2026-12-15

### Changed

- **JS Handler – `@rdsslab/agentkit` 1.7.4 (`d625ee7`) → 1.8.0 (`eb9eb32`)**: actualización aditiva (envelope v2 sin bump de versión); la superficie del sandbox no cambia (`Object.keys(agentKit)` intacto, mismas variables/fábricas expuestas). **Nuevos campos del envelope**: `statusReason`/`statusDetail` (`timeout|tool_limit|empty|cancelled|provider_error|context_overflow|rejected`), `rejected`/`rejectReason` (`confirm_false|confirm_threw`), `sources` (índice estable de fuentes del turno con `url`/`title`/`snippet` y `sourceIds` en bloques json). **Nuevos límites/opciones**: `limits.attachmentOverflow: "reject"` lanza `ATTACHMENTS_OVERFLOW` antes del provider (default `"truncate"`); `limits.garbledText: "warn"` añade `RESPONSE_GARBLED` (default `"off"`). **Defaults**: `limits.finalAnswerWithoutTools` → `true` (K9; una llamada final sin tools al agotar rondas; `false` restaura D-08); `EMPTY_RESPONSE` expone `statusReason: "empty"` + `statusDetail`. **Nuevos códigos**: error `ATTACHMENTS_OVERFLOW` (input, no recuperable), warning `RESPONSE_GARBLED`. **Exportado** `STATUS_REASON` en el namespace. **Helpers**: `session.limits` getter y `runtime.limits()` method (copia de límites efectivos para preflight). **Pruebas**: 8 nuevas en `tests/issue5.test.js` (K1-K9).

### Docs

- `AGENTS.md`, `src/docs/dependencies/agentkit.md`, `src/docs/handlers/JS/AI_SKILL.md` y `src/docs/handlers/JS/README.md` actualizados a 1.8.0 (`eb9eb32`) y documentan nuevos campos de envelope, límites y opciones.

---

## [Unreleased]

---

## [16.5.1] - 2026-12-16

### Changed

- **JS Handler – `@rdsslab/agentkit` 1.8.0 → 1.10.0 (`236532f`)**: actualización aditiva (incluye fixes 1.8.1-1.8.6 y features 1.9.0/1.10.0); la superficie del sandbox no cambia (`Object.keys(agentKit)` intacto, mismas variables/fábricas expuestas). **Nuevas opciones en `send()`**: `timeoutMs` (override por turno), `searchIntent: "off|force|ask"` + `searchIntentTool` (detección heurística de intención de búsqueda, no pisa `requireTool`), `tools: string[]` (subset por turno via `registry.subset()`). **Nuevos campos del envelope**: `language` (`es|en|other|null`, best-effort), `sources[].text` (texto extraído acotado 4k), `fetch_page` devuelve `title`/`description` (HTML/OG/meta). **Nuevo límite**: `toolSimulationRetries` (default 1, 0-5) para reintentos de `TOOL_SIMULATED_IN_TEXT` (warning incluye `attempts`/`tools`/`retried`/`stillSimulated`/`committed`). **Exportado** `ENVELOPE_LANGUAGES` en el namespace. **Fixes 1.8.1-1.8.6**: tool simulation detection, empty turn cleanup, cancel/error/rejection hanging markers, `REQUIRE_TOOL_UNMET` statusReason, garbled text multilingual, non-imitative no-response marker.

### Docs

- `AGENTS.md`, `src/docs/dependencies/agentkit.md`, `src/docs/handlers/JS/AI_SKILL.md`, `src/docs/handlers/JS/README.md` actualizados a 1.10.0 (`236532f`) y documentan nuevos controles por turno, señales de envelope y límites.

---

## [16.4.3] - 2026-12-13

### Changed

- **JS Handler – `@rdsslab/agentkit` 1.7.0 → 1.7.0 (`a63a1ca`)**: correcciones del mismo release, aditivas; no hay variables ni firmas nuevas en el sandbox (`Object.keys(agentKit)` intacto).
- **`web_search` con URLs citables (1.7.0, `a63a1ca`)**: el tool por defecto desenvuelve los redirects de Bing (`https://www.bing.com/ck/a?...&u=a1<base64url>` y `u=<percent-encoded>`) al destino real y descarta los wrappers sin destino válido. Esos wrappers responden 200 con una página de redirección JavaScript y sin contenido, así que citarlos no servía y `fetch_page` no extraía nada (el modelo repetía la búsqueda hasta agotar rondas). `autoWebSearch` ahora cae a DuckDuckGo cuando Bing no deja filas utilizables, no solo cuando devuelve cero resultados.
- **`EMPTY_RESPONSE` con texto en blanco (1.7.0, `a63a1ca`)**: el texto final se evalúa con `trim()`; un turno con solo espacios (`"\n"`, `" "`) ya no añade un bloque de texto invisible y sí emite el warning.

### Docs

- `src/docs/dependencies/agentkit.md`, `src/docs/handlers/JS/AI_SKILL.md`, `src/docs/handlers/JS/README.md`, metadatos de `functionVars.js` y `AGENTS.md` documentan las correcciones de `a63a1ca`; páginas de librerías regeneradas.

---

## [16.4.2] - 2026-12-13

### Changed

- **JS Handler – `@rdsslab/agentkit` 1.6.1 → 1.7.0 (`14eaa8f`)**: actualización aditiva y *opt-in*; la superficie del sandbox no cambia (mismas variables y firmas, `Object.keys(agentKit)` intacto). Las capacidades nuevas se usan a través de los objetos `runtime`/`session` y de opciones ya documentadas.
- **Forzar una tool en el turno (1.7.0)**: `session.send()`/`runtime.send()` aceptan `requireTool` (nombre de una tool registrada) y `requireToolRounds` (default 1). Durante esas rondas el menú de tools se filtra a esa única tool; si el modelo no la llama se inyecta un aviso de sistema y se reintenta una vez, y un turno que sigue sin llamarla termina con el warning `REQUIRE_TOOL_UNMET`. Un nombre no registrado o unas rondas inválidas fallan con `INPUT_INVALID` antes de gastar el turno (Ollama no soporta `tool_choice`: lo impone el kit).
- **Respuesta final sin tools (1.7.0)**: `limits.finalAnswerWithoutTools: true` (`false` por defecto) hace **una** llamada final con `tools: []` al agotarse `maxToolRounds`, para que el modelo redacte con lo obtenido; el turno sigue marcado `TOOL_LIMIT_ROUNDS` y un fallo mantiene el comportamiento previo.
- **Fingerprint sin nombres de tools (1.7.0)**: `createRuntime({ fingerprint: { includeTools: false } })` deja los nombres de tools fuera del `policyFingerprint`, así recortar/ampliar el juego no dispara `SESSION_RESET` (default `true`; el modo forma parte del estado persistido y activarlo a mitad de scope resetea una vez).
- **Adjuntos descartados (1.7.0)**: `ATTACHMENTS_TRUNCATED.details` añade `reason` (`maxAttachmentsPerMessage` | `maxAttachmentBytesPerMessage`) y `droppedNames` (máx. 10), para recortar y reintentar sin adivinar qué cayó.

### Docs

- `src/docs/dependencies/agentkit.md`, `src/docs/handlers/JS/AI_SKILL.md`, `src/docs/handlers/JS/README.md`, metadatos de `functionVars.js` y `AGENTS.md` sincronizados con 1.7.0; páginas de librerías regeneradas.
- `dev/test/agentkit_batteries_functionvars_test.js` cubre que las opciones de 1.7.0 llegan al runtime del sandbox (`requireTool` inválido → `INPUT_INVALID`, `finalAnswerWithoutTools` y `fingerprint.includeTools` aceptados).

---

## [16.4.1] - 2026-12-12

### Changed

- **JS Handler – `@rdsslab/agentkit` 1.5.0 → 1.6.1 (`0564eec`)**: actualización de dependencia sin cambios en la superficie del sandbox. Las variables expuestas y sus firmas son las mismas que en 16.4.0; `Object.keys(agentKit)` no cambia. Lo nuevo vive en las instancias del provider Ollama y en el estado de la sesión.
- **Diagnóstico de contexto de Ollama (1.6.0)**: un 400 de contexto ya no llega como `PROVIDER_PROTOCOL` genérico, sino como `PROVIDER_CONTEXT_OVERFLOW` (recuperable) con `details: { httpStatus, requestedTokens, servedTokens }`; todos los errores HTTP del provider llevan `details.httpStatus`. `provider.loadedContext()` devuelve lo que la instancia **realmente cargada** sirve (`/api/ps`, *best-effort*, nunca lanza) y `provider.ensureContext(numCtx)` descarga el modelo (`keep_alive: 0`) para que la siguiente llamada recargue con ese `num_ctx`. `createOllamaProvider({ contextMismatch: "reload" })` (opt-in; por defecto `"error"`) añade una descarga + un reintento, y un segundo fallo informa `details.reloaded: true`.
- **Parámetros de modelo de Ollama (1.6.1)**: `createOllamaProvider({ options })` enviaba `num_ctx`, `num_predict`, `repeat_penalty`, etc. en la raíz del body, donde `/api/chat` no los lee: Ollama los ignoraba en silencio y servía su contexto por defecto (~2 050 tokens observados frente a los 17 012 configurados), anulando también la autocura de 1.6.0. Ahora van anidados en `body.options`; `keep_alive`, `format` y `think` siguen en la raíz, y un `options` ya anidado se sigue aceptando (se fusiona; las claves planas documentadas ganan). `provider.options` (usado por el núcleo para el presupuesto de contexto) no cambia.
- **`limits.retainAttachmentBytes` (1.6.1)**: el flag ya es real. Con `true`, el estado persistido conserva los bytes de los adjuntos como `bytesBase64` (junto a `mimeType`/`sha256`); por defecto (`false`) siguen sin salir del proceso. Antes llenaba memoria pero el estado los descartaba siempre.
- **Empaquetado (1.6.0)**: `compose/batteries-runtime.js` es el entry point único del dominio «baterías» y re-exporta también `createBatteriesAgent`/`createBatteriesTools`. El sandbox mantiene sus imports actuales (`tools/batteries.js` para agent/tools), así que no hay cambio de ruta ni riesgo de import estático roto.

### Docs

- `src/docs/dependencies/agentkit.md`, `src/docs/handlers/JS/AI_SKILL.md`, `src/docs/handlers/JS/README.md`, metadatos de `functionVars.js` y `AGENTS.md` sincronizados con 1.6.1; páginas de librerías regeneradas con `npm run docs:js-api`.

---

## [16.4.0] - 2026-12-12

### Added

- **JS Handler – timeouts automáticos completos en el sandbox (`createBatteriesRuntimeAsync`, `autoLimitsFromProvider`)**: `functionVars` expone los dos helpers que `compose/batteries-runtime.js` de `@rdsslab/agentkit` 1.5.0 exporta y que el namespace del sandbox no incluía (solo llegaban `createBatteriesRuntime`/`createBatteriesTools`/`createBatteriesAgent`). `autoLimitsFromProvider(provider)` deriva **síncronamente** los límites de lo que el provider ya sabe en memoria (`modelInfo()`/`capabilities()` + `detectHostHints()`): sin detección previa devuelve el perfil conservador safe-default (360 s en esta clase de host), con un 4B/32k devuelve 600 s. `createBatteriesRuntimeAsync(options)` es el auto **completo**: refresca primero las capacidades reales de Ollama (tamaño del modelo y ventana de contexto, *best-effort*, nunca lanza) y **después** resuelve `limits: "auto"`, devolviendo una promesa del runtime.
- **Contrato honesto sobre `limits: "auto"`**: se documenta que en `createBatteriesAgent`/`createBatteriesRuntime` se resuelve **en el constructor** y por tanto no ve la detección que el núcleo hace de forma perezosa en el primer turno de la sesión (medido: provider recién construido → `timeoutMs: 360000`; provider detectado 4B/32k → `600000`; endpoint caído → cae a safe-default sin lanzar). Helpers de dimensionado también en el namespace: `agentKit.suggestLimits`, `agentKit.suggestLimitsForOllamaModel`, `agentKit.detectHostHints`.

### Changed

- Prueba `dev/test/agentkit_batteries_functionvars_test.js` ampliada: exposición de los dos helpers, alineación `timeoutMs`/`providerTimeoutMs`, perfil derivado por tamaño (4B/32k → 600 s) y `createBatteriesRuntimeAsync` con una detección que falla (no lanza, devuelve runtime utilizable).

---

## [16.3.0] - 2026-12-12

### Added

- **JS Handler – puente MCP de AgentKit en el sandbox (`createMcpTools`)**: `functionVars` expone el puente MCP de `@rdsslab/agentkit` 1.4.0 (`tools/mcp/index.js`), que conecta con un servidor MCP y devuelve sus tools ya mapeadas al contrato del núcleo (misma validación ajv, mismos permisos y mismos límites). Es async y devuelve `{ tools, warnings, serverInfo, close }`: las tools se pasan con `extraTools`/`tools` a `createBatteriesAgent`/`createBatteriesRuntime`/`createBatteriesTools`, y `close()` hay que llamarlo siempre (un transporte stdio es dueño de un proceso hijo). Dos transportes, **exactamente uno**: `url` para Streamable HTTP —incluido el gateway MCP de la propia plataforma, `http://127.0.0.1:3000/api/{app}/mcp/server/{env}`— y `command`/`args`/`env`/`cwd` para un servidor MCP local por stdio; `headers` lleva secretos del host y nunca se registra. Contrato honesto: los nombres se sanean y **siempre** llevan el prefijo `{server}__{tool}` (un servidor remoto no puede ensombrecer una tool nativa ni `ask_user`), las `annotations` MCP son hints (sin `readOnlyHint: true` el puente es conservador y trata la tool como destructiva), `isError` se convierte en un payload `{ error }` estructurado en lugar de abortar el turno, y `resource` es `mcp:{server}:{tool}` para las reglas de permiso. La URL/el comando los configura el **host** (mismo nivel de confianza que el `baseUrl` del provider, sin guarda SSRF): el modelo no los elige, y sus resultados son entrada no confiable acotada por los límites del bucle. Probado sin red con un fixture MCP por stdio (`dev/test/agentkit_mcp_functionvars_test.js`, `dev/test/fixtures/mcp-stdio-fixture.mjs`).

### Changed

- **Docs sincronizadas con AgentKit 1.5.0** (`0e01a40`, verificado igual al `main` remoto): guía de dependencia (`src/docs/dependencies/agentkit.md`), guía para humanos (`src/docs/handlers/JS/README.md`), contrato para agentes (`src/docs/handlers/JS/AI_SKILL.md`), `AGENTS.md` y las páginas autogeneradas (87 archivos verificados).
- **Timeouts documentados (1.5.0)**: `limits: "auto"` deriva el deadline del turno y de la llamada al proveedor del perfil del modelo/host (antes el deadline del proveedor no seguía al del turno, así que nunca llegaba a dispararse). Helpers de dimensionado también disponibles en el namespace: `agentKit.suggestLimits`, `agentKit.suggestLimitsForOllamaModel`, `agentKit.detectHostHints`.

---

## [16.2.1] - 2026-12-12

### Fixed

- **JS Handler – `createBatteriesRuntime` vuelve a importarse (AgentKit 1.3.0)**: la versión `16.2.0` quedaba **rota en el arranque** al actualizar `@rdsslab/agentkit` a 1.3.0. El paquete movió `createBatteriesRuntime` de `tools/batteries.js` a `compose/batteries-runtime.js` (la prueba de arquitectura de AgentKit exige que `tools/` solo importe `src/core`/`src/contracts`; orquestar `src/runtime` es papel de un compositor) y el *named import* inexistente rompía **todo** el módulo `functionVars` con `TypeError: ... does not provide an export named 'createBatteriesRuntime'`, no solo esa variable: caían todos los endpoints JS. Ahora el import apunta a `compose/batteries-runtime.js`, con el motivo documentado en la cabecera del fichero y en `src/docs/dependencies/agentkit.md`.
- Documentación sincronizada con AgentKit 1.3.0: rutas reales de los helpers fuera del núcleo (`compose/batteries-runtime.js`, `tools/batteries.js`, `tools/media/frames/index.js`), versión verificada `1.3.0` (`4fa28b5`) y nota sobre la interfaz inyectable `search` de `web_search`, que desde 1.3.0 recibe el contexto de tool como segundo argumento (`{scopeId, sessionId, messageId, callId, signal}`) para validar resultados por conversación. Actualizados `src/docs/handlers/JS/README.md`, `AI_SKILL.md`, `src/docs/dependencies/agentkit.md`, `AGENTS.md` y las páginas autogeneradas.

### Changed

- Sin cambios de API en el sandbox: las variables expuestas y sus firmas son las mismas que en 16.2.0.

---

## [16.2.0] - 2026-12-12

### Added

- **JS Handler – `createBatteriesRuntime` en el sandbox**: `functionVars` expone también la fábrica de runtime "baterías incluidas" de `@rdsslab/agentkit` (v1.2.1, `tools/batteries.js`). A diferencia de `createBatteriesAgent`, devuelve un runtime de `createRuntime` (`send`, `getSession`, `deleteScope`, `sweepNow`, `close`, `stats`), pensado para hosts multi-conversación (bots de Telegram/Slack) donde cada chat se aísla con `scopeId` en cada `send({ scopeId, text })`. Comparte la configuración de tools con `createBatteriesAgent` (`calculator`, `web_search`, `fetch_page`, `create_file` activos por defecto; `runCommand`/`transcribeAudio`/`speak` solo con configuración explícita) y reenvía el resto de opciones (`store`, `queue`, `lifecycle`, `hooks`, `system`, ...) a `createRuntime`. Como vive fuera del núcleo del paquete, se expone como variable propia y no aparece en `Object.keys(agentKit)`. Documentado para humanos (`src/docs/handlers/JS/README.md`, páginas autogeneradas), para agentes IA (`src/docs/handlers/JS/AI_SKILL.md`) y en la guía de dependencia `src/docs/dependencies/agentkit.md`.

---

## [16.1.0] - 2026-12-12

### Added

- **JS Handler – `createBatteriesAgent` / `createBatteriesTools` en el sandbox**: `functionVars` expone la fábrica "baterías incluidas" de `@rdsslab/agentkit` (v1.2.0, `tools/batteries.js`). `createBatteriesAgent` devuelve un agent ya configurado (`calculator`, `web_search`, `fetch_page`, `create_file` activos por defecto; `runCommand`/`transcribeAudio`/`speak` solo con configuración explícita) y `createBatteriesTools` devuelve el array de tools para `createAgent`/`createRuntime`. Como viven fuera del núcleo del paquete, no aparecen en `Object.keys(agentKit)`: se exponen como variables propias (`createBatteriesAgent`, `createBatteriesTools`).
- **JS Handler – helpers de vídeo/imagen de AgentKit**: se exponen `createVideoFrameExtractor` y `prepareVideoAttachments` (`@rdsslab/agentkit/tools/media/frames/index.js`), que extraen fotogramas acotados con FFmpeg y los convierten en adjuntos de imagen + `contextText` para modelos con visión. El paquete no incluye un helper dedicado de generación/análisis de imágenes; `createImageFromHTML` sigue cubriendo HTML→imagen. Documentado para humanos (`src/docs/handlers/JS/README.md`, páginas autogeneradas), para agentes IA (`src/docs/handlers/JS/AI_SKILL.md`) y en la guía de dependencia `src/docs/dependencies/agentkit.md`.
- **JS Handler – soporte `ffmpeg`/`ffprobe`**: nuevos helpers seguros `ffmpeg.run(args, options?)` y `ffprobe.run(args, options?)` expuestos en `functionVars` (sandbox de handlers JS). Ejecutan los binarios del sistema con `child_process.spawn` (`shell:false`, whitelist `ffmpeg|ffprobe`, `args: string[]`) para evitar inyección de comandos y desbordes de buffer de `exec` ante la salida verbosa de ffmpeg; capturan `stdout/stderr` con límites configurables, timeout y sin callbacks de streaming/progreso. Si el binario no está instalado en `PATH`, `run()` rechaza con error `ENOENT` claro. Documentación autogenerada para humanos/agentes (`src/docs/handlers/JS/libraries/ffmpeg.md`, `ffprobe.md`, índice) y mención en `src/docs/handlers/JS/README.md`. Prueba E2E: `dev/test/ffmpeg_functionvars_test.js`.

### Security

- **App `jwt_key` ya no se hardcodea en los seeds** (issue #2): los seeds de `system` y `demo` traían la clave de firma literal, así que cualquiera podía forjar un token de API key (`{apikey:{idapp,idclient}}`) y entrar como esa app; `restoreAppFromBackup` además re-aplicaba el valor en cada arranque, por lo que rotarla a mano tampoco servía. Ahora la clave se resuelve en `restoreAppFromBackup` (helper `src/lib/db/appJwtKey.js`): se conserva la clave local, se genera una aleatoria para apps nuevas y las dos claves filtradas del seed se rotan. Los tokens de API key se guardan ya firmados, así que tras una rotación se re-firman con la clave nueva (`resignAppApiKeys`); los tokens de usuario/admin usan la `JWT_KEY` global y no se ven afectados. **Migración:** en el primer arranque tras actualizar, las apps con clave del seed reciben una nueva y registran `[security] Rotated compromised jwt_key for app "..."` en el log. Prueba: `dev/test/app_jwt_key_test.js`.
- **Un token de API key ya no es irrevocable** (issue #3): `check_auth_Bearer` concedía acceso comparando solo `apikey.idapp == idapp`, así que entraba un token con un `idclient` inexistente (o sin cliente), y deshabilitar la key no la invalidaba hasta su `endAt`. Ahora se resuelve el cliente y sus keys en la BD (`AuthService.checkApiKeyToken`) y se aplica la política pura de `src/lib/server/runtime/apiKeyPolicy.js`: el cliente debe existir, con status `active`/`initial` y dentro de su ventana, y debe haber al menos una ApiKey de ese par (idapp, idclient) habilitada y vigente. Fallo de lectura = denegación. Además `fnUpsertApiKey` respeta el `enabled` que llega en el body (antes lo forzaba a `true`, así que **no había forma de revocar una key por la API**). Pruebas: `dev/test/api_key_policy_test.js`.
- **Las respuestas de aplicación ya no entregan la clave de firma** (issue #4): la fila de `ofapi_application` salía completa por `/api/apps`, `/api/app`, `/api/app/0.01`, `/app/tree/by/filters` y las tools MCP equivalentes, `jwt_key` incluida (los usuarios con `apps:read` podían forjar tokens de API key con ella). Ahora la redacción se hace en el borde de los endpoints (`src/lib/server/functions/system/prd/app/appSecrets.js`): se quitan `jwt_key`, `vars` y `params`. Los backups (`/app/backup`, `/apps/backup`) conservan todo salvo la `jwt_key`, que `restoreAppFromBackup` genera/rota igualmente. Prueba: `dev/test/app_response_redaction_test.js`; contrato de documentación actualizado (`dev/test/mcp_docs_consistency_test.mjs`).
- **Aprovisionamiento automatizado de instancias** (follow-up de #9): el seed ahora se puede dejar con UNA cuenta, nombrada y con email real, con una clave que genera el provisionador y el cliente rota al entrar. Cuatro variables nuevas: `OFAPI_ADMIN_USER` (renombra la cuenta admin; se marca con `adminEntry`, no se busca por nombre, para que el recorte no se quede sin cuenta que sembrar), `OFAPI_ADMIN_EMAIL`, `OFAPI_SEED_ACCOUNTS=admin|all` (`admin` siembra solo el admin: ni `client_api` —acceso total— ni `demo` ni el api client `apiuser`; `all` es el comportamiento clásico para dev/CI) y `OFAPI_FORCE_PASSWORD_CHANGE` (fuerza el cambio en el primer login aunque la clave venga de `OFAPI_ADMIN_PASSWORD`, usando la misma maquinaria que #9). Con eso el flujo de venta queda: el provisionador genera usuario+clave+email, arranca la instancia con esas variables y `BUILD_DB=true`, verifica por API que el login funciona y entrega las credenciales al cliente por su canal; el cliente entra y el sistema le obliga a rotar. Verificado con servidor real: solo `acme-admin` en BD, login OK con `must_change_password: true`, `/api/apps` 401 hasta rotar y 200 después; `admin`/`client_api`/`demo`/`apiuser` no existen. Prueba: `dev/test/seed_accounts_test.js`.
- **Handler SOAP endurecido** (issue #20): pasaba a `node-soap` las `options` que trajera la configuración del endpoint tal cual —incluido `rejectUnauthorized: false`, que apaga la verificación TLS sin dejar rastro— y descargaba el WSDL desde cualquier URL. Ahora `src/lib/handler/soapPolicy.js` filtra las `options` por allowlist, fuerza `rejectUnauthorized: true` salvo `SOAP_ALLOW_INSECURE_TLS=true`, y valida el esquema del WSDL (solo http/https) con bloqueo opt-in de hosts privados o de loopback (`SOAP_BLOCK_PRIVATE_DESTINATIONS`). Prueba: `dev/test/soap_policy_test.js`.
- **Cookie de sesión endurecida** (issue #21): `OFAPI_TOKEN` se emitía con `SameSite=Lax` y `Secure` solo si la petición llegaba por HTTPS, así que sin TLS la cookie con el JWT viajaba en claro y `Lax` la manda igual en navegaciones de nivel superior (la superficie que busca un CSRF). Ahora es `HttpOnly` siempre, `SameSite=Strict` por defecto y `Secure` forzado, con `OFAPI_COOKIE_SAMESITE` y `OFAPI_COOKIE_SECURE` para los flujos que lo necesiten; apagar `Secure` deja un aviso en el arranque. De paso se unificó la detección de HTTPS (antes duplicada en los dos login) y **ya no se acepta `x-forwarded-proto` salvo con `OFAPI_TRUST_PROXY`**. Prueba: `dev/test/session_cookie_policy_test.js`.
- **Eliminado `src/lib/server/vm.js` y prohibido el patrón** (issue #19): el fichero compilaba código de endpoint con `new Function` crudo —es decir, sin sandbox, con acceso total al proceso— y no tenía ningún llamador real: era una bomba a la que solo le faltaba un import. Se ha borrado y se ha añadido `npm run test:no-eval` (`dev/test/no_eval_test.js`), que recorre `src/` y falla si aparece `new Function` o `eval`. El runtime evalúa código con `node:vm` (`createFunctionVM.js` y el worker de bots), que es la vía correcta; el test comprobado con una regresión real: al crear un fichero que use `new Function`, falla. El comentario de `sftp_demo_endpoints_test.js`, que citaba el fichero borrado como si fuera el sandbox real, se ha corregido.
- **Secretos retirados del repositorio y detector permanente** (issue #17): el repo llevaba un token de Telegram con formato real en `src/lib/server/bot-manager/test_usage.js`, siete JWTs completos en `dev/scratch/*.js` y uno en `.mcp.json`, y una tabla de credenciales por defecto en `dev/scratch/STARTUP_DOC_AUDIT.md`. Todos ellos se han sustituido por valores fake evidentes (`FAKE-JWT-REPLACE-WITH-A-REAL-TOKEN`, `_(retirada)_`, `ofapi-harness-local-password`), de forma que un escáner no los marque y nadie pueda usarlos por despiste. Los scripts de `dev/scratch` leen ahora el token de `OFAPI_TEST_TOKEN` y, sin esa variable, fallan con 401 en lugar de intentar algo real. Para que no vuelva a ocurrir: `npm run test:secrets` (`dev/test/secret_scan.js`) revisa patrones de token de Telegram, JWT, bloques de clave privada y las contraseñas retiradas, con una allowlist explícita y documentada. **Nota de rotación:** sustituir el valor en el repo no invalida el token filtrado; ese token sigue activo hasta que se regenere en BotFather.
- **La app demo deja de publicar credenciales y endpoints anónimos** (issue #16): el seed de `demo` llevaba el usuario `sa` con su contraseña de MSSQL (en la AppVar `$_VAR_MSSQL_TEST` y en el código de tres endpoints), usuario/clave de SFTP y la ruta de una clave privada SSH escritas a mano, y varios de esos endpoints estaban en `access: 0`. Como el seed se restaura en cada arranque, eso llegaba a todas las instalaciones. Ahora las credenciales salen de AppVars (`$_VAR_MSSQL_TEST`, `$_VAR_SFTP_USER`, `$_VAR_SFTP_PASS`, `$_VAR_SFTP_PUBLIC_USER`, `$_VAR_SFTP_KEY_PATH`, sembradas vacías) y el endpoint falla con un mensaje que dice qué configurar (`503`) en lugar de usar un valor por defecto; los endpoints que tocan sistemas externos o escriben (`/api/demo/mssql/*`, `/api/demo/sftp/*`, `/download/file`) pasan a `access: 2`. Verificado con servidor real: sin token responden 401 y con token responden 503 con el mensaje de configuración; la base de datos no contiene ninguno de los tres secretos. El resto de endpoints de ejemplo (texto, fetch, soap, sql de solo lectura) siguen públicos a propósito: son la demo. Prueba: `dev/test/demo_seed_secrets_test.js`.
- **El token de un bot ya no es de cualquiera con `bots:read`** (issue #15): `GET /bots?include_token=true` devolvía el token de Telegram a cualquier rol con `bots:read` —permiso que tiene el usuario `demo` del seed—, así que un rol de lectura podía extraer todas las credenciales de los bots. El token en claro pasa a exigir el permiso `bots:secrets` (nuevo, junto a read/create/edit/delete; `as_admin` y el comodín `*` lo conceden) y el resto recibe un descriptor (`token_configured`, `token_hint` con los últimos caracteres) más `token_revealed: false` y el motivo. Cada petición denegada queda en `ofapi_audit_log` como `secret_reveal`. La GUI no pierde capacidad: para **editar** se pega un token nuevo —nunca hace falta el anterior— y para **verificar** está el estado del runtime, que el worker alimenta con `getMe()`. De paso se cierran dos fugas del mismo contrato: `fnGetBotData` (compatibilidad) devolvía la fila completa por `findByPk` sin attributes, y el snapshot del historial (`lightweight=false`) incluía el token; ahora ambos aplican la misma política. `fnUpsertBot` ya no hace eco del token que el cliente acaba de enviar. Prueba: `dev/test/bot_secret_policy_test.js`.
- **Las rutas internas de aborto de tares dejan de ser públicas** (issue #14): `GET /system/interval-tasks/abort-check/:token` y `GET /system/interval-tasks/abort-cache` se registran directamente en Fastify, fuera del router de endpoints, así que nunca pasaron por la autenticación de la plataforma —el comentario decía "requiere internal token" y no se comprobaba nada—. Cualquiera podía consultar el estado del cache de tokens de aborto. Ahora ambas responden `403 internal endpoint (loopback only)` a un llamador remoto (verificado con el servidor en `0.0.0.0` y la petición hecha por la IP del host) y siguen funcionando igual desde `127.0.0.1`, que es el uso legítimo: el emisor del token es el worker y quien lo consulta es un handler de la misma máquina. De paso, `abort-cache` ya no devuelve material identificable de los tokens —ni truncado—: con los 8 primeros caracteres y las marcas temporales, quien tenía un token parcial podía confirmarlo contra ese endpoint. Prueba: `dev/test/local_request_test.js`.
- **El handler FETCH deja de reenviar credenciales al destino** (issue #12): copiaba `request.headers` tal cual y solo borraba `host`/`origin`/`connection`/`content-length`/`x-forwarded-for`, así que `Authorization` (el JWT de sesión) y `Cookie: OFAPI_TOKEN` viajaban a la URL configurada —un tercero o un destino comprometido se quedaba con la sesión del llamador—, y también el token interno `x-ofapi-abort-token`. Ahora `src/lib/handler/forwardedHeaders.js` define la lista compartida de cabeceras que nunca salen de la plataforma (credenciales, hop-by-hop, cuerpo, enrutado y pistas `sec-*`), y el handler SOAP la reutiliza en lugar de mantener la suya: la divergencia entre las dos listas era exactamente el fallo. `ofapi-trace-id` se sigue propagando a propósito (identificador de correlación, no credencial) y el token de aborto solo viaja cuando el destino es la propia plataforma (loopback y mismo puerto). Prueba: `dev/test/forwarded_headers_test.js`.
- **La caché de respuestas deja de filtrar datos entre llamantes** (issue #11): la clave era `hash({body, query, url_key})`, así que **ignoraba quién llamaba y el método HTTP**. Dos cuentas (o una cuenta y un anónimo) con el mismo cuerpo compartían entrada: el segundo recibía la respuesta del primero sin ejecutar nada, con `logs:read`/`apps:read` de por medio. Y un `POST` cacheado devolvía el resultado anterior **sin ejecutar la operación** —`POST /mcp/server`, que ejecuta herramientas de escritura, tenía `cache_time: 10`. Ahora la clave incluye el método y una identidad derivada de las credenciales de la petición (hash de `Authorization` o de la cookie `OFAPI_TOKEN`, `anonymous` si no hay) —derivada en el hook `onRequest`, que corre antes de la autenticación, para no depender del orden de los hooks— y los métodos no idempotentes **no se cachean**: ni se consulta ni se escribe. El seed de `/mcp/server` queda con `cache_time: 0`. Prueba: `dev/test/cache_key_policy_test.js`.
- **CORS: allowlist explícita o denegar** (issue #10): la política por defecto reflejaba cualquier `Origin` y con `credentials: true`, así que cualquier podía hacer peticiones autenticadas con las credenciales del navegador de la víctima y leer la respuesta. Ahora `CORS_ALLOWED_ORIGINS` declara la allowlist; **sin lista se deniega** (no se emite `Access-Control-Allow-Origin` ni credenciales) y el arranque lo dice por si una consola GUI necesita llamar a la API desde el navegador. `CORS_ALLOW_CREDENTIALS=false` apaga las credenciales y `CORS_REFLECT_ANY_ORIGIN=true` es el escape hatch para despliegues que dependían del comportamiento anterior (queda registrado como inseguro en cada arranque). De camino se corrige el detalle que habría invalidado la allowlist: el hook `onSend` decidía reflejar si la config tenía `origin` en forma de función, así que **reflejaba cualquier origen aunque el plugin hubiera rechazado el preflight**. La allowlist por endpoint (`cors`) sigue teniendo prioridad. Prueba: `dev/test/cors_policy_test.js`; diagrama actualizado en `src/docs/flows/PLATFORM.md`.
- **El receptor de hooks de base de datos deja de ejecutar el cuerpo de cualquiera** (issue #7): `POST /database/hooks` era público (`access: 0`) y pasaba el body tal cual a `DbHookCacheInvalidationService`, así que un `{model:"ofapi_bot", action:"afterUpsert"}` falso —sin credenciales— invalidaba cachés de endpoints, reseteaba los estados de fallo de los bots y forzaba un `runOnce()` del lifecycle, además de inyectar texto arbitrario en el canal de eventos WebSocket. Ahora el receptor valida tres cosas antes de tocar nada: (1) **solo loopback** —el emisor es el propio servidor contra `http://localhost:{PORT}/api/system/database/hooks/prd`, y un llamador remoto recibe `403 hook receiver is local only` incluso con el servidor expuesto en `0.0.0.0`—; (2) **firma compartida** cuando `OFAPI_DB_HOOK_SECRET` está definida (`HMAC-SHA256(secret, `${ts}.${body}`)`, timestamp dentro de la firma y ventana de 5 min, comparación en tiempo constante), que cubre el emisor en otro host y un proceso local falsificando hooks; (3) **payload válido** contra la lista blanca de modelos/acciones que el servicio sabe interpretar, con `400` y sin efectos si no lo es. El evento que se reemite es un resumen normalizado (`model`, `action`, ids), nunca el cuerpo del llamador. Compatible: sin la variable configurada, una instalación existente sigue funcionando igual desde loopback. Pruebas: `dev/test/db_hook_payload_test.js` y `dev/test/db_hook_signature_test.js`.
- **Las sesiones se pueden revocar, sin tabla nueva y sin consulta extra** (issue #13): un JWT era intocable —`logout` solo borraba la cookie y cambiar la contraseña dejaba vivas las sesiones abiertas—, y las API keys ya revocables desde #3 cubrían solo la key, no al cliente. Ahora `ofapi_user` y `ofapi_api_client` tienen un campo `token_version` —las dos filas que el camino de autorización YA lee— y el token viaja con el claim: **la fila manda**, así que logout, cambio de contraseña, reset de admin, baja de usuario y suspenso/cambio de clave de un api client invalidan todos los tokens emitidos antes. Un token sin el claim cuenta como versión 0 (nunca se rechaza por "claim raro", solo por "anterior al bump"), lo que hace imposible un bloqueo masivo por un bug de formato. De paso: `POST /system/logout/0.01` devolvía **500 siempre** (`reply.set` no existe en Fastify) y ahora usa `clearCookie` y responde `sessions_revoked`. **Límite conocido:** el chequeo está donde la fila ya se lee; en apps distintas de `system` el token sigue siendo JWT puro, así que la vida de sesión baja a 15 min por defecto (`OFAPI_TOKEN_TTL_SECONDS`) y rotar `JWT_KEY` queda documentado como kill-switch global. Pruebas: `dev/test/token_version_policy_test.js` y `api_key_policy_test.js`.
- **Las cuentas sembradas ya no traen contraseñas del repositorio y el cambio obligatorio se aplica** (issue #9): `defaultUser`/`defaultApiClient` sembraban `admin/Adm1n@0penFusion!`, `apiuser/apiuser` y compañía literalmente desde el código, así que un despliegue recién instalado quedaba accesible con credenciales que cualquiera podía leer del repo; y el flag `change_password` que marcaban era **decorativo** —ningún punto del runtime lo miraba—. Ahora la clave la resuelve `src/lib/db/seedPassword.js`: `OFAPI_ADMIN_PASSWORD` si está definida (desarrollo/CI) y, si no, una aleatoria por cuenta que se imprime UNA sola vez al crearla. Y el flag se aplica de verdad: mientras un usuario lo tenga pendiente, `AuthService.check_auth_Bearer` restringe la sesión a los endpoints de autoservicio (`/user/changepassword`, `/system/logout/0.01`, recuperación), con la fila releída de la BD en cada petición, así que el acceso vuelve en cuanto se rota la clave. `login` devuelve además `must_change_password`. **Migración:** en una instalación existente los usuarios conservan su clave; los que ya tuvieran el flag puesto quedan restringidos hasta rotarla (o `OFAPI_ENFORCE_CHANGE_PASSWORD=false`). Pruebas: `dev/test/seed_password_test.js` y `dev/test/change_password_policy_test.js`; `env.example` actualizado.
- **Contraseñas con sal y coste real** (issue #5): el hash era HMAC-SHA256 **sin sal** con la `JWT_KEY`, así que un único diccionario rompía todas las cuentas a la vez (mismos passwords = mismos hashes) y filtrar la `JWT_KEY` exponía todas las contraseñas; además `passwordMatches` aceptaba la igualdad en **texto plano**, lo que convertía cualquier fila antigua en claro en un login válido. Ahora `EncryptPwd` genera PBKDF2-HMAC-SHA512 con sal aleatoria por contraseña y el formato (`pbkdf2_sha512$iteraciones$sal$hash`) viaja en el propio valor: `passwordMatches` lo auto-detecta, verifica en tiempo constante con las iteraciones de cada fila y pide re-hash cuando quedan por debajo de las vigentes, lo que permite subir el coste sin dejar hashes huérfanos. **Migración:** las filas en formato HMAC siguen validando y se re-hashean en el primer login correcto (con `AUTH_LEGACY_KEYS` para servidores con otra `JWT_KEY`); las filas en claro **ya no autentican**. La `JWT_KEY` deja de proteger contraseñas (sigue siendo necesaria para tokens de sesión y API keys). Prueba: `dev/test/password_hash_test.js`; `env.example` y `src/docs/flows/AUTH.md` actualizados.
- **Los logs dejan de guardar credenciales** (issue #8): `ofapi_log` es legible con `logs:read` (el usuario `demo` del seed lo tiene) y guardaba el `body` de cada petición desde el nivel 2 —un login fallido dejaba la contraseña en claro— y las cabeceras completas en el nivel 3 (`Authorization`, `Cookie`). Ahora la redacción vive en `src/lib/server/redactSecrets.js`, compartida con la auditoría: se aplica al escribir (`EndpointLogger.getDataLog`: body, query, params —incluida la `jwt_key` del endpoint—, cabeceras, respuesta y excepciones) **y al leer** (`getLogs`), porque las filas escritas antes del fix siguen en la base. Pruebas: `dev/test/redact_secrets_test.js` y `dev/test/endpoint_logger_redaction_test.js`.

### Proposed (not implemented)

- **Encriptación de AppVars (propuesta pendiente)**: el [feature request](./.github/ISSUE_TEMPLATE/appvars_encryption_feature_request.md) y [Issue #1](https://github.com/rdsslab/libOpenFusionAPI/issues/1) describen AES-256-GCM con una clave `APPVAR_ENCRYPTION_KEY` por entorno, campo `valueEncrypted`, backups cifrados por defecto y `plaintext_authorized=true` para migraciones. **Nada de esto está en el código actual**: los AppVars se guardan y se exportan en texto plano, la clave no existe y el servidor arranca sin ella. No configurar `APPVAR_ENCRYPTION_KEY` esperando que cifre nada.

### Changed

- **Documentación de AppVars corregida**: `README.md` y `env.example` ya no afirman que la encriptación esté implementada ni que `APPVAR_ENCRYPTION_KEY` sea obligatoria. El link roto a `ENCRYPTION_APPROACH.md` apunta ahora al feature request existente.

### Fixed

- **`max_failed_attempts` por defecto alineado a `0` (nunca suspender)**: `src/lib/timer/schedule.js` y `src/docs/interval_tasks/manifest.json` ya usaban 0 desde v13.13.1, pero el `defaultValue` del modelo (`models.js`) y el `default` del schema de la tool (`default/system.js`) seguían en 10, y el test `interval_task_schedule_test.js` esperaba 10. Ahora los cuatro coinciden: una tarea sin el campo configurado no se suspende por acumular fallos; los valores positivos siguen suspendiendo al llegar al tope. La suite completa pasa 57/57.
- **Generador de la landing (`scripts/generate-index-html.js`) restaurado**: el archivo estaba borrado pero `package.json` sigue referenciándolo en `www:generate` / `www:check`. Además, `--check` ya no reescribe `www/index.html` ni `www/favicon.png` (solo valida y detecta desincronización) y la versión mayor del badge se deriva de `package.json` en vez de estar fija en 14.

- **CI "MCP Docs Contract" en verde (llevaba rojo en todos los pushes desde v14.1.2)**: los 3 hallazgos que lo bloqueaban eran del auditor, no del contrato.
  - `list_async_jobs`: su descripción MCP empezaba por `"READ ONLY."` en vez de `"READ ONLY:"`, el único prefijo mal formado entre las 50 tools de lectura. Ahora usa el encabezado estándar (`READ ONLY: This tool does not modify persistent data.` + `Usage:`), que es el que leen los agentes. El seed se re-aplica en cada arranque, así que la descripción corregida llega sola a los despliegues existentes.
  - Falsos positivos de referencias cruzadas: el auditor confundía con nombres de tool unas columnas del modelo citadas en la prosa. `exclusive_group` es una columna del modelo de interval task (en `upsert_interval_task` es parámetro de entrada, por eso esa tool no se marcaba) y `user_agent`, `req_headers`, `res_headers` y `response_data` son columnas de las filas de `ofapi_log`. Se declaran en `DOMAIN_IDENTIFIERS`, que es la lista de identificadores del dominio exentos de esa regla, sin tocar la prosa que ve el agente.
  - La landing page (`www/index.html`) se regenera con el branding de v14.3.0 (el número de versión estaba en v14.2.1 desde 14.2.2).

### Migration

- **No hay migración de encriptación pendiente**: la propuesta de AppVars cifrados aún no está implementada, así que no hay clave que generar ni columna que migrar. Cuando se implemente, esta sección documentará el procedimiento.

---

## [16.0.0] - 2026-12-10

### Breaking

- **JS Handler – helpers de agentkit/IA eliminados del sandbox**: se eliminaron las exposiciones `askAgent`, `AgentSession`, `askIAWithProviderMCP`, `createAIProviderMCPClient`, `listMcpTools`, `webSearch`, `readDocument`, `transcribeAudio`, `synthesizeSpeech`, `extractVideoFrames`, `describeMediaSupport`, `enhancedAskAgent`, `resolveRuntimeProfile`, `profileModel` y el namespace/adaptador previo `agentKit`/`ia.js`. Los endpoints JS que dependan de estos helpers deben migrar.
- **Seeds/demo**: se retiraron los endpoints demo que usaban `askIAWithProviderMCP`.

### Added

- **JS Handler – `agentKit` como librería de paquete**: se expone `agentKit` en `listFunctionsVars` como namespace import directo de `@rdsslab/agentkit` (`github:rdsslab/libAgentKit#main`), disponible en el sandbox JS como una librería más. Documentado para humanos (`src/docs/handlers/JS/README.md`, `src/docs/handlers/JS/libraries/agentKit.md`) y para agentes IA (`src/docs/handlers/JS/AI_SKILL.md`).

### Changed

- Dependencia `@rdsslab/agentkit` restaurada en `package.json` como `github:rdsslab/libAgentKit#main`.

---

## [15.0.3] - 2026-12-02

### Fixed

- **`restoreBots` respeta bots deshabilitados por usuario**: al restaurar el seed/backup del sistema, `restoreBots` sobreescribía `enabled=true` desde el seed, reactivando bots que el usuario había deshabilitado explícitamente (`disabled_by='user'`). Ahora, si el bot existente tiene `disabled_by='user'`, se preservan `enabled`, `disabled_by` y `disabled_reason` durante el restore.

---

## [15.0.2] - 2026-12-02

### Fixed

- **`JSON_ADAPTER.getData` conserva strings vacíos**: en MSSQL, un AppVar de texto vacío (`""`) se parseaba con `JSON.parse("")`, fallaba y caía en `defaultValue` (normalmente `{}`); después `String({})` producía `"[object Object]"`. Esto rompía AppVars de texto como `$_VAR_ALLOWED_USER_IDS` cuando estaban vacíos. Ahora, si el valor es string y no es JSON válido, se devuelve el string original tal cual (incluido `""`), preservando la semántica de configuración.

---

## [15.0.1] - 2026-11-30

### Fixed

- **`/api/system/bots/logs` – `lightweight=false` vuelve a funcionar**: el handler comparaba `lightweight !== false` contra un valor que, por query string, llega como `"false"` (string truthy). El modo completo era inalcanzable por HTTP: `message`, `metadata` y `provider_response` se omitían siempre, incluso pidiendo `lightweight=false`. Ahora el flag se normaliza con el helper compartido `parseBooleanFlag` (mismo criterio que `/logs`), de modo que el body JSON booleano y la query string producen el mismo resultado. Regresión cubierta por `dev/test/parse_boolean_flag_test.js`.

---

## [15.0.0] - 2026-11-30

### Added


### Changed

- **Verificación del contrato**: nuevos scripts `test:smoke` y `test:kit-contract`, workflow de CI `harness-contract.yml` y contrato documentado en `AGENTS.md` para detectar cambios incompatibles del kit antes de construir la imagen.

### Removed

- **BREAKING – alias legacy del harness**: desaparecen `askAIWithTools`, `askIAWithMCP` y `askAgentText`, junto con la regla de validación `ask-ia-with-mcp-legacy-wrapper` y sus páginas de documentación. Los handlers JS desplegados que aún usen esos nombres dejarán de resolverlos.

### Migration


---

## [14.4.0] - 2026-11-27

### Added

- **Telegram bots – superficie grammY completa**: `allowed_updates` suscribe los 29 tipos de `Update` de `@grammyjs/types` 5.2.0, incluidos `chat_member`, `message_reaction`, `message_reaction_count`, `inline_query`, `business_*`, pagos, boosts y `subscription`. Telegram excluye tres de ellos de su lista por defecto, por eso se declaran explícitamente. La lista y el namespace de plugins viven en `src/lib/server/bot-manager/telegramSandbox.js`.
- **Telegram bots – plugins oficiales inyectados**: `grammyPlugins` expone `autoRetry`, `conversations`, `createConversation`, `Menu`, `I18n`, `fmt`, `hydrate`, `hydrateFiles`, `Router` y `emoji` desde los paquetes `@grammyjs/*`. El sandbox no tiene `require()`, así que antes no se podía usar ninguno. Se excluyen `@grammyjs/runner` y webhooks porque el worker posee el long polling.

### Changed

- **Telegram bots – init antes del código del bot**: el worker crea e inicializa `$BOT` con `bot.init()` antes de evaluar el script, por lo que `bot.botInfo` y `ctx.me` están disponibles al registrar handlers y `getMe()` se llama una sola vez. `drop_pending_updates` sigue siendo `true` en arranque frío y `false` en reinicio en caliente.
- **Telegram bots – `catch` del usuario preservado**: un `$BOT.catch(...)` registrado por el código del bot se ejecuta antes del logger `BOT_ERROR` del runtime en vez de ser sobrescrito. El handler por defecto de grammY (que detiene el polling y relanza) nunca se encadena.
- **Documentación de bots actualizada** para humanos y agentes: `providers/telegram/{README.md,examples.md,manifest.json,AI_SKILL.md}`, `bots/README.md`, `flows/BACKGROUND.md` y el comentario del bot del sistema. El skill servido por `get_bot_provider_skill` ya no dice que los otros tipos de update «nunca pueden dispararse» y documenta los requisitos de BotFather/permisos de administrador.

### Added (tests)

- `dev/test/bot_runtime_capabilities_test.js` verifica los 29 tipos de update, los plugins inyectados, el orden del `catch` encadenado, el aislamiento del sandbox y la sincronización con la documentación.

---

## [14.3.4] - 2026-11-24

### Added


### Changed


### Verified

  `dev/test/bot_v225_sandbox_load_test.js` en verde con el kit 0.4.0; las aserciones de
  recaps en inglés, `video` en `describeMediaSupport`, errores de búsqueda con fallback y logs
  de herramientas bajo `diagnostics`).
- `npm run docs:js-api:check` (94 archivos) y `npm run docs:handlers:validate` en verde.

---

## [14.3.3] - 2026-11-17

### Changed

  - El motivo: el harness estaba atado al ciclo de release de la plataforma (migracion de BD -> rebuild de Docker -> despliegue), que no es el ritmo que necesita una libreria que consumen bots, CLIs y agentes. Con un solo dueno, el fix se aplica una vez: el bot ya no necesita copiar los patrones de recall ni los de busqueda web, y una correccion no depende de que el servidor se actualice.
- **Nuevo modulo `artifacts` en el paquete** con el contrato `create_file` (pdf, image, html, text, json, markdown, csv): el renderizador lo inyecta el host, de modo que la plataforma puede seguir usando su `createPDFFromHTML`/`createImageFromHTML` sin dependencias nuevas y el paquete no arrastra Chromium.
- **Carga perezosa de las dependencias pesadas**: en el paquete, la capa de providers (SDK de OpenAI, Anthropic, Google GenAI y MCP) y `pdfjs-dist` se importan cuando se usan, no al cargar el indice. Importar el indice paso de **693 ms a 24 ms**.

### Fixed

- **`safeFileName` ya no acepta `..` ni `.` como nombre de archivo** (en el paquete): un host que concatenara ese nombre con un directorio escribia fuera de el.

### Verified


---

## [14.3.2] - 2026-11-17

### Changed

- **Agent Kit – `looksLikeRecall` reconoce las frases que se le escapaban**: el patron solo aceptaba "recuerdas", "te mande", "la ultima vez"... y la combinacion `MEDIA_RE` + `COUNT_FOLLOWUP_RE` exigia que el mensaje nombrara el medio **y** una palabra de conteo. Preguntas como *"Dame un resumen de las ultimas cinco fotos que se revisaron"*, *"Dame una lista de todos los autos, modelos, colores y placas"* o *"las fotos que me mandaste"* no matcheaban, asi que quien dependia de esta politica para recuperar el historial (bots) se quedaba sin los mensajes y respondia "no tengo acceso a las fotos" aunque la busqueda semantica los encontrara.
  - `RECALL_RE` cubre ahora las familias "ultimas/ultimos/anteriores/pasadas/todas + fotos|imagenes|videos|audios|archivos|documentos|autos|vehiculos|carros", "fotos|... + enviadas|revisadas|vistas|mandadas" y "resumen/lista de todas las fotos".
  - `MEDIA_RE` acepta el plural de cada medio (`foto(?:s)?`, `imagen(?:es)?`, `video(?:s)?`, `audio(?:s)?`, `vehiculo(?:s)?`, `carro(?:s)?`, `placa(?:s)?`, `modelo(?:s)?`, `color(?:es)?`) y `COUNT_FOLLOWUP_RE` acepta "lista", "detalles", "resumen", "todos", "modelos", "colores" y "placas".
- **Agent Kit – `looksLikeWebQuery` y `cleanWebQuery` ahora son multilenguaje y detectan URLs**:
  - Una **URL pegada suelta** ya cuenta como consulta web (`URL_RE`: esquema `http(s)://`, `www.` o dominio con ruta; un correo como `juan@empresa.com` no cuenta). Antes una URL no disparaba nada y el bot respondia "no puedo ver o descargar contenido de YouTube".
  - Verbos y temas de web en **es/en/pt/fr/de/it** (`busca|investiga|search|look up|cherche|rechercher|suche|cerca|pesquise|procure`, `clima|weather|meteo|precios|precos|prix|preise|noticias|news|nouvelles|nachrichten`, `dolar|exchange rate|bitcoin|stock market`...), con las mismas reglas de "tema + momento" para lo que cambia.
  - `cleanWebQuery` quita el prefijo de instruccion tambien en los otros idiomas ("search the web for X" -> "for X").

### Fixed


### Verified

- Comportamiento medido contra Ollama 0.40.16 con `lfm3-omni` (1.7B, vision) en el servidor `.126`:
  - Con la respuesta anterior del asistente en el contexto, el modelo devolvia una **copia byte-identica** de la descripcion previa (sha1 `b8386adf184f`, la misma de las filas 321/327/329/331/333 del historial del bot) tanto para una imagen roja como para una azul. Sin esa respuesta en el contexto describe la imagen correcta.
  - El prompt de la continuacion que fallaba con `request (4144 tokens) exceeds the available context size (4096 tokens)` baja de **3180 a 1094 tokens** al reconstruir el contexto (sistema + peticion + parcial) en vez de reenviar el historial entero.

---

## [14.3.1] - 2026-11-17

### Added

- **Seccion "Agent Kit" en `src/docs/handlers/JS/AI_SKILL.md`**: tabla de los helpers con nombre, ejemplo de uso (leer un PDF en memoria y responder con el modelo) y las reglas que un agente necesita: procesamiento enteramente en memoria, providers explicitos (el kit nunca lee credenciales de la base por su cuenta), forma del resultado de `readDocument` (`ok`, `kind`, `text`, `truncated`, `pages`, `chars`) y `userMessage`/`code` en los errores (`PDF_NO_TEXT`, `FFMPEG_FAILED`).
- **Pagina de la landing regenerada** con la version 14.3.1 (`www/index.html`).

### Fixed

- **Por que el despliegue del servidor `.126` se habia quedado en `deb70c4` y no en `caafe99`** (el fix del CI, con la descripcion MCP corregida de `list_async_jobs`). La causa **no** era npm: se verificó con un repositorio git de prueba y con el repositorio real que `npm update` mueve el SHA de una dependencia git **aunque la version no cambie**, asi que el lockfile fijado no era un obstaculo. El motivo real es de orden temporal: la imagen del servidor se construyo a las **05:42:46 UTC**, y `caafe99` se publico a las **05:58:18 UTC**, quince minutos despues. La imagen no podia contener un commit que todavia no existia, y por eso el seed (que se re-aplica en cada arranque) seguia escribiendo la descripcion antigua. Este parche (14.3.1) hace visible el cambio de version y arrastra el lockfile del wrapper al commit nuevo, de modo que la proxima imagen lo incluye.

### Verified

  - Lectura de PDF real generado en el servidor (`createPDFFromHTML` -> 17490 B) y extraido con pdfjs-dist: `kind: pdf`, 1 pagina, texto completo.
  - Web search real: `source: duckduckgo`, 3 resultados.
  - `askAgent` real contra Ollama: respuesta del modelo.
  - TTS real (supertonic, 26842 B `audio/mpeg`) -> STT real (whisper): ida y vuelta con el texto exacto.
  - Video real (MP4 de 10903 B con `moov`) -> 2 fotogramas JPEG base64.
  - Ruta del bot probada de punta a punta con un PDF subido por el usuario al chat de Telegram: el bot extrajo el texto con el kit (`kind=document`, 1 pagina) y respondio con los tres datos correctos del documento (numero secreto 7429, ciudad Lisboa, presupuesto 1234 euros).

---

## [14.3.0] - 2026-11-17

### Added

  - `askAgent({ provider, system, messages, images, documents, tools, toolHandlers, preSearch, maxToolRounds, includeDiagnostics })` devuelve siempre el mismo sobre `{ text, usedWeb, webQuery, webResults, webSource, webErrors, documents, toolExecutions, hasTools, diagnostics? }`, sea cual sea el proveedor (Ollama, OpenAI-compatible, OpenRouter, DeepSeek, Anthropic, Gemini, Groq, Mistral, xAI, Azure...). `askAgentText()` devuelve solo el texto.
  - **Busqueda web determinista** (`websearch.js`): DuckDuckGo -> DuckDuckGo Lite -> Bing -> http-json, con User-Agent de navegador, parser propio por motor (`extractDuckDuckGoResults`, `extractBingResults`) y `listWebSearchEngines()`. El pre-busqueda usa solo el texto propio del usuario o la pregunta citada, nunca el prompt fusionado.
  - **Lectura de documentos en memoria** (`documents.js`): PDF (pdfjs-dist), DOCX, TXT, MD, CSV, JSON y HTML. `extractDocumentText(buffer, { fileName, mimeType, maxChars })` devuelve `{ ok, kind, text, truncated, pages, extractedPages, chars, mimeType, fileName }`; `createDocumentReader()` da un lector reutilizable. Los formatos no soportados fallan con un `userMessage` explicito.
  - **Medios** (`media.js`): registros de proveedores STT/TTS extensibles (`registerSttProviderType`, `registerTtsProviderType`, `createSpeechToText`, `createTextToSpeech`), normalizacion de imagenes a data URL, extraccion de fotogramas de video con ffmpeg (`extractVideoFrames`, con faststart MP4 en memoria) y `describeMediaSupport()` para informar de lo que el entorno soporta de verdad (`{ images, videoFrames, transcription: { available, providers }, speech: { available, providers } }`). Si no hay proveedor configurado, el error trae un `userMessage` para el usuario final, no una excepcion opaca.
  - **Politicas** (`policies.js`): `looksLikeWebQuery`, `cleanWebQuery`, `formatWebRecap`, `looksLikeRecall`, `formatHistoryRecap`, `looksLikeMissingMedia`, `mergeQuoted`.
  - `ia.js` acepta ahora **herramientas locales** (`toolHandlers`) con el mismo registro, bucle y diagnostico que las tools MCP; admite `images` en el prompt, `oneShot`/`stopAfterToolSuccess` por politica, y guias de uso de herramientas fusionadas en el mensaje de sistema (MiniCPM devuelve vacio con dos mensajes de sistema).
- **Bots de Telegram – soporte de encuestas**: `allowed_updates` del worker pasa a `["message", "callback_query", "poll", "poll_answer"]`. `poll_answer` solo llega para encuestas creadas por el propio bot (Telegram nunca expone los votos de una encuesta ajena); `stopPoll(chatId, messageId)` cierra la votacion y devuelve los conteos oficiales.
  - Documentacion actualizada: `src/docs/bots/providers/telegram/{AI_SKILL.md,README.md,examples.md,manifest.json}`, `src/docs/flows/BACKGROUND.md` y el comentario de cabecera de `systemBot.telegram.js`.

### Changed

- **`ia.js` – clientes de navegador y opciones HTTP**: los adaptadores de OpenAI/AzureOpenAI y Anthropic se crean con `dangerouslyAllowBrowser: true` (la plataforma instala `window`/`document`/`self` globales de JSDOM, que los clientes rechazan por defecto) y `GoogleGenAIAdapter` reenvia `httpOptions`/`http_options` cuando son un objeto.

---

## [14.2.3] - 2026-11-16

### Fixed

- **`ffmpeg.run` / `ffprobe.run`: un EPIPE en `stdin` ya no tumba el proceso.** Cuando el binario termina antes de consumir todo el `stdin` (ffprobe en cuanto lee la cabecera, ffmpeg al alcanzar `-frames:v`, o un timeout que lo mata), Node emitía `error` con `code: EPIPE` en `child.stdin` y, sin listener, era una excepción no capturada que mataba el worker del handler o del bot aunque el llamador estuviera esperando la promesa. Ahora el evento se ignora y el resultado real se reporta por `close` (`ok`, `code`, `timedOut`). Regresión cubierta en `dev/test/ffmpeg_functionvars_test.js` (caso 6).

---

## [14.2.0] - 2026-11-12

### Added

- **`archiver` en el sandbox JS** (package `archiver@8.0.0`): generación de archivos ZIP / TAR / TAR.GZ / JSON dentro de un handler JS, devolviendo el binario en `$_RETURN_DATA_` con `Content-Type` y `Content-Disposition` en `$_CUSTOM_HEADERS_`.
  - `functionVars.js`: nueva variable `archiver` con la metadata completa del patrón (params, return, notes, agentGuidance y ejemplo). Se expone como namespace ESM (`new archiver.ZipArchive()` / `new archiver.TarArchive()`): `archiver@8` ya no ofrece el factory `archiver('zip')` de versiones anteriores.
  - Documentación generada regenerada (`npm run docs:js-api`): `src/docs/handlers/JS/libraries/archiver.md` y el índice de librerías.
  - Guía humana nueva `src/docs/dependencies/archiver.md` y sección de ejemplo "ZIP creation" en `src/docs/handlers/JS/README.md`.
  - Regla para agentes en `src/docs/skills/JS_CORE.md` (compartida por el handler JS, los bloques JS de MONGODB y los bots) y mención en la descripción de la tool MCP `handler_library_documentation` (seed `system.js`).
  - App demo: endpoint `POST /api/demo/archiver/build` (`demo-archiver-01`), que acepta `format` (`zip` | `tar` | `tar.gz`) y una lista de ficheros `{ name, content }`, y ejecuta una prueba e2e en `dev/test/archiver_demo_endpoints_test.js` (28 comprobaciones: ZIP por defecto y personalizado, TAR.GZ, TAR, cabeceras de descarga, saneado de nombres de entrada y extracción real del binario a disco con `unzip`/`tar`).

## [14.1.5] - 2026-11-12

### Fixed

- **Hallazgo 4 (exclusión mutua inerte)**: `getIntervalTask` no seleccionaba `exclusive_group` ni `exclusive_policy`, así que el worker del scheduler (`getIntervalTaskProcess` → `worker.js`) y `list_interval_tasks` recibían esas columnas como `undefined` y el chequeo de grupo no se ejecutaba nunca, pese a estar implementado.
  - `interval_task.js`: ambas columnas añadidas al SELECT y a la proyección de `getIntervalTask`. `getIntervalTaskById` usa `findByPk`, que ya devolvía todas las columnas, así que la vía de `run_interval_task_now` nunca estuvo afectada.
  - `system.js`: descripciones de `endpoint_upsert` / `upsert_interval_task` / `run_interval_task_now` y schemas de `exclusive`, `exclusive_group` y `exclusive_policy`.
  - Documentación: `src/docs/endpoint/README.md` §8, `src/docs/handlers/JS/AI_SKILL.md`, `src/docs/interval_tasks/` (AI_SKILL, README, HUMAN_GUIDE, manifest.json) y README raíz.

## [14.1.4] - 2026-11-12

### Changed

- **Hallazgo 4 (optimización)**: `endpoint_lock.js` reescrito para que el lock no añada una consulta a BD por request y funcione igual en todos los motores soportados.
  - Endpoints sin `exclusive: true` no tocan este módulo: coste cero.
  - Endpoints exclusivos: caché en memoria (`Map`) por proceso. Lock propio o conflicto reciente se resuelven sin BD; solo se consulta al adquirir o al vencer la ventana de conflicto.
  - La ventana de "lo tiene otro proceso" se limita a **1 s** (no al TTL completo): en cuanto el dueño libera, cualquier instancia lo ve casi de inmediato.
  - Adquisición portable: `UPDATE ... WHERE locked_until IS NULL OR locked_until < ?` y, si aún no hay fila, `INSERT`; una violación de unicidad se interpreta como "lo tiene otro". Sin `ON CONFLICT ... RETURNING` (exclusivo de PostgreSQL).
  - La fila no se borra al liberar: `locked_until` pasa al pasado con `locked_by = 'released'`. Estado estable = UPDATE/UPDATE, sin churn de INSERT/DELETE en una tabla caliente.
  - Liberación comprobada por propiedad (`idlock`): un proceso cuyo lease ya venció no puede liberar el lease que otro adquirió después.
  - `ensureEndpointLockTable` repara instalaciones de 14.1.3: deduplica filas y crea el índice único `uq_endpoint_lock_idendpoint` que hace atómica la carrera UPDATE/INSERT.
  - TTL del lease = `timeout` del endpoint + 30 s, para que un proceso caído libere poco después de su propio plazo.

### Fixed

- Los chequeos de `exclusive_group` comparan fechas en JS en vez de SQL. En SQLite, `sequelize.query` con `replacements` escapa un `Date` con el desfase local mientras el modelo lo guarda en UTC, y la comparación textual daba por vigente un lease ya vencido (`TASK_GROUP_LOCKED` permanente). Afecta a `updateIntervalTaskStatus`, `runNowIntervalTask` y `canRun()` del worker; ahora los tres usan `findExclusiveGroupConflict`.
- `updateIntervalTaskStatus` obtiene la fila cuando el llamador no la pasa, de modo que la comprobación de grupo y el cálculo de `next_run` se aplican también a `runNow`, herramientas de administración y tests (antes solo al worker).
- `jsFunction`: `abortController.abortSignal` corregido a `.signal`; el lock se adquiere después de validar la VM (antes una VM sin compilar dejaba el lease tomado).
- Todos los mensajes entregados al usuario están en **inglés**: `ENDPOINT_LOCKED`, `TASK_LOCKED`, `TASK_GROUP_LOCKED`, `TASK_DISABLED`, `TASK_SUSPENDED`, `TASK_NOT_FOUND`, el handler inválido, el wrapper asíncrono, el estado de jobs asíncronos y las razones de `canRun()`.

### Added

- `dev/test/endpoint_lock_test.js` (6 casos: caché, BD, propiedad, expiración, 10 adquisiciones concurrentes, fila conservada).
- `dev/test/interval_task_exclusive_group_test.js` (5 casos: transición, `runNow`, expiración, `allow_concurrent`, tareas sin grupo).

---

## [14.1.3] - 2026-11-12

### Added

- **Hallazgo 4**: Exclusión mutua entre tareas distintas y protección de llamadas directas al endpoint.
  - `exclusive_group` en `ofapi_intervaltask`: agrupa tareas que no deben ejecutarse simultáneamente (aunque tengan `idtask` distinto).
  - `exclusive_policy` (`skip` | `wait`, default `skip`): qué hacer cuando el grupo está ocupado.
  - `exclusive` en `ofapi_endpoint`: si true, el endpoint se protege con lock exclusivo para TODA llamada (IntervalTask, runNow, GUI Tester, MCP, cliente HTTP directo).
  - Tabla `ofapi_endpoint_lock`: lease atómico por endpoint con `locked_until` (TTL).
  - Worker `canRun()`: verifica grupo de exclusión; `skip` no lanza, `wait` reprograma a ahora + 30 s.
  - `updateIntervalTaskStatus()` y `runNowIntervalTask()`: rechazan con `409 TASK_GROUP_LOCKED` si el grupo está ocupado.
  - `jsFunction.js`: adquiere lock de endpoint antes de ejecutar VM si `exclusive: true`; responde `409 ENDPOINT_LOCKED` si otro proceso lo tiene.

### Changed

- `canRun()` ahora es `async` (consulta BD para verificar `exclusive_group`).
- `backup_restore_test.js`: ejecuta `ensureIntervalTaskColumns` y `ensureEndpointColumns` en setup.

---

## [14.1.2] - 2026-11-12

### Fixed

- **Hallazgo 2**: Cancelación real de endpoint JS tras timeout. Unifica el `AbortController` para que cualquier fuente de timeout (VM `timeout`, IntervalTask `exec_time_limit`, cierre de conexión HTTP, stop del operador) propague el aborto al código del endpoint y a los drivers DB.
  - `$_ABORT_SIGNAL_` (AbortSignal nativo) y `$_ABORT_CHECK()` (lanza `AbortError`) expuestos en el sandbox VM.
  - `request.raw.on('close')` aborta la ejecución cuando el cliente se desconecta.
  - `exec_time_limit` timer en el worker marca el token en `globalThis.__ofapi_abort_token_cache` y llama a `controller.abort()`.
  - `ConnectionPool.getConnection()` acepta `abortSignal` y cancela la adquisición de conexión.
  - SQL handlers (`sqlFunction`, `sqlFunctionInsertBulk`, `sqlHana`), `mongoDB`, `fetchFunction` propagan `abortSignal` y escuchan el cierre de conexión HTTP.

---

## [14.1.1] - 2026-11-12

### Fixed

- **Hallazgo 1**: Una tarea creada con `enabled: true` y programación (`cron` o `interval`) **ya no se ejecuta al crearse**. El `INSERT` ahora calcula `next_run = computeNextRun(...)` apuntando a la próxima ocurrencia natural, y `getIntervalTaskProcess` ya no filtra por `next_run IS NULL`. Corrige la contradicción con la guía del MCP (`upsert_interval_task` con `enabled: true` e intervalo largo "no se dispara sola").

### Added

- Test de regresión: `dev/test/interval_task_upsert_test.js` paso 10 verifica que tareas `cron` e `interval` creadas con `enabled: true` tienen `next_run` en el futuro y `last_run = null`.

---

## [14.1.0] - 2026-11-12

### Added

- **Distributed lock for interval tasks** (`allow_concurrent: false` now works across multiple API instances): new `locked_until` column in `ofapi_intervaltask` with atomic `UPDATE ... WHERE locked_until IS NULL OR locked_until < NOW()` acquisition. Fixes cross-instance overlap, race conditions, and `runNowIntervalTask` bypass.
- **Operator-initiated abort propagation** through all handler layers: worker generates `X-OFAPI-Abort-Token` per run, shared cache `globalThis.__ofapi_abort_token_cache`, internal endpoint `GET /system/interval-tasks/abort-check/:token` (204/410).
- **VM sandbox globals** for endpoint authors: `$_ABORT_TOKEN_` (string) and `$_ABORT_CHECK()` (throws `TimeoutError` if aborted).
- **Native DB-level query timeouts** propagated from endpoint `timeout` setting:
  - PostgreSQL: `statement_timeout` in `dialectOptions`
  - SQLite: `busyTimeout` in `dialectOptions`
  - Oracle: `queryTimeout` in `dialectOptions`
  - MSSQL: `requestTimeout` in `dialectOptions` (overrides default 30s)
  - HANA: `queryTimeout` in pool config
  - MySQL/MariaDB: hint `/*+ MAX_EXECUTION_TIME(ms) */` prepended to query
- **Monitoring endpoint**: `GET /system/interval-tasks/abort-cache` returns cache status (total/aborted/active tokens, TTL, token list).
- **New error code** from `run_interval_task_now`: `409 TASK_LOCKED` when another instance holds the distributed lock.
- **Documentation**: `src/docs/interval_tasks/AI_SKILL.md` §10 covers distributed lock, abort propagation, `$_ABORT_CHECK()` usage, handler matrix, and error codes.

### Changed

- **`runNowIntervalTask`** now returns `409 TASK_LOCKED` instead of silently overlapping when lock is held by another instance.
- **`reapStaleRunningTasks`** clears `locked_until` when releasing stale runs (TTL = `exec_time_limit + 30s`).
- **SQL handlers** (`sqlFunction`, `sqlFunctionInsertBulk`, `sqlHana`) receive `endpointTimeoutMs` and propagate to pool/dialectOptions.
- **`fetchFunction`** propagates `X-OFAPI-Abort-Token` header to downstream calls.
- **`customFunction`**, **`mongoDB`**, **`hiveDriver`/`hive-worker`** receive and act on `abortToken`.

### Fixed

- Interval task overlap across multiple API instances (T2 issue).
- `exec_time_limit` abort now actually stops endpoint handler code, not just HTTP fetch.
- `runNowIntervalTask` no longer bypasses concurrency protection.
- MySQL/MariaDB queries now respect endpoint timeout via native optimizer hint.

### Security

- No breaking changes; all changes are additive. Existing deployments upgrade safely — migration runs automatically on startup.

---

## [14.0.0] - 2026-11-09

### Breaking

- **System seed access levels**: endpoints that used to be public (`access: 0`) now
  require a Bearer token (`access: 2`). The only endpoints that remain public are
  `POST /system/login`, `POST /user/forgotpassword`, `POST /user/resetpassword/confirm`,
  `GET /user/recovery/options`, `GET /apiclient/login`, `POST /database/hooks`,
  `WS /websocket/hooks`, `WS /websocket/server`, `GET /server/version` (the GUI reads
  the version before login) and the ASYNC_WRAPPER polling endpoints
  `GET /system/async/status` / `GET /system/async/result` (they are protected by the
  per-job `job_token`, not by a session). Clients that called `/restore`, `/mcp/server`,
  `/bot/all`, `/apikey`, `/api/agent_onboarding`, `/api/handler/*` or
  `/libopenfusionapi/version/last` anonymously now receive `401`.
- **Former `access: 3` system endpoints are now `access: 2`** (12 endpoints:
  `/api/endpoint/{js,soap,fetch,sql,sql_bulk_i,hana,mongodb,text}`,
  `/endpoints/migrate`, `/appvars/migrate`, `GET /apikey`, `/app/tree/by/filters`).
  The `system` runtime already ignored the Basic fallback, so this only aligns the seed
  with the real behaviour and closes the Basic-auth brute-force surface.
- **`access: 4` ("Local only") is now enforced**: a request from a non-loopback address
  is rejected with `403` before credentials are checked.
- **`endpoint.ctrl.users` is now enforced**: when the array is non-empty, only the
  listed internal users may call the endpoint. It is an allowlist of `iduser` values
  (usernames are accepted for legacy data); `as_admin` bypasses it. All seeded arrays are
  empty today, so no endpoint changes behaviour until an operator fills one.

### Added

- **`endpoint.ctrl.authenticated: true`**: any valid session may call the endpoint
  without a granular `ctrl.env[env][resource][action]` permission. Applied to
  documentation, discovery, GUI-bootstrap and async-polling endpoints so moving them
  from public to authenticated does not require granting permissions to every user.
- **Resources `apikeys` and `appgroups`**: `fullAccessCtrl()` now grants them, and
  `resourceMapper` maps `/apikey*` and `/appgroup*` to them.
- **`OFAPI_DISABLE_DEFAULT_USERS`** (default `false`): when `true`, the seed does not
  create or repair the built-in users (`superopenfusionapi`, `admin`, `client_api`,
  `demo`) or the `apiuser` API client. Existing rows are never deleted.

### Changed

- **`resourceMapper`**: fixed the dead `"/user/"` prefix (the matcher appended its own
  slash, so it never matched) and added mappings for `/restore`, `/email`, `/cache`,
  `/security`, `/audit/log`, `/system/audit`, `/system/admin`, `/system/async`,
  `/mcp`, `/appgroup`, `/apikey`, `/app/documentation`, `/app/backup`, `/bot/all`,
  `/api/validation/endpoint-code` and `/api/apps`. No seeded endpoint resolves to an
  unmapped resource anymore.
- **Wildcard action `"*"`** in `ctrl.env[env][resource]` is now honoured by
  `hasPermission`. Previously `validateCtrlSchema` accepted it but the engine ignored
  it, so a valid ctrl silently granted nothing.
- **Privilege guards**: `fnCreateUser` now rejects `ctrl` in the body unless the actor
  is `as_admin`, and `fnResetUserPassword` rejects resetting an `as_admin` account from
  a non-`as_admin` actor. Without these, fixing the `/user/*` resource mapping would
  have opened a direct privilege-escalation path.
- **`ctrl` documentation** in the endpoint JSON schema now describes `users`,
  `authenticated`, `admin` (marker only) and `log`.

### Security

- The default system seed no longer exposes `/restore` (which restores the whole
  `system` app, including users and API keys) to anonymous callers.
- API keys, bots, MCP and async-job status are no longer enumerable without a token.

---

## [13.14.1] - 2026-11-02

### Added
- **AppVars `note` field**: new optional free-text `note` column (`TEXT`) on `AppVars` for operator notes/comments. It is metadata only: never resolved as an AppVar value, never read by the runtime, and not part of any unique key. Propagated end-to-end through `ensureAppVarOnce`, `getAppVarsCatalogByIdApp`, `appvar_upsert` (MCP schema + HTTP), `appvar_migrate`, `app_vars`, `app_vars_catalog`, docs (`APPVARS.md`), and end-to-end tests.

### Fixed
- **Seed `demo.js`**: three MSSX demo endpoints (`mssql-demo-constant-01`, `mssql-demo-trans-01`, `mssql-demo-bind-01`) were incorrectly placed inside `vrs` (the AppVars array) instead of `endpoints`, causing `appvar_types_test.js` to report `type=undefined`. Moved to `endpoints`.

### Changed
- **Startup**: new idempotent `ensureAppVarNoteColumn` runs on every boot to add the `note` column to existing `ofapi_appvars` tables where `sync({ alter: true })` may fall back to plain `sync()` and not add columns.

---

## [13.13.14] - 2026-10-29

### Fixed

- **Async system endpoints (`/system/async/status`, `/system/async/result`, `/system/async/jobs`)**: their seeds used `handler: "JS"` with `require('../../../db/async_job.js')`, which the JS handler VM sandbox does not expose — every call failed with `require is not defined`. The three endpoints are now `handler: "FUNCTION"` backed by real server functions (`fnGetAsyncJobStatus`, `fnGetAsyncJobResult`, `fnListAsyncJobs` in `src/lib/server/functions/system/prd/async/`), following the same pattern as the interval-task system endpoints. Behavior preserved: `job_token` validation (query `token` or header `x-job-token`), 404/401/410 semantics, TTL expiry check (`EXPIRED` is derived from `expires_at`, never stored), `max_consumes` destruction, and raw binary results via `Buffer` + `content-type` header. `/system/async/jobs` keeps `access: 2` (system/admin), limits to 100 rows and excludes `result`, `response_headers` and `error_message`.

---

## [13.13.9] - 2026-10-23

### Changed

- **Handler SOAP**: non-SOAP responses (HTML/text from upstream) now return `502 Bad Gateway` with a clear English message that includes the called URL, its source (`endpoint` or `soap:address`), HTTP status, `Content-Type`, a sanitized preview (~200 chars) of the response body, and a hint to review configuration. Network errors (`ECONNREFUSED`, `ETIMEDOUT`, `ENOTFOUND`) are also covered with the same status and effective target URL. The change does not alter the destination of the call; it only improves error visibility. Documentation (`README.md`, `AI_SKILL.md`) updated accordingly.

---

## [13.13.8] - 2026-10-23

### Fixed

- **Seed de la app `demo`: coma faltante entre dos endpoints.** En
  `src/lib/db/default/demo.js` faltaba la coma que separa dos objetos del array de
  endpoints, por lo que el archivo no era JavaScript válido y el servidor fallaba al
  cargar el seed en una instalación nueva (`BUILD_DB=true`). Se añade la coma; no cambia
  ningún dato ni endpoint, solo permite que el seed se evalúe.
- Actualizado `package.json` a `13.13.8` con `npm run set_version` y documentada la
  entrada en este CHANGELOG (lo verifica `dev/test/version_sync_test.js`).

---

## [13.13.5] - 2026-10-20

### Fixed

- **Handler `HIVE_DRIVER`: lectura de resultados incompatible con Impala.** `hive-worker.js` llamaba a `operation.fetch()` sin orientación; en `hive-driver@1.0.1` eso se traduce a un `TFetchResults` con `TFetchOrientation.FETCH_FIRST`, que Impala rechaza con `Restarting of fetch requires enabling of query result caching.` cuando la consulta no tiene activa la caché de resultados (`impala.resultset.cache.size`). El worker ahora lee siempre con `FETCH_NEXT` (`= 1`), que Impala y Hive aceptan por igual. Afectaba a **todas** las consultas contra Impala (HTTP 500), mientras que con Hive (que sí acepta `FETCH_FIRST`) no se reproducía.
- **Handler `HIVE_DRIVER`: duplicación de filas al paginar.** `hive-driver` acumula cada lote en `operation.getData()` y `getValue()` devuelve el acumulado, por lo que el bucle del worker insertaba de nuevo las filas de lotes anteriores (en pruebas: 1 300 filas devueltas para 250 reales). Ahora se invoca `operation.flush()` tras leer cada lote, de modo que la paginación con `maxRows` no pierde ni repite filas.
- Actualizado `CHANGELOG.md` con la versión `13.13.5` y `package.json` (`npm run set_version`).

---

## [13.13.3] - 2026-10-19

### Added

- **Handler `HIVE_DRIVER` (label `HIVE-DRIVER`, key `HIVE_DRIVER`)**: nuevo handler para Apache Hive / Cloudera Impala mediante `hive-driver` puro JS (Thrift TCP, sin dependencias nativas). Incluye `hive-worker.js` con aislamiento `node:worker_threads`, bind con arrays (`IN (...)`), paginación (`maxRows`), TLS opcional (`useTLS` + `tls`), autenticación pluggable (`PLAIN` hoy; `KERBEROS` reservado) y documentación completa (`README.md`, `manifest.json`, `AI_SKILL.md`). El endpoint recibe parámetros igual que `SQL` (`bind` / `replacements`). Registro: `src/lib/handler/handler.js` (clave `HIVE_DRIVER`). Pruebas estructurales de bind/array: PASS (`/tmp/test_bind.js`). Verificación de conexión real con contenedor `mirror.gcr.io/apache/hive:4.0.0` (`TCP 10000` abierto, `Hive Session ID` generada) y `hive:3.1.3`. Precauciones de volumen documentadas en `AI_SKILL.md`: `maxRows` es solo batch, no límite total; `SELECT *` sin `LIMIT` trae todo; arrays muy grandes pueden exceder límites del parser; `timeoutMs` no protege memoria.
- Actualizado `CHANGELOG.md` con la versión `13.13.3` y `package.json` (`npm run set_version`). Regenerado índice de handlers (`npm run docs:handlers:index`) y validado (`npm run docs:handlers:validate`). Añadido `HIVE_DRIVER` a `hasStructuredRuntimeSpecificPayload` en `mcp.js` para que los agentes consulten `handler_documentation`. Carpeta docs renombrada a `HIVE_DRIVER` para cumplir el contrato (`docs/handlers/<handler_key>`).

---

## [13.13.0] - 2026-10-15

### Added

- **El handler SOAP resuelve AppVars `$_VAR_*` dentro de la configuración JSON, a
  cualquier profundidad** (`resolveAppVarsInConfig` en `src/lib/handler/utils.js`, aplicada
  en `soapFunction.js` antes del merge con el body). Cualquier valor string de la
  configuración — venga del `code` o del `custom_data` — que sea exactamente un nombre
  `^\$_VAR_[A-Z0-9_]+$` se reemplaza por el valor de esa variable en el ambiente del
  endpoint; si el valor es JSON se inserta el objeto ya parseado
  (p. ej. `"BasicAuthSecurity": "$_VAR_SAP_PO_AUTH"` → `{User, Password}`).
  Esto permite que ~40 interfaces SAP PO compartan UNA variable de credenciales en lugar
  de copiar la clave por interfaz (en `code` o en el historial de versiones).
  Reglas: solo el formato canónico `$_VAR_*` (un `$_ALGO` suelto queda literal); el valor
  insertado no se vuelve a recorrer (sin resolución en cadena ni ciclos); una variable
  inexistente da `400` nombando la variable y el ambiente, sin exponer ningún valor; solo
  se resuelve la configuración del endpoint, nunca los valores que manda el llamador en
  query/body; la configuración resultante es una copia (no se muta `custom_data`).
  **Compatible hacia atrás**: una configuración que hoy funciona (una sola AppVar en
  `code`, o JSON sin placeholders) se resuelve igual que antes. Como el handler también
  recorre ahora el contenido de `custom_data`, un endpoint SOAP existente cuya AppVar
  referenciada contenga un texto que sea exactamente otro `$_VAR_*` cambiaría de comportamiento:
  auditar las AppVars de los endpoints SOAP existentes antes de desplegar.
  Detalle y pruebas: `dev/test/soap_config_appvars_test.js`,
  `src/docs/handlers/SOAP/README.md` (sección "Application Variables inside the JSON
  configuration").

---

## [13.12.12] - 2026-10-13

### Fixed

- **Un `data_test` del Tester a medio llenar se guardaba envuelto como body crudo y la
  configuración reaparecía como JSON en la pestaña Body.**
  `normalizeDataTest` solo reconocía un `data_test` cuando traía una señal clara del Tester
  (`body.selection`, `auth.selection`, filas en `query`/`headers`, …). Una configuración vacía o
  recién creada —`{query:[], body:{}, headers:[], auth:{}}`, o con los slots `body`/`auth` en `{}`—
  no tenía ninguna, así que se clasificaba como body crudo y quedaba envuelta en
  `{body:{selection:0, json:{code:<data_test real>}}}`. Al reabrir el endpoint, el editor pintaba ese
  envoltorio en la pestaña Body en lugar de repartirlo por Query/Headers/Auth.
  El heurístico ahora acepta un slot presente pero vacío (`esSlotVacioDeDataTest`): no hay nada dentro
  que se pueda perder, así que no es un body crudo. Un body crudo de verdad
  (`{"sql":"select 1","enabled":true}`) sigue envolviéndose como antes. El ejemplo `example04` del
  app demo se siembra ya en la forma canónica.

---

## [13.12.11] - 2026-10-13

### Changed

- **Una tarea que agota `max_failed_attempts` se suspende, ya no se apaga.**
  Antes, al alcanzar el tope de fallos el planificador ponía `enabled = false`, que es
  exactamente la misma marca que deja un usuario cuando apaga una tarea a mano: las dos
  situaciones quedaban confundidas, y reiniciar los intentos resucitaba una tarea que el
  operador había apagado a propósito. Ahora el planificador **suspende**: escribe
  `disabled_by = 'system'` con un `disabled_reason` y deja `enabled` tal como estaba, que
  vuelve a significar solo la intención del usuario. La puerta de elegibilidad pasa a ser
  `enabled = true` **y** `disabled_by IS NULL`, así que `max_failed_attempts: 0` ya no
  necesita ninguna rama especial: simplemente el worker nunca marca `disabled_by`.
  `run_interval_task_now` distingue los dos casos con `reason: "TASK_DISABLED"` (la apagó
  el usuario) y `reason: "TASK_SUSPENDED"` (la suspendió el sistema). `reset_interval_task_attempts`
  limpia el contador y la suspensión, y solo vuelve a habilitar la tarea cuando la había
  suspendido el sistema; una tarea apagada por el usuario queda apagada. Enviar
  `upsert_interval_task` con `enabled: true` hace lo mismo.

### Added

- **Columnas `disabled_by` y `disabled_reason` en `ofapi_intervaltask`.**
  Nullables, así que el `ALTER TABLE` es solo metadatos. La migración de arranque
  (`ensureIntervalTaskColumns`) las agrega y marca las tareas que las versiones anteriores
  habían apagado por agotar reintentos (`enabled = false` con `failed_attempts >=
  max_failed_attempts`) como suspendidas por el sistema, **sin tocar `enabled`**: un
  despliegue nunca reanuda en producción una tarea que estaba detenida, solo le cambia la
  etiqueta para que la GUI y el reset la reconozcan. La telemetría nueva se ignora en
  `upsert_interval_task` y no viaja al restaurar un backup, igual que el resto de
  `INTERVAL_TASK_RUNTIME_ATTRIBUTES`.

---

## [13.12.10] - 2026-10-13

### Fixed

- **`ofapi_log` duplicaba cada petición decenas o cientos de veces y podía dejar de registrar por
  completo.**
  El `catch` de `LogBuffer.flush()` reencolaba **todo** el buffer, incluidos los lotes que ya se
  habían confirmado en la base. Como cada copia recibe un `id` nuevo (`defaultValue: UUIDV4`), no
  chocaban con la clave primaria y se insertaban una y otra vez en cada reintento (cada 5 s). Si la
  base rechazaba una fila de forma permanente —por ejemplo un `ofapi-trace-id` que no es UUID, ya que
  la columna `trace_id` es de tipo UUID/UNIQUEIDENTIFIER—, esa fila nunca salía del buffer y arrastraba
  a su lote y a todos los posteriores, inflaba `trace_summary` y las gráficas, y hacía crecer la memoria
  del worker sin límite. `flush()` ahora reencola **solo lo que no se insertó**; ante un lote rechazado
  por datos lo biseca para aislar la fila inválida, la descarta con un aviso y sigue con el resto; ante
  un error transitorio (conexión) sí reintenta. El buffer se acota a `maxBufferSize` cuando los flush
  fallan de forma sostenida, descartando los más antiguos con aviso.
  Además, `ensureTraceId()` valida el header `ofapi-trace-id` y genera un UUID si el recibido no lo es,
  y `EndpointLogger` deja el `trace_id` sin valor (para que el modelo aplique su UUID) si llegara uno
  inválido por otra vía.

- **`stop({ flush: true })` no insertaba los logs pendientes al apagar.**
  `stop()` marcaba `_stopped = true` antes de llamar a `flush()`, y `flush()` retorna de inmediato
  cuando `_stopped` es verdadero, así que con `flush: true` no se hacía ningún flush final: todo lo que
  quedaba en memoria se descartaba en silencio. Ahora el flush final se ejecuta antes de marcar
  `_stopped`.

- **El servidor no se apagaba de forma ordenada: los logs en memoria se perdían en cada reinicio.**
  `src/server.js` no manejaba `SIGINT`/`SIGTERM`, así que el proceso moría sin cerrar Fastify: su hook
  `onClose` no corría, `TasksInterval.stop()` no se ejecutaba, el worker del planificador no recibía
  `"shutdown"` y `logBuffer.stop({ flush: true })` no llegaba a volcar (hasta 10 s de tráfico se
  perdían). Ahora `SIGINT`/`SIGTERM` cierran Fastify (con un tope de seguridad de 10 s) y el flush final
  se completa. Además, el worker cierra su conexión de base de datos de forma explícita antes de salir:
  dejar que lo hiciera el desmontaje de `worker_threads` hacía que el cierre nativo de sqlite3 lanzara
  sobre un `napi_env` ya destruido y el proceso terminara con `SIGABRT` (código 134).

---

## [13.12.9] - 2026-10-13

### Fixed

- **`attributes` was ignored on every `GET`, so the column filter never applied and `apps_list`
  returned `jwt_key` (and `vars`/`params`) even when only three columns were requested.**
  A `GET`/`HEAD`/`DELETE` sends `data` as a query string (`@rdsslab/uFetch` uses `new URLSearchParams`),
  which turns `["idapp","app"]` into `"idapp,app"`; Fastify delivers it as a string, and
  `getAllApps`/`getEndpointById`/`getEndpointByIdApp` only applied the filter
  `if (Array.isArray(attributes))`, so the filter was dropped silently. The fix normalizes **array or
  CSV** in the DB layer (`toStringList` and `applyAttributesToOptions` in `src/lib/db/utils.js`); an
  unknown column name is discarded with a warning instead of reaching Sequelize and turning a valid
  response into a 500. Not specific to MCP: a direct HTTP `GET` (`?attributes=idapp,app`) or an internal
  `ofapi.get` behaved the same.

- **Deleting several interval tasks at once deleted nothing and returned no error.**
  The batched `idtask` arrives as CSV for the same reason, and `deleteIntervalTask` passed it straight to
  `where: { idtask: "a,b" }`, which matches no row (and aborts with `22P02` on PostgreSQL, where the
  column is `uuid`). It now normalizes to a list and filters out values that are not UUIDs, so one
  malformed id does not take down the valid ones, and an empty list is a no-op instead of a
  `where`-less delete. Affects the MCP `delete_interval_task` tool and the GUI's multi-delete.

### Changed

- New regression suites: `dev/test/get_attributes_filter_test.js` (11 cases) and
  `dev/test/delete_interval_task_ids_test.js` (8 cases), registered in `dev/test/index.js`.

---

## [13.12.8] - 2026-10-13

### Fixed

- **Trimming non-executable comments no longer merges tokens that were separated by the comment.**
  `f2f1b81` removed `/* … */` without leaving anything in its place, so `qty/* c */IN` reached
  the engine as `qtyIN` and the query returned 500 (`Unknown column 'qtyIN'`) in all five engines.
  It only happened when the request included `bind`, because trimming happens inside
  `formatBindParameters` in `ConnectionPool`: the same query with `:name` or without parameters
  worked. Now **a space** is left where the block was.

- **`--` only starts a comment where the engine allows it.** In MySQL and MariaDB, `--` is
  only a comment if followed by a space, a control character, or end of string; `1--2`
  evaluates as `1 - (-2)` = `3`. The trimming treated it as a comment in all engines, so
  `SELECT 1--2 AS x, $name AS eco` ran as `SELECT 1` and returned **200 with incorrect
  results** instead of the previous 500 —a silent 200 with changed data is worse than an
  error. The decision is now dialect-specific (`isLineCommentAt()`), and `#` is also
  trimmed in MariaDB (previously only in MySQL).

- **A `$name` inside `/*! … */` is now substituted.** `/*! … */` executes in MySQL/MariaDB,
  so a `$name` inside is a real bind; the guard was neutralizing it (inserting a space:
  `$ name`) and the query failed with a syntax error. In MySQL it returned 200. In MariaDB
  it still returns 500 due to a driver limitation: Sequelize uses `query()`, whose `?`
  substitution doesn't see executable comments, while `execute()` does resolve them. This
  remains documented and is not fixable from the handler.

- **PostgreSQL dollar-quoting (`$$ … $$`, `$tag$ … $tag$`).** The regex Sequelize uses to
  substitute binds (`\B\$(\$|\w+)`, in `abstract/query.js:78`) doesn't distinguish between the
  `$` that opens a dollar-quoted body and the `$` that opens a bind: `$$ body $$` became
  `$ body $` (`syntax error at or near "$"`) and `$tag$ … $tag$` was read as bind `$tag`
  (`400 SQL_BIND_INSIDE_LITERAL`) even if the body contained no `$name`. Also, the range marked
  by the guard included the closing tag as if it were a bind. Bodies are now protected with
  `protectDollarQuoted()` —which uses the scanner, not a naive `$$` search, to avoid confusing
  a `$$` inside a literal— only for the `postgres` dialect, and restored as-is after
  substitution. A `$name` inside the body is still rejected with 400: it must not be
  substituted silently.

### Changed

- **Parameter detection now determines line comments per dialect.**
  `dev/test/sql_param_detection_test.js` grows from 79 to 107 cases (`stripCases`, `dialectCases`,
  and `dollarCases`/`dollarIntactCases` blocks), and `dev/test/sql_comments_test.js` adds a
  regression case for comment merging against real SQL Server (20/20).

- **New live validation report:**
  [`src/docs/handlers/SQL/sql_comments_validation.md`](./src/docs/handlers/SQL/sql_comments_validation.md).
  Collects the five findings (four fixed, one positive effect on SQLite), the A/B matrix against
  PostgreSQL, SQL Server, MySQL, MariaDB and SQLite, root cause and the applied solution. Linked
  from the handler's `README.md`.

---

## [13.12.7] - 2026-10-12

### Added

- **`endpoint_upsert` warns when saving `SQL` code that will return `SQL_BIND_INSIDE_LITERAL`
  at runtime.** Since 13.11.32, the runtime guard rejects with 400 a `$name` written inside a
  literal, a quoted identifier, or a `$$…$$` body —and rightly so: without it Sequelize
  substitutes it and the endpoint returns 200 with altered data. But this rejection only
  surfaced when calling the published endpoint, so saving gave no signal. Now `fnEndpointUpsert`
  computes the same diagnosis (`avisoSqlBindEnLiteral`, in `src/lib/handler/utils.js`) on the
  code being saved and returns it in `warnings`, alongside the existing `data_test` warning.
  It does **not block**: `endpoint_migrate` and restore rewrite existing endpoints, and a hard
  400 on save would break the very mechanism for fixing them. The warning names each rejected
  `$name`, states which container it’s in, and suggests the correction in the endpoint’s
  dialect syntax —`N'$' + N'nombre'` in SQL Server, `'$' || 'nombre'` in PostgreSQL/SQLite,
  `CONCAT('$', 'nombre')` in MySQL/MariaDB— read from `custom_data.options.dialect`. If
  `custom_data` is an AppVar with unresolved engine, the dialect is unknown and the warning
  describes the operator for each instead of imposing SQL Server’s.

- **`npm run audit:sql-binds`: audit of already published `SQL` endpoints.**
  `dev/test/sql_bind_literal_audit.js` scans an instance (all apps, or one with `--app`/`--idapp`)
  and lists `SQL` endpoints whose `code` has the pattern. It uses the same detector as runtime
  and, being a script, can run from a fresh checkout against the **old** server still running:
  exactly what’s needed **before** upgrading. It only audits the `SQL` handler; `HANA` doesn’t
  need it (its substitution already ignores `$` inside literals and comments), and in `SQL_BULK_I`
  the `code` is a table name. Since the lightweight catalog doesn’t include `custom_data`, the
  report can’t know each endpoint’s dialect: it scans with the three rules that change results
  (common, MySQL/MariaDB backslash escaping and `E'…'`, and SQL Server brackets) and tags each
  finding with the case that applies, also giving corrections for the three dialects (SQL Server,
  PostgreSQL/SQLite, and MySQL/MariaDB) instead of assuming T-SQL. Exit codes 0/1/2 for
  deployment chaining.

### Fixed

- **The scanner didn't recognize backtick or bracket identifiers.** Since 13.11.32 the guard
  rejects a `$name` inside a quoted identifier, but it only recognized `"…"` (ANSI). Sequelize
  substitutes a `$name` inside backticks (MySQL/MariaDB) or brackets (SQL Server) the same way,
  so those cases fell back to returning 200 with altered data without the guard noticing.
  `scanSqlTokens` now recognizes `` `…` `` —always, since outside MySQL/MariaDB it's invalid
  SQL— and `[…]` **only when `dialect === "mssql"`**, because in PostgreSQL/SQLite `[…]` is an
  array subscript and `arr[$idx]` is a legitimate `$param`. The dialect comes from the runtime
  patch (third argument to `formatBindParameters`, `options.dialect`) and from the save-time
  warning (`custom_data.options.dialect`). The audit scans with all three rules and tags each
  finding with the case it applies to.

- **The scanner didn't follow each engine's escaping rules when closing a literal.** In
  MySQL/MariaDB `\` escapes the quote, so `'l\'avion $p'` is **a single string**, and the
  scanner closed it at that `\'`: depending on what came next, it either let substitution
  through —200 with altered data in MySQL/MariaDB, the same failure as in 13.11.32— or rejected
  a valid query with 400. Now the literal is traversed with the rules Sequelize already applies
  in its `:param` lexer (`injectReplacements`, `lib/utils/sql.js`):
  `dialect.canBackslashEscape()` —always true in MySQL/MariaDB; in PostgreSQL only when
  `standardConformingStrings: false`, which Sequelize leaves as `true` by default— and
  `supports.escapeStringConstants` for PostgreSQL `E'…'` literals, where the leading `E` only
  counts if preceded by `[\s(>,=]`. In the runtime patch the rules come from the connection
  itself (`sequelize.dialect.canBackslashEscape()`), not from assuming the engine name; in the
  save-time warning, from `custom_data.options`. ANSI escaping (`'it''s $p'`) is still
  understood in all five dialects.

- **CHANGELOG 13.11.32: «nothing to migrate» was not true.** That entry mentioned the 200 with
  altered data and, two paragraphs later, said the operator had nothing to do. In reality, every
  published `SQL` endpoint with a `$name` inside a literal goes from 200 to 400 on all calls
  after upgrading. This is corrected in that entry, with the audit and per-dialect fix from
  13.12.7.

### Changed

- **`SQL` handler documentation:** the «Comments and `$param` in literals» section
  (`src/docs/handlers/SQL/AI_SKILL.md`) mentions the save-time warning, the audit script,
  which identifier delimiter each engine recognizes, and how each closes literals (`\` as
  escape in MySQL/MariaDB, `E'…'` and `standardConformingStrings` in PostgreSQL).

## [13.12.6] - 2026-10-03

### Changed

- **`UserProfile` and `SystemUserProfile` models removed.** They were declared in
  `src/lib/db/models.js` and `src/lib/db/userprofile.js` and were unused: no queries,
  endpoints, or tasks referenced them. The example MCP tool name `get_user_profile` is
  changed to `get_user_info` to avoid referencing a model that no longer exists
  (`src/docs/handlers/MCP/AI_SKILL.md`). Entry added retrospectively: the bump to 13.12.6
  was made without noting it in the CHANGELOG, and `version_sync_test.js` detected it.

## [13.12.5] - 2026-10-01

### Fixed

- **`data_test` was saved in a format the Tester cannot read.** `data_test` stores the example
  request that reproduces the editor's Tester, and the body goes in `data_test.body.json.code`
  —that's what the Tester, `execute_endpoint_test` with `use_data_test_fallback`, and the
  documentation generator read. But the `endpoint_upsert` tool didn't say this: its schema
  accepted any JSON («saved test payload») and its description recommended «a `data_test` (a
  saved example request)». A client following that guidance saved the body at the root:

  ```json
  {"corporativos":["1600395592"],"ejecutar_sincronizador":true,"dry_run":true}
  ```

  Nothing failed: the upsert returned 200 and saved what was sent. The issue was that the Tester
  opened the endpoint and showed `{}` in Body → JSON, and `execute_endpoint_test` with fallback
  couldn't find the payload. The root cause was documentation, and it was duplicated: the same
  phrase appeared in the seed and in the runtime addon that `mcp.js` concatenates to the tool's
  description in `tools/list`, so fixing only the seed wouldn't change what the agent read.

  The `data_test` schema now declares the real structure —`query`, `headers`, `auth`, `body`
  (`selection`, `json.code`, `xml`, `text`, `form`, `urlencoded`), and `last_response`— and the
  prose states it is **not the raw body**. It remains permissive (`anyOf` with object, array,
  string, and `null`) to avoid breaking clients that already sent `null` or an array, which
  previously passed.

- **A `data_test` with raw body at the root is now saved where it can be seen.**
  `normalizeDataTest` (`src/lib/db/endpoint.js`) wraps what looks like a body in
  `{body: {selection: 0, json: {code: <value>}}}` and **rejects nothing**: some clients have
  been saving this way for years. The upsert response includes `warnings` explaining where the
  body ended up, so callers learn the correct format. The bar for deciding "this was already
  fine" is deliberately high: `query`/`headers` rows must look like rows (`{enabled: <bool>, key}`)
  and `body`/`auth` must resemble Tester shapes, because a raw body that accidentally uses a
  Tester key (`{"query":[{"field":"x"}]}`, `{"body":{"texto":"hola"}}`) could otherwise be saved
  broken **without warning**, which is the worst outcome. Covered by
  `dev/test/data_test_normalize_test.js`.

### Changed

- **Endpoint author:** `headers_test` is now documented for what it is —a flat object
  `{"Header-Name": "value"}` that `execute_endpoint_test` sends as headers, merged with enabled
  rows from `data_test.headers`— and not as «saved test headers».

## [13.12.4] - 2026-09-30

### Fixed

- **Todos los endpoints JS y MONGODB que no usaran `$_RETURN_STATUS_` emitían un
  warning por petición.** El sandbox declara la variable en el contexto para poder
  documentarla, y su valor por defecto era el objeto vacío del placeholder (`fn: {}`
  en `src/lib/server/functionVars.js`). Como el wrapper lee `typeof
  $_RETURN_STATUS_ !== "undefined"`, ese `{}` contaba como «el endpoint lo asignó» y
  llegaba a `resolveSuccessStatus` como status: `$_RETURN_STATUS_ = [object Object]
  on endpoint … is not a valid success status … Falling back to 200`. El status que se
  enviaba era el correcto (200), pero el log se llenaba de avisos que describían un
  error de programación inexistente, y sobre todo tapaban los avisos que sí importan:
  un `"201"` en string o un `400` en el camino de éxito. El centinela de «sin
  asignar» es ahora `undefined`, y el aviso sigue saliendo —con la aserción que lo
  cubre en `dev/test/js_return_status_integration.js`— cuando el endpoint se equivoca
  de verdad.

## [13.12.3] - 2026-09-29

### Fixed

- **El read path de los logs no devolvía `query`/`body`/`params`, así que la API no
  distinguía el nivel 1 del 2.** `getLogs` omitía esas tres columnas de
  `fullAttributes` (`src/lib/db/log.js:570`): un log de nivel 2/3 guardado con su
  query, params y body se veía por la API idéntico a uno de nivel 1, con lo que no se
  podía verificar que `endpoint.ctrl.log` estuviera aplicando los niveles. Ahora se
  incluyen (ya parseadas) cuando se pide `lightweight=false`.
- **`?lightweight=false` por query string no funcionaba.** El valor llegaba como el
  string `"false"` (truthy), así que la API seguía devolviendo las columnas compactas;
  solo funcionaba el booleano real por body JSON. `fnGetLogs`
  (`src/lib/server/functions/system/prd/logs/index.js`) normaliza ahora el flag a
  booleano real y acepta ambos caminos, manteniendo el default compacto si no se envía.

### Changed

- **Contrato MCP y documentación del logging al día con el read path.** La herramienta
  `get_system_logs` documenta la respuesta como **array plano** (sin envelope
  `{data: []}`); que con `lightweight=false` las filas incluyen `query`/`body`/`params`
  (nivel 2+) y `req_headers`/`res_headers`/`response_data`/`message` (nivel 3+); la
  descripción del parámetro `lightweight` lista esas columnas; y el `out.schema` enumera
  los 20 campos por fila con su nivel de captura. `src/docs/logging/README.md` gana la
  sección "Reading back what was captured" y `src/docs/logging/AI_SKILL.md` amplía su
  "How to inspect".

---

## [13.12.2] - 2026-09-28

### Fixed

- **`type` de una AppVar no estaba cerrado en ningún sitio, y el desajuste ya había
  costado datos reales.** `type` era un `STRING(25)` sin validador —a diferencia de
  `name`, que sí lo tiene—, así que cualquier cliente (GUI, MCP, `curl`) podía
  escribir cualquier cadena y nada la rechazaba. De ahí que existieran **cuatro listas
  de tipos sin coincidir en nada**:

  | Dónde | Tipos que conocía |
  |---|---|
  | Semillas reales de AppVars | `json` · `string` · `number` · **`boolean`** |
  | `switch` de `parseAppVar` | `number` · `json` · `object` · `js` + `default` |
  | Desplegable Lang de la GUI | `none` · `html` · `js` · `json` · `sql` · `xml` · `string` · `number` |
  | `object` | Exactamente duplicado de la rama `json`. No lo producía ni lo ofrecía nadie. |

  Ahora hay un conjunto canónico en `src/lib/db/appvarType.js`, un validador en el
  modelo que **cubre todos los caminos de escritura** —los seeds, el restore, `create`,
  `bulkCreate`—, y un 400 con sugerencia desde `upsertAppVar`:

  ```
  POST /api/system/app/var/prd   { "type": "strin" }
  → 400 INVALID_APPVAR_TYPE
      Invalid AppVar type "strin": valid types are boolean, html, js, json, none,
      number, sql, string, xml, object. ... Did you mean "string"?
  ```

  `object` se acepta y se reescribe a `json` en vez de rechazarse: no lo produce nadie,
  pero una fila que lo traiga en un backup debe poder restaurarse, y rechazarla
  convertiría un backup existente en un restore parcial.

- **Un flag `boolean` sembrado como el string `"true"` se leía como encendido estando
  apagado.** La app `system` siembra `$_VAR_RESET_EMAIL_ENABLED` y
  `$_VAR_RESET_TELEGRAM_ENABLED` con `type: "boolean"`, y el seed las guardaba como el
  **texto** `"true"`: `json_typeof(value)` devolvía `string`. `parseAppVar` no tenía
  rama para `boolean`, así que entregaba esa cadena al runtime, y en JavaScript
  **el string `"false"` es *truthy***. Cualquier consumidor que escribiera
  `if ($_VAR_RESET_EMAIL_ENABLED)` habría visto el flag apagado como encendido.

  El seed ahora siembra un booleano JSON de verdad, y `parseAppVar` tiene rama para
  `boolean` que entrega siempre un booleano. El vocabulario (`true` / `1` / `yes` /
  `on`) estaba **duplicado** entre `parseAppVar` y `isFlagEnabled` en `src/lib/db/user.js`;
  ahora los dos leen la misma constante, que es lo que evita que vuelvan a separarse.

  Esto **no cambia** el fail-open de `isFlagEnabled` ante una fila ausente: esa es una
  pregunta de existencia, no de valor, y sigue viviendo donde estaba.

- **Los seeds traían el defecto de 13.12.1 escrito dentro.** Tres AppVars de tipo
  `string` estaban sembradas con 2 y 3 capas de comillas acumuladas:

  ```
  $_VAR_ZZ_FLOW_MARKER       "\"\\\"\\\\\\\"before_create_app\\\"\\\"\"\""   → "before_create_app"
  $_VAR_ZZ_TEST_PROBE        3 capas                                          → "ok"
  $_VAR_FETCH                2 capas                                          → "https://fakestoreapi.com/carts"
  ```

  Un despliegue nuevo las sembraba **dañadas de fábrica**. Corregidas.

### Added

- `dev/test/appvar_types_test.js` y `dev/test/appvar_end_to_end_test.js` (46 casos).
  Fijan el contrato por tipo, atan las cuatro listas entre sí para que un tipo nuevo
  tenga que declararse en todas, y cubren lo que ninguna de las dos anteriores comprobaba:
  que `parseAppVar` entrega el valor **sin entrecomillar**, y que tres ciclos seguidos de
  backup y restore no mueven la columna. Sin esto, volver a poner `JSON.stringify` en la
  rama `default` pasaba inadvertido.

### Changed

- Un AppVar con un tipo desconocido ahora devuelve **400** en lugar de aceptarse en
  silencio. Es un cambio de comportamiento observable por quien llame al endpoint, pero
  solo afecta a tipos que ya estaban rotos: nadie podía leerlos ni editarlos.

---

## [13.12.1] - 2026-09-28

### Fixed

- **Una variable de tipo `string` llegaba al runtime con comillas alrededor, y cada
  backup de la app le añadía un par más hasta dejar el valor inservible.** Todo cabe en la
  rama `default` de `parseAppVar` (`src/lib/db/app.js`), que hacía
  `JSON.stringify(appvar.value)`. El modelo ya deserializa la columna `json` antes de
  que el valor llegue ahí, así que esa llamada solo servía para volver a entrecomillar
  lo que el usuario había escrito:

  ```js
  // $_VAR_CNX de type "string", written in the GUI as: caracol
  // column json stores:  "caracol"        (correct: a JSON string)
  // runtime handed to the endpoint:  "caracol"   ← with the quotes as characters
  ```

  Afectaba a los tipos sin rama propia —`string`, `none`, `html`, `sql`, `xml`— y
  **no** a `number`, `json`, `object` ni `js`, que ya devolvían su valor intacto. Por
  eso el síntoma era a medias: una variable `json` se veía bien al lado de otra
  `string` que no lo estaba, y no dependía de la variable sino de su **tipo**.

  Lo que lo hacía irreversible es que el defecto se realimentaba a sí mismo.
  `getAppBackupById` serializa el árbol **ya parseado**, así que el backup guardaba el
  valor entrecomillado; el restore lo escribía de vuelta en la columna `json`, y ahí
  quedaba como texto con comillas dentro de la cadena. Medido contra PostgreSQL
  real, con tres ciclos de "Backup All" → "Restore All" de la GUI:

  ```
  original:  "caracol"
  ciclo 1:   "\"caracol\""
  ciclo 2:   "\"\\\"caracol\\\"\""
  ciclo 3:   "\"\\\"\\\\\\\"caracol\\\\\\\"\\\"\""
  ```

  Un valor de configuración—credenciales SMTP, un token, una URL— deja de ser usable
  al cabo de un backup, y no hay forma de distinguirlo del que el usuario escribió
  porque en pantalla ya se ve con las comillas que ganó por el camino.

  El arreglo es devolver el valor tal cual. Los cuatro tipos con rama propia no
  cambian, así que para ellos esta versión no es una diferencia observable.

  **Para quien ya tenga variables dañadas:** el arreglo evita que seguían, pero no
  repara lo que ya está corrupto. Una variable con las comillas acumuladas sigue
  saliendo con ellas, porque ahora el runtime la devuelve tal cual, sin adivinar que
  había que desenvolverlas. Hay que corregirlas a mano o con una migración que
  deshaga las capas una a una.

  Verificado con la corrección: `parseAppVar` devuelve el valor sin entrecomillar en
  los nueve casos de tipo contra tipo; tres ciclos seguidos de backup y restore ya
  no tocan la columna; el runtime entrega `caracol` para `string` y `none`, `{"a":1}`
  para `json` y `7` para `number`. Packet completo 45/45.

### Changed

- El editor de variables de la GUI sigue como estaba: se comprobó con la pantalla
  real, tres guardados seguidos sin tocar el valor, y el `POST` de
  `/api/system/app/var/prd` manda el mismo valor cada vez. La escritura nunca añadió
  las comillas; solo las hacía visibles un valor que ya venía alterado de antes.

## [13.12.0] - 2026-09-28

### Added

- **El handler `SQL` HANA se ha comprobado contra un HANA de verdad, y eso ha destapado un
  tercer defecto del arreglo de la 13.11.33.** La suite de la 13.11.33
  (`sql_hana_comments_test.js`) comprueba el texto que el sustituidor entrega al driver, y
  para eso no necesita base de datos. Lo que no comprobaba es lo que hace el **motor** con
  ese texto, y ahí faltaba un síntoma entero:

  ```sql
  /* el filtro real es $name */   SELECT ... WHERE name <> $name
  → HTTP 500  Too many parameters for the SQL statement
  ```

  Si el comentario mencionaba un nombre que **también** era un marcador real, los dos se
  sustituían y la sentencia llegaba con un `?` de más para los que HANA contaba. Es el
  síntoma más incómodo de los tres porque parece otro cosa: el mismo nombre no hace nada
  malo salvo que colisione por casualidad con un parámetro de la petición, así que si un
  endpoint funcionaba dependía del payload con el que lo llamaran. Ninguna prueba sobre el
  texto sustituido puede verlo, porque la cuenta la hace el driver.

  La cobertura nueva es `dev/test/hana_comments_live_test.js`: **21 casos** que llaman por
  HTTP a endpoints efímeros del handler HANA, el mismo camino que un cliente, contra un
  `hanaexpress` con el tenant `HXE`. Pasan los 21, y **revirtiendo solo el estado de
  comentario del sustituidor fallan 10**, que es la comprobación de que los hace pasar el
  arreglo y no la casualidad. Está fuera del packet, como las demás de motor real, y a
  diferencia de PostgreSQL y MSSQL necesita el esquema `items`/`counters` sembrado a mano.

  Dos cosas más que solo el live podía resolver:

  - **`uid` / `pwd` funcionan**, la pareja que documenta el `AI_SKILL` del handler, y no
    solo `user` / `password`, que es la que prefiere el driver. No era una suposición: el
    techo de credenciales de la `connection_override` nombra las cuatro formas, y sin
    connectarlas no había forma de saber cuáles acepta de verdad el pool.
  - **El defecto del apostrofe necesita un número *impar* de comillas en el comentario para
    morder.** `/* don't, really don't */` tiene dos, y el alternador de comillas antiguo se
    compensaba solo; `/* it's a note */` tiene una, y no. Dos de los casos pasan contra el
    parser roto por pura casualidad, que es la medida justa de lo fino que era ese código.

  Regresión del handler con los tres motores levantados: matriz de 52 comprobaciones,
  **52 pass / 0 fail**.

### Changed

- El `AI_SKILL.md` del handler HANA y el `dev/test/README.md` cuentan los tres síntomas
  con su mensaje real, incluido el que solo aparecía en vivo.

## [13.11.33] - 2026-09-28

### Fixed

- **El mismo defecto, en el handler `SQL` HANA, seguía vivo.** El arreglo de la 13.11.32
  se hizo sobre Sequelize, y HANA no usa Sequelize: lleva su propio sustituidor
  (`construirComandoHana`, en `handler/sqlHana.js`), que convierte `:nombre` y `$nombre` en
  `?` posicionales antes de entregar el texto al driver. Ese bucle llevaba cuenta de
  comillas y nada más, así que un comentario era indistinguible del código, y salían dos
  fallos:

  1. `/* sale de $_VAR_HANA_DB */` se leía como un marcador sin valor y la consulta moría
     con `Missing parameter value for $_VAR_HANA_DB` → **500**. Es el mismo síntoma que
     se corrigió en `SQL`, y por la misma razón: `$_VAR_…` tiene exactamente la forma de
     un marcador nombrado.
  2. **Más traicionero, y este no lo había detectado nadie.** Un apostrofe dentro de un
     comentario —`/* it's a note */`, o `-- don't filter`— alternaba el estado de comillas
     y lo dejaba **pegado**. A partir de ahí el sustituidor creía que seguía dentro de una
     cadena, así que los marcadores **reales** que vinieran después ya no se veían: `$a`
     viajaba literal a la base de datos, sin valor. La consulta llegaba al motor con un
     `$a` suelto y la respuesta era un error de sintaxis de HANA, en lugar del fallo claro
     del caso 1. Un comentario neutro convertía un filtro en un error de sintaxis.

  El arreglo añade al bucle el estado de comentario (`--` hasta el fin de línea, `/* … */`
  de bloque), de modo que dentro de un comentario no se lee ni una comilla ni un marcador.
  Para llegar hasta ese bucle hizo falta sacarlo de `executeQuery` a una función exportada,
  `construirComandoHana()`: es trabajo de cadenas sin tocar el pool, y hasta entonces no
  había forma de probarlo sin un HANA delante. Aquí **no** hace falta neutralizar nada, al
  contrario que en `SQL`: HANA ya recibe los `?` puestos, así que el texto del comentario
  llega al driver **intacto**, tal cual lo escribió el autor.

  **Para el autor de endpoints:** los comentarios vuelven a ser seguros en HANA, y da igual
  si mencionan el nombre de una AppVar, un `:nombre`, un `$nombre` repetido, o si llevan
  comillas y apóstrofos dentro. Un `$nombre` o `:nombre` dentro de un literal o de un
  identificador entrecomillado nunca se tocó y se sigue sin tocar: es lo que escribió el
  autor. `@nombre` no es marcador en este handler —el `@` solo se quita de las **claves**
  del body, no del SQL— y eso tampoco cambia.

  Detalle en el `AI_SKILL.md` del handler HANA. Cobertura en `dev/test/sql_hana_comments_test.js`:
  30 casos, puro y sin HANA delante, y falla 14 de 30 contra el bucle anterior. El tercer
  síntoma del defecto —que solo se ve con una base delante— se documenta en la 13.12.0.

- **`:nombre` y `@nombre` dentro de un comentario, en el handler `SQL`.** Comprobado que
  nunca fueron un problema y no hacía falta arreglar nada, pero conviene dejarlo escrito
  porque son las dos cosas que alguien da por perdidas después de sufrir el defecto del
  `$`:

  - `:nombre` va por `injectReplacements` de Sequelize, que es un escáner a mano y **sí**
    distingue comentarios, literales, identificadores entrecomillados y cuerpos
    `$$…$$`. Dentro de un comentario no se toca, ni antes ni después del arreglo.
  - `@nombre` **no es marcador** en este handler. El `@` se quita del prefijo de las
    **claves** del body, para que una clave `@name` ate a `$name`; en el texto SQL un
    `@name` no se sustituye nunca y viaja literal al motor. En MSSQL eso es una variable
    T-SQL, así que en un comentario es doblemente inerte.

## [13.11.32] - 2026-09-28

### Fixed

- **Un `$nombre` escrito dentro de un comentario tumbaba la consulta entera en el handler
  `SQL` y `SQL_BULK_I`.** Escribir el nombre de una variable de aplicación en un comentario
  —`/* sale de $_VAR_MSSQL_TEST */`— hacía que el endpoint devolviera **500** con
  `Named bind parameter "$_VAR_MSSQL_TEST" has no value in the given object`, aunque el
  comentario no significara nada para el motor. La causa era que el escáner del handler ya
  sabía distinguir un `$nombre` real de uno que vive en un comentario, pero ese
  conocimiento nunca llegaba a la sustitución: la hace Sequelize, con una regex
  (`sql.replace(/\B\$(\$|\w+)/g, …)`, en `dialects/abstract/query.js`) que no ve
  comentarios. El otro camino de sustitución de Sequelize, `injectReplacements` (`:nombre`,
  `?`), nunca sufre esto porque es un escáner a mano; esa asimetría era el defecto entero.

  Lo que se hace es intercalar un espacio entre el `$` y el nombre **dentro del comentario**
  (`$_VAR_X` → `$ _VAR_X`), que es justo lo que hace que la regex deje de casar, y que para
  la base de datos es inerte: el comentario sigue siendo un comentario con el mismo texto.
  El espacio tiene que ir detrás del `$`; puesto delante, el `$` sigue pegado al
  identificador y la regex casa igual.

  El parche se instala en `ConnectionPool.js`, en `buildSequelize()` —el único sitio del
  proyecto donde nace una instancia Sequelize de endpoint—, así que cubre los endpoints que
  ya existen y los que se creen después sin tocar la definición de ninguno. Se sombrea
  `dialect.Query` con una subclase **de esa instancia** y no se asigna
  `dialect.Query.formatBindParameters`, porque `Query` vive en el prototipo de la clase del
  dialecto y las instancias del mismo motor comparten ese mismo objeto: una asignación
  normal las cambiaría a todas, incluida `lib/db/sequelize.js`, que es la conexión propia de
  la plataforma.

  **Para el autor de endpoints:** se acabaron los 500 por menciones en comentarios. Da igual
  si el comentario es de línea, de bloque, multilínea, o si menciona un nombre que también
  es un parámetro real de la consulta.

- **Un `$nombre` dentro de un literal de texto devolvía 200 con el dato cambiado.** El caso
  hermano, que era peor porque no se veía: `SELECT 'coste: $name'` contestaba HTTP 200 y el
  literal volvía como `coste: @name` — Sequelize sustituye el `$nombre` del literal por el
  valor del parámetro, y quien consume la respuesta no tenía forma de saber que lo que leyó
  no es lo que se escribió. Con un `"identificador entrecomillado"` igual, y con un cuerpo
  `$$…$$` de PostgreSQL.

  Aquí **no** se neutraliza, porque neutralizarlo exigiría reescribir el literal con
  concatenación —`+` en T-SQL, `||` en el resto—, que depende del dialecto, cambia el texto
  que recibe el cliente, y no se puede aplicar ni a un identificador entrecomillado ni
  dentro de un cuerpo `$$…$$`, donde no hay por dónde partirlo. En su lugar, la consulta se
  **rechaza con un 400** explicando el conflicto. Para las consultas que ya fallaban, es una
  mejora; para las que "funcionaban" con el dato alterado, es el fin de un 200 que mentía.

  **Para el cliente que llama a un endpoint:** es un cambio observable. Una consulta con un
  `$nombre` dentro de un literal o de un identificador entrecomillado que antes respondía 200
  ahora responde 400, con el motivo en el campo `error`. Para llegar a ese 400 antes
  tenía que venir en el `bind` de la petición el nombre del parámetro; si no coincidía con
  ninguno, la consulta reventaba con otro 500. El error lleva internamente
  `code: "SQL_BIND_INSIDE_LITERAL"`, que va al log del servidor; el cuerpo de la respuesta
  es `{ error, trace_id }` como el de cualquier otro error del handler.

  **Para el operador:** esto **no** es "nada que migrar". El guard es correcto y no se
  retira, pero un endpoint `SQL` ya publicado con un `$nombre` dentro de un literal deja de
  responder 200 y pasa a responder **400 en todas las llamadas** en cuanto se actualiza la
  librería. No hay aviso al guardar, al desplegar ni al arrancar: el síntoma vive solo en el
  log de runtime, y un consumidor que ignore el cuerpo del error puede tomarlo por un
  resultado legítimo (así se observó en producción: 492 respuestas 400 en 9 s leídas por un
  orquestador como "este convenio tiene pendientes"). Antes de actualizar hay que auditar los
  endpoints `SQL` que ya existen —`npm run audit:sql-binds`, añadido en la 13.12.7— y, para
  el patrón `'…$nombre…'`, la corrección en T-SQL es conservar el literal concatenado
  (`N'$' + N'nombre'`) o sacar ese texto del SQL.

  Pruebas: `dev/test/sql_comments_test.js` (contra MSSQL real, 19 casos) y los 48 casos de
  `dev/test/sql_param_detection_test.js` para la parte pura.

## [13.11.31] - 2026-09-27

### Added

- **`stop_interval_task_run`: detener una corrida de interval task ya lanzada.**
  Antes no había forma de cortar una ejecución en vuelo: `exec_time_limit` (timeout) era el único
  backstop y deshabilitar la tarea solo evitaba corridas futuras. Ahora el worker registra un
  `AbortController` por corrida en vuelo y la nueva herramienta (POST `/interval_tasks/stop`,
  tool `stop_interval_task_run`) pide cortar el fetch real, con ack del worker para no prometer un
  aborto que no se confirmó. La corrida queda registrada como **estado 5 (aborted)** tanto en la
  tarea como en `ofapi_intervaltask_run`, y el filtro de historial lo acepta. Un aborto NO cuenta
  como fallo: no toca `failed_attempts`, no dispara backoff y no puede auto-deshabilitar; el
  horario se mantiene. Si la corrida ya terminó, responde `stopped: false` con
  `reason: "NOT_RUNNING"`.

  **Para el operador:** nada que migrar: el worker (`src/lib/timer/worker.js`), el supervisor
  (`src/lib/timer/tasks.js`) y el seed del endpoint van con el despliegue normal.

  **Para agentes y clientes:** nueva herramienta de escritura con contrato `{stopped, reason,
  message}`; 400 si falta `idtask`, 404 si no existe o no es UUID. Detalle en
  `src/docs/interval_tasks/AI_SKILL.md`.

### Changed

- **La versión del proyecto dejó de vivir en dos ficheros: `src/lib/server/version.js`
  desapareció.** La única fuente es `package.json`, que ahora lee `getVersion.js` en el
  arranque (`import.meta.url`, no el cwd). El modo de fallo que cerró la entrada `Fixed` de
  la versión anterior —un bump que no pasaba por `npm run set_version` dejaba el
  `version.js` desincronizado y la plataforma servía otra versión— ya no es representable:
  no hay segundo fichero que olvidar. `set_version.js` solo sube el parche en
  `package.json`, y `version_sync_test.js` sigue atando los tres sitios que importan (la
  constante exportada, lo que responde `/api/system/server/version/prd` y la entrada más
  reciente del CHANGELOG), porque el tercero sigue siendo la otra mitad del mismo commit.

  **Para el operador:** nada que hacer en el despliegue. Quien consuma la versión sigue
  leyéndola del mismo endpoint; solo cambia el origen interno del número.

### Fixed

- **Los handlers FUNCTION no podían llegar al worker: el wake de `run_interval_task_now`
  (y `reset_interval_task_attempts` y `delete_interval_task`) era un no-op silencioso.**
  `reply.openfusionapi.server` solo se adjuntaba cuando `handler == "JS"`, así que
  cualquier handler FUNCTION del app `system` (incluido el nuevo `stop_interval_task_run`)
  veía `TasksInterval === undefined` y la orden se descartaba sin error: `run_now` seguía
  funcionando pero la corrida solo arrancaba en el siguiente ciclo (hasta 60 s después),
  y el stop habría respondido `WORKER_UNAVAILABLE`. Ahora `serverApi` se expone a todos
  los handlers y la orden llega al worker de inmediato.

  **Para el operador:** nada que migrar; es un cambio de flujo que va con el despliegue.

## [13.11.30] - 2026-09-27

### Fixed

- **La versión que informaba la plataforma era falsa.** `GET /api/system/server/version/prd`
  —el endpoint que el README documenta para comprobar qué se ha instalado— respondía
  `13.11.15` con el árbol en `13.11.29`: **catorce parches de retraso**, y nada en el repo
  lo delataba.

  La causa es que el número de versión vive en dos sitios y solo uno se regenera.
  `set_version.js` lee `package.json`, le suma uno al parche, lo escribe ahí **y escribe a
  mano `src/lib/server/version.js`**. Ese segundo fichero es el que importa el endpoint, a
  través de la constante de `fnGetServerVersion` (`src/lib/server/functions/system/prd/index.js`).
  Basta con subir la versión en `package.json` sin pasar por `npm run set_version` para que
  el commit parezca completo y la plataforma siga diciendo otra cosa. Ninguna vez en catorce
  commits alguien se dio cuenta, porque no había nada que lo dijera.

  Medido antes y después, no deducido:

  ```
  $ curl localhost:3999/api/system/server/version/prd
  {"version":"13.11.15","ddbb":"sqlite"}
  $ node -p "require('./package.json').version"
  13.11.29
  ```

  Con `13.11.30` los tres sitios —`package.json`, `src/lib/server/version.js` y la entrada
  más reciente de este CHANGELOG— dicen lo mismo, y el endpoint responde
  `{"version":"13.11.30",...}`.

  Consecuencia práctica más allá de la trazabilidad: si el despliegue compara la versión que
  devuelve la API con la que espera para continuar, esa comparación llevaba catorce parches
  decidiendo sobre un número que no era el del código.

- `dev/test/version_sync_test.js`: suite pura, registrada en el packet, que vigila los tres
  sitios. No se queda en comparar dos ficheros: el paso 2 llama a `fnGetServerVersion` de
  verdad y comprueba que lo que sale por la API es esa versión, porque la deriva importaba
  justo por eso. Con `version.js` desincronizado da `13.11.15` contra `13.11.29`; con el
  endpoint desconectado de la constante da `0.0.0` contra la de `package.json`; y con el
  bump sin entrada en este CHANGELOG, el paso 3. Los tres se comprobaron en rojo.

### Changed

- **El `idtask` de las interval tasks dejó de ser un entero autoincremental y es un UUID.**
  `note` deja de participar en cualquier llave y queda como etiqueta de texto libre para el
  humano — puede repetirse o faltar sin romper nada.

  La causa: un `idtask` autoincremental designa una fila de *esta* base en *este* instante, y
  la identidad de una tarea tiene que valer entre instancias. El seed declaraba los ids 2..6
  y el seeder los descartaba dejando que la base asignara 1..5, así que el arranque siguiente
  encontraba el idtask=3 del seed ("events scan") apuntando a la fila 3, que contenía el
  *digest* —ambas tareas comparten endpoint— y la pisaba; el digest se reinsertaba como fila
  nueva y quedaba una "events scan" duplicada disparando cada 60 s. El restore del backup
  intentaba arbitrar esto con `(idendpoint, note)` como clave natural, y la `note` no lo es:
  es opcional y puede repetirse, de modo que dos tareas sin nota colapsaban en el mismo match
  y el restore les heredaba el idtask a cualquiera de ellas, dejando el historial de
  `ofapi_intervaltask_run` apuntando a la tarea equivocada.

  Ahora el UUID genera la identidad y viaja en el backup. El restore honra el `idtask` del
  backup (lo inserta tal cual si no existe), el seed declara los UUIDs fijos de sus 5 tareas
  y `validateSystemTasks` los comprueba por id en vez de por `(idendpoint, note)`.

  **Para el operador (despliegue):** es un cambio de esquema. Hay que soltar las dos tablas
  `ofapi_intervaltask` y `ofapi_intervaltask_run` y dejar que el arranque las recree con el
  esquema UUID; la reconstrucción recrea las 5 tareas del seed con sus UUIDs fijos y el
  historial de ejecuciones (**`ofapi_intervaltask_run`**) se pierde — era descartable. Un
  backup de aplicación tomado antes de la migración se restaura igual: trae `idtask`
  enteros, que no se consultan contra la columna uuid (sería `22P02` en PostgreSQL y
  tumbaba el restore entero) y se insertan con un UUID nuevo.

  **Para quien llama a la API o al MCP:** `idtask` sale y entra como **string UUID** (los 5
  esquemas MCP de la app `system` pasaron de `integer` a `string` + `format: uuid`). Un
  `idtask` inexistente sigue siendo 404 — no se crea una tarea con ese id. Los `dev/test`
  con el contrato (`interval_task_upsert_test.js`, `backup_restore_test.js`) se actualizaron,
  y el paso 7b de `backup_restore_test.js` fija la regresión exacta del bug: dos tareas del
  mismo endpoint sin `note` sobreviven a un restore sin pisarse.

## [13.11.29] - 2026-09-27

### Documentation

- `README.md`: sección nueva, **«🌱 The Seed And Your Data»**, que dice qué le hace un
  arranque a una base de datos que ya tiene datos. Antes solo había una línea suelta dentro de
  las notas de operación, y no recogía lo que más importa al operador.

  La línea anterior no era inexacta, pero sí insuficiente: `BUILD_DB=true` no es un
  instalador de una sola vez —en **cada** arranque corre `dbAPIs.sync({ alter: true })` y se
  vuelven a aplicar las apps, usuarios, api clients, métodos y tareas por defecto—, y eso no
  se decía en ninguna parte. Ahora queda escrito, y con el detalle que faltaba:

  - **Qué reemplaza un arranque.** Para un endpoint que está en el backup de `system` o
    `demo`: el código editado vuelve al del seed (también si se editó por
    `POST /api/endpoint`), un `enabled: false` vuelve a `true`, y un endpoint del seed que se
    borró se repone. Es lo correcto para un backup, y `system` es la app de administración:
    sus endpoints se mantienen en `src/lib/db/default/`, no a mano.
  - **Qué no toca.** Los endpoints que **no** están en ese backup son del operador: su
    código, su `enabled`, su bloque `mcp`, y las app vars, tareas de intervalo y usuarios de
    cualquier app. También los endpoints que se añadan a `system` o a `demo`.
  - **La política de la propiedad del `mcp.name`**, con el mensaje del log tal cual sale y la
    razón de que se desactive además de quitarse el nombre: el listado de herramientas filtra
    por `mcp.enabled` y no mira el nombre.
  - **Que un cambio revertido no está perdido**: cada escritura deja copia en
    `ofapi_endpoint_bkp` y `POST /api/endpoint/restore` la recupera. La excepción es el
    esquema, que va justo en el punto siguiente.
  - **Que el esquema es del código.** `sync({ alter: true })` hace que las tablas coincidan con
    los modelos de `src/lib/db/models.js`: una columna que el modelo no conoce se dropea. Es
    deliberado —la base no se edita a mano, se cambia el modelo— y es la única parte del
    arranque que destruye algo sin copia en ninguna parte.

  Todo lo anterior está medido en PostgreSQL y en MSSQL, y la parte del borrado por conflicto
  de nombre MCP es lo que arregla 13.11.28.

## [13.11.28] - 2026-09-27

### Fixed

- **El arranque ya no borra endpoints que no están en el backup.** Al aplicar el seed
  (`defaultApps()` → `restoreAppFromBackup`), un endpoint del operador que compartiera
  `mcp.name` con uno del backup **desaparecía** de la base, y el único rastro era una línea
  de log con un UUID y las palabras `before restore`, que leen como un paso mecánico del
  restore. Medido de punta a punta en PostgreSQL y en MSSQL, y por la API sin tocar la base
  a mano: `DELETE /api/endpoint` sobre un endpoint del seed, `POST /api/endpoint` para crear
  uno propio reutilizando su `mcp.name`, reinicio, y el endpoint propio ya no está. Se
  llegaba con un `Endpoint.destroy` sin backup previo, y un backup no puede borrar lo que no
  trae.

  Ahora se distinguen los dos casos que antes se trataban como uno:

  | El que tiene el nombre | Qué hace el arranque |
  |---|---|
  | Es un endpoint **del propio backup** (una versión anterior del seed lo dejó en otra ruta y conservó el `mcp.name`) | Se borra, como siempre. Sin esto el seed deja de reponer sus propios endpoints, y eso también falla en silencio. |
  | Es un endpoint **propio del operador** | **Conserva su fila** y deja de exponerse como herramienta MCP: se le quita el `mcp.name` en disputa y se pone `mcp.enabled = false`. |

  Desactivar además de quitar el nombre no es un detalle: el listado de herramientas MCP
  filtra por `mcp.enabled` y no mira el nombre, así que un `enabled` sin `name` sería una
  herramienta expuesta con el nombre vacío. Sin `mcp.name` el conflicto tampoco se repite en
  el siguiente arranque.

  El mensaje del log dice ahora de quién era el endpoint —su `resource`, su `method`, su
  `environment`— y que conserva la fila, en vez de un UUID suelto. El nombre MCP lo gana el
  seed porque el backup es la fuente de verdad de `system` y `demo`.

  Lo que el arranque **sí** sigue haciendo, y es lo correcto para un backup: revertir el
  código editado, reactivar lo que se desactivó y reponer lo que se borró, en los endpoints
  que el backup trae. Lo que no puede es tocar los que no trae.

- `dev/test/mcp_conflict_on_restore_test.js`: suite nueva, registrada en el packet, que
  ejecuta la función real contra un doble de `Endpoint` y comprueba qué caso toma cada
  endpoint. Un `grep` sobre el fuente no distinguiría nada: pasaría con el `destroy`
  escribiendo en una rama muerta, y pasaría también con el `destroy` correcto, que se queda
  para los endpoints que sí son del backup.

## [13.11.27] - 2026-09-27

### Changed

- `dev/test/README.md`: el apartado sobre el único fichero que lee la base de datos cuenta
  ahora que desde 13.11.25 también **escribe** en ella. Explica por qué —el lote de limpieza no
  puede borrar por la API al usuario `as_admin` que la propia suite crea, porque esa protección
  es correcta— y por qué el borrado se hace en el mismo orden que `deleteUser`. Es una razón
  más para que ese fichero no entre en el packet como suite.

---

## [13.11.26] - 2026-09-27

### Fixed

**La comprobación de huérfanos comparaba contra el número de tareas de intervalo de un seed que ya
no existe.** Cierra el segundo colateral que 13.11.24 dejó documentado, y con él el último `FAIL`
de `mcp_exhaustive_validation.js`.

```js
const dbTasks = db.prepare("SELECT COUNT(*) AS n FROM ofapi_intervaltask").get().n;
check("solo quedan las tareas de intervalo seed (1 disable y 1 cleanup)", dbTasks === 2, `n=${dbTasks}`);
//                                                                                   ^^ el numero
//                                                                               y el comentario
```

El `=== 2` llevaba un comentario que explicaba de dónde salía el 2, y el seed de hoy crea **5**:
limpieza de recuperaciones, dos de avisos de admin, uno de grupos de app y uno de poda del log de
auditoría. Los cinco son legítimos y `enabled=1`.

**Poner 5 habría sido el arreglo fácil y el equivocado.** No afloja una aserción: la aserción
—«no ha quedado nada de lo que la suite creó»— seguía siendo correcta, lo caducado era el número
de la derecha. Y un número escrito a mano se pudre otra vez en cuanto el seed crezca, que es
justo lo que pasó.

Lo que no puede pudrirse es una **foto**. El preflight toma la tabla antes de que la suite toque
nada, y el lote de limpieza la compara:

```js
const intervalTasksAtStart = db.prepare("SELECT idtask, note FROM ofapi_intervaltask ORDER BY idtask").all();
// …al final…
check("ninguna tarea de intervalo creada por la suite sobrevive, y ninguna del seed desaparece",
  sobran.length === 0 && faltan.length === 0, /* … */);
```

Si el seed crece, la foto crece con él y la comparación sigue valiendo. Se comparan `idtask` y
`note`, no estados, porque el planificador va cambiando `enabled` y `status` de las suyas mientras
la suite corre y eso no es que la suite haya dejado nada.

**El detalle nombra qué filas sobran o faltan**, no cuántas, que es la diferencia entre un fallo
diagnosticable y otro que obliga a ir a mirar la tabla.

**Verificación, por las dos vías.** En rojo, con una fila de más y una de menos insertadas en una
copia del fichero justo después de la foto: el check nuevo nombra las dos —
`sobran=6:Tarea Inventada Por La Prueba` y `faltan=2:Admin Alerts - events scan`— frente al
`n=5` mudo del check viejo. Y con `antes=5 despues=5`: **el recuento bruto era idéntico**, así que
el `=== 2` no habría dicho ni una palabra de qué estaba mal. En verde, base creada desde cero:
**79/79**, y el fichero sale con 0 por primera vez.

---

## [13.11.25] - 2026-09-27

### Fixed

**`mcp_exhaustive_validation.js` exigía borrar por MCP un usuario que la propia suite había creado
como `as_admin`, y la comprobación que lo detectaba no decía por qué.** Cierra el primer
colateral que 13.11.24 dejó documentado. **El defecto es de la suite, no del producto.**

El actor de estas llamadas es la api key del app `system`, y ese usuario no es `as_admin`; el
usuario A sí lo es, porque el BUG-8 necesita que lo tenga. La ruta hace lo correcto:

```json
{"error":"Permission denied: cannot delete an as_admin account."}
```

El usuario B, creado sin permisos, se borra sin problema. O sea: una cuenta sin `as_admin` no
puede borrar una con `as_admin`, y esa protección **no se toca**. Arreglarlo debilitando la ruta
para que la limpieza de un test sea más cómoda sería arreglar el producto desde el test.

Lo que corresponde es lo que un lote de limpieza promete de verdad: que la plataforma se niegue y
que el huérfano desaparezca igualmente.

```js
// antes: espera algo que por diseño no puede pasar, y sin detalle que lo explique
check("user_delete A", !delU.isError && delU.data?.success === true);

// ahora: comprueba el denegado correcto, y limpia por la base en el orden de `deleteUser`
const denegado = delA.isError && /cannot delete an as_admin account/.test(String(delA.data?.error || ""));
check("user_delete A (as_admin) denegado al actor sin as_admin, por diseño", denegado, /* ... */);
db.prepare("DELETE FROM ofapi_password_recovery WHERE iduser = ?").run(userAId);
db.prepare("DELETE FROM ofapi_user WHERE iduser = ?").run(userAId);
```

El orden no es libre: `ofapi_password_recovery` va antes que `ofapi_user` porque es clave foránea,
y es el mismo criterio que usa `deleteUser` al borrar. El `as_admin` de A se queda en la base hasta
el final a propósito, porque hace falta para el BUG-8.

**De paso, los otros 16 checks que tampoco pasaban `detail`.** El defecto no era de esa línea sino
del fichero entero: de 68 llamadas a `check()`, **17 no tenían tercer argumento**, así que cuando
fallaban no decían nada. Con el arreglo son **0**. Los dos que comprobaban sintaxis ahora
recogen el mensaje del `catch` en vez de tragárselo, y el que verifies el código recuperado
distingue "0 chars" de "no devolvió código".

**Y una que no podía fallar nunca.** `check("servidor sigue vivo tras arranque de bot con token
falso", true)` tenía el segundo argumento constante. Ahora sondea de verdad, por el mismo endpoint
público que usa el preflight, y va en `try` porque `http()` no captura y `fetch` lanza si no hay
nadie escuchando: sin el, el escenario que esa comprobación existe para detectar —que el bot lo
tumbe— no daría un `FAIL` con motivo sino una excepción sin resumen.

**La comprobación de cascada no comprobaba cascadas.** Decía `no quedan filas de recuperación
para A (CASCADE)` y las dos cosas eran falsas: A ya no pasa por `deleteUser`, y `deleteUser` borra
las recuperaciones con un `destroy` explícito, no con una cascada. Ahora apunta a B, que sí pasa por
`deleteUser`, se llama como lo que verifica, y hay una segunda que cubre a los dos usuarios.

**Verificación, por las dos vías.** En rojo, con solo el bloque de `user_delete` en su estado
anterior —el resto del fichero intacto, porque revertirlo entero devolvería el fallo del punto 6—
: **74/77**, con `user_delete A` en `FAIL` y el `detail` vacío, y el de recuperación en `FAIL`.
En verde, mismo servidor y misma base: **78/79**, los dos fallos fuera y el único que queda es la
aserción caducada del punto 8. 77 → 79 comprobaciones, dos de ellas nuevas.

### Changed

- `dev/test/mcp_exhaustive_validation.js`: 17 comprobaciones con motivo de fallo, una tautología
  convertida en comprobación real, y el lote de limpieza de usuarios reescrito para no exigir lo
  que la plataforma no debe permitir.

---

## [13.11.24] - 2026-09-27

### Fixed

**`mcp_exhaustive_validation.js` leía la base de datos de una ruta que no es la de nadie, y no
había forma de decirle otra.** Cierra el punto 6 que 13.11.23 destapó al arreglar el punto 5.

```js
const DB_PATH = path.join(REPO_ROOT, "temporales", "ofapi12.sqlite");   // antes
const DB_PATH = path.resolve(
  process.env.OFAPI_TEST_DB_PATH?.trim() || path.join(REPO_ROOT, "temporales", "ofapi12.sqlite"),
);                                                                       // ahora
```

**El fallo era peor que no encontrar el fichero.** `DatabaseSync` **crea** el fichero si no
existe, así que en una máquina donde alguien lo creó a mano una vez, ahí sigue, con 0 bytes, y
la suite moría con `no such table: ofapi_password_recovery`: una queja sobre las tablas cuando
la causa es la ruta. Con el `TMPDIR` del packet, donde la plataforma escribe su SQLite en
`$TMPDIR/ofapi.sqlite`, no hay nada que leer y las comprobaciones que dependen de la base
fallaban por otra causa.

Es el mismo patrón y el mismo criterio que `OFAPI_BASE_URL` en 13.11.21–13.11.23, y con la misma
convención de normalización: **un valor inválido cae al por defecto, no a un valor degenerado**.
De ahí el `?.trim()`. Sin él, `OFAPI_TEST_DB_PATH="   "` es *truthy*, un `||` a secas lo deja
pasar y `path.resolve` devuelve la ruta absoluta de un directorio llamado con espacios. El
defecto —la ruta antigua— **no se mueve**: es lo que permite distinguir "arreglado" de
"cambiado de sitio".

Lo que no cubre el arreglo: `DATABASE_URL`. Este fichero abre SQLite con `node:sqlite` para
acuñar api keys firmadas con el `jwt_key` de una app igual que hace su procesador, así que
contra PostgreSQL, MSSQL o HANA **sigue sin poder ejecutarse**, y ahora se dice en su cabecera
en vez de que se descubra al usarlo.

**Verificación, por las dos vías.** En rojo, con `OFAPI_TEST_DB_PATH` apuntando a una base que
*sí* tiene `ofapi_password_recovery`: exit 2, `no such table`, y el check de `ctrl.as_admin`
(BUG-8) fallando por leer una base vacía. En verde, mismo comando: cero ocurrencias de las tres
firmas del rojo, 74/77 comprobaciones OK, y el fichero **llega por fin al final**, que antes no
llegaba. La regresión es `db_path_override_test.js`, nueva suite pura registrada en el packet
(41 → 42).

**Y un aviso, porque el arreglo destapa lo que tapaba.** El fichero moría en el lote R, antes
del lote de limpieza, así que la última tanda de comprobaciones **nunca se había ejecutado en
esta máquina**. Ahora se ejecuta, y de 77 salen 3 fallos. No son de este arreglo —este solo
cambia de dónde se lee— pero solo se ven porque este las desbloqueó:

- **`user_delete` vía MCP no borra al usuario `as_admin`** (el B, sin permisos, sí se borra), y
  en cascada se queda su fila en `ofapi_password_recovery`. El check que lo detecta no le pasa
  `detail` a `check()`, así que además pierde el motivo: **una comprobación que falla sin decir
  por qué es media comprobación**.
- **La aserción del seed está caducada.** Dice `dbTasks === 2` con el comentario «1 disable y 1
  cleanup», y el seed actual crea **5**: cleanup de recuperaciones, dos de avisos de admin, uno
  de grupos de app y uno de poda del log de auditoría. El número es un número mágico que se
  pudrió; el arreglo es que no se pudra.

Ninguno de los dos se toca aquí, porque son hallazgos nuevos y esta serie va de uno en uno. Quedan
documentados y pendientes de decisión.

### Changed

- `dev/test/README.md`: el apartado de ficheros huérfanos dice ahora de dónde lee la base
  `mcp_exhaustive_validation.js`, y por qué `DATABASE_URL` no le sirve.

---

## [13.11.23] - 2026-09-27

### Fixed

**Nueve ficheros más de `dev/test` leían mal la URL base. Ocho son suites del packet, así que
esto estaba en el camino de cada `npm test`.**

Cierra el punto 5 que 13.11.21 abrió y 13.11.22 contaba con las cifras exactas. De los
catorce ficheros que nombran un servidor, **los nueve que lo hacían mal lo hacen bien ahora**:
trece leen `OFAPI_BASE_URL` y el único que no, el runner, es porque no debe.

| fichero | antes | ahora |
|---|---|---|
| `bot_backup_test.js`, `bot_crud_test.js`, `bot_resilience_test.js`, `fetch_timeout_test.js`, `integration_test.js`, `mcp_exhaustive_validation.js` | `localhost:3000` escrito a pelo, sin override | `TEST_BASE_URL` |
| `cache_validation.js` | `CACHE_TEST_BASE_URL` | `OFAPI_BASE_URL`, con el nombre viejo de repliegue |
| `owasp_top10.js` | `OWASP_BASE_URL` | ídem |
| `ws_cache_events.js` | `WS_CACHE_TEST_BASE_URL` | ídem |

Los tres nombres privados se quedan como repliegue en vez de desaparecer: hoy funcionan, y
tirarlos sin avisar costaría una hora a quien los tenga puestos.

**La comprobación de las seis primeras no era la que parecía.** Con `OFAPI_BASE_URL` apuntando a
un puerto cerrado, cinco de las seis fallan con `ECONNREFUSED` y
`mcp_exhaustive_validation.js` falla por otra cosa. Y las tres del segundo grupo **no fallan en
absoluto**: `cache_validation.js`, `owasp_top10.js` y `ws_cache_events.js` arrancan su propio
servidor. No es un detalle: si la sonda de readiness no encuentra nada en el puerto de la URL,
hacen `spawn` de `src/server.js` con `PORT` tomado de esa misma URL, así que apuntar a un puerto
vacío no las rompe: se levantan ahí y probando lo de siempre, contra su propio servidor. Esa
razón es justo la que explica que tuvieran una variable con nombre propio.

Por eso el rojo hubo que medirse con otro instrumento. Se puso un servidor **falso** en el 3999
que contesta 200 a todo y **cuenta quién le habla**, y se comparó el código viejo con el nuevo
sobre la misma corrida:

| suite | código viejo, `OFAPI_BASE_URL=:3999` | código nuevo, `OFAPI_BASE_URL=:3999` | código nuevo, sin variable |
|---|---|---|---|
| `cache_validation.js` | salida 0, **0 peticiones** al falso | salida 1, **7 peticiones** | salida 0, 0 al falso |
| `owasp_top10.js` | salida 0, **0 peticiones** | salida 1, **3 peticiones** | salida 0, 0 al falso |
| `ws_cache_events.js` | salida 0, **0 peticiones** | salida 1, **3 peticiones** | salida 0, 0 al falso |

Cero peticiones con el código viejo es la prueba: se fueron a `localhost:3000` con la variable
puesta a otra cosa. Y que sin variable sigan en verde, con cero peticiones al falso, es lo que
confirma que el caso normal no se ha roto.

**Una decisión mía que estaba mal, corregida por medición.** Al derivar la URL base de
`ws_cache_events.js` escribí que su websocket **no** debía derivarse, porque montar a mano la URL
del protocolo parece inventarse una ruta que puede no ser la real. Al probar se vio que era
justo al revés: con la base en otro puerto y el websocket en el de por defecto, la suite fallaba
**sin `ECONNREFUSED`**, que es la forma más difícil de leer que hay. Lo que cambia con la
instancia es el host y el puerto, que es justo lo que trae la URL base; lo único que no se
inventa es la ruta del protocolo, que es fija y se conoce. Así que ahora se deriva la parte que
se sabe:

```js
const WS_URL =
  process.env.WS_CACHE_TEST_WS_URL ||
  `${BASE_URL.replace(/^http/, "ws")}/ws/system/websocket/server/prd`;
```

Con la base por defecto el valor es **byte a byte el mismo** que el de antes
(`ws://localhost:3000/ws/system/websocket/server/prd`), y `https` produce `wss`. El nombre
propio se respeta si está puesto: con `WS_CACHE_TEST_WS_URL` apuntando al falso, el handshake
llega al falso.

**Regresión:** el packet pasa de 41/41 a **41/41** con los nueve ficheros cambiados dentro,
0 fallos y 0 saltadas. Ocho de ellos se ejecutan en cada pasada del packet, así que el verde de
41/41 es la prueba de que el cambio no rompió ninguna.

**Un defecto que se ha visto de paso y que no se arregla aquí:** `mcp_exhaustive_validation.js`
lee la base por una ruta escrita a pelo, `temporales/ofapi12.sqlite`, y con la base actual del
packet eso le da `no such table: ofapi_password_recovery`. Es la misma familia de fallo que
este commit —una ruta fija en vez de configurable— pero arreglarlo pide decidir de dónde lee,
que no es una decisión de una línea.

## [13.11.22] - 2026-09-27

### Fixed

**Las cifras del punto 5 de 13.11.21 eran falsas, y se corrigen a contadas.**

13.11.21 afirmaba «son 2 de 10 ficheros con la convención correcta, y 8 con la suya propia
o ninguna». Recuento de ficheros de uno en uno, son **catorce ficheros los que nombran un
servidor**: cuatro lo hacen bien, nueve lo hacen mal y uno lo hace a propósito. El error no
era de criterio sino de recuento, y venía de contar mal la primera vez: la búsqueda inicial no
pillaba ni `const BASE = "http://localhost:3000"` ni el `fetch` suelto del runner, así que
salieron dos ficheros menos y el total se quedó en diez.

Lo que se corrige:

| | decía 13.11.21 | son |
|---|---|---|
| Ficheros que nombran un servidor | 10 | **14** |
| Con la convención correcta | 2 | **4** |
| Sin override, URL a pelo | 5 | **6** |
| Con variable privada propia | — | **3** |
| El runner, a propósito | — | **1** |
| De los que la hacen mal, registrados en el packet | 8 | **8**, pero ahora se sabe que de nueve, no de ocho |

La conclusión de 13.11.21 se sostiene y es la que importa: poner `OFAPI_BASE_URL` y lanzar
`npm test` sigue apuntando a `localhost:3000` en ocho de las suites que el packet ejecuta. Lo
que se cae es el recuento, no la conclusión.

Ninguna de estas correcciones toca código: solo los números y la tabla que los acompaña, en el
CHANGELOG y en el README de `dev/test`. La versión sube porque en esta serie cada commit la
sube, no porque el comportamiento cambie.

## [13.11.21] - 2026-09-27

### Fixed

**Dos suites de `dev/test` ignoraban `OFAPI_BASE_URL` en silencio, así que se podían pasar
contra el servidor equivocado.**

`system_test.js` llevaba la URL escrita a pelo: `const baseUrl = "http://localhost:3000"`. No
es que no se pudiera apuntar a otra instancia; es peor que eso. Poner `OFAPI_BASE_URL` a otra
dirección no daba ningún error, ni warning, ni cambio de comportamiento: la suite se iba
contra `localhost:3000` y salía con código 0. Una prueba que se ejecuta contra el sitio que
no es no es una prueba que falle, es una garantía falsa, y de las caras.

El fallo se ve mejor desde dentro. `test_credentials.js` exporta `TEST_BASE_URL`, que ya lee
`OFAPI_BASE_URL` con `http://localhost:3000` por defecto, y lo usan las 11 suites que se
autentican con el par `admin`. `system_test.js` importaba de ese mismo fichero —para las
credenciales— y aun así se definía su propia URL. La convención ya estaba escrita; el
fichero era la excepción.

`exception_payload_test.js` tenía el mismo defecto con otro nombre: leía `OFAPI_TEST_URL`, que
no aparece en ningún otro fichero del repositorio, no está en `env.example` y no está en
ningún README. Ahora ambos toman `OFAPI_BASE_URL`, y `OFAPI_TEST_URL` se queda como repliegue
silencioso en vez de desaparecer: dos nombres para lo mismo acaban siendo dos que no
coinciden, y tirarlo sin avisar costaría una hora a quien lo tuviera puesto.

Verificado en rojo antes que en verde, y por las dos vías, con un servidor vivo en `:3000` para
que el rojo significara algo:

- **En rojo**: con el código anterior, `OFAPI_BASE_URL=http://localhost:3999` —un puerto
  cerrado— salía con **código 0** y las cuatro etapas en verde. Se había ejecutado entera
  contra el servidor de siempre, que es exactamente el fallo.
- **En verde**, las siete comprobaciones, con la suite real y el puerto cerrado:

| suite | sin variable | `OFAPI_BASE_URL=:3000` | `OFAPI_TEST_URL=:3000` | `OFAPI_BASE_URL=:3999` |
|---|---|---|---|---|
| `system_test.js` | 0 | 0 | — | 1, `ECONNREFUSED` |
| `exception_payload_test.js` | 0 | 0 | 0 | 1, `ECONNREFUSED` |

Que el puerto cerrado ahora dé `ECONNREFUSED` en vez de pasar es el resultado que importa: la
variable manda. Y que las tres primeras columnas sigan en 0 confirma que no se rompió el caso
normal, que es el que se ejecuta siempre.

Ninguna de las dos suites está en el packet, y `OFAPI_BASE_URL` no toca la plataforma: solo
afecta a estos dos scripts de prueba.

**Lo que este arreglo no arregla, y conviene no dejarlo en un rincon:** este directorio no
tiene una convención de URL base, tiene tres, y ninguna está completa. De los catorce
ficheros que nombran un servidor, **cuatro la leen bien** —los dos de este commit,
`test_credentials.js` y `handler_db_matrix.mjs`—, **nueve la hacen mal** y uno la ignora a
propósito. De los nueve:

- **Seis la tienen escrita a pelo**, sin override: `bot_backup_test.js`, `bot_crud_test.js`,
  `bot_resilience_test.js`, `fetch_timeout_test.js`, `integration_test.js` y
  `mcp_exhaustive_validation.js`. Cinco de esos seis son suites del packet.
- **Tres se inventaron una variable privada**: `CACHE_TEST_BASE_URL` en `cache_validation.js`,
  `OWASP_BASE_URL` en `owasp_top10.js`, y `WS_CACHE_TEST_BASE_URL` más
  `WS_CACHE_TEST_WS_URL` en `ws_cache_events.js`. Las tres son suites del packet.

El décimo fichero es `index.js`, que arranca el servidor en `:3000` y sondea `:3000`: ahí
ignorar la variable es lo correcto, con la consecuencia de que **el packet entero no se puede
apuntar a otra instancia**. Poner `OFAPI_BASE_URL` y lanzar `npm test` sigue yendo a
`localhost:3000` en ocho de las suites que lo ejecutan.

## [13.11.20] - 2026-09-27

### Changed

**Tres scripts de `dev/test` que no ejecutaba nadie dicen ahora, en su propia cabecera, qué
son y por qué nadie los ejecuta.**

`dev/test/` tiene 53 ficheros y 41 de ellos son suites del packet. Los tres que quedan en esa
categoría —`mcp_live_validation.js`, `mcp_exhaustive_validation.js` y
`mcp_schema_conversion.js`— no están registrados ni tienen npm script, así que solo arrancan
escribiendo el nombre. Un script de validación de 600 líneas en el repositorio aparenta
cobertura que no existe, y eso es peor que no tenerlo.

La causa no era que nadie hubiera decidído ejecutarlos: era que **nadie había leído lo que
hacen**. Al comprobarlo para escribir las cabeceras:

- **`mcp_schema_conversion.js` no convierte esquemas.** Su `main()` llama en vivo a la tool MCP
  `validate_json_schema_for_mcp` y comprueba que la respuesta no traiga banderas de
  incompatibilidad. El nombre del fichero prometía una transformación pura de ficheros y no
  lo es: necesita la plataforma en marcha, como los otros dos.
- **`mcp_exhaustive_validation.js` muta de verdad**: crea usuarios, crea `api_clients` y deja
  filas de recuperación de contraseña. Es el único de los tres que **no debe entrar nunca en
  el packet**, porque ensuciaría el estado que las demás suites comprueban. Lo declaran sus
  14 llamadas de escritura, sin necesidad de leerlas enteras.
- Los tres necesitan la plataforma en marcha, y eso no lo decía nada.

También se corrigen tres datos de `dev/test/README.md` que 13.11.17 a 13.11.19 dejaron
desfasados: las suites registradas pasan de 37 a 41, los ficheros que no son suites de 17 a
13, y `system_test.js` ya no está en rojo.

Nada de esto cambia el comportamiento de nada. Lo que cambia es que un fichero que puede
parecer una suite y no lo es lo dice en su primera línea, y que su nombre ya no promete lo que
no hace.

## [13.11.19] - 2026-09-27

### Fixed

**Un fallo de `system_test.js` dejaba el endpoint `/test_ping_js` puesto en la app `demo`.**

La suite creaba el endpoint, ejecutaba los pasos 4 y 5 y lo borraba al final, sin nada en medio.
Un fallo en cualquiera de esos dos pasos se llevaba por delante el borrado, y como el paso 5
llevaba roto desde antes de esta serie, el endpoint se quedaba ahí en todas las pasadas. Se
vio al reproducir ese fallo: la suite terminó sin imprimir ni `Cleaning up`.

La solución obvia —meter el borrado en un `finally`— **no habría funcionado**:
`process.exit()` no ejecuta el `finally`, que es justo lo que hacían los dos `process.exit(1)`
de esos pasos. Con ellos dentro, el `finally` da una sensación de seguridad que no tiene. Así
que los dos `process.exit(1)` de dentro son ahora `throw`, y el error se relanza después de la
limpieza. Los dos que quedan fuera (login y catálogo de apps) sí son legítimos: en esos
pasos todavía no hay nada que limpiar.

El `idendpoint` se lee ahora dentro del bloque protegido. Antes se leía fuera, así que un
`data` o un `result` ausente reventaba con un `TypeError` en esa línea, ya con el endpoint
creado y sin limpieza posible. Si aún así no hay id —un `200` sin `idendpoint` en el cuerpo—
el borrado es imposible, porque el `DELETE` va por id, y la suite lo dice en voz alta en vez de
fingir que limpió.

Verificado en rojo antes que en verde, y por las dos vías:

- **Con un fallo inyectado** en mitad del paso 4, la suite sale con código 1 **y borra**:
  `Endpoint deleted.` aparece en la salida y la tabla `ofapi_endpoint` se queda sin filas de
  `/test_ping_js`.
- **Con un `200` sin `idendpoint` inyectado**, la rama que no puede borrar avisa con `NO SE PUDO
  LIMPIAR` y sale con código 1, que es lo único honesto que puede hacer.
- **En verde**, contra la plataforma real: código 0, 79 herramientas MCP descubiertas y cero
  filas de residuo.

Un matiz que hace el fallo menos grave de lo que suena, y que conviene no callar: el paso 3
hace `upsert` sobre el recurso, así que la fila huérfana no se acumula sin límite —la
siguiente pasada la reutiliza y la borra si llega al final. Lo que sí pasó era que, con el
paso 5 roto, ninguna pasada llegaba nunca al final.

La suite **sigue fuera del packet**, y ahora por una razón que se sostiene: muta la app `demo`,
así que meterla en el packet hace que cada pasada cree y borre un endpoint compartido.

## [13.11.18] - 2026-09-27

### Added

**Cuatro suites que pasaban y que nadie ejecutaba entran en el packet de validación.**

`dev/test/index.js` es una lista escrita a mano: dejar un fichero en `dev/test/` no lo
registra, y por eso había cuatro suites en verde que no se ejecutaban en ninguna pasada. No
es un detalle de forma, porque las cuatro cubren código que esta misma serie de arreglos
tocó.

| Suite | Qué cubre |
|---|---|
| `interval_task_schedule_test.js` | `src/lib/timer/schedule.js`: cálculo de `next_run`, backoff, suelo y techo del retraso del planificador, cron y corte por fallos |
| `interval_task_response_outcome_test.js` | `src/lib/timer/responseOutcome.js`: cómo se lee el éxito o el fallo de la respuesta de una tarea |
| `tasks_interval_supervisor_test.js` | `src/lib/timer/tasks.js`: el supervisor que lanza el worker del planificador, con un worker falso |
| `code_validator_callback_chain_test.js` | La regla del validador que marca un `return` dentro de una cadena de `await` en un handler de grammy |

Las tres primeras son las que importan para lo arreglado hace poco: los topes
`MIN_SCHEDULER_DELAY_MS` y `MAX_SCHEDULER_DELAY_MS` viven en el mismo módulo que la
primera, y el criterio que decide si una tarea se marca DONE o ERROR —y por tanto si se
reprograma— es lo que comprueba la segunda. Un fallo ahí no se ve en la pasada en la que
se introduce: se ve semanas después, como una tarea que no se ejecuta nunca.

Verificado: el packet pasa de **37/37 a 41/41** con las cuatro dentro, en verde, con 0
fallos y 0 saltadas. Tardan entre 0.0 y 0.1 s cada una, porque no abren ni servidor ni
conexión: son unitarias puras sobre `src/`.

## [13.11.17] - 2026-09-27

### Fixed

**`system_test.js` no pasaba desde antes de la serie H23-H38, y el motivo no era el MCP.**

El endpoint `/api/system/mcp/server/:environment` no contesta JSON: contesta SSE
(`content-type: text/event-stream`), con un bloque `event: message` y el JSON-RPC entero en
la línea `data:`. El helper `call()` de la suite lo leía con `res.json()`, que revienta; el
helper se tragaba el error y devolvía `data: null`, así que la suite moría en la línea
siguiente con

```
TypeError: Cannot read properties of null (reading 'result')
```

que es el síntoma más caro de los posibles, porque parece un servidor MCP roto y es un test
roto. Peor: la línea que reventaba estaba a mitad del fichero, muy lejos del helper que había
fallado, así que el mensaje no señalaba el paso 5 sino el principio.

Con `admin:admin@admin` fijo, que el seed nunca creó, la suite no llegaba ni al paso 5; el
commit `a67e99a` lo cambió por `basicAuthHeader()` y arregló el login de paso, que es lo que
dejó al descubierto este fallo.

El arreglo son 25 líneas y ninguna toca la plataforma. El helper decide por `content-type` y,
cuando es SSE, lee el texto y saca el payload de las líneas `data:`. Se añade una aserción
antes de la existente para que un payload ilegible se distinga de un MCP que contesta sin
`result`: los dos casos caían en el mismo `TypeError`.

Verificado en rojo antes que en verde, y por las dos vías:

- **En rojo**, con la suite sin tocar: `TypeError` en `system_test.js:118`, en el paso 5, con
  los cuatro pasos anteriores en verde.
- **En verde**, contra la plataforma real: `MCP Discovery OK. Found 79 tools`, salida 0, y el
  endpoint que crea la suite se borra al final.
- **El helper muerde**, con siete entradas comprobadas una a una: SSE bien formado, `data:`
  con espacios de sobra, varios eventos (gana el último), payload truncado, cuerpo sin
  `data:`, cuerpo vacío y HTML donde se esperaba SSE. Las cuatro últimas devuelven `null` sin
  reventar, que es justo lo que convierte el `TypeError` en un mensaje que dice qué pasó.

La suite **sigue fuera del packet**: pedir tres motores a propósito la deja fuera, y esto no
cambia eso. Lo que cambia es que ahora pasa cuando se ejecuta a mano, que es lo que se le
reprochaba.

## [13.11.16] - 2026-09-27

### Changed

**El README de `dev/test` describía un directorio de pruebas que no existe.**

El fichero llevaba 38 líneas y no era README de este directorio: describía una carpeta
`test/` que no está en el repo, unos ficheros `.cjs` que no existen, y un `npm run test`
que no existe. Quien lo abría para entender cómo validar un cambio se iba con una
imagen falsa del mecanismo, y lo peor es que una imagen falsa de un mecanismo de pruebas
no falla nunca a la vista: no hay ningún síntoma.

El fichero ahora describe lo que hay, que es lo que se comprobó leyendo y ejecutando:

- **Las 37 suites se registran a mano** en el array `testRuns` de `dev/test/index.js`.
  Dejar un fichero en el directorio no lo registra: no lo corre `npm test` y ninguna
  regresión suya la detecta nadie.
- **El runner arranca la plataforma real** desde la raíz del proyecto, no desde
  `dev/test`, con `PORT=3000`, `BUILD_DB=true` y `AUTH_MAX_FAILURES=1000`; espera hasta
  180 s a que responda y luego lanza cada suite en su propio proceso, con 300 s de
  límite por suite, `SIGTERM` y `SIGKILL` 10 s después.
- **`JWT_KEY` es la trampa que más cuesta tiempo**, y no se documentaba en ninguna parte.
  Los hashes de contraseña son `HMAC-SHA256(contraseña, JWT_KEY)`, así que **una base
  sembrada con una `JWT_KEY` no autentica con otra**: todos los usuarios responden
  `401 Invalid credentials`, idéntico a una contraseña equivocada y sin nada en la
  respuesta ni en el log que apunte a la clave.
- **Dos trampas de residuos**: la limpieza de `backup_restore_test.js` está al final del
  camino feliz y **sin `finally`**, así que si la suite falla deja las filas que creó; y
  las credenciales sembradas **sí sobreviven** a un packet completo, siempre que la
  `JWT_KEY` sea la misma con la que se sembró.
- **Seis ficheros con aspecto de test que no están en el packet** — cuatro puros que
  pasan y podrían registrarse hoy, `exception_payload_test.js` que necesita un servidor
  vivo, y `system_test.js` que **falla**: parsea como JSON una respuesta MCP que llega en
  SSE, y ya fallaba antes de este trabajo.
- Los 17 ficheros que no son suites, clasificados: helpers, runner, scripts con npm
  script propio y **tres huérfanos** (`mcp_live_validation.js`,
  `mcp_exhaustive_validation.js`, `mcp_schema_conversion.js`) que no están registrados ni
  tienen script y solo se ejecutan escribiendo el nombre.

Nada de esto cambia el comportamiento de la plataforma. Lo que cambia es que un
documento que era falso pasa a ser cierto, que es la única forma de que sirva para lo
único que puede servir un README: que alguien que no escribió el código sepa qué hacer
con él.

## [13.11.15] - 2026-09-27

### Changed

#### `saveAppWithEndpoints` queda comentado, con el motivo al lado

Con esto queda cerrado el alcance de la auditoría H23–H38 de base de datos.

**No se ha arreglado: se ha comentado.** Y conviene decir por qué, porque "comentar el
código" es exactamente lo que parece una evasión y aquí no lo es: **la función no tiene
ningún llamador vivo**. Su único, `fnSaveApp`
(`src/lib/server/functions/system/prd/app/index.js`), ya estaba comentado desde antes de
esta serie, así que hoy no se puede alcanzar desde ninguna parte. Arreglarla sería trabajo
sobre código inalcanzable, y un arreglo que nadie ejercita tampoco está probado.

Lo que le faltaba, queda escrito junto al bloque para el que lo levante:

- **Dos bucles sin cota.** El primero borra los endpoints que se fueron de la app; el
  segundo hace un `Promise.allSettled` sobre **todos** los endpoints. Con los 209 endpoints
  de la app por defecto serían 209 `MERGE` simultáneos, y el `MERGE` de Sequelize en MSSQL
  es `MERGE ... WITH(HOLDLOCK)`: exactamente el patrón que produjo el error 1205 de
  deadlock. La puerta global de 13.11.12 (`OFAPI_RESTORE_CONCURRENCY`) acota el camino
  vivo —`defaultApps` y `restoreAppFromBackup`—, pero esta función se la saltaba entera:
  escribía con `Endpoint.upsert()` sin pasar por la puerta.
- **El borrado y el guardado no estaban atados.** El borrado iba en un `try`/`catch` que
  se tragaba el error con un `console.error`, y el guardado en otro que lo relanzaba. Si
  el borrado fallaba, la app se guardaba igual y quedaban endpoints huérfanos de una fila
  que ya no existía; y no había transacción que atara las dos mitades, así que para
  cuando el guardado fallaba el borrado ya había ocurrido y no había vuelta atrás.
- `if (app.idapp)` se leía dos veces con propósitos distintos, y un `else` final lanzaba un
  error genérico (`"App could not be saved"`) sin decir qué había fallado ni dónde.

### Removed

- Los imports que solo esta función usaba (`deleteEndpoint` y `uuidv4`). Vuelven a
  Hacerse falta si se levanta el bloque; está anotado junto al comentario.

### Added

- `dev/test/db_unbounded_writes_test.js`, puro. Comprueba que la función no se exporta y
  que su único llamador tampoco, **juntas**: `fnSaveApp` la invoca por un nombre, así que
  levantar solo una de las dos deja el servidor sin arrancar, o devuelve a producción el
  camino sin cota. Mira el espacio de nombres del módulo en vez de su texto, porque "no se
  exporta" es un hecho exacto y un hecho exacto no se rompe por un reformateo. También
  comprueba que la nota del motivo siga junto al código: un bloque comentado sin
  explicación es código muerto sin contexto, y el siguiente que lo lea lo borrará por
  limpieza.

### Known limitations

- **No queda ninguna limitación conocida de esta serie.** Las de 13.11.10 (clave de caché
  de plataforma en HANA), 13.11.11 (sin reintento ante bloqueo) y 13.11.12 (puerta de paso
  del arranque) están resueltas o retiradas; las de 13.11.14 (el bloqueo de fila solo es
  real en PostgreSQL) y esta entrada (el camino sin cota está comentado, no arreglado) no
  son defectos activos: son decisiones ya tomadas y documentadas.
- Cuando alguien reactive `saveAppWithEndpoints`, el orden importa y está anotado en el
  código: pasar por la puerta global, meter las dos mitades en una transacción, y añadir
  pruebas que lo ejecuten de verdad. Sin las tres, vuelve a ser el mismo hallazgo.

---

## [13.11.14] - 2026-09-27

### Fixed

#### El planificador de tareas de intervalo se traía todas las vencidas y releía cada una dos veces

Con esto queda resuelta la segunda de las dos limitaciones conocidas de 13.11.12.

**El planificador no puede limitar cuántas tareas arranca a la vez.** Es lo primero que
hay que decir, porque es lo que descarta el arreglo obvio. Cada tarea va a su propio
endpoint y muchas veces a una base de datos distinta, y todas tienen una hora programada:
un despliegue con cientos de tareas vencidas a la vez las necesita todas lanzadas. Un
límite de concurrencia aquí no protegería la base de datos de la plataforma —que no es la
que esas tareas tocan—, sino que retrasaría ejecuciones que el operador quiere puntuales.
Así que **no hay ninguna puerta entre el ciclo y el arranque de la ejecución**.

Lo que estaba mal eran dos cosas que multiplicaban el trabajo contra la base de datos de
la propia plataforma, que es la que sí hay que cuidar:

1. **La consulta de elegibilidad no tenía `LIMIT`.** El ciclo se traía *todas* las tareas
   vencidas, con dos `JOIN` y 29 columnas de la tarea más las del endpoint y su app, y
   repetía esa consulta en cada ciclo, que puede ser cada 250 ms. Ahora trae un lote de
   **200** (`OFAPI_TASK_BATCH_SIZE`).
2. **Cada tarea se releía una fila que el ciclo ya tenía en la mano.** El ciclo se traía la
   tarea con su endpoint y su app para decidir si la lanzaba, y `updateIntervalTaskStatus`
   volvía a pedirla entera. Ese segundo viaje estaba en el camino que retarda el arranque
   de cada ejecución. Con la fila a mano, la transición a `RUNNING` es **un `UPDATE` y
   ninguna lectura**: una sentencia en vez de dos, y con 200 tareas venciendo a la vez son
   200 lecturas menos de golpe.

### Added

- `OFAPI_TASK_BATCH_SIZE` (por defecto `200`): cuántas tareas vencidas se traen en cada
  viaje. Un valor que no sea un entero ≥ 1 se avisa y cae al de por defecto; un `3.5` se
  trunca a 3, que es lo razonable para un número que acaba siendo un `LIMIT`.
- `dev/test/interval_task_transition_test.js`, puro, y `dev/test/interval_task_batch_test.js`,
  que abre conexión. Los dos verificados contra SQLite, PostgreSQL y SQL Server, junto con
  la suite de contrato de tareas de intervalo que ya existía.

### Changed

- **`ORDER BY next_run, idtask` en la consulta de elegibilidad.** Sin esto el `LIMIT` es un
  subconjunto arbitrario, y dos lecturas del mismo conjunto pueden devolver filas solapadas.
  El efecto no es un error de SQL: es que el drenaje de lotes puede no terminar nunca.
  `idtask` va de segundo criterio no por estética, sino para que el orden sea total y dos
  lecturas del mismo conjunto devuelvan el mismo prefijo.
- El lote **se drena en vez de esperar**: si el lote vino lleno y el ciclo avançó, el worker
  vuelve a preguntar de inmediato en vez de dormirse hasta el próximo vencimiento. Una
  tarea que no cabe en este lote entra en el siguiente, y el siguiente sale ya, así que
  **ninguna tarea espera por el lote**. El drenaje se detiene solo cuando un ciclo no avanza
  —nada lanzado, nada reprogramado—, y hay un tope de 200 drenajes seguidos para el caso
  que eso no cubre: un lote que se llenara solo de tareas cuya transición de estado falla
  una y otra vez, que se releen igual porque su `next_run` no se movió.
- La lectura y la escritura de una transición de estado que **no** viene con la fila van
  ahora en la misma transacción, pidiendo el bloqueo de fila. Es el caso de `ERROR` y
  `TIMEOUT`, donde se incrementa `failed_attempts`: leer y escribir son dos sentencias y
  entre medias otra puede cambiar la fila. La transición a `RUNNING` se queda sin
  transacción a propósito, porque es un `UPDATE` con sus propios valores y ya es atómico:
  una transacción ahí solo añadiría dos viajes, en el camino que más debe ser rápido.
- Un estado que no existe ya no escribe. Caía en `IntervalTask.update({}, ...)`, que es un
  `UPDATE` sin nada que poner.
- Cuando el tope de drenajes seguidos se alcanza, el worker lo avisa por log en vez de
  seguir encadenando ciclos en silencio.

### Known limitations

- **El bloqueo de fila solo es real en PostgreSQL.** Sequelize 6.37.8 declara
  `supports.lock = false` en MSSQL, así que allí la transacción sale sin pista de bloqueo y
  el `SELECT` va pelado; en SQLite se ignora, que es lo correcto porque hay un solo
  escritor. No se puede prometer el bloqueo en MSSQL sin escribir SQL a mano con
  `WITH (UPDLOCK, ROWLOCK)`, y no compensa por una fila que solo escribe su propia tarea.
  La carrera tampoco es posible entre dos tareas distintas, porque cada una escribe la suya.
- Queda un punto del alcance sin resolver, y **no era un defecto activo**:
  `saveAppWithEndpoints` (`src/lib/db/app.js`) tiene dos bucles sin cota, el segundo un
  `Promise.allSettled` sobre todos los endpoints de la app, que serían 209
  `MERGE ... WITH(HOLDLOCK)` simultáneos —el mismo patrón que produjo el 1205—. Su único
  llamador, `fnSaveApp`, está comentado desde antes de esta serie. En 13.11.15 queda
  comentado el propio `saveAppWithEndpoints`.

---

## [13.11.13] - 2026-09-27

### Fixed

#### El seed de métodos declaraba estar terminado antes de empezar

Con esto queda resuelta la primera de las dos limitaciones conocidas de 13.11.12.

`defaultMethods` (`src/lib/db/method.js`) sembraba los once métodos con
`methods.forEach(async (m) => { await Method.upsert(...) })`, dentro de una función que
**ni siquiera era `async`**: devolvía `undefined` en el acto, así que el
`await defaultMethods()` de `src/lib/index.js` no esperaba nada. Dos fallos en la misma línea:
`forEach` no serializa, y la función que lo contiene no devuelve promesa.

El síntoma no era un error, sino su ausencia: el arranque imprimía el seed como terminado y
seguía adelante, con las once escrituras todavía en vuelo. Y las once escrituras iban a la
vez, que en MSSQL son once `MERGE INTO [ofapi_method] WITH(HOLDLOCK)` a la vez — el `MERGE`
sin acotar más numeroso que quedaba, y el que la puerta de 13.11.12 no cubría porque el
método no pasa por ella. No había producido ningún 1205 —son once filas de una tabla que
nadie más toca durante el arranque—, pero era el pico de escrituras más alto del arranque
entero, por encima de los cuatro que fija la puerta.

Ahora el seed va en serie, con un `for...of` y un `await` por método, y la función es `async`:
una escritura en vuelo, y el arranque no continúa hasta que la tabla de métodos está
sembrada.

**Medido** con `Method.upsert` instrumentado, sobre la misma función:

| | Antes | Después |
|---|---|---|
| Lo que devuelve la función | `undefined` | promesa que resuelve con el seed terminado |
| Escrituras en vuelo al resolver el `await` | 11 | **0** |
| Escrituras terminadas al resolver el `await` | 0 | **11** |
| Pico de escrituras simultáneas | 11 | **1** |

**Acción:** ninguna. No cambia la forma de la respuesta ni el esquema. Lo único observable es
que el arranque tarda lo que tarda el seed en lugar de declarar que ya terminó, y que un
método que falle ahora dice en el log **qué** método falló: antes el `catch` imprimía once
errores idénticos sin decir cuál era cuál.

### Added

- `dev/test/db_method_seed_test.js`, puro, en el packet. Fija las tres cosas que se pueden
  volver a romper sin que se note: que la función devuelva una promesa, que al resolver
  estén las once escrituras **terminadas** (no solo lanzadas) y que el pico sea 1. La
  tercera es la que mide el daño: un test que solo mirara el número de métodos sembrados
  pasaría con el `forEach` puesto.

### Known limitations

- Queda una sola limitación de 13.11.12 y es la otra: el planificador de tareas de intervalo
  (`src/lib/timer/worker.js`) lanza todas las tareas vencidas en un mismo tick, sin cota, y
  `getIntervalTaskProcess()` no tiene `LIMIT`. No lo cubre esta versión porque escribe con
  `UPDATE` e `INSERT`, no con `upsert`, y en MSSQL eso no lleva `WITH(HOLDLOCK)`: no produce
  deadlocks hoy. Lo que tiene es agotamiento del pool del hilo del worker y un `findOne` +
  `update` sin transacción.

---

## [13.11.12] - 2026-09-27

### Fixed

#### El límite de concurrencia del arranque era por app, y el bucle de appvars no tenía ninguno

13.11.11 acotó el bucle de endpoints a cuatro. Era la pieza correcta pero mal dimensionada,
y el patrón que arreglaba se repetía justo debajo, en el bucle de appvars.

**El límite era por app, no de la plataforma.** `defaultApps` lanza las apps en paralelo, así
que un límite de cuatro en cada bucle es un tope real de `4 × nº de apps`: con las 2 apps por
defecto eran 8, que era exactamente el pico medido (8 sentencias en vuelo sobre
`ofapi_endpoint`); con 5 apps habría sido 20 —el `pool.max` de la plataforma— y con 6 lo
habría superado, momento en el que el único freno pasa a ser el reintento.

**Appvars no estaba acotado.** Era el bucle más concurrente del arranque, y el que producía
los 20 deadlocks que la versión anterior declaraba como limitación conocida. En un arranque
real, 35 sentencias en vuelo de 40, todas `MERGE INTO [ofapi_appvars]`.

Ambos bucles comparten ahora una **puerta de paso del proceso** en lugar de un límite por
llamada. La puerta también recoge los upserts de bots y de tareas de intervalo, que estaban
sin acotar por la misma razón y con el mismo `MERGE`.

**Medido en un arranque real contra SQL Server, desde base limpia.** Las cifras son el pico
de sentencias **en vuelo** por tabla, con el arranque entero instrumentado:

| | 13.11.11 | 13.11.12 |
|---|---|---|
| Escrituras en vuelo, pico por tabla (restore) | 35 en `ofapi_appvars` | **4 en las seis tablas** |
| Escrituras en vuelo en `ofapi_endpoint` | 8 (= 4 × 2 apps) | **4** |
| Escrituras en vuelo en `ofapi_endpoint_bkp` | 6 | **4** |
| Reintentos por 1205 en el arranque | 67 | **0** |
| AppVars que agotan los 4 intentos | 20 | **0** |
| Endpoints o backups perdidos | 5 | **0** |
| Filas en `ofapi_endpoint` / `ofapi_endpoint_bkp` | 209 / 209 | **209 / 209** |

Las seis tablas que pasan por la puerta (appvars, endpoint, endpoint_bkp, bot, bot_bkp,
intervaltask) quedan en un pico de 4, que es el límite puesto. El pico global de escrituras
del arranque es 11, y **todo** son `MERGE INTO [ofapi_method]`: los once métodos que
`defaultMethods` lanza con un `forEach(async)` y que no pasan por la puerta. No ha producido
ningún 1205 —son once filas de una tabla que nadie más toca en ese momento—, pero es el
`MERGE` con `WITH(HOLDLOCK)` más numeroso que queda sin acotar, y por eso está en las
limitaciones conocidas de abajo.

**Acción del operador:** `OFAPI_RESTORE_ENDPOINTS_CONCURRENCY` se renombra a
`OFAPI_RESTORE_CONCURRENCY` y ahora gobierna **todas** las escrituras del arranque, no solo
los endpoints. Si la tenías fijada a un valor, funciona igual: el nombre nuevo gana y el
antiguo se ignora. El valor por defecto sigue siendo 4. Un valor que no sea un entero ≥ 1
avisa por consola y usa el de por defecto, igual que antes.

### Changed

- `mapConLimite` desaparece de `src/lib/db/concurrency.js`. Se queda sin ningún uso en
  producción al sustituirlo la puerta, y dejar un limitador por llamada junto a la puerta es
  invitar a volver a acotar donde no toca: la diferencia entre los dos es justo la que hizo
  que el arreglo de 13.11.11 no acotara el arranque.

### Known limitations

- `defaultMethods` (`src/lib/db/method.js`) usa `forEach(async)` en una función que no es
  `async`, así que `await defaultMethods()` no espera nada y el arranque sigue con sus once
  upserts en vuelo. Medido: es el pico de escrituras más alto que queda, 11 `MERGE` con
  `WITH(HOLDLOCK)` sobre `ofapi_method`, y es lo único que la puerta no cubre. No ha
  producido ningún 1205 porque son once filas de una tabla que nadie más toca durante el
  arranque, pero sigue siendo el `MERGE` sin acotar más numeroso.
- El planificador de tareas de intervalo (`src/lib/timer/worker.js`) lanza todas las tareas
  vencidas en un mismo tick, sin cota, y `getIntervalTaskProcess()` no tiene `LIMIT`. No lo
  cubre esta versión porque escribe con `UPDATE` e `INSERT`, no con `upsert`, y en MSSQL eso
  no lleva `WITH(HOLDLOCK)`: no produce deadlocks hoy. Lo que tiene es agotamiento del pool
  del hilo del worker y un `findOne` + `update` sin transacción.

---

## [13.11.11] - 2026-09-26

### Fixed

#### En MSSQL, el arranque perdía endpoints y backups de endpoint sin decir nada

El `upsert` del dialecto mssql de Sequelize emite `MERGE INTO ... WITH(HOLDLOCK)`, con el
`WITH(HOLDLOCK)` fijo en su query generator. Eso convierte cada escritura en un SERIALIZABLE
que se lleva bloqueos hasta el COMMIT, y `restoreAppFromBackup` lanzaba los upserts de todos
los endpoints del backup a la vez con un `Promise.allSettled` sobre un `map`. Con N a la vez
el motor no bloquea: rompe el deadlock.

**Medido en un arranque real contra SQL Server, desde base limpia:**

| | Antes | Después |
|---|---|---|
| `MERGE` que murieron de 1205 | 30 de 100 | **0** |
| Backups de endpoint perdidos | 5 | **0** |
| Endpoints no restaurados | 6 | **0** |
| `Error creating endpoint backup` | 10 | **0** |
| Filas en `ofapi_endpoint` / `ofapi_endpoint_bkp` | 209 / 204 | **209 / 209** |

El arranque seguía imprimiendo `Database created or updated successfully with alter: true`
en ambos casos. Los seis endpoints no se perdían por el `upsert`, sino porque el 1205 mataba
el `findAll` de `ensureUniqueEnabledMcpName` que va antes.

**El arreglo tiene dos partes, y las dos hacen falta:**

1. **Concurrencia acotada** en `restoreAppFromBackup`: de todos los endpoints a la vez a
   cuatro a la vez (`OFAPI_RESTORE_ENDPOINTS_CONCURRENCY`). Cuatro y no uno porque el bucle
   también valida código de endpoints JS y parsea backups de versiones antiguas, y eso no
   usa conexión pero tarda más que la sentencia. En serie el mismo trabajo tardaba 6512 ms
   frente a 20341 ms en paralelo: el deadlock no se paga solo una vez, se paga la espera, la
   víctima, el reintento del motor y la vuelta a empezar.
2. **Reintento con backoff y jitter** para 1205 y 1204, enganchado a `Sequelize#query`.
   La víctima de un deadlock siempre se puede reintentar: su transacción ya se abortó y la
   razón por la que perdió ya no existe. El jitter es lo que impide que las víctimas, que
   mueren casi a la vez, vuelvan a la vez y reconstruyan el mismo grafo.

**Acción:** ninguna. No cambia la forma de la respuesta ni el esquema. Se puede bajar el
límite a 1 en bases lentas; el reintento no se puede desactivar y no hace falta.

### Added

- `restoreAppFromBackup` devuelve `endpoints_rejected` cuando algún endpoint no se pudo
  restaurar, con la misma forma que ya usaba `appvars_rejected`. Antes `upsertEndpoint`
  registra el error en su `catch` y devuelve `undefined` en vez de lanzar, así que un
  restore con endpoints caidos devolvía exactamente la misma respuesta que uno completo y
  `restoreAllAppsFromBackup` lo marcaba como `ok: true`.
- Log de contención `[db:lock]`, una línea cada 5 s con el acumulado. Reintentar en
  silencio convierte un error visible en uno invisible, y quien tiene que mirar ese log es
  quien puede arreglar el código que abre demasiadas transacciones a la vez.
- `dev/test/db_lock_retry_test.js` y `dev/test/db_concurrency_test.js`, puros, en el packet.

### Known limitations

- **Quedan 20 deadlocks por arranque en MSSQL, y no son de endpoints.** Los 60 `MERGE` que
  quedan en el log son todos `ofapi_appvars`, desde otro `Promise.allSettled` sin acotar en
  `src/lib/db/app.js:903`. El reintento absorbe 67 y 20 agotan los 4 intentos; esos ya se
  reportan en `appvars_rejected`. El patrón está repetido y está pendiente de la fase de
  análisis de llamadas paralelas.
- El `1204` está clasificado por su forma —idéntica al `1205`, un `RequestError` de tedious
  con `.number`— y su clasificación tiene test, pero **no se ha reproducido un 1204 real**.
- `ETIMEOUT` de tedious ("Request failed to complete in 15000ms") **no** se reintenta a
  propósito: puede ser una consulta lenta de verdad, y reintentarla multiplica el coste. Se
  reproduce cuando la conexión de la plataforma espera por un lock, porque su `requestTimeout`
  es el de tedious, 15 s, mientras que el pool de los endpoints SQL fija 30 s.

---

## [13.11.10] - 2026-09-26

### Breaking

#### Se retira la clave `parse_bigint` de la conexión de los endpoints SQL

**Antes:** `custom_data.parse_bigint` estaba documentada en el `AI_SKILL.md` y el
`manifest.json` del handler SQL, cableada en `ConnectionPool.js`, incluida en la clave
de caché del pool, y cubierta por un test que pasaba. No hacía nada. Con la clave puesta,
sin ella o mal escrita, la respuesta era byte a byte la misma.

**Ahora:** la clave no existe. Se ignora, y un `console.warn` por proceso avisa la primera
vez que aparece una config que todavía la lleva, porque el resto es un silencio y quien la
configuró hace meses que espera una conversión que nunca ocurrió.

**Por qué se retira en vez de arreglarse:** Sequelize sobrescribe
`connectionConfig.types` en cada conexión y su lista blanca de `dialectOptions` no incluye
`types`, así que `dialectOptions.types.getTypeParser` se descarta sin avisar. El único
punto de inyección que funciona en PostgreSQL es `pg-types.setTypeParser(20, ...)`, que es
global al proceso y no se puede acotar a una conexión: activarlo volvería la opción algo
que ya no se puede desactivar, y cambiaría el comportamiento de toda instalación
PostgreSQL existente. De los tres motores, solo en el que podía funcionar es
exactamente donde no funcionaba: `types` es un parámetro de `pg`, y `tedious` y
`@sap/hana-client` nunca lo miran.

**Acción:** si usabas `parse_bigint: true`, quítalo. No cambia lo que recibes, porque no
cambiaría nada igual. Si lo que querías eran números en vez de texto, el sitio para
conseguirlo es la consulta (`::float8`, `::numeric`) o el cliente; la conversión de
`bigint` a número que sí funciona en esta plataforma es la de sus propias tablas
(`ofapi_endpoint`, `ofapi_intervaltask`, …), no una clave del endpoint. Un endpoint
antiguo con la clave en su `custom_data` abre el mismo pool que antes: el nombre se
mantiene en la lista de exclusión de la clave de caché para que no parta el pool por sí
solo.

### Changed

#### La clave `parse_bigint` ya no parte el pool de conexiones

`buildConnectionCacheKey` la incluía para que dos endpoints que difirieran en ella
recibieran `int8` distinto. Como la opción no cambiaba nada, esa separación solo compraba
dos entradas de pool y dos conjuntos de conexiones para entregar la misma respuesta.
Ahora dos endpoints idénticos salvo en esa clave comparten conexión.

**Detalle en `dev/test/sql_connection_cache_key_test.js`**, que cubre también el camino de
HANA, donde la clave se excluía por nombre y no por valor.

### Removed

- `dev/test/sql_parse_bigint_test.js` y su entrada en el packet. Era el único test de la
  opción y no comprobaba el comportamiento: ejercitaba el helper como función pura sobre
  OIDs inventados, sin abrir nunca una conexión. Lo que queda cubriendo esta materia,
  `dev/test/db_bigint_normalization_test.js`, sí abre una conexión real.
- `isParseBigintEnabled`, `buildBigintAwareTypeParser`, `parseBigintBinaryIfSafe` y el
  reexport de `parseBigintIfSafe` desde `ConnectionPool.js`. `parseBigintIfSafe` **no** se
  borra: la usa la normalización de `bigint` de los modelos de la plataforma, que es lo
  que sí funcionaba.

---

## [13.11.0] - 2026-09-25

Revisión de hallazgos sobre la versión 13.10.0: once hallazgos verificados contra
el código, dos de ellos con cambio de comportamiento observable y uno refutado
durante la propia revisión.

### Breaking

#### `run_interval_task_now` responde 409 en una tarea deshabilitada

**Antes:** devolvía `{ success: true, message: "La tarea se ejecutará en el próximo ciclo." }`.
Pero el planificador solo recoge tareas con `enabled: true`, así que la tarea **no se
ejecutaba nunca**. Era un éxito falso: sin error, sin excepción y sin entrada de log. Además
reseteaba `failed_attempts` a 0, con lo que la tarea parecía en buen estado.

**Ahora:** responde `409` con `reason: "TASK_DISABLED"` y un mensaje que indica cómo
habilitarla. La tarea no se toca.

**Acción:** si usabas run-now como forma de reintentar una tarea auto-deshabilitada, ahora
recibes 409 en vez de un éxito que no ocurriera. Habilítala antes con
`upsert_interval_task` (`enabled: true`) y trata el `409` como respuesta esperada.

#### La clave de caché de conexiones cubre ahora todas las `options`

**Antes:** la clave se armaba a mano con `host`, `port`, `dialect`, `dialectOptions`, `pool`
y `ssl`. Quedaban fuera opciones que **sí cambian a qué servidor se conecta**, y el síntoma no
era un error sino una respuesta distinta de la esperada.

El caso más grave es SQLite: ahí `database` es solo una etiqueta y el archivo real es
`options.storage`. Dos endpoints con el mismo `database` y distinto `storage` generaban la
misma clave, así que el segundo reutilizaba la conexión del primero y **leía la base
equivocada sin decir nada**. También quedaban fuera el socket unix de MySQL (`path` /
`socketPath`), el `search_path` de PostgreSQL (`schema`) y `timezone`, que es estado de sesión.

**Ahora:** la clave se serializa canónica sobre todo el objeto `options`, con las claves
ordenadas, de modo que dos escrituras de la misma configuración dan la misma clave.

**Acción, dos efectos que conviene revisar antes de actualizar:**

1. Los endpoints SQLite multi-tenant que cambian `options.storage` desde el body **empiezan a
   leer la base que pedían**. Si venía leyendo datos de otra base, la respuesta va a cambiar. No
   es una regresión: es que el bug estaba ahí. Pero conviene auditar qué base estaba sirviendo
   cada endpoint antes de confiar en la nueva.
2. Dos endpoints que solo se diferenciaban en una opción que la clave antigua ignoraba **ya no
   comparten conexión**, así que ocupan una entrada propia del pool. Con el límite por defecto
   de 50, vigila el aviso `[ConnectionPool] Pool at capacity` si tienes muchos endpoints
   sobre la misma base. El límite es configurable con `OFAPI_SQL_POOL_MAX_CONNECTIONS`.

### Added

#### `$_RETURN_STATUS_` en los handlers JS y MONGODB

El camino de éxito solo podía responder `200`. Ahora se puede asignar un entero entre **200 y
399** a `$_RETURN_STATUS_` para responder con otro código. El body sigue yendo en
`$_RETURN_DATA_`; lo único que cambia es el status.

- Asigna un **número**. `"201"` se rechaza y cae a 200 con un aviso en el log: una cadena que
  un `Number()` convertiría en silencio escondería el error en lugar de señalarlo.
- **4xx y 5xx no se aceptan aquí.** Los errores se levantan con `$_EXCEPTION_`, que es la vía
  que construye el cuerpo de error estándar con su `trace_id`. Un valor fuera de rango degrada
  a **200**, no a 500, y avisa por log: el endpoint produjo datos válidos y quien llama no debe
  pagar por un número mal escrito.
- **204 y 304 no envían body**, porque el protocolo no lo permite.
- El status **sobrevive a la caché de respuestas**: un endpoint que respondió 203 responde 203
  también desde caché.
- Un 3xx sin cabecera `Location` avisa por log. Se envía igualmente.

Disponible en JS y MONGODB, que comparten sandbox. En bots no aplica: no hay respuesta HTTP.

#### `connection_override_allow` para acotar el override de conexión

Un llamante puede reemplazar parte de la conexión almacenada enviando `connection` en el body.
Seguirá funcionando **sin restricción por defecto**, que es deliberado: la capacidad es más
antigua que esta opción y apagarla rompería los endpoints multi-tenant que la usan.

`connection_override_allow` en la config del endpoint acota qué rutas puede cambiar el body
(`"database"`, `"options.host"`, `"options.storage"`). Nombrar un padre abre todo lo que cuelga
de él. **Solo puede estrechar, nunca ampliar**: la lista efectiva es la intersección con el
techo del handler, así que un body que se declare su propia allowlist no puede pasar de ese
techo. Aplica a los tres handlers SQL; HANA conserva además su techo de credenciales.

**Acción:** opcional. Sin el campo no cambia nada. Úsalo sobre todo en endpoints SQL
**públicos** (`access: 0`), donde hoy cualquier llamante puede redirigir la consulta del
endpoint a otro servidor o, con SQLite, a otro archivo en disco.

#### Registro del uso del override de conexión

Cada uso se escribe en la **consola del proceso** con el endpoint, el entorno y **qué rutas
cambiaron, nunca sus valores**: un valor puede ser una contraseña o una ruta interna, y el log
no es el sitio para copiarlos. Un descarte se registra con `warn`, y una aplicación esperada con
`info`.

Va a la consola y no a `ofapi_log` a propósito: esa tabla registra peticiones y alimenta los
gráficos de tráfico, y una fila que no es una petición los deformaría. Si algún día hace falta
un histórico consultable, lo que corresponde es una tabla dedicada, igual que los bots usan
`ofapi_bot_log`.

#### `OFAPI_SQL_POOL_MAX_CONNECTIONS`

Límite de conexiones del pool de SQL. Por defecto 50, tope duro 500. Antes el 50 estaba fijo en
el código y no había forma de cambiarlo sin recompilar.

#### `DB_CONNECTION_LIMIT_REACHED`

Todo error de apertura de conexión se reportaba como `Cannot authenticate connection to
database: <mensaje del driver>`. Eso convertía «too many clients already» —que no tiene nada que
ver con credenciales— en un «Cannot authenticate», y el diagnóstico que seguía era que el
password estaba mal. Ahora se distinguen el agotamiento de conexiones de los fallos de
autenticación, con su propio código.

Cuando el pool llega al límite, se registra `[ConnectionPool] Pool at capacity` con el consejo
accionable, en lugar de expulsar entradas en silencio.

#### Aviso de incoherencia entre los dos relojes de una tarea

Una tarea tiene su propio timeout y el endpoint que ejecuta tiene otro, y solo uno de los dos
gobierna. `upsert_interval_task` devuelve ahora un aviso cuando no coinciden, porque esa
desalineación produce síntomas que parecen bugs de la tarea y no lo son.

#### `parse_bigint` en los handlers SQL

`pg` devuelve `int8`/`bigint` como string para no perder precisión. Con `"parse_bigint": true`
en la config del endpoint, los valores que caben en `Number.MAX_SAFE_INTEGER` llegan como
número y el resto sigue siendo string. Numéricos y decimales nunca se convierten.

Es opt-in porque el comportamiento por defecto de `pg` es el correcto. La opción está en el
manifiesto y en el `AI_SKILL.md` del handler SQL.

### Changed

#### La detección de placeholders ya no confunde un cast `::` con un parámetro

La detección era un único test de `/:[a-zA-Z_][a-zA-Z0-9_]*/` sobre la consulta. En una query de
PostgreSQL con un cast, `SELECT $1::text AS v`, el `:text` del cast hacía que la consulta se
clasificara como estilo *replacements*, y el `$1` **no llegaba a sustituirse nunca**. Esos
endpoints estaban rotos.

Ahora un escáner distingue ambos estilos correctamente.

**Acción:** un endpoint que creías roto puede empezar a devolver datos. No es una regresión: es
que el fallo estaba ahí. Conviene revisarlo, porque una respuesta que aparece donde antes había
un error se lee al revés si nadie lo explica.

Como efecto secundario, en el camino de *bind* los parámetros omitidos se rellenan ahora con
cadena vacía, igual que ya se hacía en el camino de *replacements*.

#### `max_failed_attempts: 0` significa ahora «nunca deshabilitar»

**Antes:** `0` no significaba nada y el valor caía al tope por defecto de 10, así que una tarea
con `0` se deshabilitaba igual tras 10 fallos. Era una lectura casi seguro no intencionada.

**Ahora:** `0` significa explícitamente nunca deshabilitar. Cualquier otro valor positivo se
respeta, y si la tarea no define el campo el tope sigue siendo 10.

#### `backoff_enabled` y `max_backoff_seconds`

El backoff ya existía como tope global fijo de 1 hora y no se podía desactivar. Ahora
`backoff_enabled` lo controla y `max_backoff_seconds` sustituye a la constante cuando está
definido. **`backoff_enabled` vale `true` por defecto**, que conserva el comportamiento previo:
una tarea existente no cambia.

Sirve para el chequeo de monitoreo, que es contraproducente ralentizar justo cuando el sistema
observado está fallando. La columna nueva es idempotente y se aplica al arrancar.

#### MONGODB honra `$_RETURN_STATUS_`

MONGODB corre el mismo sandbox que el handler JS, así que la variable llegaba igual y se ignoraba
en silencio. Ahora aplica las mismas reglas. Ignorarla obligaba a los dos handlers a documentar
cosas distintas para la misma variable.

#### `environment` en los atributos ligeros del log

`getLogs` sin `environment` devolvía un conjunto más amplio, nunca más restringido, y la capa MCP
no inyecta el filtro. Añadirlo a los atributos ligeros hace que el filtro se aplique también en
la vía rápida, sin cambiar el resultado.

---

## [13.11.1] - 2026-09-25

Auditoría de la documentación que consume un agente —descripciones MCP, `AI_SKILL.md`,
`manifest.json`, README— contrastada contra el código, más los arreglos de comportamiento que esa
contradicción destapó. El motivo de fondo es que la documentación describía *el comportamiento que el
código tenía cuando se escribió*, y un agente que la lee y luego llama a la herramienta no tiene
forma de saber cuál de las dos es la verdad.

### Fixed

#### Dos opciones que se aceptaban y no hacían nada

`ignoreDuplicates` en `SQL_BULK_I` se leía de `custom_data`, se pasaba a `bulkInsert()`... y nunca se
asignaba. Llegaba siempre como `undefined`, así que la opción llevaba desde su introducción sin
efecto. Ahora se lee y se normaliza: solo el booleano `true` o la cadena `"true"` la activan, para
que un `true` escrito como texto no se comporte distinto a un `true` de verdad.

Esto es un cambio de comportamiento deliberado: un endpoint que ya tuviera la clave puesta empieza a
respetarla al actualizar, y un lote que antes fallaba por una clave duplicada ahora se inserta a
medias. **No hay aviso en tiempo de ejecución**, porque no hay forma de saber si quien configuró la
clave quería ese comportamiento o la puso esperando que hiciese algo.

La opción tampoco es universal. Sequelize la traduce a lo que cada motor escribe, y solo cuatro de
los cinco dialectos que documenta el proyecto lo implementan:

| `options.dialect` | SQL emitida | ¿Funciona? |
|---|---|---|
| `sqlite` | `INSERT OR IGNORE` | sí |
| `postgres` | `ON CONFLICT DO NOTHING` | sí |
| `mysql` / `mariadb` | `INSERT IGNORE` | sí |
| `mssql` | — | **no** |

En `mssql` la opción sigue sin hacer nada, y una clave duplicada sigue tumbando el lote sin ningún
error que lo diga. Si necesitas saltarte duplicados en SQL Server, filtra las filas antes de
enviarlas. Queda documentado en la skill y en el manifest; no se ha añadido un aviso en runtime
porque sería una función nueva y no una corrección.

#### El worker de interval tasks fallaba con un `TypeError` en vez de un motivo

`worker.js` despachaba la petición con `uF[task.method.toLowerCase()]`, y el cliente saliente
implementa `GET`, `POST`, `PUT`, `PATCH`, `DELETE` y `QUERY`: no tiene `head` ni `options`. Como
`endpoint_upsert` **sí** admite un endpoint `HEAD` o `OPTIONS`, una interval task podía apuntar a
uno, y entonces cada corrida terminaba en `uF[task.method.toLowerCase()] is not a function` —un
mensaje que no dice qué está mal ni qué verbos sí valen— y la acababa auto-deshabilitando.

Ahora el verbo se comprueba antes de la llamada y el motivo enumera los válidos. La ejecución se
sigue registrando como error y el auto-deshabilitado por fallos consecutivos no cambia: lo que
cambia es que el motivo sea accionable.

#### La tool que promete una versión no la daba

`get_libopenfusionapi_latest_version` no consultaba ninguna versión. Los metadatos MCP estaban
montados sobre el **único** endpoint en `/database/hooks`, cuyo `code` es
`ofapi.server.checkwebHookDB(request)`: mete el body en la invalidación de caché y en un
broadcast websocket, y no devuelve cuerpo. Un agente que la llamara recibía un resultado vacío y,
de paso, un efecto lateral que no había pedido.

La implementación que sí funciona estaba al lado, en `/libopenfusionapi/version/last`: consulta
GitHub, nunca falla (si GitHub no responde devuelve 200 con el último valor cacheado, marcado
`stale`) y guarda el resultado en una AppVar. Estaba con `mcp.enabled: false`, así que ningún
agente podía leerla. **El frontend sí la veía actualizada porque consume ese resource por HTTP**,
que es lo que hacía que a simple vista todo pareciera en orden: la función estaba viva, el nombre
que la prometía no.

Los metadatos se han movido al endpoint correcto. Tres cosas más corrigen el traslado, y ninguna es
adorno:

- `operation_mode` deja de ser `read`. La implementación real mintea un token de sistema y hace
  `upsert` de una AppVar, o sea que **escribe**. Declararla de solo lectura habría sido la misma
  mentira que se acababa de corregir en otras tres herramientas. Como el proyecto exige el prefijo
  `WRITE OPERATION:` para las tools de escritura, la descripción ahora lo lleva.
- `side_effects` nombra la AppVar que la llamada modifica, para que el agente sepa que usarla
  para «saber la versión» cambia estado global.
- Se habilita `json_schema.in`, que estaba a `false` y hacía que MCP publicase un inputSchema
  vacío. La tool no admite parámetros, así que toma la forma de las de su clase.

El receptor de hooks conserva su endpoint y su descripción, y simplemente deja de publicado como
tool.

#### La contraseña de cada cliente API se mandaba a un correo personal

`apiclient_create` enviaba la contraseña **en claro** a `edwinspire@gmail.com`, una dirección
personal fija en el código, en cada alta de cliente y con independencia del email del cliente. Es
decir: la credencial de creación de todos los clientes API de una instalación acababa en el buzón de
quien mantiene el proyecto.

Y el envío se hacía **después** de crear la fila, sin protección: si fallaba, la excepción subía y
la tool devolvía 500 con el cliente ya creado. Quien reintentara creaba un segundo cliente con otra
contraseña, y el primero quedaba existiendo sin que nadie lo supiera. El propio código lo
sabía —había un `// TODO: Si falla el envio al correo guardar en log` sin hacer.

Ahora el correo va al `email` del propio cliente, y su fallo ya no tumba la llamada: se registra
en el log y la respuesta lleva un `warning` que explica que el correo no salió y que la contraseña
del cuerpo es la única copia. La ruta de éxito es idéntica byte a byte, así que nada que leiera la
respuesta antes se entera.

#### `apiclient_create`: el username no toma «el prefijo del email»

El esquema decía *"Username. Defaults to the email prefix if omitted"*. El hook `beforeValidate` de
ApiClient asigna `instance.username = instance.email`: el email **entero**. Quien diseñara un
esquema de nombres contando con el prefijo acaba con `ana@acme.com` donde esperaba `ana`.

#### `audit_log_search`: el filtro `idclient` no filtraba

El filtro venía documentado en la prosa y en el esquema, y `idclient` aparecía en el archivo
—pero solo en la lista de `attributes`, que es la proyección. Nunca llegaba al `where`. Pedir
"qué hizo el cliente API X" devolvía **todas** las filas, con la columna `idclient` a la vista,
que es exactamente lo que hace que un filtro roto parezca funcionar. En una herramienta de
auditoría de seguridad no es cosmético.

Ahora el filtro se aplica. El test nuevo no se limita a comprobar esa línea: recorre todos los
filtros que el esquema declara y exige que cada uno tenga su construcción en el `where`, con
`from`/`to` por su camino propio (`dateFilter` sobre `where.timestamp`), para que el
siguiente filtro decorativo falle en el test y no en producción.

De paso, la prosa describía una lista plana cuando `getAuditLogs` devuelve un sobre
`{ rows, total, offset, limit }`, y se saltaba el filtro `actor_kind`. Como el `out` schema
está deshabilitado, nada más lo decía.

#### `user_create`: el schema decía que sin password la cuenta no puede entrar

`"If omitted, login is disabled"`. Es falso, y falso en la dirección peligrosa: `createUser`
genera una contraseña aleatoria, la guarda **hasheada** y la devuelve una sola vez en
`temporaryPassword`. La cuenta sí inicia sesión con ella. Un administrador que creara un
usuario confiando en el schema dejaría una credencial activa, y además sería la primera vez que
la ve.

#### `execute_endpoint_test`: la prosa daba 10 minutos de default donde hay 5

Decía `default 600000 ms / 10 minutes`, pero 600000 es el **máximo**: el default real es 300000
(5 minutos), tanto en el esquema como en el código. No es cosmético en el caso que la propia
descripción advierte: un test legítimo de `prd` que tarde entre 5 y 10 minutos se aborta a los
5 con HTTP 504, con escrituras reales a medias y sin rollback, que es justo lo que esa prosa
promete no dejar pasar.

#### `agent_onboarding`: el `outputSchema` declaraba cinco enlaces que no llegaban

Declaraba 18 claves en `links` y el código devolvía 13. Tres eran herramientas **reales y
publicadas** que el onboarding simplemente se había olvidado enlazar (`endpoint_migrate`,
`appvar_migrate`, `audit_log_search`); dos no existían en ninguna parte (`mcp_readme`,
`mcp_skill`). Las tres primeras están enlazadas ya —lo que además convierte en cierta la promesa
de la descripción sobre promover endpoints y appvars entre entornos, que hasta ahora no tenía
respuesta—, y las dos inventadas se han quitado del esquema, porque un esquema que declara campos
que nunca llegan hace que un cliente los espere para siempre.

El test comprueba la coherencia en las dos direcciones: ninguna clave declarada sin devolver, y
ninguna devuelta sin declarar.

#### Las skills mandaban crear endpoints por herramientas que ya no existen

Siete `AI_SKILL.md` de handlers y el reporte de arquitectura de la documentación recomendaban usar
`upsert_<handler>_endpoint_handler`. Esas ocho herramientas se retiraron del MCP el 2026-08-08 por
redundantes con `endpoint_upsert`, y su propia descripción lo dice: *"Agents must call
'endpoint_upsert' with handler=JS directly"*. Ningún agente podía llamarlas: no están en el
catálogo MCP, así que la sección "Common Payload Shape for Creation/Updates" describía un payload
que no había por dónde enviar. Las skills describen ahora `endpoint_upsert` con el `handler` que
corresponda, y los nombres de campo que indicaban (`js_code`, `target_url`, `mongo_config`,
`table_name`, `text_content`, `hana_code`, `soap_config`) son ahora los reales (`code` y
`custom_data`).

Los tres README que citaban `upsert_app`, `upsert_endpoint` y `upsert_appvar` usaban la convención
de nombres anterior a la vigente: los reales son `app_create_update`, `endpoint_upsert` y
`appvar_upsert`.

#### `custom_data.config` no existe en HANA ni en SQL_BULK_I

Las skills de ambos handlers indicaban anidar la conexión un nivel más de lo que se hace. El campo
`custom_data` **es** el objeto de configuración; una clave `config` anidada se ignoraba y el
endpoint no lograba conectarse. En SQL la misma skill ya decía `custom_data` plano, así que el
documento se contradecía a sí mismo.

#### La clave del override de conexión no es la misma en los tres handlers SQL

`SQL` lee `connection`; `SQL_BULK_I` y `HANA` leen `config`. La skill de SQL afirmaba que la
funcionalidad aplicaba a los tres usando `connection`, de modo que un endpoint bulk o HANA recibía
la clave equivocada, la ignoraba **en silencio** y respondía desde la base configurada en lugar de
la solicitada. Ahora cada skill indica su clave y advierte del silencio.

#### El override no se limitaba a `database` y `password`

La skill de SQL describía `connection_override_allow` como si restrictivo. Sin él —el
comportamiento por defecto, pensado para endpoints multi-tenant— el cuerpo también puede cambiar
`options.host`, `options.port`, `options.dialect` y `options.storage`, es decir, redirigir la
consulta a otro servidor o a otro archivo SQLite. Documentado en los tres handlers SQL.

#### Afirmaciones que el código contradecía

- `{"headers": {...}}` sin `data` se describía como una trampa que descartaba los headers. El
  worker los aplica correctamente; solo un objeto sin `data` **ni** `headers` se envía entero como
  payload. Corregido en la skill y en la descripción de `params` de `upsert_interval_task`.
- El manifest de SOAP decía que `custom_data` no se usaba, cuando `custom_data.wsdl` es una de
  las dos fuentes de la configuración; la otra es `code`.
- La prioridad `replacements` > `bind` > `params` en HANA no estaba documentada. Un `params` en el
  cuerpo se lee como el conjunto de binds y **descarta el resto en silencio**.
- La precedencia de SOAP se describía como reemplazo total; es un merge profundo, así que el
  cuerpo sigue aportando las claves que la configuración no menciona.
- `user_data` en FUNCTION se describía como body y query combinados; es el body si no está vacío
  y el query solo cuando el body lo está.
- El ejemplo de bulk insert enviaba el array en la raíz del body. El handler lee `body.data`, así
  que ese ejemplo fallaba en runtime.
- TEXT documentaba un campo `text_content` inexistente y un ejemplo de payload que no es un
  string; el handler exige `code` como string y responde 400 en caso contrario.
- Se declaraba un tope de 1 MB para el payload de TEXT que ningún código aplica.
- Se ofrecía `TOP <n>` como forma válida de limitar filas en HANA; es sintaxis de T-SQL y HANA la
  rechaza.
- `get_interval_task_runs` aparecía como devolviendo `error` y `response`, que solo llegan con
  `include_response: true`; sin él, una ejecución fallida sale sin rastro de su causa.
- El truncado a 4096 caracteres se atribuía a `last_response`; solo aplica al historial de
  ejecuciones, y `last_response` se guarda entero.
- `resource` no incluye el prefijo `/api/{app}`, que añade el framework; el ejemplo de FUNCTION lo
  traía incluido.
- La lista de herramientas de descubrimiento del handler MCP omitía
  `validate_json_schema_for_mcp` y `get_endpoint_tool_docs`.
- El manifest de NA decía que `code` no aplicaba, cuando NA degrada a TEXT y `code` es el payload.
- La skill de FETCH listaba los headers hop-by-hop que se eliminan como "p. ej." y se quedaba
  corto: también se quitan `origin` y `x-forwarded-for`, y lo que sí se preserva a propósito es
  `ofapi-trace-id`. Y no decía que el verbo tiene que ser uno de los que el cliente implementa:
  cualquier otro —`HEAD` y `OPTIONS` incluidos, que `endpoint_upsert` sí deja crear— recibía un
  `405` en cada llamada.
- HANA no documentaba que `sslValidateCertificate` viene por defecto en `false`.

#### La documentación de H5 y H10 estaba en herramientas que nadie puede leer

Las descripciones de `connection_override_allow` y `parse_bigint` se habían añadido a
`upsert_sql_endpoint_handler`, `upsert_sql_bulk_i_endpoint_handler` y
`upsert_hana_endpoint_handler`, las tres con `mcp.enabled: false`. Ningún agente las ve. La
documentación real está ahora en la descripción de `endpoint_upsert`, acotada por handler, y en los
`AI_SKILL.md` de SQL, SQL_BULK_I y HANA, que es lo que sirve `get_handler_skill`.

#### El reporte de arquitectura describía un árbol de directorios inexistente

`DOCUMENTATION_SYSTEM_REPORT.md` situaba la documentación en `docs/` en la raíz del repositorio,
cuando está en `src/docs/`, y omitía ocho directorios reales. Además invertía la recomendación de
creación de endpoints: pedía usar las ocho herramientas retiradas en lugar de `endpoint_upsert`.

### Changed

#### La validación de docs distingue claves de configuración de nombres de herramienta

`validateHandlerDocs.js` comprobaba forma: que un campo declarado exista y que el JSON sea válido.
Daba por bueno un manifest que afirmaba que `custom_data` no se usaba cuando sí. Las reglas de
`test:mcp-contract` tratan ahora las claves de configuración citadas entre backticks —como
`connection_override_allow`— como identificadores de dominio y no como referencias cruzadas a
herramientas, para que la regla de referencias cruzadas pueda seguir señalando nombres de
herramienta que de verdad no existen.

#### `list_bots` entregaba el token en el detalle y lo ocultaba en la lista

`getBotCatalog` construye su proyección a mano y deja `token` y `code` fuera salvo que se pidan
con `include_token` / `include_code`. El camino por `idbot` no pasaba por ahí: llamaba a
`getBotById`, que hace `findByPk` **sin restringir atributos**, y Sequelize devuelve entonces la
fila entera. El mismo endpoint entregaba la credencial del bot en el detalle y la ocultaba en la
lista —el orden natural de error, porque el detalle parece justo el sitio donde menos habría que
mirar.

Ambos caminos ahora usan la misma función, `botListingAttributes()`. No basta con copiar la lista
en los dos sitios: con dos listas propias, el día que se añada una columna sensible a una, la otra
se queda atrás sin que nada avise, que es el defecto que se está corrigiendo.

`getBotById` **no** se toca, a propósito: `upsertBot` lo usa para leer el token y el código
previos y preservarlos, y para eso necesita la fila completa. Un arreglo que hubiera recortado
también ese camino habría roto el upsert.

#### `search_code` filtraba por código sin devolver el código

Con `search_code: true` la búsqueda metía `code` en las condiciones del `WHERE` y la proyección
no incluía esa columna. La opción se podía activar, cambiaba el conjunto de resultados, y la
respuesta no daba la evidencia de por qué: el agente recibía un `idendpoint` y tenía que abrir
los resultados uno a uno para reconstruir su propia búsqueda.

Ahora `code` entra en la proyección **cuando se pide**, no siempre. Sigue fuera por defecto
porque es la columna más pesada de la fila, que es el mismo motivo por el que `mcp` está
excluido: meterla siempre convertiría cada búsqueda de keywords en una descarga de fuentes de
código.

#### Un lote de descripciones que no coincidían con el código

Ocho herramientas describían algo que el código no hacía. Aquí lo distinto es **qué** se corrigió:
casi todo se arregla en la documentación y no en el código, porque lo que falla es la promesa y no
el comportamiento, y cambiar el comportamiento habría roto a quien ya depende de él. Donde el
agenteTomaría una decisión de seguridad a partir de lo que dice la herramienta, el aviso es
protagonista, no una nota al pie.

- `list_api_keys` devuelve el `token` de cada clave en claro —la función no restringe la
  proyección— y no lo decía. Ahora lo marca como sensible y recomienda filtrar por `idapp` o
  `idclient` en lugar de por `token`.
- `get_app_list_filters` devuelve cada aplicación **entera**, `jwt_key` incluida, y además
  expande los valores de todas sus AppVars, donde guardan cadenas de conexión. Es la única tool de
  descubrimiento que reparte claves de firma; `apps_list` ya lo avisaba y esta era la excepción
  silenciosa.
- `user_update` y `apiclient_update` guardan la contraseña hasheada pero **sin aplicar la
  política**, que sí se exige al crear. La asimetría no se corrige en el código —sería un cambio de
  comportamiento en herramientas de escritura— sino que se documenta, con la recomendación de
  validar uno mismo antes de llamar.
- `execute_endpoint_test` ofrecía `HEAD` como inocuo, pero `HEAD` no estaba en su `enum`: un
  agente podía leer "es seguro" y no encontrar por dónde pedirlo. Y callaba `QUERY`, que sí está y
  sí lo es. La prosa enumera ahora exactamente los métodos del enum.
- `upsert_interval_task`: el `timezone` se valida solo con `schedule_mode: 'cron'`, que es el
  único modo donde se lee. La descripción decía "rejected at save" sin más, y en modo `interval`
  un nombre IANA inválido se guarda callado.
- `system_health_stats`: la fuente de métricas puede no existir (`system` vuelve `null`) y el
  escaneo se topa en 5000 filas, de modo que los percentiles describen las últimas 5000 y no todo
  el histórico.
- `describe_all_tables`: el esquema declara un solo campo obligatorio (`connection`) y el código
  pide cinco fuera de `sqlite` —`database`, `dialect`, `username`, `password`, `host`—, así
  que enviar solo lo que el esquema dice es un fallo de validación.
- `audit_log_search` devuelve un **sobre** (`rows`, `total`, `limit`, `offset`), no una lista.
  Contar `rows.length` y `total` da dos números distintos y no es evidente cuál es cuál.
- `endpoint_delete` no declaraba `out`: ahora dice que devuelve `success`, `deleted` e
  `idendpoint`.

#### Dos hallazgos que se descartaron por no sostenerse

Se verificó cada uno contra el código antes de tocar nada, y dos no eran defectos. Se dejan
constancia porque "descartado" también es un resultado, y porque la próxima auditoría los va a
volver a encontrar:

- `apiclient_login` sin propiedades en su esquema de entrada. No es un defecto: la tool lee las
  credenciales de la cabecera `Authorization: Basic` (`auth_data?.Basic?.username`, línea 164 del
  handler), no del body. Un esquema de entrada vacío es exactamente lo que corresponde, y la
  descripción ya lo dice.
- `trace_summary` contando los 3xx como errores. No los cuenta: `getTraceSummary` los mete en su
  propia familia, y el `sc >= 300` que lo delata es el intervalo del bucket del 3xx
  (`sc >= 300 && sc <= 399`), junto a un 2xx y sendos más.

---

## [13.11.2] - 2026-09-25

Lote de traducción, sin cambios de comportamiento. La documentación del proyecto ya era
mayoritariamente inglesa, así que esto no es unIFIER un texto: es cerrar los huecos que quedaban
dentro de las tres capas que de verdad se consumen —las descripciones de las herramientas MCP, los
`AI_SKILL.md` que sirve `get_handler_skill` y los README de `src/docs/`— más lo que la traducción
destapó al choque contra el código.

### Changed

#### La documentación que llega a humanos y agentes pasa a inglés

| Capa | Qué estaba en español |
|---|---|
| Herramientas MCP | `title` de `get_libopenfusionapi_latest_version` (que además iba mezclado: *«Get last version libOpenFusionAPI versión»*), `description` de `handler_library_documentation` y de `validate_endpoint_code` |
| `AI_SKILL.md` | Los ejemplos de Telegram de `bots/providers/telegram/` —respuestas del bot, textos de teclado y `ctx.reply()`— convivían en español con cadenas ya en inglés en el mismo bloque |
| `src/docs/skills/JS_CORE.md` | El comentario de mantenedores. Este fichero se inyecta en cuatro `AI_SKILL.md` (JS, MONGODB, bots, interval_tasks), así que el español llegaba al agente por vía indirecta |
| `src/docs/logging/README.md` | El fichero entero, siendo la fuente de verdad del contrato `endpoint.ctrl.log` |
| Otros README | `handlers/JS`, `handlers/MONGODB`, `endpoint` y el ejemplo de `$_EXCEPTION_` |
| **Los 80 `.md` generados** | La cabecera `<!-- AUTO-GENERADO ... -->` de `handlers/JS/libraries/`, escrita **sin una sola tilde** |

Ese último caso merece explicación, porque es el que un filtro de acentos no ve: `AUTO-GENERADO`,
`NO EDITAR A MANO` y `a partir de` se escriben sin tildes, así que la cabecera pasaba por limpia en
cualquier revisión basada en `ñ` y `á`. Vivía en la constante `GENERATED_BANNER` de
`generateDocs.js`, y como el directorio se vacía y se reescribe en cada regeneración, corregir los
`.md` a mano se pierde en la siguiente ejecución: el arreglo va en el generador y los 80 ficheros se
regeneran.

Los ejemplos viven en la fuente, no en el markdown. `functionVars.js` alimenta los 80 ficheros y es
lo que devuelve la herramienta publicada `handler_library_documentation`, así que se corrigió ahí y
se regeneró. `docs:js-api:check` verifica que los 81 ficheros (80 detalles más el índice) siguen
coincidiendo con la fuente.

Fuera de alcance, por decisión explícita: los comentarios en español dentro del código — Convención
interna del proyecto que no llega a quien consume la API—, y los informes de auditorías ya cerradas
en `temporales/`, `todo/`, `dev/scratch/` y `dev/test/MCP_VALIDATION_REPORT.md`, que son registro
de trabajo pasado y no documentación de producto.

#### Una contradicción que la traducción destapó

`flows/RUNTIME.md` documentaba el error de handler desconocido como `Handler '<name>' no es valido`
—sin tilde—, mientras que `handler/handler.js` lo emite como `no es válido`. El documento describía
un mensaje que el runtime nunca produce. Corregido el documento para que sea literal.

Lo interesante es que ese mensaje **sigue en español**, y es el único español que queda en la
documentación, a propósito. No es prosa: es la cadena exacta que el servidor devuelve al cliente, y
`server/functions/system/prd/endpoint/index.js` la clasifica con un `msg.includes("no es válido")`.
Traducirla no sería un cambio de documentación sino de comportamiento —rompería a cualquier cliente
que case ese texto, y el propio repositorio lo hace—, así que queda fuera de este lote. Anotado aquí
para que una futura traducción de la superficie visible al cliente no lo trate por un descuido.

---

## [13.11.3] - 2026-09-26

Arreglos de la auditoría de base de datos contra motores reales. Esta versión cubre el primero de
ellos: el cuelgue del packet de validación. No cambia el comportamiento de la API.

### Fixed

#### El packet de validación se quedaba esperando una suite que ya había terminado

`dev/test/index.js` lanzaba cada suite y esperaba únicamente al evento `exit` del proceso hijo, sin
ningún límite de tiempo. Cuatro suites abren el pool de la base de datos de la plataforma —directa o
indirectamente— y ese pool mantiene el event loop vivo contra un motor de red: el proceso imprimía
que todas sus aserciones habían pasado y aun así no salía, porque un socket TCP no es un handle que
se vacíe solo. Con SQLite nunca se notó, porque ahí el pool está en memoria.

La consecuencia no era una suite colgada, sino un packet entero abortado: las quince suites que
venían después no se ejecutaban nunca y el proceso moría sin imprimir el resumen, así que el
resultado de la validación era indistinguible del de un corte de red.

| Antes | Ahora |
|---|---|
| Sin límite: la suite 10 de 29 colgaba y las 15 siguientes no se ejecutaban | Límite de 300 s por suite, configurable con `TEST_SUITE_TIMEOUT_MS` |
| Una suite colgada no aparecía en ninguna parte | `FAIL(timeout)` en el resumen, distinto de `FAIL(<código>)` |
| `SIGTERM` sin escalado | `SIGTERM`, y a los 10 s `SIGKILL` si el hijo lo ignora |
| El pool se quedaba abierto al terminar la suite | `closeDb()` al final, también en la ruta de error |

El cierre del pool va en un helper compartido (`dev/test/close_db.js`) en vez de repetido en cada
suite, y espera al `authenticate()` que `sequelize.js` dispara en segundo plano: cerrarlo mientras
esa promesa sigue en vuelo hace que Sequelize responda `pool is draining and cannot accept work`, un
error que aparecía sin que nadie lo pidiera.

Las cuatro suites afectadas eran `interval_task_upsert_test.js`, `backup_restore_test.js`,
`execute_endpoint_test_payload.js` y `js_return_status_integration.js`. Que el síntoma fuera
invisible en SQLite y no lo fuera en PostgreSQL es exactamente la clase de fallo que el límite por
suite convierte en visible: el resto de suites que importan de `src/` siguen sin cierre explícito
porque no abren conexión, y si alguna empezara a hacerlo, el runner la mata y lo dice en el resumen.

---

## [13.11.4] - 2026-09-26

Segundos arreglos de la auditoría de base de datos contra motores reales. Este es el que cambia
comportamiento observable, y el primero que lo hace: **los identificadores y los contadores que la
API entrega como texto en PostgreSQL y en MSSQL ahora se entregan como número donde se puede.**

### Breaking

#### Un `bigint` de la plataforma llega como número, no como texto

Este es el cambio que puede romper un cliente, y conviene decir exactamente a quién.

| Motor | Antes | Ahora |
|---|---|---|
| PostgreSQL | `{"idtask":"7","interval":"600"}` | `{"idtask":7,"interval":600}` |
| MSSQL | `{"idtask":"7","interval":"600"}` | `{"idtask":7,"interval":600}` |
| SQLite | `{"idtask":7,"interval":600}` | sin cambio |

Afecta a las columnas `BIGINT` de los 12 modelos de la plataforma que las tienen (de 20), en las
lecturas **y** en la escritura: un `create()` ya no devuelve un `id` de tipo distinto del que
devuelve al releerlo. Solo cambia lo que cabe en el rango seguro de `Number`; fuera de ese rango el
valor sigue llegando como texto, porque un número al que le han cambiado los últimos dígitos por un
redondeo es peor que un número que llega como texto.

Un cliente afectado tiene que distinguir `"600"` de `600` en sus aserciones. Donde el valor venga de
`Number(...)` o de una comparación con `===` contra un número, sigue funcionando; donde comparara
contra un string, hay que quitar la conversión.

### Fixed

#### `parse_bigint` nunca se había aplicado, ni siquiera en el handler que la ofrece

Al buscar cómo arreglar lo de arriba apareció un hallazgo mayor que el que lo motivaba. La opción
`parse_bigint` de un endpoint SQL está documentada, cableada y **con un test que pasa**, pero no
hace nada: `parse_bigint: true` entrega el mismo `int8` en texto que `parse_bigint: false`.

La causa no está en el proyecto sino en Sequelize, y es que su `connection-manager` sobrescribe
`connectionConfig.types` en **cada** conexión y su lista blanca de `dialectOptions` no incluye
`types`. Un `dialectOptions.types.getTypeParser` se ignora, en silencio. Comprobado por HTTP contra
un endpoint real con las tres variantes de la opción: idéntico resultado en las tres.

Que el test pasara explica por qué nadie lo notó: `sql_parse_bigint_test.js` ejercita el helper como
función pura y el constructor de parsers con OIDs inventados, sin abrir nunca una conexión. La
función es correcta; lo que no llegaba a ejecutarse era la conexión.

Este cambio **no arregla `parse_bigint`**, y es una decisión deliberada: la única vía de inyección
que funciona en PostgreSQL es `pg-types.setTypeParser(20, …)`, que es global al proceso y no se
puede aplicar a una sola conexión. Activarla convertiría la opción en un interruptor que ya no
apaga nada, y cambiaría el comportamiento de cualquier despliegue PostgreSQL existente. Se arregla
en una versión posterior, o no se arregla; pero mientras tanto el test nuevo cubre lo que sí
funciona, que es la normalización de los modelos de la plataforma.

#### La normalización se aplica a las asociaciones, no solo a la fila principal

El respaldo de una app es un único `Application.findOne({ include })` seguido de `toJSON()`, y las
`interval task` viajan dentro. El `afterFind` del modelo incluido no se dispara nunca —una
asociación no es un `find`—, así que una primera versión del arreglo normalizaba la fila principal
y dejaba las tareas como texto. Se notó porque `backup_restore_test.js` seguía fallando en
`interval === 600` con la normalización ya aplicada y en verde. El helper recorre ahora las
asociaciones cargadas, con control de ciclos.

#### Un test que no abría conexión, ahora sí

`dev/test/db_bigint_normalization_test.js` baja a una base de verdad. Comprueba el rango seguro, el
fuera de rango, `create()`, `findByPk`, `raw: true` y que las columnas de texto no se toquen; y
recorre los 20 modelos comprobando que los 12 con `BIGINT` llevan el enganche. En los tres motores
(`postgres`, `mssql`, `sqlite`) pasa, con la expectativa ajustada al dialecto: en SQLite el driver
ya devolvía número, y lo que se valida es que el rango seguro llegue SIEMPRE como número, sea cual
sea el motor. Se comprobó además que **falla sin el arreglo**, por las dos vías: sin el enganche
falla la asercion de presencia del hook, y con el enganche pero sin conversion falla la de valor
(`el id devuelto por create() deberia ser numero, y es string`). Un test que pasara con y sin el
arreglo no seria un test.

#### Un modelo nuevo no puede olvidarse de la normalización

Se envuelve `dbsequelize.define` en `db/sequelize.js` en lugar de enganchar el hook modelo por
modelo. Los hooks globales de `Sequelize#addHook` no sirven aquí: se comprobó que reciben
`options.model` como `undefined`, que es exactamente el dato que hace falta para saber qué columnas
son `BIGINT`. El test falla si algún modelo con `BIGINT` no lleva el enganche.

---

## [13.11.5] - 2026-09-26

**En MSSQL la plataforma no arrancaba. `sync({ alter: true })` no se podía completar y el
`buildDB` dejaba 5 de 22 tablas.** Este arreglo deja el esquema completo y repetible, y son
tres defectos distintos, no uno: el primero tapaba a los otros dos.

El defecto de partida, el del hallazgo H26, es que `ALTER COLUMN` en T-SQL solo admite un tipo
y la nulabilidad:

```sql
ALTER TABLE [t] ALTER COLUMN [c] <tipo> [ NOT NULL | NULL ]
```

Ni `DEFAULT`, ni `IDENTITY`, ni `PRIMARY KEY`, ni `UNIQUE`, ni `CHECK`. Sequelize mete las cinco
cosas a la vez, en este orden fijo, y de ahí sale tal cual

```sql
ALTER TABLE [ofapi_user] ALTER COLUMN [rowkey] SMALLINT DEFAULT 0;
```

que SQL Server rechaza con el error 156. Como el `DEFAULT` viene del `defaultValue` de cada
atributo, el problema alcanzaba a unas 70 columnas de 20 modelos.

#### Por qué no se quitan los `defaultValue` de los modelos

Es lo que parecía el arreglo obvious y no lo es, así que conviene dejar por escrito por qué se
descartó. `defaultValue` no es solo DDL: Sequelize lo aplica en **cada ruta de escritura** —
`create`, `upsert`, `findOrCreate` y `bulkCreate`, con `individualHooks` en `true` o en
`false`—, así que borrarlo cambiaría el comportamiento. El caso concreto es `LogEntry`, cuyo
`id` es clave primaria con `defaultValue: UUIDV4` y cuyo `bulkCreate` desactiva los hooks a
propósito para ir más rápido (`db/log.js`, "para mejor performance"): sin ese default, el
log de auditoría se inserta sin clave primaria. Se comprobó además que un `beforeValidate`
**no** reproduce el comportamiento, y que la clave primaria se resiste a que un hook la
rellene: en las seis rutas de escritura, la `PK` queda `null` tanto con `inst.id = x` como con
`inst.set("id", x, { raw: true })`.

Lo que se hace es recortar la definición **solo en el `ALTER`**. El `CREATE TABLE` sigue
emitiendo los defaults intactos, y perderlos en el `ALTER` tampoco destruye los que ya tuviera
la columna: en T-SQL un `ALTER COLUMN` sin `DEFAULT` los deja como estaban, que es lo que
produce el `INSERT` de la columna de prueba (`7`, `dev`) y lo que se verificó en el esquema real.

#### Trimming is grammatical, not a blacklist

The first version removed `DEFAULT`, `IDENTITY`, and `PRIMARY KEY` one by one, and when testing
against the engine, `UNIQUE` and then `CHECK` appeared; each caused a different `ALTER COLUMN`
to fail. Instead of adding more keywords, `limpiarDefinicionAlterColumn` reduces the definition
to what the grammar allows and preserves the type, nullability, and the two tails that
`changeColumnQuery` moves around on its own.

Las dos colas se conservan **a propósito, no por descuido**: `REFERENCES` acaba en una cláusula
`ADD FOREIGN KEY` aparte y `COMMENT` en el `sp_addextendedproperty`. Si el saneador se las
comiera, un `alter` borraría las claves foráneas de la tabla. Por eso el recorrido salta los
literales: un `DEFAULT N'dato REFERENCES'` no es una clave foránea, y una búsqueda a pelo
confundiría las dos cosas. También compara palabras completas, que es lo que impide que
`UNIQUE` rompa `UNIQUEIDENTIFIER`, que es un tipo de columna de T-SQL.

#### Segundo defecto: un nombre de constraint repetido

`AppVars` y `Endpoint` declaraban las dos `uniqueKeys: { unique_av_combo: ... }`. En MSSQL el
nombre de una constraint `UNIQUE` es **de ámbito de base de datos**, no de tabla, así que la
segunda creaba `There is already an object named 'unique_av_combo' in the database`. En
PostgreSQL y SQLite el nombre es por tabla y ahí nunca se notó. Se renombra la de `Endpoint` a
`unique_endpoint_av_combo`, que es la diferencia mínima que evita el choque. Sin este arreglo el
`sync()` a secas que se usa de reserva tampoco funciona, y con él el `fallback` de `buildDB`
dejaba 5 tablas de 22.

#### Tercer defecto: el comentario de columna no era idempotente

`commentTemplate` escribe con `sp_addextendedproperty`, que en T-SQL no es idempotente: si la
propiedad ya existe responde `Property 'MS_Description' already exists for
'dbo.ofapi_user.start_date'`. Es decir que el `ALTER` solo podía completarse la primera vez, y
**a partir del segundo arranque** el `sync({ alter: true })` volvía a fallar. Con un
`IF NOT EXISTS` delante, si no existe se agrega y si existe se actualiza.

Dos detalles que costaron encontrar y que conviene no volver a tropezar: `escape()` ya antepone
la `N` de Unicode, así que `OBJECT_ID(N` + `escape(...)`)` produce `NN'...'`; y el punto y coma
del `EXEC` **hay que conservarlo**, porque el cuerpo de un `IF` en T-SQL es una sentencia y sin
él queda `EXEC a ELSE EXEC b`, que no parsea.

#### Verificación

Desde base limpia en MSSQL: `sync({ alter: true })` completa y da **21 tablas, 62 defaults y 41
constraints únicas con 41 nombres distintos**. Y se repite: tres `sync({ alter: true })`
seguidos sobre la misma base, sin error, que es justamente el caso del segundo arranque que
fallaba antes. El test `mssql_alter_column_test.js` cubre 26 definiciones de T-SQL, incluidas
las que llevan `REFERENCES` y `COMMENT`, y falla si alguna conserva algo prohibido.

#### Lo que sigue roto en MSSQL, y no es de este arreglo

Corregido el esquema, la plataforma llega un poco más allá y se estrella en otra cosa:

```
Error: Primary Key or Unique key should be passed to upsert query
    at MSSQLQueryGenerator.upsertQuery (...)
    at upsertIntervalTask (src/lib/db/interval_task.js:115)
```

Es un **defecto preexistente y aparte**, no una consecuencia de este arreglo: `upsertQuery` de
MSSQL exige que la carga útil traiga la clave primaria o alguna única, y `restoreIntervalTasks`
borra `idtask` a propósito para que la base lo asigne (`db/app.js`, "Deja que la base asigne el
idtask"). Aislado del resto, sobre los tres motores: en PostgreSQL y SQLite el `upsert` sin
`idtask` funciona, y en MSSQL con `idtask` también; solo la combinación MSSQL sin `idtask` falla.

Que no estuviera en la auditoría original es fácil de explicar: hasta ahora no se podía llegar
hasta ahí, porque el esquema no se completaba. **MSSQL sigue sin poder servir** por esta razón,
y queda como pendiente, no como algo resuelto.

---

## [13.11.6] - 2026-09-26

**MSSQL ya arranca.** Cierra el pendiente que dejó 13.11.5, y son dos defectos distintos. El
segundo no lo buscaba nadie: estaba debajo del primero y llevaba tiempo dormido.

#### Un alta no es un `upsert`

`upsertIntervalTask` usaba `IntervalTask.upsert()` tanto para actualizar una tarea existente
como para crear una nueva. La diferencia se decide por la presencia de `idtask`: si viene, se
fusiona con la fila guardada y se actualiza; si no viene, lo que se pide es un alta y que la
base asigne el id. Lo segundo no es un `upsert`, y en MSSQL no se puede expresar:

```
Error: Primary Key or Unique key should be passed to upsert query
    at MSSQLQueryGenerator.upsertQuery (...)
    at upsertIntervalTask (src/lib/db/interval_task.js:115)
```

`upsertQuery` de MSSQL construye un `MERGE`, así que necesita un punto de unión, y exige que la
carga útil traiga la clave primaria o alguna única. Sin `idtask` —que es justo el caso del alta—
no encuentra ninguna y lanza. En PostgreSQL y SQLite no fallaba, **pero por casualidad**:
`upsertKeys` cae a la PK, el conflicto nunca llega a producirse porque `idtask` lo asigna la
secuencia, y el resultado es un `INSERT` con otro nombre. El mismo código, tres resultados
distintos, y el equivocado es el que no se ve.

Ahora el alta va por `IntervalTask.create()`, que dice lo mismo en los tres motores. Y
`restoreIntervalTasks` sigue haciendo lo que ya hacía: borrar `idtask` para que la base lo
asigne, en vez de inventarse un id.

#### El rechazo sin manejador tumbaba la plataforma entera

Este es el que no buscaba nadie, y merece explicación porque parece que el código ya lo tenía
resuelto. `restoreIntervalTasks` empuja cada tarea a un array y las espera al final:

```js
pending.push(upsertIntervalTask(data));   // línea 219
...
const results = await Promise.allSettled(pending);   // línea 236
```

`allSettled` está ahí y además se avisa de cada fallo por `console.error`, así que a primera
vista el error está contenido. No lo está. Entre el `push` y el `allSettled` el bucle sigue
iterando y se hace `await` en consultas a la base, y **Node da por perdido un rechazo en el
turno en que ocurre si no hay manejador en ese momento**. La promesa ya rechazada atraviesa
varios turnos del bucle de eventos sin que nadie la enganche, saltan `unhandledRejection` y
—desde Node 15, con el valor por defecto— el proceso muere. `allSettled` llega demasiado tarde
para recogerlo.

La corrección es una línea y no cambia el resultado: se engancha un `catch` vacío en el momento
del `push`. El rechazo sigue siendo el mismo y `allSettled` sigue informando igual, pero ya
nunca hay una promesa rechazada sin manejar. Se hace lo mismo en `restoreBots`, que tenía el
mismo patrón y habría caído igual ante cualquier error de base de datos.

#### Verificación

Arranque en MSSQL desde base limpia: esquema completo, **escucha en el puerto**, sin excepción no
capturada, 209 endpoints, 2 aplicaciones, 4 usuarios y **5 interval tasks** sembradas — que es
justo el camino del alta. Y el **segundo arranque** sobre la misma base también levanta, que es
el caso que se caía antes, y sin duplicar tareas: siguen siendo 5.

El paso nuevo del test (`interval_task_upsert_test.js`, paso 10) sabotea `IntervalTask.upsert` y
comprueba que el alta no pasa por ahí. Se comprobó que **falla sin el arreglo** y pasa con él.
Se hace así, y no contra la base de datos, porque en PostgreSQL el comportamiento antiguo es
idéntico: sin la comprobación, esta regresión volvería a pasar inadvertida en el dialecto donde
nunca se nota.

---

## [13.11.7] - 2026-09-26

**Un endpoint con la contraseña caducada leía los datos de otro, y la contraseña de la base de
datos estaba escrita en los logs.** Las dos cosas son la misma línea de código: la clave con la
que el pool decide si dos peticiones comparten conexión.

#### El fallo

`buildConnectionCacheKey` serializaba `environment`, `database`, `username`, `parse_bigint` y el
`options` entero. La contraseña no estaba. Dos endpoints sobre la misma base y el mismo usuario
con distinta contraseña producían la misma clave, así que el segundo **heredaba la conexión que
abrió el primero** y se ejecutaba con sus credenciales sin saberlo. Medido sobre la plataforma en
marcha, contra PostgreSQL:

```
INFO  postgres: password erronea -> HTTP 200
FAIL  postgres: credencial invalida no entrega datos
      :: HTTP 200 devolvio filas con una password incorrecta
```

El síntoma no es un error de autenticación, y esa es la parte incómoda: es una respuesta. El
endpoint con la contraseña vencida lee los datos del que sí la tenía, y el endpoint con la
contraseña equivocada contesta con lo que el otro tenía. En MSSQL se notaba menos porque
`tedious` reautentica al tomar la conexión de la pool; en PostgreSQL la sesión reutilizada
respondía 200 y no decía nada.

#### La misma línea, en los logs

La clave se imprime entera en el pool cuando una conexión caduca, cuando el pool está lleno y
cuando una entrada vieja se recicla. Y en HANA era mucho peor: su clave era
`JSON.stringify(paramsSQL.config)`, es decir **la config entera, con la contraseña dentro**, y esa
cadena se imprimía tal cual:

```js
console.log(`HANA Pool expired: ${configHash}`);        // sqlHana.js:41
console.log(`Closing idle HANA pool: ${oldestHash}`);   // sqlHana.js:68
```

Con el código anterior, esa línea en un servidor con un endpoint de HANA contiene la contraseña
de la base de datos del cliente, en claro. No hace falta que nadie la lea: basta con que el log
llegue a donde llega un log. Reproducido sobre la plataforma en marcha, esperando a que la
entrada del pool superara su TTL de 10 minutos:

```
HANA Pool expired: {"databaseName":"HXE","user":"SYSTEM","password":"Hana#Exp2026!x",
                    "host":"127.0.0.1","port":39141,"encrypt":true,
                    "sslValidateCertificate":false}
```

Con el arreglo, la misma línea sale así, y la contraseña no aparece en ninguna parte del log del
proceso:

```
HANA Pool expired: {"database":"HXE","databaseName":"HXE","encrypt":true,"environment":"dev",
                    "host":"127.0.0.1","parse_bigint":false,
                    "password":"sha256:f3d62d29b9225f9…","port":39141,
                    "sslValidateCertificate":false,"user":"SYSTEM","username":"SYSTEM"}
```

(`sha256("Hana#Exp2026!x")` es `f3d62d29b9225f9…`: la huella es la del secreto, verificada contra
la contraseña real del contenedor de prueba.)

La corrección es que en la clave la credencial va **hasheada** (`sha256`, en hexadecimal), con
prefijo `sha256:` para que se distinga de un valor de verdad. La regla se aplica por nombre de
clave —`password` y `pwd`— y a cualquier nivel, porque la credencial también puede venir anidada
en `options` (`dialectOptions.password`), que es donde se cuelan las que nadie mira.

`SHA-256` sin sal, y es deliberado: la huella tiene que ser estable, porque es la que decide si
dos peticiones comparten el pool, y porque una clave de caché que cambiara en cada arranque
haría imposible correlacionar dos entradas del mismo log. El residuo se dice aquí y no se disfraza:
el `sha256` de una contraseña corta se adivina por fuerza bruta, así que una clave filtrada no
equivale a una contraseña filtrada, pero tampoco es inocua. **El log sigue siendo un sitio
sensible**, y ahora es sensible por una razón que se puede explicar.

#### HANA tenía su propia clave

El handler de HANA no usaba `buildConnectionCacheKey`: construía la suya con `JSON.stringify`. Es
la segunda implementación de una decisión que tiene que vivir en un solo sitio, y la divergencia
ya se había pagado una vez: la clave de los handlers SQL dejó de llevar la contraseña y la de
HANA ni se enteró. Ahora usa la función común.

Para que eso no rompiera HANA, la función tuvo que aprender a leer su forma, que no es la de
Sequelize: la conexión está descrita **en la raíz, sin `options`**, y con otros nombres —
`serverNode`, `databaseName`, `user` o `uid`, `encrypt`, `sslValidateCertificate`. Una función que
solo leyera `database`, `username` y `password` devolvería `undefined` en los tres casos, y dos
tenants de HANA con el mismo usuario y la misma contraseña compartirían entrada. Para esa forma el
config entero se despliega en la clave, igual que ya se hacía con `options` en el camino de
Sequelize: es lo que evita mantener una lista de campos a mano que se queda corta en el siguiente
campo nuevo.

El despliegue se hace **solo cuando no hay `options`**, y se quitan antes `query_type`,
`parse_bigint` y `connection_override_allow`. Ahí la lista es de exclusión, al revés que en el
camino de Sequelize, y la asimetría es intencionada: olvidarse de una clave de esa lista cuesta
una entrada de pool de más, mientras que olvidarse de un campo de conexión reparte los datos de un
tenant entre endpoints que no lo comparten. El entorno también entra ahora en la clave de HANA, que
antes no lo tenía.

#### Verificación

El caso de credenciales inválidas es el que estaba en rojo, y pasa en los tres motores:

| | antes | ahora |
|---|---|---|
| postgres | **FAIL** — HTTP 200 con filas | PASS — HTTP 500 |
| mssql | PASS — HTTP 500 | PASS — HTTP 500 |
| hana | PASS — HTTP 500 | PASS — HTTP 500 |

Matriz completa de handlers contra los tres motores (SQL, SQL_BULK_I y HANA): **50 pass / 1 fail →
52 pass / 0 fail**. El caso nuevo es de HANA: dos endpoints con el mismo usuario y contraseña y
`databaseName` distintos, donde el segundo apunta a una base que no existe. Si compartieran
entrada, respondería con las filas de la otra. No es un fallo que se viera antes —la clave
vieja de HANA era el config entero, que sí incluía el `databaseName`— sino el que habría
introducido el mover esa clave a la función común sin enseñarle antes la forma de HANA, que es
justo el orden en que se rompen estas cosas. Queda como guarda de esa decisión.

`sql_connection_cache_key_test.js` (puro, sin abrir conexiones) pasa de 14 comprobaciones en 5
bloques a 26 en 9: contraseña raíz y anidada, huella presente y contraseña ausente de la clave, y
los siete campos que distinguen una conexión de HANA de otra. Se comprobó que **falla sin el
arreglo** por las dos vías —la de Sequelize y la de HANA—, porque una prueba que solo pasa con el
arreglo puesto no distingue nada.

#### Lo que esto cuesta

Un pool por combinación real de conexión. Un endpoint multi-tenant que cambia la contraseña en
cada petición —el patrón que documenta el override de conexión— ahora abre una entrada por
contraseña distinta, donde antes compartía una. **No es un defecto que se pueda evitar**: dos
peticiones con credenciales distintas no pueden usar la misma conexión, y el motivo por el que
antes sí lo hacían era precisamente el que se arregla aquí. Lo que cambia es cuándo se nota: el
pool avisa al llenarse con un mensaje que dice qué hacer (`OFAPI_SQL_POOL_MAX_CONNECTIONS` o
consolidar los overrides), y ese aviso ahora aparece antes en las implantaciones que viven de
esta reutilización.

---

## [13.11.8] - 2026-09-26

**La matriz de handlers contra motores reales entra en el repo, sin contraseñas dentro.**

`dev/test/handler_db_matrix.mjs` crea endpoints efímeros en la app `demo` y los llama por HTTP, que
es el mismo camino que usa un cliente, y los recorre contra PostgreSQL, MSSQL y SAP HANA: 52
comprobaciones que cubren el handler `SQL`, el `SQL_BULK_I` y el de HANA, con sus diferencias
reales de dialecto. Vive fuera del packet a propósito —`dev/test/index.js` es una lista explícita y
corre contra el motor del `.env`, que es uno solo—, y ahora se puede además mover de sitio sin tocar
el código: destino, puerto, base, usuario y contraseña de cada motor salen del entorno.

**La contraseña es lo único que no tiene valor por defecto**, y el motivo es que una clave de
conexión escrita en un repositorio está copiada en todos los clones y en todos los CI, y no se
puede revocar. Un motor sin su contraseña se salta con un aviso que dice qué variable falta, en vez
de fallar con un error de autenticación que en el informe de salida es indistinguible de un defecto
del handler. Un `SKIP` declarado y un `FAIL` que se confunde con un bug no son el mismo resultado,
y quien lee la salida de una prueba necesita poder distinguirlos.

La cabecera del script documenta los requisitos (plataforma en marcha con la app `demo` sembrada, un
contenedor por motor) y cómo sembrar HANA, que es el motor donde crear el esquema a mano fue lo más
rápido. En PostgreSQL y MSSQL las tablas las crea el propio script.

---

## [13.11.9] - 2026-09-26

**El log de arranque de la plataforma llevaba su propia contraseña de base de datos, en claro, en
todos los reinicios.**

Salió al buscar la fuga de 13.11.7 y es independiente de ella: no es la clave del pool de un tenant,
es la conexión de la propia plataforma. `src/lib/db/sequelize.js` abría la conexión al importarse y
registraba, en los dos caminos —éxito y error—:

```js
console.log(">>>>>>>>> Connection has been established successfully to " + db_conn, options);
```

Con eso la contraseña aparecía **dos veces por arranque**, en la URL y en el volcado, y cinco
ocurrencias en el log de una sola puesta en marcha.

El segundo sitio es el que no se ve leyendo el código, y por eso merece la pena explicarlo. El objeto
`options` que se declara arriba **no tiene `dialectOptions` con credenciales**; Sequelize se lo
rellena por dentro con las credenciales ya resueltas, mutando el mismo objeto. Quien lee
`sequelize.js` ve un volcado de tres campos, `logging`, `dialectOptions` y `pool`, y no ve ningún
secreto: la contraseña llega después y se cuela en la línea siguiente. Un `console.log(options)`
parece inocuo hasta que se lee el log de arranque de verdad.

La línea ahora registra lo que hace falta para diagnosticar un fallo de conexión —destino, pool y
opciones de dialecto— con la URL enmascarada y sin el campo `password`:

```
>>>>>>>>> Connection has been established successfully {
  destino: 'postgres://ofapi:***@127.0.0.1:5432/ofapi',
  pool: { max: 20, min: 1, acquire: 30000, idle: 10000 },
  dialectOptions: { user: 'ofapi', host: '127.0.0.1', port: '5432', database: 'ofapi' }
}
```

Ocultar el destino entero habría tapado el problema en vez de resolverlo: `ofapi:***@...` sigue
diciendo a qué base y a qué puerto se conectó la plataforma, que es lo que se necesita para
diagnosticar.

Un log de arranque es de los primeros que se pega a un ticket y de los que se guarda más tiempo, y
un secreto en él cambia de manos con el.

#### Verification

`db_startup_log_test.js` (pure, 5 blocks) enforces the three rules: neither the URL nor the
dump contains the password; the destination remains readable; and the two edge cases that can
actually happen —`dialectOptions` not yet resolved and a non-URL destination— don't break
startup, which is the real risk of touching a line that runs before anyone is around to report
a failure.

Measured on real startup: **5 → 0** password occurrences in logs, in both forms it appeared
(URL with URL-encoded password and plain dump). PostgreSQL packet: 32/32.

---

## Reference

- Versioning: `package.json`
- Check MCP contract after documentation changes: `npm run test:mcp-contract`
- Validate handler documentation: `npm run docs:handlers`


## [14.2.1] - 2026-11-13

- Bumped project version to 14.2.1 and pushed changes to GitHub (including archiver support, test suite, documentation updates).
