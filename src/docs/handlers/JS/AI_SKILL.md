# JS Handler - AI Agent Skill Guide

This handler executes JavaScript in a `node:vm` sandbox to serve an **HTTP endpoint**. The shared JavaScript sandbox rules are included below; the sections after it cover what is specific to the HTTP endpoint context.

<!-- include: skills/JS_CORE.md -->

---

## HTTP Endpoint Contract

These rules apply **only** when the JavaScript runs as an HTTP endpoint. They do not apply to bot code (see the `get_bot_skill` MCP tool).

1. **Response Contract (`$_RETURN_DATA_`)**:
   - Do **NOT** use top-level `return` statements to output data.
   - Instead, assign your final response payload (any JSON-serializable value) directly to the pre-injected variable `$_RETURN_DATA_`.
   - *Example*: `$_RETURN_DATA_ = { success: true, count: 10 };`

2. **Request Context**:
   - `request.query`: Object containing GET query parameters.
   - `request.body`: Object containing the parsed POST/PUT JSON body.
   - `request.headers`: Object containing incoming HTTP headers.

3. **Response Headers Customization**:
   - To send custom response headers, use the map `$_CUSTOM_HEADERS_` (e.g. `$_CUSTOM_HEADERS_.set('Content-Type', 'text/csv')`).

4. **Response Status Code (`$_RETURN_STATUS_`)**:
   - The success path answered `200` only, with no way to say otherwise. Assign an **integer between 200 and 399** to `$_RETURN_STATUS_` to answer with something else. Leaving it unset keeps `200`.
   - The body is unaffected: it still goes in `$_RETURN_DATA_`.
   - *Example*: an events receiver that must distinguish "events were created" from "everything was a duplicate" —
     ```js
     const created = [];
     for (const ev of request.body.events ?? []) {
       if (await insertIfNew(ev)) created.push(ev.id);
     }
     $_RETURN_DATA_ = { created: created.length };
     $_RETURN_STATUS_ = created.length > 0 ? 201 : 200;
     ```
   - Assign a **number**. `$_RETURN_STATUS_ = "201"` is rejected and falls back to 200 with a warning: a string a `Number()` would convert would hide the mistake rather than surface it.
   - **4xx and 5xx are not accepted here.** Raise errors with `$_EXCEPTION_` instead, which is the path that builds the standard error payload with its `trace_id`. Two ways to produce an error means the client cannot tell which shape it is looking at.
   - An out-of-range or non-integer value degrades to `200`, not to `500`, and logs a warning. The endpoint produced valid data; only the number was mistyped, and the caller should not pay for it.
   - **204 and 304 send no body** — the protocol forbids one, so `$_RETURN_DATA_` is discarded. Do not put the only copy of a result in there when answering 204.
   - The status survives response caching. An endpoint that answered 203 answers 203 from cache too, rather than degrading to 200 on the second identical request.
   - A 3xx with no `Location` header logs a warning. It is still sent — the destination may be carried in the body — but a client cannot follow a redirect that does not say where to.

5. **Testing Timeout Precaution**:
   - When testing endpoints using the `execute_endpoint_test` tool, if the endpoint performs heavy operations (such as Puppeteer PDF generation, external HTTP requests, or intensive database/caching actions), you **must** set the `timeout_ms` parameter to `90000` (90 seconds) or more to prevent false-positive client-side gateway/network timeout errors.

6. **Top-level `await` IS available**:
   - The endpoint code is wrapped in an `async` function and awaited by the runtime, so top-level `await` works. You can write `const rows = await uFetchAutoEnv.get('/api/x/auto')` directly at the top level of the script, with no IIFE and no `.then()`.
   - This is the **only** JavaScript context where that holds. Bot code is evaluated synchronously and rejects top-level `await`; see the bot skill. Do not carry the habit across contexts.
   - Every await still counts against the endpoint's `timeout` (seconds). If the script exceeds it, the VM is aborted with "JS handler execution timeout".

---

## Common Payload Shape for Creation/Updates
When creating or modifying a JS endpoint using `endpoint_upsert` with `handler: "JS"`, your input payload should contain:
- `idapp`: UUID of the application.
- `resource`: HTTP path (e.g., `/scripts/my-logic`).
- `method`: HTTP Verb (e.g., `POST`).
- `handler`: `JS`.
- `access`: Access level code (0-4).
- `code`: The JS script contents.
- `timeout`: Max execution time in seconds.
- `environment`: `'dev'`, `'qa'`, or `'prd'` (defaults to `dev` if omitted).
  - `exclusive`: Optional boolean (default `false`). When `true`, the endpoint accepts one execution at a time from any origin (scheduled task, forced run, GUI Tester, `execute_endpoint_test`, direct HTTP). A second concurrent call receives `409 ENDPOINT_LOCKED`. The lease lasts `timeout` + 30 s. Enable it only where concurrent execution would corrupt state.

---

## Operator Abort Signal

An operator can cut a running execution with `stop_interval_task_run`. The request receives an
`X-OFAPI-Abort-Token` header and the endpoint code has two helpers:

- `$_ABORT_SIGNAL_` — native `AbortSignal` (useful with `fetch`, database drivers, etc.).
- `$_ABORT_CHECK()` — throws `AbortError` if the operator called stop.

```javascript
if ($_ABORT_TOKEN_) {
  console.log('Abort token present:', $_ABORT_TOKEN_);
}

for (const item of largeArray) {
  $_ABORT_CHECK(); // throws if operator called stop_interval_task_run
  await process(item);
}
```

`$_ABORT_CHECK()` throws a `TimeoutError` with message `Execution aborted by operator`; the run is
recorded as status `5` (aborted) and does **not** increment `failed_attempts`.

---

## Minimal Working Example / Template
```javascript
const query = request.query || {};
const name = query.name || "World";

// Assign response to pre-injected variable
$_RETURN_DATA_ = {
  message: `Hello, ${name}!`,
  timestamp: new Date().toISOString()
};
```

---

## `agentKit` (`@rdsslab/agentkit`)

The JS handler sandbox exposes `agentKit` as a built-in library (namespace import of `@rdsslab/agentkit`).

- **Humans / general use:** import-free; `agentKit` is already available in the handler scope. Use the package's public API from the namespace (for example `new agentKit.AgentSession(...)` or `agentKit.<export>(...)`, depending on the installed version).
- **AI agents:** do not guess export names or signatures. First inspect the installed surface with `Object.keys(agentKit)` (or read `libraries/agentKit.md` / `GET /api/handler/js/libraries?handler=JS&library=agentKit`). Use only exports that exist in the installed version.
- **Source of truth:** the package is `@rdsslab/agentkit` (`github:rdsslab/libAgentKit#main`), exposed by `src/lib/server/functionVars.js`.

Minimal example:

```javascript
$_RETURN_DATA_ = {
  exports: Object.keys(agentKit).sort(),
};
```

### `createBatteriesAgent` / `createBatteriesRuntime` / `createBatteriesTools` (ready-made tool set)

All three live **outside the package core**, so they are not in `Object.keys(agentKit)`. The sandbox
exposes them as standalone variables. Since AgentKit 1.3.0 the paths differ:
`createBatteriesAgent` / `createBatteriesTools` come from `tools/batteries.js`, while
`createBatteriesRuntime` comes from `compose/batteries-runtime.js` (in 1.2.x all three lived in
`tools/batteries.js`).

- `createBatteriesAgent({ provider, ...toolConfig, ...agentOptions })` returns the same object as
  `agentKit.createAgent`; call `agent.createSession()` to obtain a session with `send()`.
- `createBatteriesRuntime({ provider, ...toolConfig, ...runtimeOptions })` returns the same object as
  `agentKit.createRuntime`; use `await runtime.send({ scopeId, text })` for multi-user/multi-chat hosts.
- `createBatteriesTools({ ...toolConfig })` returns only the tool array for `createAgent`/`createRuntime`.

Default tool config:

| Option | Default | Notes |
|---|---|---|
| `calculator` | enabled | Exact BigInt arithmetic. |
| `webSearch` | enabled | Web search; pass an options object (e.g. SearXNG `baseUrl`) or `false`. |
| `fetchPage` | enabled | Reads a public URL with the SSRF guard. |
| `createFile` | enabled | Creates artifacts with the core contract. |
| `runCommand` | **disabled** | Requires `{ allowedBinaries: [...] }`; `true` throws. |
| `transcribeAudio` | **disabled** | Requires `{ baseUrl, ... }` or `{ transcriber }`. |
| `speak` | **disabled** | Requires `{ baseUrl, ... }` or `{ speaker }`. |
| `extraTools` / `tools` | `[]` | Extra tool definitions, appended. |
| `agentOptions` | — | `limits`, `clarification`, `onEvent`, `permissions`, etc. |
| `runtimeOptions` | — | Same idea for `createBatteriesRuntime`: `store`, `queue`, `lifecycle`, `hooks`, `system`, etc. |

Since AgentKit 1.3.0, an injected `webSearch.search` provider receives the tool context as a second
argument (`{ scopeId, sessionId, messageId, callId, signal }`), so results can be validated per
conversation. Providers that ignore that argument keep working unchanged.

Since AgentKit 1.7.0 (`a63a1ca`), the default `web_search` unwraps Bing's
`bing.com/ck/a?...&u=...` redirect wrappers to the real destination and drops wrappers without a
valid target; if Bing yields no usable rows, `autoWebSearch` falls back to DuckDuckGo. Those
wrappers return 200 with an empty JavaScript redirect page, so citing them was useless and
`fetch_page` extracted nothing. The same fix makes `EMPTY_RESPONSE` ignore whitespace-only text
(`"\n"`, `" "`): no invisible text block is added and the warning is emitted.

Since AgentKit 1.5.0, `limits` accepts the string `"auto"`: the turn/provider deadlines are derived
from the model profile the provider already knows (CPU hosts stay conservative; an explicit
`timeoutMs` always wins). Useful with local Ollama models, whose generations are real work and not a
hang. Helpers for sizing decisions are also in the namespace: `agentKit.suggestLimits`,
`agentKit.suggestLimitsForOllamaModel` and `agentKit.detectHostHints`.

**Be careful with `"auto"` here: it resolves SYNCHRONOUSLY, in the factory's constructor.** An Ollama
provider just created has not detected anything (`modelInfo()` returns nulls), so you get the
conservative safe-default profile (360 s), not the real numbers of the loaded model. The core does
detect capabilities lazily on the first turn of a session — after that point it is already too late
for the limits. Two ways to make it complete:

```javascript
// (a) inspeccionar/derivar: usa lo que el provider ya sabe, sin red
const limits = autoLimitsFromProvider(provider);

// (b) auto COMPLETO: refresca las capacidades reales (Ollama) y luego resuelve.
//     Best-effort: si el endpoint está caído cae a safe-default y NUNCA lanza.
const runtime = await createBatteriesRuntimeAsync({
  provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }),
  limits: "auto",
  system: "Answer briefly.",
});
```

`true` enables with defaults, `false`/`null` disables (the tool is not registered and the model
never sees it), and an object is forwarded to that tool's factory.

```javascript
const agent = createBatteriesAgent({
  provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }),
  webSearch: false,
  limits: { maxRounds: 4 },
});
const session = agent.createSession({ system: "Answer briefly." });
$_RETURN_DATA_ = await session.send({ text: "What is 2 + 2?" });
```

For a multi-conversation host use the runtime instead and scope each chat with `scopeId`:

```javascript
const runtime = createBatteriesRuntime({
  provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }),
  system: "Answer briefly.",
});
$_RETURN_DATA_ = await runtime.send({ scopeId: "telegram:chat-42", text: "What is 2 + 2?" });
```

Since AgentKit 1.7.4 (additive, no sandbox-surface change), `send()` also accepts:
- `hostPrefix` (string): ephemeral host scaffold prepended to the model turn but **not** persisted as conversation/history/summary (stored only as metadata). Use it for per-turn instructions instead of baking them into `text`.
- `confirm(envelope) => bool|Promise<bool>`: runs before commit; return `false` (or throw) to reject the assistant answer without committing it (`RESPONSE_REJECTED` warning, no history/summary poisoning).

```javascript
$_RETURN_DATA_ = await runtime.send({
  scopeId: "chat-1",
  text: "user question",
  hostPrefix: "Call web_search now.",
  confirm: (env) => env.status === "completed",
});
```

### Turn control: forcing a tool and closing a turn (AgentKit >= 1.7.0)

Small models often ignore a "use the search tool" instruction in the system prompt. Since AgentKit
1.7.0 the host can force a registered tool for a turn:

```javascript
const result = await runtime.send({
  scopeId: "telegram:chat-42",
  text: "Busca el precio del dolar y responde.",
  requireTool: "web_search",
  requireToolRounds: 2, // default 1
});
const unmet = (result.envelope.warnings || []).some((w) => w.code === "REQUIRE_TOOL_UNMET");
```

- During `requireToolRounds` rounds the tool menu is filtered to that single tool. If the model does
  not call it, one system nudge is injected and the turn retried once; if it still does not call it,
  the turn ends with the model text and the `REQUIRE_TOOL_UNMET` warning.
- `requireTool` must be a registered tool name and `requireToolRounds` an integer >= 1; otherwise the
  turn fails with `INPUT_INVALID` before spending model time. Ollama has no `tool_choice`: this is
  enforced by the kit, not the provider.
- `limits.finalAnswerWithoutTools: true` (default `true` since 1.8.0, was `false`): when `maxToolRounds`
  is exhausted, make ONE final call with `tools: []` so the model writes an answer with what it already
  has. The turn stays `TOOL_LIMIT_ROUNDS` with `statusReason: "tool_limit"`; a failed/empty final call
  keeps the previous behavior. Set `false` to restore the legacy D-08 behavior (the turn ends with the
  tool-calling text, possibly empty).
- `createRuntime({ fingerprint: { includeTools: false } })`: tool names no longer participate in the
  session fingerprint, so trimming/extending the tool set does not trigger `SESSION_RESET`. The
  default is `true`; the mode is part of the persisted state (enabling it mid-scope resets once).
- `ATTACHMENTS_TRUNCATED.details` adds `reason` (`maxAttachmentsPerMessage` |
  `maxAttachmentBytesPerMessage`) and `droppedNames` (max 10), so a host can trim and retry instead of
  guessing which attachments were dropped.

### Actionable envelope fields (AgentKit >= 1.8.0)

The result envelope now carries structured, machine-readable turn state so a bridge host can decide
what to surface without parsing warning strings. All additions are **additive** (envelope v2 version
unchanged).

- **`statusReason`** + **`statusDetail`**: structured reason for the turn outcome.
  Values: `"timeout"`, `"tool_limit"`, `"empty"`, `"cancelled"`, `"provider_error"`,
  `"context_overflow"`, `"rejected"`. Use `agentKit.STATUS_REASON` for the constants.
- **`rejected`** / **`rejectReason`**: when `confirm(envelope)` returns `false` (or throws),
  `rejected: true` and `rejectReason` is `"confirm_false"` or `"confirm_threw"`. The
  `RESPONSE_REJECTED` warning is also emitted. The assistant message is **not committed** to history.
- **`sources`**: stable array of source objects `{ id, tool, callId, round, url?, title?, snippet? }`
  derived from tool executions and declared `json` blocks. JSON blocks in `content` carry
  `sourceIds` (max 32) linking back to this index.
- **`limits.attachmentOverflow: "reject"`** (default `"truncate"`): when the message exceeds
  `maxAttachmentsPerMessage` or `maxAttachmentBytesPerMessage`, throw `ATTACHMENTS_OVERFLOW`
  **before** calling the provider. The host can trim and retry without spending a model round.
- **`limits.garbledText: "warn"`** (default `"off"`): opt-in conservative detector; adds
  `RESPONSE_GARBLED` warning when the final text is incoherent (replacement chars, control chars,
  or mixed scripts with very low space ratio). The host decides whether to deliver the text.
- **`session.limits`** / **`runtime.limits()`**: read-only copy of effective limits for preflight
  decisions (e.g., check `maxAttachmentsPerMessage` before sending a large message).
- **`EMPTY_RESPONSE`**: now covers whitespace-only text (`trim().length === 0`); exposes
  `statusReason: "empty"` with `statusDetail` (includes `toolExecutions` count and `outcome`).

```javascript
// Example: preflight attachment check using runtime.limits()
const runtime = createBatteriesRuntime({ provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }) });
const { maxAttachmentsPerMessage, maxAttachmentBytesPerMessage } = runtime.limits();
if (attachments.length > maxAttachmentsPerMessage) {
  $_RETURN_DATA_ = { error: "too many attachments", limit: maxAttachmentsPerMessage };
} else {
  const result = await runtime.send({ scopeId: "chat-1", text: "Analyze these", attachments });
  if (result.envelope.statusReason === "tool_limit") {
    // The model exhausted rounds; finalAnswerWithoutTools already ran (default true)
  }
  $_RETURN_DATA_ = result.envelope;
}
```

### Per-turn controls & envelope signals (AgentKit >= 1.10.0)

New `send()` options for fine-grained turn control (all additive/opt-in):

- **`timeoutMs`** (integer): override the turn budget for this specific call. Clamped by session limits (`timeoutMs`, `providerTimeoutMs`). Useful for hosts with varying latency budgets per request.

- **`searchIntent: "off" | "force" | "ask"`** + **`searchIntentTool`** (default `"web_search"`): heuristic detector for "user wants current/external info". When `"force"`, if intent is detected and the tool exists, it becomes the `requireTool` for 2 rounds (unless `requireTool` is already set). When `"ask"`, injects a soft system nudge instead of forcing. Does not override explicit `requireTool`.

- **`tools: string[]`**: restrict the tool menu for this turn only. Validated against the registry; preserves permission rules via `registry.subset()`. Useful for "only use fetch_page when a URL is present" patterns.

```javascript
// Force search when user asks for current info
const result = await runtime.send({
  scopeId: "chat-1",
  text: "Busca en internet quién ganó el partido de ayer",
  searchIntent: "force",
});

// Restrict tools for this turn
const result = await runtime.send({
  scopeId: "chat-1",
  text: "Lee esta página y resume",
  tools: ["fetch_page"], // only fetch_page available this turn
});

// Override turn timeout
const result = await runtime.send({
  scopeId: "chat-1",
  text: "Quick answer",
  timeoutMs: 15000, // 15s instead of session default
});
```

**New envelope fields:**

- **`envelope.language`**: best-effort detection (`"es"`, `"en"`, `"other"`, or `null`). Namespace exports `agentKit.ENVELOPE_LANGUAGES`.

- **`envelope.sources[].text`**: bounded extracted text from tools (e.g., `fetch_page` returns up to 4000 chars). Falls back to `description`/`finalUrl`.

- **`fetch_page` tool** now returns `title` and `description` (HTML `<title>`, Open Graph, meta description).

**New limit:**

- **`limits.toolSimulationRetries`** (default `1`, range `0-5`): when the model writes a tool call as text instead of calling it (`TOOL_SIMULATED_IN_TEXT`), retry up to this many times with a system nudge. The warning includes `attempts`, `tools`, `retried`, `stillSimulated`, `committed`.

```javascript
const agent = createBatteriesAgent({
  provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }),
  limits: { toolSimulationRetries: 2 }, // retry twice before giving up
});
```

### Threads, tool budgets and loops (AgentKit >= 1.20.0)

All options below are additive/opt-in; no new sandbox variable or `agentKit` export was added between 1.19.0 and 1.23.1. Use them through `createBatteriesRuntime`/`createBatteriesRuntimeAsync`, `createBatteriesAgent` or `agentKit.createRuntime`/`createAgent`:

- **`send({ requireTools: [...] })` (1.20.0)**: force several registered tools **sequentially** (one filtered menu/nudge per tool, `requireToolRounds` defaults to `N+1`). On failure read `REQUIRE_TOOL_UNMET.details.unmet` and `envelope.statusDetail.forcedBy` (`requireTool|searchIntent|keywordIntents|intentClassifier`); invalid names fail with `INPUT_INVALID` before spending the turn. Keyword `intents: ["search","file"]` now collects **all** detected intents.
- **`limits.maxToolExecutionsPerTurn` (1.20.0, default `null`)**: cap tool executions **accumulated across all recovery retries** of a turn. When it runs out you get warning `TOOL_BUDGET_EXHAUSTED { executions, cap }`, `envelope.statusReason: "tool_budget"` if no text was produced, counters in `statusDetail`, and `envelope.toolExecutions` accumulated across attempts. The classifier sends `think:false` on Ollama and warns `INTENT_CLASSIFY_EMPTY { backend }` if it returns no content.
- **`send({ attachmentIsolation: true | "strict" })` (1.21.0/1.22.0, default `false`)**: with accepted attachments, inject a system note saying the only images/documents visible are those attached to THIS turn. `"strict"` also removes from the window the earlier assistant answer that described an attached image (a bounded marker; persisted history is untouched). Anything other than a boolean or `"strict"` → `INPUT_INVALID`. The note is not injected if the attachment gate dropped the image.
- **`limits.repeatInAnswer: "off" | "warn" | "reject"` (1.22.0, default `"off"`)**: detect generative loops **inside the final answer** (≥3 substantive normalized blocks sharing a prefix). `"warn"` adds `REPEAT_IN_ANSWER { blocks, example }`; `"reject"` also rejects with `rejectReason: "repeat_in_answer"`. `stuckRetries` (1.15.0) and `RESPONSE_STUCK_REPEAT` cover repetition against history instead.
- **`send({ threadId })` (1.23.0)**: opaque host-mapped thread over a shared base. The turn commits to that thread's overlay; raw entries of other threads never enter the window. Close it with `runtime.threadClose(scopeId, threadId)` (or `session.threadClose(threadId)`) → `{ threadId, folded, droppedEntries, summaryChars }` plus a `thread.closed` event. Old states without `threads` still import as flat sessions. After the deterministic fold, later `markMessage()` redaction can go stale.
- **1.23.1 fixes with host-visible effects**: `envelope.sources[].id` (`s1..sN`) are unique again; parallel tool calls with the same fallback id no longer overwrite each other; `tool_call` ids are balanced; `web_search` survives out-of-range HTML entities; `fetch_page` cache keys include `prompt`; `markMessage` works inside threads. Attachment validation now happens **before** quota/pending-question side effects, and capability detection refreshes before that gate (so a >3B model can skip the classification pass on its first turn). `parseSessionState` rejects malformed `summary`/`pendingQuestion` with `STATE_INVALID`. **Model-facing strings and `noResponse.reason` are English** (`quota|error|cancelled|rejected|simulated|empty|unknown`): branch on codes/warnings, not prose.

### Forms, orchestration and safety (AgentKit >= 1.24.0)

- **Structured forms (1.24.0)**: `createAgent({ askUserForm: true })` enables v2 `ask_user` (`questions` with typed fields/options, stable `f1`/`o1` ids). Tools can emit a form with `ctx.askUser({ questions: [...] })`. Resume with `send({ answers, replyToMessageId })`; invalid answers are re-emitted (`limits.formRetries`, default 2) with `FORM_FIELD_INVALID` and no history commit; raw text to a form yields `FORM_RAW_ANSWER`.
- **Multi-agent (1.25.0, core namespace)**: `agentKit.createOrchestrator({ provider, workers })` returns a normal agent with `delegate_<worker>` tools; `agentKit.createDelegateTool({ session|agent })` is the lower-level building block. Delegation returns structured JSON, propagates the parent AbortSignal, and emits `delegate.started`/`delegate.finished` (metadata only). Workers built by the orchestrator are stateless and depth-1 (no delegation tools, no ask_user).
- **Prompt/safety defaults (1.26.0-1.26.1)**: `currentDate` defaults to `true` (UTC date injected as a separate system message; opt out with `false`). `limits.bareUrlAnswer: "warn"|"reject"` catches bare-URL-only answers when sources exist (`BARE_URL_ANSWER`). `limits.contextOverflowRetries` compacts+retries on `PROVIDER_CONTEXT_OVERFLOW`. `send({ tools })` keeps `ask_user` in the menu when clarification is enabled (1.26.1 fix); use `clarification: false` to disable it.

```javascript
const runtime = createBatteriesRuntime({
  provider: agentKit.createOllamaProvider({ model: "qwen3.5:0.8b" }),
  limits: { maxToolExecutionsPerTurn: 8, repeatInAnswer: "warn" },
});
const result = await runtime.send({
  scopeId: "user-42",         // one scope per conversation
  threadId: "topic-7",        // host-mapped reply chain / Telegram topic
  text: "Busca ese producto y genera un archivo de texto",
  requireTools: ["web_search", "create_file"],
  attachmentIsolation: "strict",
});
const unmet = (result.envelope.warnings || []).filter((w) => w.code === "REQUIRE_TOOL_UNMET");
$_RETURN_DATA_ = {
  envelope: result.envelope,
  unmetTools: unmet.flatMap((w) => w.details?.unmet || []),
  closedThread: await runtime.threadClose("user-42", "topic-7"),
};
await runtime.close();
```

### Ollama context overflow (AgentKit >= 1.6.0)

An Ollama context-400 (`request (N tokens) exceeds the available context size (M tokens)`) is a
recoverable provider error, not a generic `PROVIDER_PROTOCOL`: read `PROVIDER_CONTEXT_OVERFLOW` and
its `details` instead of parsing the message.

- `details: { httpStatus, requestedTokens, servedTokens }` (the token numbers come from the provider
  message when the Ollama version exposes them); every HTTP provider error also carries
  `details.httpStatus`.
- `await provider.loadedContext()` returns `{ loaded, contextLength, model }` for the instance that is
  **really** loaded (`GET /api/ps`); it is best-effort and never throws. `/api/show` gives the model
  maximum, not what is served.
- `await provider.ensureContext(numCtx)` unloads the model (`POST /api/generate`, `keep_alive: 0`)
  when it serves less than requested, so the next call reloads with that `num_ctx`. Returns
  `{ reloaded, servedContext }`.
- `createOllamaProvider({ contextMismatch: "reload" })` opt-in auto-heal: one unload + one retry; if
  it fails again you get `PROVIDER_CONTEXT_OVERFLOW` with `details.reloaded: true`. The default is
  `"error"`: the host decides whether to compact, raise `num_ctx` or reload.

Since AgentKit 1.6.1 the provider sends model parameters (`num_ctx`, `num_predict`, `repeat_penalty`,
...) nested in `body.options`, which is where `/api/chat` reads them. Before 1.6.1 they were
flattened to the request root and Ollama ignored them silently (the model ran at its default
context, ~2 050 tokens observed). `keep_alive`, `format` and `think` stay at the root; an
already-nested `options` object is still accepted (merged, documented flat keys win).

`limits.retainAttachmentBytes` (default `false`) keeps attachment bytes out of the persisted state.
Set it to `true` only when a restored session must re-send the images: since 1.6.1 the state really
persists them as `bytesBase64` (before, the flag allocated memory but the state dropped the bytes).

### MCP servers (`createMcpTools`, AgentKit >= 1.4.0)

`createMcpTools` is the **MCP bridge**: it connects to an MCP server and maps its tools onto the
AgentKit core contract (same validation, permissions and limits as any native tool). It is outside the
package core (`tools/mcp/index.js`), so it is a standalone sandbox variable, not in
`Object.keys(agentKit)`.

- **Transports** (exactly one): `url` for Streamable HTTP — including this platform's own MCP gateway,
  `http://127.0.0.1:3000/api/{app}/mcp/server/{env}` — or `command` + `args` for a local stdio MCP
  server. `headers` carries host secrets and is never logged.
- **Naming**: tools are sanitized and ALWAYS prefixed `{server}__{tool}` (`ofapi__apps_list`), so a
  remote server can never shadow a native tool or `ask_user`. `resource` is
  `mcp:{server}:{tool}` for permission rules.
- **Return**: `{ tools, warnings, serverInfo, close }`. Spread `tools` into the agent and `await
  close()` in a `finally`: a stdio transport owns a child process.
- **Untrusted**: the server URL/command is host-configured, never model-chosen; its results are
  untrusted input, bounded by the loop's result limits like any other tool output.

```javascript
const mcp = await createMcpTools({
  server: "ofapi",
  url: "http://127.0.0.1:3000/api/system/mcp/server/prd",
  headers: $_VAR_MCP_HEADERS_JSON ? JSON.parse($_VAR_MCP_HEADERS_JSON) : undefined,
});

try {
  const runtime = createBatteriesRuntime({
    provider: agentKit.createOllamaProvider({ model: "qwen3.5:4b" }),
    extraTools: mcp.tools, // MCP tools next to calculator/web_search/fetch_page/create_file
    limits: "auto",
  });

  $_RETURN_DATA_ = await runtime.send({
    scopeId: "telegram:chat-42",
    text: "List the apps and tell me which one has an endpoint that returns the time.",
  });
} finally {
  await mcp.close();
}
```

### Image / video helpers

- `createVideoFrameExtractor(options)` — extracts a bounded set of JPEG frames with FFmpeg
  (`maxFrames` 6, `maxDurationSec` 60, `width` 512) for models that accept images but not video.
- `prepareVideoAttachments(extracted, { label })` — converts the extraction result into
  `{ attachments, contextText }`; send both with `session.send({ text, attachments })`.
- Both come from `@rdsslab/agentkit/tools/media/frames/index.js`, **not** from `agentKit`.
- Honest contract: the strategy is `frames` (or `frames+stt` with an injected `transcriber`);
  never claim native video understanding. If the model lacks vision, the core drops the images
  with a `CAPABILITY_UNSUPPORTED` warning.
- **There is no dedicated image-generation/image-analysis helper** in the installed package.
  `createImageFromHTML` (already in the sandbox) renders HTML/URL to an image buffer; use
  `ffmpeg`/`ffprobe` or the media helpers for video.

---

# Shared Application Variables Skill

<!-- include: skills/APPVARS.md -->
