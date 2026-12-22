# AgentKit Integration Guide

This page defines how libOpenFusionAPI documents and consumes `@rdsslab/agentkit`, exposed inside the JS handler sandbox as `agentKit` plus a few ready-made helper variables.

## Summary

- Dependency: `@rdsslab/agentkit` (`github:rdsslab/libAgentKit#main`)
- Used in: JS handler sandbox (`src/lib/server/functionVars.js`), MONGODB handler and bots share the same sandbox guidance
- Primary local guides:
  - `src/docs/handlers/JS/README.md` (human guide)
  - `src/docs/handlers/JS/AI_SKILL.md` (agent contract)
  - `src/docs/handlers/JS/libraries/agentKit.md` and the generated helper pages
- Upstream docs: https://github.com/rdsslab/libAgentKit

## Source of Truth Rules

- Local docs are the operational source for repository-specific integration patterns.
- Upstream docs (README, `tools/*/README.md`, CHANGELOG) are the canonical source for package-level contracts.
- If local and upstream docs diverge, update local docs immediately and add a compatibility note.

## Current Contract Snapshot (High Impact)

- **Verified version in this repository:** `1.26.1` (`77431aa`).
- `agentKit` is the namespace import of the package core (`import * as agentKit from "@rdsslab/agentkit"`). Only core exports appear there: `createAgent`, `AgentSession`, providers, contracts and runtime utilities.
- **Off-core helpers are separate sandbox variables**, because they live under `tools/` and are not re-exported by the package index:

| Sandbox variable | Package path | Purpose |
|---|---|---|
| `createBatteriesAgent` | `tools/batteries.js` | Creates an agent with the standard tool set already registered. |
| `createBatteriesRuntime` | `compose/batteries-runtime.js` (since 1.3.0; before: `tools/batteries.js`) | Creates a runtime (multi-scope `send()`) with the standard tool set registered. Since 1.6.0 `compose/` is the single "batteries" entry point: it also re-exports `createBatteriesAgent`/`createBatteriesTools` (the sandbox keeps importing them from `tools/batteries.js`). |
| `createBatteriesRuntimeAsync` | `compose/batteries-runtime.js` (since 1.5.0) | Same as above, refreshing the real provider capabilities first: complete `limits: "auto"`. |
| `autoLimitsFromProvider` | `compose/batteries-runtime.js` (since 1.5.0) | Synchronously derives limits from what the provider already knows (safe-default without prior detection). |
| `createBatteriesTools` | `tools/batteries.js` | Returns only the standard tool array for `createAgent`/`createRuntime`. |
| `batteriesSystemPrompt` | `tools/batteries.js` (also re-exported by `compose/batteries-runtime.js`) | Generates the measured default system prompt (English, no phantom tools) from a tools array. |
| `createVideoFrameExtractor` | `tools/media/frames/index.js` | Extracts bounded JPEG frames from a video with FFmpeg. |
| `prepareVideoAttachments` | `tools/media/frames/index.js` | Converts extracted frames into AgentKit image attachments + context text. |
| `createMcpTools` | `tools/mcp/index.js` (since 1.4.0) | Connects to an MCP server (Streamable HTTP or stdio) and maps its tools onto the core contract. |

- Default batteries (`createBatteriesTools` / `createBatteriesAgent` / `createBatteriesRuntime`): `calculator`, `web_search`, `fetch_page`, `create_file`.
- Opt-in batteries: `runCommand`, `transcribeAudio`, `speak`. They are **not registered** unless an explicit options object is passed; `runCommand: true` throws. `speak`/`transcribeAudio` accept `{ baseUrl, ... }` or a prebuilt `speaker`/`transcriber`.
- `createBatteriesAgent({ provider, ... })` returns the `createAgent` shape (`{ createSession() }`). Remaining options (`limits`, `clarification`, `onEvent`, `permissions`, `summarizer`, `context`) are forwarded to `createAgent`.
- `createBatteriesRuntime({ provider, ... })` returns the `createRuntime` shape (`send`, `getSession`, `deleteScope`, `sweepNow`, `close`, `stats`). Scope each conversation with `scopeId` on every `send()`; remaining options (`store`, `queue`, `lifecycle`, `hooks`, `system`, ...) are forwarded to `createRuntime`.
- **1.3.0**: the injectable `web_search` `search` interface receives the tool context as a second argument (`{scopeId, sessionId, messageId, callId, signal}`), so a provider can attribute/capture searches per conversation. Providers that ignore it keep working. The dead `fetchPages` option of `createWebSearchTool` was removed (never read).
- **1.4.0**: MCP bridge (`tools/mcp/`, depends on the official `@modelcontextprotocol/sdk`). `createMcpTools({ server, url | command, args, env, cwd, headers, timeoutMs, maxTools })` returns `{ tools, warnings, serverInfo, close }`: names are sanitized and ALWAYS prefixed `{server}__{tool}` (a remote server cannot shadow a native tool or `ask_user`), `inputSchema` becomes ajv `parameters`, `annotations` map to `readOnly/destructive/openWorld` (conservative without hints), `isError` becomes a structured `{ error }` payload, and `resource` is `mcp:{server}:{tool}` for permission rules. `maxTools` (32) caps the context window. The URL/command is host-configured, same trust as the provider `baseUrl`: no SSRF guard, and the results are untrusted input.
- **1.6.0**: Ollama context diagnosis and recovery. A context-overflow 400 no longer arrives as generic `PROVIDER_PROTOCOL`: it is `PROVIDER_CONTEXT_OVERFLOW` (`recoverable`, source `provider`) with `details: { httpStatus, requestedTokens, servedTokens }` (tokens parsed from the provider message when available). Every HTTP error from `postJson`/`getJson` now carries `details.httpStatus`. New provider methods: `loadedContext()` returns what the loaded instance **really** serves (`GET /api/ps`: `{ loaded, contextLength, model }`, best-effort, never throws — `/api/show` only gives the model maximum) and `ensureContext(numCtx)` unloads the model with `POST /api/generate` + `keep_alive: 0` when the served context is smaller, so the next call reloads with the requested `num_ctx` (`{ reloaded, servedContext }`). `createOllamaProvider({ contextMismatch: "error" | "reload" })`: `"reload"` (opt-in) unloads and retries once on that 400; a second failure reports `details.reloaded: true`. The runtime `STATE_CONFLICT` warning in the envelope now includes `details.scopeId`. **Packaging:** `compose/batteries-runtime.js` is the single batteries entry point and also re-exports `createBatteriesTools`/`createBatteriesAgent`.
- **1.7.0**: additive/opt-in turn control, no change to existing defaults. `session.send()`/`runtime.send()` accept `requireTool` (registered tool name) and `requireToolRounds` (default 1): the tool menu is filtered to that single tool during those rounds, a system nudge is injected if the model does not call it, and a turn that still does not call it ends with the `REQUIRE_TOOL_UNMET` warning. Unknown names / invalid rounds → `INPUT_INVALID` before the turn (Ollama has no `tool_choice`; this is kit-level). `limits.finalAnswerWithoutTools: true` (default `false`) makes ONE final call with `tools: []` when `maxToolRounds` is exhausted; the turn stays `TOOL_LIMIT_ROUNDS` and failures keep the previous behavior. `createRuntime({ fingerprint: { includeTools: false } })` removes tool names from `policyFingerprint`, so trimming/extending the tool set no longer triggers `SESSION_RESET` (default `true`; the mode is part of persisted state, so enabling it mid-scope resets once). `ATTACHMENTS_TRUNCATED.details` adds `reason` (`maxAttachmentsPerMessage` | `maxAttachmentBytesPerMessage`) and `droppedNames` (up to 10).
- **1.7.0 (fixes, `a63a1ca`)**: `web_search` unwraps Bing's `https://www.bing.com/ck/a?...&u=a1<base64url>` (and `u=<percent-encoded>`) result wrappers to the real destination: the wrapper answers 200 with a JavaScript redirect page and no content, so citing it was useless and `fetch_page` extracted nothing, which made small models repeat the search until they exhausted the rounds. Wrappers without a valid destination are dropped, and `autoWebSearch` now falls back to DuckDuckGo when Bing leaves no usable rows (before it only fell back on zero raw results). `EMPTY_RESPONSE` now evaluates the final text with `trim()`: a whitespace-only turn (`"\n"`, `" "`) no longer adds an invisible text block and does emit the warning. Both are additive fixes; no new sandbox variables.
- **1.7.1 – 1.7.4** (additive, no sandbox-surface change): compaction/summary hygiene (1.7.1: single OBJETIVO/CLAVES, sanitized objective, TTL on carried keys, provenance marks; 1.7.2: structured summary + surgical `markMessage(id, { q: 1 })` redaction that removes only that message's trace and emits `SUMMARY_REDACTED { mode: "surgical", removed }`, with `staleSummary: true` as the explicit full-invalidation fallback; 1.7.3: the derived summary is delimited on both sides so stale scaffold is not read as a pending instruction). New `send()` options (1.7.4): `hostPrefix` (ephemeral host scaffold prepended to the model turn but NOT persisted in history/summaries; stored as metadata for audit/export) and `confirm(envelope) => bool|Promise<bool>` (runs before commit; `false` or a thrown error skips committing the assistant entry and emits `RESPONSE_REJECTED`, without turning the turn into `failed` — the rejected answer cannot re-enter context/compaction). Both are forwarded by `runtime.send()` and accepted by `session.send()`. None of these require new `functionVars.js` exports; they are used on the runtime/session objects the sandbox already exposes.
- **1.8.0** (additive envelope v2, no version bump): actionable turn state for bridge hosts (does not interpret content). All new fields are additive; historical warnings are preserved.
  - **Envelope additions** (namespace now exports `STATUS_REASON`):
    - `envelope.statusReason` + `statusDetail`: `timeout`, `tool_limit`, `empty`, `cancelled`, `provider_error`, `context_overflow`, `rejected`.
    - `envelope.rejected` / `rejectReason` (`confirm_false`/`confirm_threw`) alongside `RESPONSE_REJECTED` warning (K1).
    - `envelope.sources`: stable index `{id,tool,callId,round,url?,title?,snippet?}` derived from tool executions and declared `json` blocks; those blocks carry `sourceIds` (K2).
    - `session.limits` and `runtime.limits()` (copy of effective limits) and `limits.attachmentOverflow: "reject"` → `ATTACHMENTS_OVERFLOW` before the provider (K3/K7).
    - Opt-in warning `RESPONSE_GARBLED` via `limits.garbledText: "warn"` (K6).
  - **Changed defaults**: `limits.finalAnswerWithoutTools` → `true` (K9): on round exhaustion, a final tools-free call writes the answer with what was gathered; `false` restores D-08. `EMPTY_RESPONSE` exposes `statusReason: "empty"` + `statusDetail` (K8), no invented text or status change behind the host's back.
  - **New error/warning codes**: `ATTACHMENTS_OVERFLOW` (input, non-recoverable), `RESPONSE_GARBLED` (warning).
  - **New helpers**: `session.limits` getter, `runtime.limits()` method (effective limits for preflight).
- **1.8.1 – 1.8.6** (fixes, no sandbox-surface change): issue fixes for tool simulation detection, empty turn handling, cancel/error/rejection cleanup, `REQUIRE_TOOL_UNMET` markers, garbled text multilingual detection, and non-imitative no-response marker in context. Additive; no new sandbox variables.
- **1.9.0** (chore): version bump for 1.8.6 fix.
- **1.10.0** (additive, issues #11-#14): per-turn controls and envelope signals.
  - **New `send()` options**:
    - `timeoutMs` (integer): per-turn budget override, clamped by session limits.
    - `searchIntent: "off"|"force"|"ask"` + `searchIntentTool` (default `"web_search"`): opt-in heuristic to detect search intent and force/suggest the search tool. Does not override explicit `requireTool`.
    - `tools: string[]`: per-turn tool subset (validated against registry, preserves permissions via `registry.subset()`).
  - **New envelope fields**:
    - `envelope.language`: best-effort detection (`"es"`, `"en"`, `"other"`, or `null`); namespace exports `ENVELOPE_LANGUAGES`.
    - `envelope.sources[].text`: bounded extracted text from tools like `fetch_page` (max 4000 chars).
    - `fetch_page` tool now returns `title` and `description` (HTML/OG metadata).
  - **New limit**: `limits.toolSimulationRetries` (default 1, 0-5): retries when model writes tool calls as text (`TOOL_SIMULATED_IN_TEXT` warning includes `attempts` and `tools`).
  - **New warning detail**: `TOOL_SIMULATED_IN_TEXT` includes `attempts`, `tools`, `retried`, `stillSimulated`, `committed`.
  - **New error codes**: none (uses existing `INPUT_INVALID` for validation).
  - **Namespace exports**: `ENVELOPE_LANGUAGES` added.
- **1.11.0** (additive, issue #15): turn transport controls and capability reporting.
  - `limits.emptyRetries` (default 0): retry with neutral nudge when turn yields no deliverable text (`RESPONSE_GARBLED`/empty); warning `RESPONSE_RETRIED { attempts, trigger, recovered }`.
  - `limits.autoTimeoutByAttachments` (default false): when attachments >200kB are sent, reduce turn budget to 150s (only lowers) and warn `TIMEOUT_REDUCED`.
  - `limits.continuations` (default 0): continue truncated code fences/blocks (structural detection) up to N times; warning `RESPONSE_CONTINUED { attempts, resolved, reasons }`.
  - `runtime.switchModel(scopeId, { model, keepHistory, provider })` + `createRuntime({ createProvider })`: switch provider/model per scope. `keepHistory: true` (default) keeps conversation (D-05); persists across eviction/reload.
  - `kitCapabilities()` / `KIT_CAPABILITIES`: declared stable booleans for kit capabilities (no value probing).
- **1.12.0** (additive, issue #16): measured default system prompt for batteries + tools in English.
  - `batteriesSystemPrompt(tools)`: generates the measured prompt (English) from registered tools — no phantom tool mentions; omits tool/search sections when no tools; lists extra/renamed tools.
  - `createBatteriesRuntime`/`createBatteriesAgent` apply the prompt by default; host replaces with `system: "..."` or disables with `system: null`.
  - `createAgent({ system })` is now the session default (no longer silently discarded); `createSession({ system })` and imported state win.
  - All kit tools described in English (including `fetch_page` description/params and SearXNG error).
- **1.13.0** (additive, issues #17/#18): image resolution limits + summary repeat detection.
  - `limits.attachmentImageMaxEdge` (default 0 = off): PNG se reduce en el cliente con decodificador integrado (`src/core/image-resize.js`); otros formatos via hook `attachmentImageResizer` del host. Warnings `ATTACHMENT_IMAGE_DOWNSCALED` / `ATTACHMENT_IMAGE_UNRESIZED` (el adjunto nunca se pierde: se envía tal cual y el host decide).
  - `PROVIDER_REPEAT_ABORT` → `statusReason repeat_abort`: el abort de Ollama por bucle de tokens deja de colar como `PROVIDER_UNAVAILABLE` reintentable.
  - Perfil `tiny/small` con visión en CPU-only deriva `attachmentImageMaxEdge 1280` + nota; `autoLimitsFromProvider` propaga la visión detectada.
  - **Histéresis de compactación**: la automática apunta al 80% del objetivo (antes exacto → re-disparaba cada turno). La manual conserva el objetivo exacto.
  - `RESPONSE_STUCK_REPEAT`: texto final idéntico (normalizado) a la entrada assistant más reciente → warning con `previousMessageId`.
  - `SUMMARY_DERIVED` con `details { summaryChars, compactedEntries, activeEntries }`.
- **1.14.0** (additive, issues #19/#17-#18): idioma por turno + señal de desviación + resolución de imágenes.
  - `send({ language: "es"|"en" })`: inyecta la nota de idioma al final de los mensajes del turno (sobrevive a los reintentos de recuperación: comparte `messages`). El host no podía: `send()` no aceptaba `system` y `hostPrefix` compite mal con contextos largos.
  - Warning `LANGUAGE_DEVIATION { requested, detected }`: desvío con evidencia decidida (recuento conservador de function words, postura forma-no-contenido de `garbledText`). En duda el kit calla: citas EN dentro de síntesis ES no se marcan; español sin tildes se reconoce por function words, no por acentos.
  - `limits.attachmentImageMaxEdge` (default 0 = off) heredado de 1.13.0; warnings `ATTACHMENT_IMAGE_DOWNSCALED` / `ATTACHMENT_IMAGE_UNRESIZED`.
  - Namespace exporta `KIT_CAPABILITIES` (booleans estables, sin sondar por valor).
- **1.15.0** (aditivo, issues #20/#21): recuperaciones de transporte opt-in, todas con default histórico.
  - `limits.languageRetries` (0-5) reintenta con consigna neutra cuando `LANGUAGE_DEVIATION` tiene evidencia (`LANGUAGE_RETRIED`); `send({ language: "auto" })` resuelve el idioma con `detectConservativeLanguage` (function words, sin acentos ni scripts).
  - `limits.stuckRetries` (0-5) reintenta `RESPONSE_STUCK_REPEAT` (`STUCK_RETRIED`, `sessionReset: false` siempre: el kit nunca borra el historial).
  - `limits.garbledText: "reject"` añade `rejected: true` + `rejectReason: "garbled_text"` sin exigir `confirm()` del host.
- **1.16.0** (aditivo, issue #22): `runtime.switchModel(scopeId, { ..., limits })` y `session.setLimits(overrides)` re-ajustan el presupuesto del scope con merge validado (`timeoutMs` arrastra `providerTimeoutMs`), sobreviven a eviction y no resetean la conversación; `kitCapabilities().switchModelLimitsRefit` permite al host retirar su mitigación.
- **1.17.0** (aditivo, issue #23): detección de confabulación de éxito, todo opt-in.
  - `limits.actionClaims: "warn"` → `ACTION_CLAIM_UNBACKED { claims, chars }`: el texto afirma crear un archivo o buscar en internet sin ejecución `ok` que lo respalde; solo fiscaliza categorías cuya tool está registrada y las negaciones no cuentan.
  - `limits.claimRetries` (0-5, exige `actionClaims: "warn"`) reintenta con consigna neutra (`CLAIM_RETRIED`); `send({ intents: ["file","search","calc"] })` fuerza tools por intención genérica; `batteriesSystemPrompt(tools, { fewShot, toolsLast })` con ambas opciones default-off.
- **1.18.0** (aditivo, issue #23): router de intenciones en dos etapas con `intentProvider` y `intentRouting: auto|on|off` (evaluación por turno); `switchModel` a modelo grande omite la pasada extra; paso 1 usa prompt v2 y clasifica por `parameterSizeB` (grande con menú completo, tiny/small/desconocido → rutear).
- **1.19.0** (aditivo, issue #23): capa de decisión parametrizada `intentBackend: "decision"|"chat"|"off"`; al inyectarse, el routing se activa en TODOS los turnos sin flags (comportamiento histórico sin él). La evaluación por turno evita la pasada extra tras `switchModel` a modelo grande.
- **1.20.0** (aditivo, issues #24-#26):
  - El clasificador del router envía `think:false` top-level a Ollama (antes agotaba `num_predict` en reasoning y devolvía `content: ""` → NONE silencioso); si aun así vuelve vacío, avisa `INTENT_CLASSIFY_EMPTY { backend }` y sigue sin forzar (fallback seguro).
  - `send({ requireTools: [...] })` fuerza **varias tools en secuencia**, cada una con menú filtrado y nudge, en orden; `requireToolRounds` default pasa a `N+1`. `REQUIRE_TOOL_UNMET` gana `details: { tools, unmet }` y `statusDetail: { reason, requireTool, requireTools, forcedBy, intent }` (`forcedBy` ∈ `requireTool|searchIntent|keywordIntents|intentClassifier`). Las keywords de `intents` recogen TODAS las intenciones detectadas.
  - `limits.maxToolExecutionsPerTurn` (default `null` = histórico) acota las ejecuciones **acumuladas por turno** a través de todos los reintentos; al agotarse: `TOOL_BUDGET_EXHAUSTED`, `statusReason: "tool_budget"` si no hay texto y contadores en `statusDetail`. `envelope.toolExecutions` acumula entre intentos.
- **1.21.0** (aditivo, issue #27): `send({ attachmentIsolation: true })` (default `false`) inyecta al final de los mensajes una nota de sistema para que el modelo use SOLO los adjuntos aceptados en ESTE turno. No se inyecta si el gate dejó el turno sin adjuntos; convive con `language` (la nota de idioma va siempre última). Validación estricta: cualquier otro valor → `INPUT_INVALID`.
- **1.22.0** (aditivo, issues #28/#29):
  - `attachmentIsolation` acepta también `"strict"`: además de la nota reforzada (*ignora descripciones de imágenes/vídeos del historial o el resumen, son de OTRO turno*), retira del contexto de la ventana la respuesta assistant que describió un adjunto anterior (marcador acotado; el historial persistido no se toca). Solo actúa cuando el turno trae adjuntos aceptados.
  - `limits.repeatInAnswer: "off"|"warn"|"reject"` detecta bucles **dentro de la respuesta final** (≥3 bloques sustantivos con el mismo prefijo normalizado): `"warn"` añade `REPEAT_IN_ANSWER { blocks, example }`; `"reject"` además descarta la respuesta con `rejectReason: "repeat_in_answer"` y marcador `noResponse`.
- **1.23.0** (aditivo, issue #30): hilos nativos sobre base compartida.
  - `send({ threadId })` (string opaco, ausente = comportamiento 1.22.0 exacto) commitea el par user/assistant al **overlay** de ese hilo; ve la base (cruda o como resumen) + los crudos/resumen de SU hilo. Los crudos de otros hilos nunca entran en la ventana; varios hilos paralelos por scope.
  - `session.threadClose(threadId)` / `runtime.threadClose(scopeId, threadId)` pliegan el hilo en el resumen de la base con `[Closed thread "<id>"]`, descartan sus crudos y emiten `thread.closed { threadId, folded, droppedEntries, summaryChars }`. Hilo inexistente → `INPUT_INVALID`.
  - `exportState()` incluye `session.threads`; estados antiguos sin `threads` se importan como sesión plana. El plegado es texto determinista: un `markMessage` posterior sobre él cae a stale.
- **1.23.1** (sin cambios en la superficie del sandbox; 6 bugs + 8 arreglos de robustez):
  - Corregidos: ids de `envelope.sources` secuenciales y únicos; resultados de lote paralelo guardados **por posición** (dos llamadas a la misma tool ya no se pisan) con id de respaldo `ollama-<nombre>-<i>`; ids `tool_call`/assistant balanceados; `web_search` ya no lanza `RangeError` con entidades HTML fuera de rango; la caché de `fetch_page` incluye el `prompt`; `markMessage`/redacción quirúrgica funcionan también en mensajes de hilos (`SUMMARY_REDACTED` lleva `threadId`).
  - Visibles para el host: la validación/gate de adjuntos corre ANTES de la clasificación de intención, la cuota y el cierre de la pregunta pendiente (un input inválido ya no consume cuota; el orden de los warnings puede cambiar); la detección lazy de capacidades corre antes de ese gate, así el primer turno de un modelo >3B ya puede omitir la pasada de clasificación.
  - Los strings que ve el modelo están en inglés (política #16): nota de cita, marcador `noResponse`, y `noResponse.reason` (`quota|error|cancelled|rejected|simulated|empty|unknown`). Los hosts que hicieran match del español deben actualizarse.
  - `parseSessionState` valida `summary` y `pendingQuestion`: un `summary.text` no string ahora es `STATE_INVALID` en lugar de inyectar `undefined` en el prompt; un hilo con resumen malformado se descarta.
- **1.24.0** (aditivo, issue #31): formularios estructurados al usuario.
  - `createAgent({ askUserForm: true })` (opt-in, default `false`) habilita el menú v2 de `ask_user` (`questions`/campos tipados `single_select|multi_select|text|number|boolean` con ids estables `f1/o1`). Las tools propias pueden emitir v2 con `ctx.askUser({ questions: [...] })` sin la flag.
  - `send({ answers, replyToMessageId })` reanuda el formulario; las respuestas se validan contra el snapshot pendiente. Inválidas → re-emisión acotada (`limits.formRetries`, default 2, 0 desactiva) con `FORM_FIELD_INVALID` y sin commit; agotado el tope, aceptación tolerante. Respuesta en texto crudo a un formulario → `FORM_RAW_ANSWER`.
- **1.25.0** (aditivo, D-17): orquestación multi-agente en el core (exportada en el namespace, sin nueva variable de sandbox).
  - `createOrchestrator({ provider, workers, system?, limits?, tools?, onEvent?, clarification?, askUserForm? })` devuelve un agente normal con una tool `delegate_<worker>` por especialista.
  - `createDelegateTool({ session|agent, ... })` es la herramienta de delegación de bajo nivel (reusable). Resultado JSON estructurado; un worker caído no rompe el turno del maestro. Eventos `delegate.started`/`delegate.finished` (solo metadatos). El turno hijo hereda el `AbortSignal` del padre.
  - Workers stateless por defecto (sesión fresca por delegación) y profundidad 1 estructural (los workers construidos por el orquestador no reciben tools de delegación ni `ask_user`).
- **1.26.0** (aditivo, issues #33-#35):
  - `createAgent({ currentDate: true|false|string })` (default `true`) inyecta la fecha UTC actual como mensaje `system` separado por turno; `false` lo desactiva.
  - `limits.bareUrlAnswer: "off"|"warn"|"reject"` (default `"off"`) señala/rechaza respuestas que son solo una URL cuando el turno tiene fuentes (`BARE_URL_ANSWER`, `rejectReason: "bare_url_answer"`).
  - `limits.contextOverflowRetries` (default `0`) compacta y reintenta ante `PROVIDER_CONTEXT_OVERFLOW` (`CONTEXT_OVERFLOW_RETRIED`).
- **1.26.1** (fix, issue #36): `send({ tools })` ya no excluye en silencio `ask_user` del menú del turno (se exime cuando `clarification` está habilitada). Opt-out real: `clarification: false`. Sin cambio de API de sandbox.
- **1.6.1**: two fixes, no declared-API change. `createOllamaProvider` used to flatten `options` to the request root, but `/api/chat` reads model parameters (`num_ctx`, `num_predict`, `repeat_penalty`, ...) **nested** in `body.options`: Ollama ignored them silently and served its default context (17 012 → ~2 050 tokens observed in production), also defeating 1.6.0 auto-healing. Now they go nested; `keep_alive`, `format` and `think` stay at the root; an already-nested `options` object is merged and documented flat keys win. `provider.options` (read by the core for the context budget) is unchanged. `limits.retainAttachmentBytes: true` was a dead knob (the state always dropped the bytes): it is now honored (`bytesBase64` persisted together with `mimeType`/`sha256`); the default `false` still keeps attachment bytes out of the state.
- **1.5.0**: aligned, self-adjusting timeouts. `providerTimeoutMs` follows (and is clamped by) the turn `timeoutMs`, defaults are both 120 000 ms, and `limits: "auto"` derives them from the model profile (`agentKit.suggestLimits`, `agentKit.suggestLimitsForOllamaModel`, `agentKit.detectHostHints`). **Sandbox exposes the two helpers of `compose/batteries-runtime.js` that the namespace does not include**: `autoLimitsFromProvider(provider)` (synchronous: reads `modelInfo()`/`capabilities()` from memory; without prior detection it returns the safe-default profile, 360 s) and `createBatteriesRuntimeAsync(options)` (the complete auto: it refreshes the real Ollama capabilities first — model size and context window, best-effort, never throws — and then resolves the limits). It exists because `createBatteriesRuntime({ limits: "auto" })` resolves in its constructor and therefore cannot see the detection the core performs lazily on the first turn of a session.
- Video helpers are honest adapters, not native video analysis: strategy is `frames` (or `frames+stt` with an injected `transcriber`), sampling is uniform and bounded (`maxFrames` 6, `maxDurationSec` 60, `width` 512).
- **There is no dedicated image-generation or image-analysis helper** in the package. `createImageFromHTML` (already exposed by libOpenFusionAPI) renders HTML/URL to an image buffer.

## Agent Guidance

- Start with the local handler docs; do not invent exports. Inspect `Object.keys(agentKit)` for the core and read the generated helper pages for the off-core ones.
- Prefer `createBatteriesAgent` when the endpoint needs a ready-to-run agent with standard tools; use `createBatteriesRuntime` for multi-conversation hosts that need `scopeId` isolation; use `createBatteriesTools` when you already manage the agent/session.
- Use `createMcpTools` to give an agent the tools of an MCP server — the platform's own MCP gateway (`/api/{app}/mcp/server/{env}`) is the natural first candidate. Always `close()` the bridge.
- With local models prefer `createBatteriesRuntimeAsync({ limits: "auto" })` over invented timeouts (it refreshes the real capabilities first); explicit values always win.
- Need a specific tool called on a turn (e.g. the model must search before answering)? Pass `requireTool`/`requireToolRounds` to `send()` instead of phrasing the system prompt harder; check for `REQUIRE_TOOL_UNMET` in the warnings. For a 2B model that spends its rounds on tools, opt into `limits.finalAnswerWithoutTools`; if the tool menu size itself changes the model's behavior, use `fingerprint: { includeTools: false }` to avoid a reset.
- For bots with reply chains/topics, pass `threadId` to every `send()` of the same logical thread and call `runtime.threadClose(scopeId, threadId)` when it ends; do not use one flat `scopeId` per chat if several threads interleave. `threadId` is opaque and host-mapped, not a user id.
- For double-intent turns use `requireTools: ["web_search", "create_file"]` (sequential) instead of stacking regexes; read `REQUIRE_TOOL_UNMET.details.unmet` to tell the user exactly which tool failed. Add `limits.maxToolExecutionsPerTurn` when recovery retries must not multiply tool calls; branch on `statusReason: "tool_budget"` and the counters in `statusDetail`.
- With small vision models, opt into `send({ attachmentIsolation: "strict" })` and `limits.repeatInAnswer: "warn"`; the note alone was not enough below 1B, and `findStuckRepeat` does not see loops inside a single answer. Since 1.23.1 model-facing strings and `noResponse.reason` are English: match codes/warnings, not prose.
- `send({ threadId })` uses a base + thread overlay: `markMessage()` after `threadClose()` can go stale because the fold is deterministic text. Keep that in mind when implementing surgical redaction.
- For structured follow-up data, prefer `askUserForm: true` (or `ctx.askUser({ questions })` inside a tool) plus `send({ answers, replyToMessageId })` over parsing free text; invalid answers are re-emitted (`FORM_FIELD_INVALID`) without poisoning history.
- For master-worker flows use `agentKit.createOrchestrator` / `agentKit.createDelegateTool` (core namespace). Workers built by the orchestrator are stateless and depth-1; do not give them delegation tools or user clarification.
- `send({ tools })` (1.26.1) keeps `ask_user` available when clarification is enabled; do not re-add it manually. Use `clarification: false` only when the host truly wants no user-clarification channel.
- On Ollama, treat `PROVIDER_CONTEXT_OVERFLOW` as data, not prose: `details.requestedTokens`/`servedTokens`/`httpStatus` (and `reloaded`) tell you whether to compact, raise `num_ctx` or reload. `loadedContext()` is authoritative for what is served; `contextMismatch: "reload"` gives one automatic unload+retry, but the host still decides. `limits.contextOverflowRetries` (1.26.0) can auto-compact+retry before surfacing the error.
- Since 1.6.1 `createOllamaProvider({ options })` parameters actually reach Ollama (nested `body.options`). Do not re-apply the pre-1.6.1 workaround of nesting them by hand in an ad-hoc request builder; passing an already-nested `options` object is still accepted but no longer necessary.
- Never enable `runCommand`, `transcribeAudio` or `speak` with `true`: they need configuration.
- For video input, extract frames and send the returned image attachments with `contextText`; never claim native video understanding.
- Keep the model's vision capability in mind: images are dropped with a `CAPABILITY_UNSUPPORTED` warning when the model cannot see them.
- The HTML guides are generated from `functionVars.js`: edit the source and run `npm run docs:js-api`, never the generated `libraries/*.md`.

## Compatibility Notes

| Topic | Current Recommendation | Legacy Compatibility | Risk if Ignored |
|---|---|---|---|
| Namespace contents | Use only `Object.keys(agentKit)` for core exports | Old sandbox exposed `askAgent`, `AgentSession` wrappers, `askIAWithProviderMCP`, etc. (removed in 16.0.0) | `TypeError` / undefined helpers at runtime |
| Batteries factory | Use `createBatteriesAgent` / `createBatteriesRuntime` / `createBatteriesTools` | Before 1.2.0 the tools had to be wired one by one; `createBatteriesRuntime` was added in 1.2.1 and moved to `compose/` in 1.3.0 | Missing tools in the agent silently, or `undefined` runtime helper |
| Module paths of off-core helpers | Runtime factory: `compose/batteries-runtime.js`; agent/tools: `tools/batteries.js`; video: `tools/media/frames/index.js`; MCP bridge: `tools/mcp/index.js` | In AgentKit <= 1.2.1 `createBatteriesRuntime` lived in `tools/batteries.js`; the MCP bridge did not exist before 1.4.0 | `TypeError: ... does not provide an export named 'createBatteriesRuntime'`, which breaks the whole `functionVars` import (all JS handlers), not just that variable |
| `web_search` results | Trust the URLs the tool returns: 1.7.0 unwraps Bing redirects and falls back to DuckDuckGo when Bing has no usable rows | Before `a63a1ca`, Bing wrappers were cited as results (200 + empty JS redirect page) and the fallback never ran because raw results existed | The model cites dead URLs, `fetch_page` gets nothing, and the search round is wasted |
| Empty final text | Decide by `EMPTY_RESPONSE`; 1.7.0 also covers whitespace-only text | Before, only `text === ""` emitted it, so `"\n"`/`" "` produced an invisible block with no warning | Hosts that branch on `EMPTY_RESPONSE` keep a blank answer |
| Forcing a tool on a turn | `send({ requireTool, requireToolRounds })`; read `REQUIRE_TOOL_UNMET` instead of assuming it ran | Before 1.7.0 the only lever was the system prompt (small models often ignored it); `tool_choice` does not exist in Ollama | The model answers from memory while the host believes the tool was used |
| Tool loop exhaustion | `limits.finalAnswerWithoutTools: true` when a small model burns `maxToolRounds` and returns empty text | Default `false` keeps D-08: the turn ends `TOOL_LIMIT_ROUNDS` with no final call | Empty answers on turns that only made tool calls |
| Dynamic tool sets | `createRuntime({ fingerprint: { includeTools: false } })` when the tool menu varies per turn | Default `true`: changing tool names resets the session (`SESSION_RESET`) | Unnecessary history loss when trimming tools for a smaller model |
| Ollama context overflow | Branch on `PROVIDER_CONTEXT_OVERFLOW` + `details.httpStatus/requestedTokens/servedTokens`; inspect with `loadedContext()`; opt into one auto-heal with `contextMismatch: "reload"` | Before 1.6.0 the 400 was `PROVIDER_PROTOCOL` (hosts had to parse the message); `loadedContext`/`ensureContext` did not exist | Treating a context error as a protocol failure, or retrying without unloading: Ollama keeps the already-loaded instance and the host stays poisoned |
| Ollama model parameters | Pass them in `createOllamaProvider({ options: { num_ctx, num_predict, ... } })`; since 1.6.1 they are sent nested where `/api/chat` reads them | Before 1.6.1 they were flattened to the request root and Ollama silently ignored them (served context much smaller than configured/detected) | Believing `num_ctx`/`num_predict` are applied when the model runs at its default context |
| Attachment bytes in state | Keep the default `limits.retainAttachmentBytes: false` unless a restored session must re-send the images | In 1.6.0 the flag filled memory but the state always dropped the bytes; 1.6.1 honors it (`bytesBase64`) | Braces for a memory cost that buys nothing (<= 1.6.0), or a state that unexpectedly carries image bytes (1.6.1 with the flag on) |
| Timeouts of a turn | `createBatteriesRuntimeAsync({ limits: "auto" })` for full auto, `autoLimitsFromProvider` to inspect, or explicit `timeoutMs`/`providerTimeoutMs` | `createBatteriesRuntime({ limits: "auto" })` resolves synchronously: without prior detection it silently returns the safe-default profile | Believing the numbers are model-derived when they are the conservative default |
| Opt-in tools | Pass a config object (`{ allowedBinaries }`, `{ baseUrl }`, prebuilt speaker/transcriber) | `true` on those tools is invalid | `TypeError` at agent construction |
| Video helpers | `createVideoFrameExtractor` + `prepareVideoAttachments` | Old sandbox exposed `extractVideoFrames` / `describeMediaSupport` (removed) | Endpoint migrated to a helper that no longer exists |
| Images | `createImageFromHTML` for HTML→image; media frames for video | No image-analysis helper exists in the package | Assuming a nonexistent image tool |
| Interleaved topics/replies | `send({ threadId })` + `runtime.threadClose(scopeId, threadId)` (1.23.0) | Before: one flat scope per chat plus prose notes; <1B models mixed threads from the same chat | The model answers about the wrong thread; raw entries of other threads enter the window |
| Attachment contamination | `send({ attachmentIsolation: "strict" })` (1.22.0) with small vision models | `true` (1.21.0) only adds a note; before 1.21.0 no note at all | The model describes a previous turn's image while looking at a new one |
| Tool-call loops inside the answer | `limits.repeatInAnswer: "warn"|"reject"` (1.22.0) | `RESPONSE_STUCK_REPEAT`/`stuckRetries` only compare against history | A self-proliferating list is delivered as a valid answer |
| Several tools on one turn | `send({ requireTools: [...] })` (1.20.0) | `requireTool` forces only one; keyword `intents` collected one and a half | Double-intent turns end with `REQUIRE_TOOL_UNMET` for the wrong tool |
| Tool budget across retries | `limits.maxToolExecutionsPerTurn` (1.20.0) | `maxToolCallsPerTurn` resets on every recovery attempt | 20 executions with a cap of 8; `statusReason` says `empty` instead of `tool_budget` |
| Model-facing strings | Match codes/warnings, not prose (English since 1.23.1) | Hosts matched `[Mensaje citado]` and Spanish `noResponse.reason` | Host that promised a Spanish marker stops recognizing the turn |
| Structured user input | `askUserForm` + `send({ answers, replyToMessageId })` (1.24.0) | Free-text `ask_user` answers still work; raw text to a form yields `FORM_RAW_ANSWER` | Host parses prose instead of validated field ids/options |
| Multi-agent delegation | `agentKit.createOrchestrator` / `createDelegateTool` (1.25.0, core namespace) | Manual child sessions still work | Hand-rolled delegation loses structured result, cancel propagation and delegate events |
| `send({ tools })` subset | `ask_user` stays available when clarification is enabled (1.26.1) | Before 1.26.1 it was silently dropped from the subset | Small-model host loses the only clarification channel with no warning |
| Generated docs | Edit `functionVars.js`, run `npm run docs:js-api` | Hand-edited `libraries/*.md` are wiped | Lost documentation on regeneration |

## Verification Metadata

- Last verified date: 2026-12-22
- Verified package version in this repository: `@rdsslab/agentkit` 1.26.1 (`77431aa`)
- Verified against upstream: https://github.com/rdsslab/libAgentKit (`CHANGELOG.md`, `README.md`, `src/index.js`, `src/core/session.js`, `src/core/orchestrator.js`, `src/core/forms.js`, `src/runtime/runtime.js`, `src/core/limits.js`, `src/core/state.js`, `src/contracts/envelope.js`, `src/contracts/errors.js`, `src/contracts/events.js`, `src/core/tools.js`, `src/providers/capabilities.js`, `src/providers/ollama.js`, `tools/web-search/index.js`, `tools/web-fetch/index.js`, `compose/batteries-runtime.js`, `tools/batteries.js`, `tools/mcp/index.js`, `tools/media/frames/README.md`, `docs/ADAPTADORES.md`, `docs/ORQUESTACION.md`)
- Verified by: libOpenFusionAPI maintenance workflow

## Change Response Playbook

When AgentKit changes:

1. Re-check `Object.keys(agentKit)`, the `tools/`/`compose/` tree and the provider option surface in the installed version.
2. Update `src/lib/server/functionVars.js` (metadata + `fn`) and regenerate the JS library docs.
3. Refresh this contract snapshot and `src/docs/handlers/JS/AI_SKILL.md`.
4. Run `node dev/test/agentkit_batteries_functionvars_test.js` and `node dev/test/agentkit_mcp_functionvars_test.js`.
5. Add a CHANGELOG entry under `Unreleased` (bump the version only when the sandbox surface or documented behavior changes for endpoint authors).
