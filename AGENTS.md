# AGENTS.md — libOpenFusionAPI

## Quick commands (verified in this repo)

- Version: `16.11.0` (see `CHANGELOG.md`; `16.0.0` was the breaking JS-handler API change)
- Build / syntax check: `node --check src/lib/handler/hive-worker.js && node --check src/lib/handler/hiveDriver.js`
- Full handler docs: `npm run docs:handlers` (rebuilds `docs/index` and validates handler docs)
- Version bump script: `npm run set_version`
- Main package: `@rdsslab/libopenfusionapi`

## What changed recently (agent-critical)

- **JS handler – AgentKit helpers**: `src/lib/server/functionVars.js` exposes `agentKit` (namespace of `@rdsslab/agentkit`, now 1.26.1) plus the off-core helpers `createBatteriesAgent`, `createBatteriesTools`, `batteriesSystemPrompt` (`tools/batteries.js`), `createBatteriesRuntime` (`compose/batteries-runtime.js` since AgentKit 1.3.0), `createMcpTools` (**`tools/mcp/index.js`, since AgentKit 1.4.0**: maps an MCP server —the platform's own gateway `/api/{app}/mcp/server/{env}` included— onto core tools; returns `{tools, warnings, serverInfo, close}` and always needs `close()`) and `createVideoFrameExtractor`, `prepareVideoAttachments` (`tools/media/frames/index.js`). They are **not** in `Object.keys(agentKit)` because they live outside the package core. Since 1.5.0 `compose/batteries-runtime.js` also exports `autoLimitsFromProvider` and `createBatteriesRuntimeAsync`, both exposed in the sandbox: **`limits: "auto"` resolves synchronously**, so a provider without prior detection falls back to the safe-default profile (360 s); only `createBatteriesRuntimeAsync` refreshes the real Ollama capabilities first (best-effort, never throws) and gets model-derived numbers. Other sizing helpers live in the namespace: `agentKit.suggestLimits`, `suggestLimitsForOllamaModel`, `detectHostHints`. Since 1.6.0 the Ollama provider exposes `loadedContext()`/`ensureContext(numCtx)` and maps a context 400 to `PROVIDER_CONTEXT_OVERFLOW` (`details.httpStatus/requestedTokens/servedTokens`); `createOllamaProvider({ contextMismatch: "reload" })` opts into one unload+retry. Since 1.6.1 its `options` (`num_ctx`, `num_predict`, ...) are really sent nested where `/api/chat` reads them (before they were flattened and Ollama ignored them), and `limits.retainAttachmentBytes: true` persists attachment bytes as `bytesBase64`. Since 1.7.0 `session.send()`/`runtime.send()` accept `requireTool`/`requireToolRounds` (filter the tool menu and warn `REQUIRE_TOOL_UNMET` if never called; unknown name → `INPUT_INVALID`), `limits.finalAnswerWithoutTools` adds one final tools-free call, `fingerprint.includeTools: false` avoids `SESSION_RESET` on tool-set changes, and `ATTACHMENTS_TRUNCATED.details` names the dropped attachments and reason. All 1.7.0 options are additive/opt-in. The 1.7.0 follow-up fix (`a63a1ca`) unwraps Bing `ck/a?...&u=...` redirects in `web_search` (falling back to DuckDuckGo when Bing has no usable rows) and makes `EMPTY_RESPONSE` cover whitespace-only text. Since 1.7.1-1.7.4 (additive, no sandbox-surface change): compaction/summary hygiene and surgical `markMessage(id,{q:1})` redaction (`SUMMARY_REDACTED`); `send()` accepts `hostPrefix` (ephemeral scaffold, not persisted as conversation) and `confirm(envelope)` (reject before commit → `RESPONSE_REJECTED`, no history/summary poisoning). Runtime forwards both. **Since 1.8.0** (additive envelope v2): `STATUS_REASON` exported; envelope adds `statusReason`/`statusDetail` (`timeout|tool_limit|empty|cancelled|provider_error|context_overflow|rejected`), `rejected`/`rejectReason` (`confirm_false|confirm_threw`), `sources` (stable source index with `url`/`title`/`snippet`); new limits: `attachmentOverflow: "reject"` → `ATTACHMENTS_OVERFLOW` before provider, `garbledText: "warn"` → `RESPONSE_GARBLED`; `finalAnswerWithoutTools` defaults to `true` (K9); `session.limits`/`runtime.limits()` for preflight; `EMPTY_RESPONSE` exposes `statusReason: "empty"` + `statusDetail`. **Since 1.10.0** (additive, issues #11-#14): `send()` adds `timeoutMs` (per-turn override), `searchIntent` (`off|force|ask` + `searchIntentTool`), `tools[]` (per-turn subset via `registry.subset()`); envelope adds `language` (`es|en|other`), `sources[].text` (bounded extracted text), `fetch_page` returns `title`/`description`; limit `toolSimulationRetries` (default 1) for `TOOL_SIMULATED_IN_TEXT` retries; namespace exports `ENVELOPE_LANGUAGES`. Fixes 1.8.1-1.8.6 for tool simulation, empty turns, cancel/error cleanup, `REQUIRE_TOOL_UNMET` markers, garbled text multilingual, non-imitative no-response marker. **Since 1.11.0** (additive, issue #15): `limits.emptyRetries`, `limits.autoTimeoutByAttachments`, `limits.continuations`; `runtime.switchModel(scopeId, { model, keepHistory, provider })` with `createProvider` option; namespace exports `kitCapabilities()`/`KIT_CAPABILITIES`. **Since 1.12.0** (additive, issue #16): `batteriesSystemPrompt(tools)` generates the measured default system prompt (English, no phantom tools) from registered tools; `createBatteriesRuntime`/`createBatteriesAgent` apply it by default (replace with `system: ...`, disable with `system: null`); `createAgent({ system })` is now the session default. All kit tools described in English. **Since 1.13.0-1.19.0** (additive): `limits.attachmentImageMaxEdge` + image downscale warnings, `PROVIDER_REPEAT_ABORT`, compaction hysteresis, `RESPONSE_STUCK_REPEAT`, `send({ language })` + `LANGUAGE_DEVIATION`, transport recovery retries (`languageRetries`/`stuckRetries`/`garbledText:"reject"`), `switchModel({ limits })`/`setLimits`, `actionClaims`/`claimRetries`/`intents` and the two-stage intent router (`intentProvider`, `intentRouting`, `intentBackend`). **Current 1.20.0-1.23.1** (no new exports or sandbox variables): `send({ requireTools: [...] })` forces tools sequentially, `limits.maxToolExecutionsPerTurn` caps executions accumulated across retries (`statusReason: "tool_budget"`), `send({ attachmentIsolation: true|"strict" })` isolates attachment descriptions, `limits.repeatInAnswer: "warn"|"reject"` catches loops inside one answer, and `send({ threadId })` + `runtime.threadClose(scopeId, threadId)` give reply chains/topics a context overlay over a shared base. In 1.23.1 model-facing strings and `noResponse.reason` are English, `envelope.sources` ids are unique, `markMessage` works in threads, and malformed `summary`/`pendingQuestion` raise `STATE_INVALID`. **Since 1.24.0-1.26.1** (additive, core namespace): structured user forms (`askUserForm`, `send({ answers, replyToMessageId })`, `limits.formRetries`), multi-agent orchestration (`createOrchestrator`/`createDelegateTool`, `delegate.*` events), `currentDate` injection (default on), `limits.bareUrlAnswer`, `limits.contextOverflowRetries`, and fix 1.26.1 keeps `ask_user` in `send({ tools })` subsets. Full contract: `src/docs/dependencies/agentkit.md`.
- JS handler docs are generated: edit `functionVars.js`, then run `npm run docs:js-api`; never hand-edit `src/docs/handlers/JS/libraries/*.md` (the directory is wiped on regeneration).
- Agent-facing JS contract: `src/docs/handlers/JS/AI_SKILL.md`; human guide: `src/docs/handlers/JS/README.md`.
- `HIVE_DRIVER` (label `HIVE-DRIVER`) is an independent handler, not `SQL_DRIVER`.
- `hive-worker.js`: supports `protocol` (`V6` / `V10`) and `transport` (`framed` / `buffered`) per endpoint via `custom_data`. Default: V10 + framed.
- `hiveDriver.js`: `protocol`, `client_protocol`, `transport` added to override allowlist (`hiveCeiling`) and reserved request keys.
- Auth `NONE` / `NOSASL`: uses `NoSaslTransportPassthroughAuthentication` to avoid forcing `TBufferedTransport` (fixes `openSession` hang with HiveServer2 3.1.3 / `TFramedTransport`).
- `README.md` and `AI_SKILL.md`: translated to English; `authType` values explicitly listed (`PLAIN`, `NONE`/`NOSASL`/`NO_SASL`, `KERBEROS`); `tls` can reference AppVars (`$_VAR_IMPALA_TLS`).
- Large data precautions (`AI_SKILL.md`, line 53+): `maxRows` is batch size, not total result limit; `LIMIT` mandatory; array binds limited; `timeoutMs` does not protect memory.
- Seed demo (`src/lib/db/default/demo.js`): `$_VAR_HIVE_CONFIG` + 2 endpoints (`GET /api/demo/hive/constant`, `POST /api/demo/hive/dev`).
- Subagent (`ses_ea99c1232ffekuN0oyfx40lWGK`) completed protocol diagnosis: TCP connects (`localhost:10000`), server creates `Hive Session ID`, but `openSession` hangs due to `TBufferedTransport` vs `TFramedTransport` mismatch.

## Architecture notes for agents

- Endpoints configured via JSON `method.custom_data` (`host`, `port`, `username`, `password`, `database`, `useTLS`, `tls`, `authType`, `protocol`, `client_protocol`, `transport`, `maxRows`, `timeoutMs`).
- Queries use `$param` (scalar) or `:param` (array `IN (...)`). Never concatenate SQL; always use `bind` or `replacements`.
- Handler runs queries in `node:worker_threads` (`hive-worker.js`) to avoid blocking the event loop.
- `SAFE_LITERAL` substitution is used (Impala has no native `PreparedStatement`).
- `BIGINT` > `MAX_SAFE_INTEGER` returned as `String` to preserve precision.
- Build passes; GUI (`libOpenFusionAPIGUI`) rebuilt (`v9.5.14`) with `hiveDriver.svelte` widget registered in `editor.svelte` (`HANDLER_TABS`).

## Non-obvious conventions

- `hive-worker.js` must remain intact; manual edits to protocol/auth are now handled through `custom_data` (no manual server edits needed, survives updates).
- If using `authType: NONE`, ensure server `hive-site.xml` allows `NONE` and `auth=NONE` is set.
- `hive-site.xml` config (`framed.transport`) must match the `transport` config: if server uses `framed=true` (default 3.1.3), leave `transport` as default (`framed`); only set `buffered` explicitly if server requires it (`framed=false`).
- `AI_SKILL.md` covers errors (`TimeoutError`, `Connection refused`, protocol mismatch, `EPIPE`).
- `CHANGELOG.md` updated (`13.13.3` -> `13.13.4`).

## References that matter

- Skill docs: `src/docs/handlers/HIVE_DRIVER/README.md` (English), `AI_SKILL.md` (English).
- Subagent session `ses_ea99c1232ffekuN0oyfx40lWGK`: full protocol/transport diagnosis.
- `README.md`: translated to English for consistency (`HANA`, `SQL`, `MONGODB` docs also in English).

## Graphify (project mapped — 2608 nodes / 5840 edges / 153 communities)

- Only `graphify-out/GRAPH_REPORT.md` is tracked in git; `graph.html` (2.5 MB), `graph.json` (2.4 MB) and all caches are regenerated locally.
- Build report + mapeo: `graphify . --update --code-only` (~40 s, sin LLM).
- Query: `graphify query "<question>"`.
- Refresh clusters/report: `graphify cluster-only .`.
- Si otro agente de IA necesita el grafo sin clonar+regenerar, publica `graphify-out/graph.html` en GitHub Pages o crea un workflow que lo genere y lo descarte.
- Nota: el historial antiguo de `graphify-out/` (~5 MB) no se elimina automáticamente; si lo quieres reducir globalmente usa `git filter-repo` o BFG.
