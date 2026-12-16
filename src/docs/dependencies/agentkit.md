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

- **Verified version in this repository:** `1.12.0` (`6e7a61d`).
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
- On Ollama, treat `PROVIDER_CONTEXT_OVERFLOW` as data, not prose: `details.requestedTokens`/`servedTokens`/`httpStatus` (and `reloaded`) tell you whether to compact, raise `num_ctx` or reload. `loadedContext()` is authoritative for what is served; `contextMismatch: "reload"` gives one automatic unload+retry, but the host still decides.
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
| Generated docs | Edit `functionVars.js`, run `npm run docs:js-api` | Hand-edited `libraries/*.md` are wiped | Lost documentation on regeneration |

## Verification Metadata

- Last verified date: 2026-12-16
- Verified package version in this repository: `@rdsslab/agentkit` 1.12.0 (`6e7a61d`)
- Verified against upstream: https://github.com/rdsslab/libAgentKit (`CHANGELOG.md`, `src/index.js`, `src/core/session.js`, `src/runtime/runtime.js`, `src/core/limits.js`, `src/contracts/envelope.js`, `src/contracts/errors.js`, `src/core/tools.js`, `src/core/capabilities.js`, `tools/web-search/index.js`, `tools/web-fetch/index.js`, `compose/batteries-runtime.js`, `tools/batteries.js`, `tools/mcp/index.js`, `tools/media/frames/README.md`)
- Verified by: libOpenFusionAPI maintenance workflow

## Change Response Playbook

When AgentKit changes:

1. Re-check `Object.keys(agentKit)`, the `tools/`/`compose/` tree and the provider option surface in the installed version.
2. Update `src/lib/server/functionVars.js` (metadata + `fn`) and regenerate the JS library docs.
3. Refresh this contract snapshot and `src/docs/handlers/JS/AI_SKILL.md`.
4. Run `node dev/test/agentkit_batteries_functionvars_test.js` and `node dev/test/agentkit_mcp_functionvars_test.js`.
5. Add a CHANGELOG entry under `Unreleased` (bump the version only when the sandbox surface or documented behavior changes for endpoint authors).
