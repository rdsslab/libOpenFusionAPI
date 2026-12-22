# JS Handler – Server-Side JavaScript Execution

The **JS handler** enables the execution of raw JavaScript code on the server. This is the most flexible handler, allowing for complex logic, data transformation, multiple API calls, and custom algorithmic processing.

---

<details>
<summary>🧠 How It Works</summary>

When an endpoint is configured with the **JS** handler:
1.  **Sandboxing**: The code provided in the configuration is wrapped in an async function and executed within a Node.js VM context (using `createFunctionVM`).
2.  **Context Injection**: The function receives a context object providing access to the HTTP request, response helpers, and environment variables.
3.  **Execution**: The script runs inside the VM sandbox with helper variables injected into scope.
4.  **Response**: To send a response you must assign a value to `$_RETURN_DATA_`. Custom headers can be assigned to `$_CUSTOM_HEADERS_`.

</details>

---

<details>
<summary>⚙️ Endpoint Configuration</summary>

The configuration area accepts raw JavaScript code. The code must essentially form the body of an asynchronous function.

**Available Context Variables**:
You have access to a context object (implied) with helper functions injected via `functionsVars`:

---

## Log Level (log_level)

Many endpoints and MCP tools allow configuring the log level per request. The possible values and their meaning are:

| Value     | Name       | Description                                                                 |
|-----------|------------|-----------------------------------------------------------------------------|
| 0         | Disabled   | No log is stored for the request.                                          |
| 1         | Basic      | Only the minimum fields (timestamp, method, status, ids, etc.).              |
| 2         | Normal     | Includes parameters, query, body, user agent, etc.                           |
| 3         | Full       | Includes everything above plus full headers and the serialized response.     |

**Recommended use:**
- Use `Basic` for lightweight monitoring.
- Use `Normal` for standard debugging.
- Use `Full` only for auditing or deep troubleshooting (it may include sensitive or large data).
- Use `Disabled` for endpoints where no record is required.

In schemas and MCP tools, the `log_level` field accepts these values (0-3) and may appear as an `integer` or as a textual selector in UIs.
-   `request.query` — Query string parameters for GET endpoints (object).
-   `request.body` — Parsed JSON body for POST endpoints; also used for multipart form-data fields.
-   `request.headers` — Incoming HTTP headers.
-   `$_APP_VARS_` — Object containing all resolved Application Variables for the current environment.
-   App Vars are also injected directly into the sandbox using their exact names, so `$_VAR_EMAIL_TRANSPORT` can be referenced directly when that App Var exists.
-   `custom_data` is not injected into the JS sandbox. It belongs to handler-specific configuration flows such as SQL, BOT, SOAP, TEXT, or FETCH, while the JS VM uses `code`, `app_vars`, request context, and the built-in helpers listed here.
-   `$_RETURN_DATA_` — Assign any JSON-serializable value here to send it as the response body.
-   `$_CUSTOM_HEADERS_` — Optional `Map<string, string>` with custom response headers (e.g., for file downloads).
-   `$_RETURN_STATUS_` — Optional integer between **200 and 399** to answer with a status other than 200. Assign it before the code ends; leaving it unset keeps 200.
-   `uFetchAutoEnv` — Built-in helper for calling other endpoints within the same OpenFusionAPI instance.
-   `request_xlsx_body_to_json(request)` — Built-in async helper that parses a multipart/form-data XLSX upload into a JSON array.
-   `agentKit` — Namespace of the `@rdsslab/agentkit` package, exposed to JS handlers as a library. Inspect `Object.keys(agentKit)` to see the exports available in the installed version. See `libraries/agentKit.md`. Maintainer/agent integration guide: [../../dependencies/agentkit.md](../../dependencies/agentkit.md).
-   `createBatteriesAgent(options)` — Builds an AgentKit agent already configured with the standard tool set (`calculator`, `web_search`, `fetch_page`, `create_file` by default). `runCommand`, `transcribeAudio` and `speak` stay disabled unless an explicit configuration object is passed. It comes from `@rdsslab/agentkit/tools/batteries.js`, so it is **not** part of `agentKit`; the sandbox exposes it as its own variable. See `libraries/createBatteriesAgent.md`.
-   `createBatteriesRuntime(options)` — Same tool configuration as `createBatteriesAgent` but returns a `createRuntime` instance (`send()`, `getSession()`, `deleteScope()`, `close()`), the right choice for multi-conversation hosts such as Telegram/Slack bots. Scope each conversation with `scopeId` on every `send()`. It comes from `@rdsslab/agentkit/compose/batteries-runtime.js` (AgentKit ≥ 1.3.0; in 1.2.x it lived in `tools/batteries.js`), so it is **not** part of `agentKit`. See `libraries/createBatteriesRuntime.md`.
-   `createBatteriesTools(options)` — Same factory but returns only the tool array, ready for `createAgent` or `createRuntime`. See `libraries/createBatteriesTools.md`.
-   `batteriesSystemPrompt(tools)` — Generates the measured default system prompt (English, no phantom tools) from a tools array. Since AgentKit 1.12.0 `createBatteriesRuntime`/`createBatteriesAgent` apply it by default; pass `system: "..."` to replace it or `system: null` to disable it. Useful when building an agent manually with `createBatteriesTools()`. See `libraries/batteriesSystemPrompt.md`.
-   `createMcpTools(options)` — **MCP bridge** (AgentKit >= 1.4.0): connects to an MCP server — this platform's own MCP gateway over Streamable HTTP (`http://127.0.0.1:3000/api/{app}/mcp/server/{env}`) or a local stdio server — and returns its tools already mapped to the AgentKit core contract (`{server}__{tool}` names, `mcp:{server}:{tool}` permission resource), ready to spread into an agent. Async, returns `{ tools, warnings, serverInfo, close }`; always `close()` it. It comes from `@rdsslab/agentkit/tools/mcp/index.js`, so it is **not** part of `agentKit`. See `libraries/createMcpTools.md`.
-   `createBatteriesRuntimeAsync(options)` / `autoLimitsFromProvider(provider)` — **timeouts automáticos** (AgentKit >= 1.5.0, same module as `createBatteriesRuntime`): `limits: "auto"` resolves the turn/provider deadlines **synchronously** from what the provider already knows in memory, so a freshly built provider lands on the conservative safe-default profile. `createBatteriesRuntimeAsync` first refreshes the real Ollama capabilities (model size and context window, best-effort, never throws) and then resolves them, which is what makes the auto complete; `autoLimitsFromProvider` is the sync helper for inspecting or composing those limits by hand. See `libraries/createBatteriesRuntimeAsync.md` and `libraries/autoLimitsFromProvider.md`.
-   Turn control (AgentKit >= 1.7.0) — `send({ requireTool, requireToolRounds })` (available on `createBatteriesRuntime`/`createBatteriesRuntimeAsync` and on sessions from `createBatteriesAgent`) filters the tool menu to that tool while it is required; not calling it ends with the `REQUIRE_TOOL_UNMET` warning (an unknown name fails early with `INPUT_INVALID`). `limits.finalAnswerWithoutTools: true` (default since 1.8.0) requests one final tools-free answer when `maxToolRounds` is exhausted (the turn stays `TOOL_LIMIT_ROUNDS` with `statusReason: "tool_limit"`), and `createRuntime({ fingerprint: { includeTools: false } })` stops tool-set changes from resetting the session. `ATTACHMENTS_TRUNCATED.details` now names the dropped attachments and the reason. Since 1.7.4 `send()` also accepts `hostPrefix` (ephemeral host scaffold, prepended to the model turn but NOT persisted in history/summaries) and `confirm(envelope)` (reject before commit → `RESPONSE_REJECTED`, without poisoning history/compaction). Since 1.8.0 the result envelope carries structured `statusReason`/`statusDetail`, `rejected`/`rejectReason`, `sources` (stable source index), and exposes `session.limits`/`runtime.limits()` for preflight; new options `limits.attachmentOverflow: "reject"` (throws `ATTACHMENTS_OVERFLOW` before provider) and `limits.garbledText: "warn"` (adds `RESPONSE_GARBLED` warning). Since 1.10.0 `send()` accepts `timeoutMs` (per-turn budget override), `searchIntent` (`"off"|"force"|"ask"` + `searchIntentTool`) for heuristic search detection, and `tools: string[]` (per-turn tool subset via `registry.subset()`); envelope adds `language` (best-effort `es|en|other`), `sources[].text` (bounded extracted text), and `fetch_page` returns `title`/`description`; new limit `toolSimulationRetries` (default 1) for `TOOL_SIMULATED_IN_TEXT` retries; namespace exports `ENVELOPE_LANGUAGES`. See `src/docs/dependencies/agentkit.md`.
-   Threads, tool budgets and loops (AgentKit 1.20–1.23.1) — no new sandbox variable or `agentKit` export was added, so these are options on the same factories. `send({ threadId })` gives a reply chain/topic its own context overlay over a shared base; close it with `runtime.threadClose(scopeId, threadId)` (`session.threadClose(threadId)` on a plain session) to fold it back and free its raw entries. `send({ requireTools: ["web_search","create_file"] })` forces several tools in sequence for double-intent turns (read `REQUIRE_TOOL_UNMET.details.unmet`), and `limits.maxToolExecutionsPerTurn` caps executions accumulated across recovery retries (`statusReason: "tool_budget"`, warning `TOOL_BUDGET_EXHAUSTED`) instead of per attempt. For small vision models, `send({ attachmentIsolation: "strict" })` stops the model from describing attachments mentioned in older turns, and `limits.repeatInAnswer: "warn"|"reject"` catches loops inside a single answer (`REPEAT_IN_ANSWER`). Since 1.23.1 `envelope.sources` ids are unique, `markMessage` works inside threads, and model-facing strings/`noResponse.reason` are English: branch on codes, not prose. Full contract and compatibility table: [../../dependencies/agentkit.md](../../dependencies/agentkit.md).
-   Forms, orchestration and safety (AgentKit 1.24.0–1.26.1, additive) — no new sandbox variable was added; the new orchestration exports live in the `agentKit` namespace. `createAgent({ askUserForm: true })` enables structured `ask_user` forms (typed questions/options with stable ids); resume with `send({ answers, replyToMessageId })` and tune `limits.formRetries` (invalid answers are re-emitted as `FORM_FIELD_INVALID` without poisoning history). `agentKit.createOrchestrator({ provider, workers })` / `agentKit.createDelegateTool(...)` build master-worker delegation (`delegate_*` tools, `delegate.started`/`delegate.finished` events, stateless depth-1 workers). `createAgent({ currentDate: true|false|string })` injects the current UTC date by default; `limits.bareUrlAnswer` guards bare-URL-only answers when sources exist; `limits.contextOverflowRetries` compacts+retries on `PROVIDER_CONTEXT_OVERFLOW`. Fix 1.26.1: `send({ tools })` no longer silently drops `ask_user` (opt out with `clarification: false`).
-   Web search and empty responses (AgentKit 1.7.0 fix) — the default `web_search` unwraps Bing `ck/a?...&u=...` redirects to the real URL (and falls back to DuckDuckGo when Bing has no usable rows), and `EMPTY_RESPONSE` now covers whitespace-only final text. See `src/docs/dependencies/agentkit.md`.
-   Ollama context diagnostics (AgentKit >= 1.6.0) — `createOllamaProvider()` instances expose `loadedContext()` (what the loaded model instance really serves, via `/api/ps`; best-effort, never throws) and `ensureContext(numCtx)` (unloads with `keep_alive: 0` so the next call reloads at that `num_ctx`). A context-overflow 400 is `PROVIDER_CONTEXT_OVERFLOW` with `details: { httpStatus, requestedTokens, servedTokens }` instead of a generic `PROVIDER_PROTOCOL`, and `createOllamaProvider({ contextMismatch: "reload" })` opts into one automatic unload+retry (a second failure adds `details.reloaded: true`). Since 1.6.1 the model parameters (`num_ctx`, `num_predict`, ...) are really sent nested in `body.options` — before, Ollama silently ignored them — and `limits.retainAttachmentBytes: true` is honored by the persisted state. See `src/docs/dependencies/agentkit.md`.
-   `createVideoFrameExtractor(options)` / `prepareVideoAttachments(extracted, { label })` — Video **image** helpers from `@rdsslab/agentkit/tools/media/frames/index.js`: extract a bounded set of JPEG frames with FFmpeg for vision-capable models and turn them into AgentKit image attachments plus context text. They are **not** part of `agentKit`. There is no dedicated image-generation or image-analysis helper in the package; `createImageFromHTML` covers HTML→image rendering. See `libraries/createVideoFrameExtractor.md` and `libraries/prepareVideoAttachments.md`.
-   `ffmpeg` / `ffprobe` — Safe wrappers over the system binaries (`ffmpeg.run(args, options)` / `ffprobe.run(args, options)`). They use `child_process.spawn` with `shell:false` and argument arrays (no command injection via shell), assume binaries are installed in `PATH` (if missing, `run()` rejects with an `ENOENT` error), and capture stdout/stderr with size limits (no streaming/progress callbacks). See `libraries/ffmpeg.md` and `libraries/ffprobe.md` for the full contract.

`$_RETURN_STATUS_` in detail:
-   The response body still goes in `$_RETURN_DATA_`; only the status changes.
-   Assign a **number**, not a string: `$_RETURN_STATUS_ = 201` is accepted, `$_RETURN_STATUS_ = "201"` is not and falls back to 200 with a warning in the log. A string that a `Number()` would happily convert would hide the mistake instead of surfacing it.
-   **4xx and 5xx are not allowed here.** Errors must be raised with `$_EXCEPTION_`, which is the path that builds the standard error payload with its `trace_id`. Allowing them here would create two different ways to produce an error — one with the normal body and one without — and the client could not tell which it was facing.
-   An out-of-range or non-integer value degrades to **200**, not to 500, and logs a warning. The endpoint did its job and returned valid data; only the number was mistyped, and the client should not pay for that.
-   **204 and 304 send no body**, because the protocol does not allow one. Whatever is in `$_RETURN_DATA_` is discarded.
-   The status survives response caching: an endpoint that answered 203 answers 203 from cache too, instead of degrading to 200 on the second request.
-   A 3xx without a `Location` header logs a warning. It is still sent — the destination may be built into the body — but a client cannot follow a redirect that does not say where to.
-   Typical uses: `201` when something was created and `200` when the request was a duplicate, `202` when work was enqueued, `204` on delete, `302` to redirect.
-   Available in the JS and MONGODB handlers, which share the same sandbox. Bots have no HTTP response, so it does not apply there.

**App Vars Access Recommendation**:
-   Prefer `$_APP_VARS_['$_VAR_NAME']` in documentation, agents, and reusable snippets because it is explicit and avoids ambiguity.
-   Direct access like `$_VAR_NAME` is supported and convenient, but it depends on the exact App Var name being present in the sandbox scope.
-   The dual exposure is intentional. It does not duplicate values in storage; it only creates two access paths to the same runtime data.

`uFetch` / `uFetchAutoEnv` note:
- `@rdsslab/uFetch` changes over time. Before creating or editing endpoint code that depends on it, verify the current official documentation or the installed package version.
- Do not assume legacy aliases such as `GET()` or `POST()` are still the preferred API.

`uFetch` source-of-truth policy (hybrid):
- For repository integration patterns in this handler, this local document is the operational source of truth.
- For package-level API contracts, the upstream docs are canonical.
- If they differ, update this local guide immediately with a compatibility note and migration guidance.
- Dedicated dependency guide for maintainers and agents: [../../dependencies/uFetch.md](../../dependencies/uFetch.md).
- Last local verification against upstream contract: `2026-07-14`.

`uFetch.batch` quick reference:
- Signature: `batch({ url, method = 'GET', items, headers, options, timeout, config: { concurrency = 5, onProgress, responseParser, includeResponse = false } })`
- `url` is optional when the `uFetch` instance already has a base URL; use it only to override that base URL for the batch call.
- If an item includes any of `{ url, method, data, body, headers, options, timeout }`, those fields override the base values for that item.
- `timeout` can be defined globally per `batch(...)` call and overridden per item.
- Positional signature `batch(url, method, items, headers, options, config)` is no longer supported; use `batch_old(url, method, items, headers, options, config)` only for legacy compatibility.
- Result shape per item (default): `{ isError, httpCode, data?, error? }`
- If you explicitly set `config.includeResponse = true`, each result can also include `response`.
- `uFetchAutoEnv.create(...)` returns a `uFetch` instance, so `batch(...)` works there too.

When to use each approach:
- Use `get/post/put/patch/delete` for normal endpoint-to-endpoint calls or short request chains.
- Use `batch(...)` when you have a list/lote of input data and need to split it into concurrent workers (threads/blocks) with a controlled `concurrency` value.
- Prefer `batch(...)` over `Promise.all(...)` when you need fail-safe per-item results instead of failing the entire workload on the first rejected promise.
- Use `batch_old(...)` only when you must keep an existing positional integration while migrating to the object signature.

Quick decision (at a glance):
- One call to one endpoint: use `get/post/put/patch/delete`.
- Many calls derived from a lote/list: use `batch({ method, items, config: { concurrency, ... } })`.
- Need per-item error reporting without aborting all: use `batch(...)`.
- Existing positional code that cannot be refactored immediately: use `batch_old(...)` as a temporary compatibility bridge.

Batch example for internal endpoint fan-out (40 calls in 5 parallel workers):

```javascript
const soapFetch = uFetchAutoEnv.create('/api/demo/ofapi/soap/example01/auto');

const items = Array.from({ length: 40 }, (_, i) => ({ dNum: i + 1 }));

const batchResults = await soapFetch.batch({
  method: 'GET',
  items,
  config: {
    concurrency: 5,
  },
});

const responses = await Promise.all(
  batchResults.map(async (entry, index) => {
    if (entry.isError) {
      return {
        index,
        input: items[index],
        isError: true,
        httpCode: entry.httpCode,
        error: entry.error?.message || String(entry.error),
      };
    }

    return {
      index,
      input: items[index],
      isError: false,
      httpCode: entry.httpCode,
      data: entry.data,
    };
  })
);

$_RETURN_DATA_ = {
  total: items.length,
  concurrency: 5,
  responses,
};
```

**Response Contract**:
-   Assign the payload to `$_RETURN_DATA_`.
-   Optionally assign a `Map` to `$_CUSTOM_HEADERS_`.
-   **The response that will be sent to the end user must be assigned to `$_RETURN_DATA_`.**
-   Do **not** use `return`, `reply.send()`, `response.send()`, `res.send()`, or similar derivatives as the response contract.


**Simple Example (GET)**:
```javascript
// Read query params, call another endpoint, return merged result
const { user_name, account_id } = request.query;

const uF = uFetchAutoEnv.auto("/api/myapp/db/user/auto", true);
const resp = await uF.get({ data: { user_name, account_id } });
$_RETURN_DATA_ = await resp.json();
```

**Simple Example (POST)**:
```javascript
// Read POST body fields
const { name, status } = request.body;

const uF = uFetchAutoEnv.auto("/api/myapp/db/entity/auto", true);
const resp = await uF.post({ data: { bind: { name, status } } });
$_RETURN_DATA_ = await resp.json();
```

**AI Chat Example with MCP support**:
```javascript
  provider: {
    modelProvider: "ollama",
    model: "qwen2.5-coder:1.5b",
    baseUrl: "http://localhost:11434",
    temperature: 0.1,
    timeout: 1800000,
    responseTimeout: 120000,
  },
  mcpServers: [
    {
      name: "openfusion_system_remote_prd",
      url: "https://example.com/api/system/mcp/server/prd",
    },
  ],
  prompts: [
    {
      role: "user",
      content: "Lista las aplicaciones disponibles usando las herramientas MCP si hace falta.",
    },
  ],
  includeDiagnostics: true,
});

$_RETURN_DATA_ = result;
```

- `options.provider` is required and must include at least `model`.
- `options.prompts` is required and accepts a string, an array of strings, or an array of `{ role, content }` messages.
- `options.mcpServers` is optional and accepts items with `name`, `url`, optional `headers`, optional `timeout`, and optional `transportPriority`.
- `options.maxToolRounds` is optional and defaults to `6`.
- `options.includeDiagnostics` is optional and returns execution details when set to `true`.
- `options.provider.timeout` controls the provider client's HTTP timeout, while `options.provider.responseTimeout|responseTimeoutMs|runTimeout` can be used as a hard deadline for waiting on the AI response.
- When `includeDiagnostics` is `false`, the helper returns only the final assistant text. When it is `true`, it returns an object with `text`, `provider`, `model`, `messages`, `tools`, `toolExecutions`, and `mcpServers`.

Prompt normalization guidance:
- For new endpoints, prefer a single canonical input field named `prompts`.
- For compatibility-oriented endpoints, a practical precedence is `body.prompts ?? body.prompt ?? body.messages` for POST and `query.prompts ?? query.prompt ?? query.messages` for GET.
- Prefer structured chat messages like `{ role, content }` when system instructions or multi-turn context matter.

Recommended MCP workflow for agents:
- When the result looks inconsistent, enable `includeDiagnostics` and inspect `result.messages`, `result.tools`, and `result.toolExecutions` before assuming hidden state or prompt reuse.

Recommended `request.body` convention for AI endpoints:

```json
{
  "provider": {
    "modelProvider": "ollama",
    "model": "qwen2.5-coder:1.5b",
    "baseUrl": "http://localhost:11434",
    "temperature": 0.1,
    "timeout": 1800000,
    "responseTimeout": 120000
  },
  "mcpServers": [
    {
      "name": "openfusion_system_remote_prd",
      "url": "https://example.com/api/system/mcp/server/prd"
    }
  ],
  "prompts": [
    {
      "role": "user",
      "content": "Explica que aplicaciones hay disponibles."
    }
  ],
  "includeDiagnostics": false,
  "maxToolRounds": 6
}
```

Reusable JS endpoint snippet:

```javascript
const body = request.body || {};

const provider = {
  modelProvider: body.provider?.modelProvider ?? "ollama",
  model: body.provider?.model ?? "qwen2.5-coder:1.5b",
  baseUrl: body.provider?.baseUrl ?? "http://localhost:11434",
  temperature: body.provider?.temperature ?? 0.1,
  timeout: body.provider?.timeout ?? 1800000,
  responseTimeout: body.provider?.responseTimeout ?? body.provider?.responseTimeoutMs ?? body.provider?.runTimeout ?? 120000,
  apiKey: body.provider?.apiKey,
};

  provider,
  mcpServers: Array.isArray(body.mcpServers) ? body.mcpServers : [],
  prompts: body.prompts ?? body.prompt ?? body.messages,
  includeDiagnostics: body.includeDiagnostics ?? false,
  maxToolRounds: body.maxToolRounds ?? 6,
});

$_RETURN_DATA_ = result;
```

Reusable JS endpoint snippet using App Vars for AI and MCP configuration:

```javascript
const body = request.body || {};
const prompts = body.prompts ?? body.prompt ?? body.messages;

if (!prompts) {
  // `data.log` stays in the log only; `data.public` is all the caller ever sees.
  $_EXCEPTION_({
    message: "The request body must include prompts, prompt, or messages.",
    statusCode: 400,
    data: { log: { body }, public: { missing: "prompts | prompt | messages" } },
  });
}

const provider = $_APP_VARS_["$_VAR_AI_DEFAULTS"];
const mcpServers = $_APP_VARS_["$_VAR_MCP_SERVERS_DEFAULT"] ?? [];

if (!provider || typeof provider !== "object") {
  // Application variables carry credentials: never put them in `public`.
  $_EXCEPTION_({
    message: "Application variable $_VAR_AI_DEFAULTS is required and must be an object.",
    statusCode: 500,
    data: { log: { appVars: $_APP_VARS_ } },
  });
}

  provider,
  mcpServers,
  prompts,
  includeDiagnostics: body.includeDiagnostics ?? true,
  maxToolRounds: body.maxToolRounds ?? 6,
});

$_RETURN_DATA_ = result;
```

Seed/runtime note:
- Updating `src/lib/db/default/*.js` only changes the default seed artifacts in the repository.
- Existing endpoint records already stored in a database will not automatically inherit those documentation or payload changes.
- If runtime behavior does not match the updated seed file, verify the persisted endpoint/App Var data before debugging the helper itself.

Discovery-only snippet for MCP servers:

```javascript
  mcpServers: request.body?.mcpServers ?? [],
});

$_RETURN_DATA_ = tools;
```

</details>

---

<details>
<summary>📦 Importing Modules</summary>

The JS Handler environment often enables access to standard internal libraries. You can use `import` statements if the environment supports ESM, or rely on globally injected dependencies if configured in the VM setup. _(Note: Check your administrator's configuration for enabled modules)._

For a complete list of pre-injected modules, libraries, and functions available in this environment, refer to [api.generated.md](api.generated.md).

Common pre-injected modules available in many deployments include:
- `nodemailer` — for sending emails
- `xlsx_style` — for generating Excel files (XLSX)
- `uFetchAutoEnv` — for calling internal API endpoints
- `request_xlsx_body_to_json` — for parsing uploaded XLSX files
- `ldap` — for connecting to LDAP v3 / Active Directory servers (bind, search, credential validation)
- `archiver` — for building ZIP / TAR.GZ archives in memory and returning them as a download

</details>

---

<details>
<summary>📤 Example Logic</summary>

**Complex Transformation**

```javascript
// Calculate total value from a list of items in the request
const items = request.body.items || [];
let total = 0;

for (const item of items) {
  total += (item.price * item.quantity);
}

// Add a custom header
let headers = new Map();
headers.set('X-Calculated-Total', total.toString());

$_CUSTOM_HEADERS_ = headers;
$_RETURN_DATA_ = {
  count: items.length,
  totalValue: total,
  currency: "USD"
};
```

**XLSX File Upload — parse a multipart/form-data spreadsheet upload**

```javascript
// request.body contains multipart form fields (strings/values)
// request_xlsx_body_to_json parses the attached XLSX file
const sheets = await request_xlsx_body_to_json(request);

if (Array.isArray(sheets) && sheets.length > 0) {
  const rows = sheets[0]?.sheets[0]?.data;

  // Multipart fields are accessed via request.body
  const groupIdType = request.body?.groupIdType?.value;
  const groupId = request.body?.groupId?.value;

  // Process rows and call downstream endpoint
  const uF = uFetchAutoEnv.auto("/api/myapp/data/import/auto", true);
  const resp = await uF.post({
    data: { groupIdType, groupId, rows }
  });
  $_RETURN_DATA_ = await resp.json();
} else {
  $_RETURN_DATA_ = { error: "No rows were found in the uploaded workbook." };
}
```

**XLSX File Download — return a binary spreadsheet**

```javascript
// Generate an XLSX buffer and send it as a download
const rows = [{ column_1: "value_1", column_2: 100 }];
const worksheet = xlsx_style.utils.json_to_sheet(rows);
const workbook  = xlsx_style.utils.book_new();
xlsx_style.utils.book_append_sheet(workbook, worksheet, "Data");

const buffer = xlsx_style.write(workbook, { type: "buffer", bookType: "xlsx" });

$_CUSTOM_HEADERS_ = new Map([
  ["Content-Type",        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  ["Content-Disposition", 'attachment; filename="report.xlsx"'],
]);
$_RETURN_DATA_ = buffer;
```

**Sending an Email via Application Variable**

The App Var `$_VAR_EMAIL_TRANSPORT` holds the `nodemailer` transporter config. Access it directly in JS code:

```javascript
const transporter = nodemailer.createTransport($_VAR_EMAIL_TRANSPORT);
const info = await transporter.sendMail({
  from:    request.body.from,
  to:      request.body.to,
  subject: request.body.subject,
  html:    request.body.html,
});
$_RETURN_DATA_ = { messageId: info.messageId, accepted: info.accepted };
```

**LDAP / Active Directory — query users and validate credentials**

The `ldap` variable exposes the Promise-based `ldapts` client. Read the directory host, bind credentials and base DN from Application Variables and always `unbind()` in a `finally` block:

```javascript
const client = new ldap.Client({
  url: $_APP_VARS_['$_VAR_LDAP_URL'], // e.g. 'ldaps://dc.example.com:636'
});

try {
  await client.bind(
    $_APP_VARS_['$_VAR_LDAP_BIND_DN'],
    $_APP_VARS_['$_VAR_LDAP_BIND_PASSWORD'],
  );

  const { searchEntries } = await client.search(
    $_APP_VARS_['$_VAR_LDAP_BASE_DN'],
    {
      scope: 'sub',
      filter: '(objectClass=person)',
      attributes: ['cn', 'mail', 'distinguishedName'],
      sizeLimit: 50,
    },
  );
  $_RETURN_DATA_ = searchEntries;
} finally {
  await client.unbind();
}
```

For an authentication check, find the user DN first and then `bind()` with that DN and the password typed by the caller. Escape any user-supplied value used inside a filter with `ldap.Filter.escape(value)` or the tagged template ``ldap.escapeFilter`(uid=${value})`` (a plain call to `escapeFilter(x)` does NOT escape).

**ZIP creation — build an archive in memory and return it as a download**

The `archiver` variable exposes the ESM namespace of the [`archiver`](https://www.archiverjs.com/docs/) package (`ZipArchive`, `TarArchive`, `JsonArchive`). An archive is a **stream**: capture the `data` events, register the `error` handler before appending, and await `finalize()`:

```javascript
const archive = new archiver.ZipArchive({ zlib: { level: 6 } });

const chunks = [];
archive.on('data', (chunk) => chunks.push(Buffer.from(chunk)));

const finished = new Promise((resolve, reject) => {
  archive.on('end', resolve);
  archive.on('error', reject);
});

archive.append(Buffer.from('hello world'), { name: 'hello.txt' });
archive.append(JSON.stringify({ created: true, rows: 2 }), { name: 'data.json' });

await archive.finalize();
await finished;

$_CUSTOM_HEADERS_.set('Content-Type', 'application/zip');
$_CUSTOM_HEADERS_.set(
  'Content-Disposition',
  'attachment; filename="files.zip"',
);

$_RETURN_DATA_ = Buffer.concat(chunks);
```

For a `.tar.gz`, swap the instance for `new archiver.TarArchive({ gzip: true })` and set `Content-Type: application/gzip`. Keep the payload small: the whole archive lives in RAM, and compression competes for the endpoint `timeout`.

**Orchestration — call multiple internal endpoints and merge results**

```javascript
const urlAccountSummary = "/api/myapp/db/account_summary/auto";
const urlTeamMembers = "/api/myapp/db/team_members/auto";

const uF1 = uFetchAutoEnv.auto(urlAccountSummary, true);
const uF2 = uFetchAutoEnv.auto(urlTeamMembers, true);

const [resp1, resp2] = await Promise.all([
  uF1.get({ data: request.query }),
  uF2.get({ data: request.query }),
]);

const accountSummary = await resp1.json();
const teamMembers = await resp2.json();

$_RETURN_DATA_ = { accountSummary, teamMembers };
```

**Incorrect Example**

```javascript
return { ok: true };
```

```javascript
reply.send({ ok: true });
```

```javascript
response.send({ ok: true });
```

```javascript
res.send({ ok: true });
```

The code above may execute in some contexts, but it is not the supported response contract for this handler.
Always assign the payload to `$_RETURN_DATA_`.

</details>

---

<details>
<summary>📊 Capability Summary</summary>

| Feature | Supported |
|---|---:|
| Custom Logic | ✅ |
| Access Request Data | ✅ (Body, Query, Headers) |
| Custom Response Headers | ✅ |
| Async/Await | ✅ |
| Environment Variables | ✅ |
| Error Handling | ✅ (Catch & throw) |

</details>

---

<details>
<summary>⚠️ Security & Performance</summary>

-   **Sandboxing**: Code runs in a VM, but infinite loops or heavy computations can impact server performance.
-   **Timeouts**: Execution is typically bounded by a timeout (default or configured per endpoint) to prevent hanging processes.
-   **Library drift**: If your script depends on `uFetch` or `uFetchAutoEnv`, verify the current upstream API before copying older snippets from seeds or previous docs.
</details>

---

© 2025 – OpenFusionAPI · Created and maintained by **edwinspire**
