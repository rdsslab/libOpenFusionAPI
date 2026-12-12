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

- **Verified version in this repository:** `1.5.0`.
- `agentKit` is the namespace import of the package core (`import * as agentKit from "@rdsslab/agentkit"`). Only core exports appear there: `createAgent`, `AgentSession`, providers, contracts and runtime utilities.
- **Off-core helpers are separate sandbox variables**, because they live under `tools/` and are not re-exported by the package index:

| Sandbox variable | Package path | Purpose |
|---|---|---|
| `createBatteriesAgent` | `tools/batteries.js` | Creates an agent with the standard tool set already registered. |
| `createBatteriesRuntime` | `compose/batteries-runtime.js` (since 1.3.0; before: `tools/batteries.js`) | Creates a runtime (multi-scope `send()`) with the standard tool set registered. |
| `createBatteriesRuntimeAsync` | `compose/batteries-runtime.js` (since 1.5.0) | Same as above, refreshing the real provider capabilities first: complete `limits: "auto"`. |
| `autoLimitsFromProvider` | `compose/batteries-runtime.js` (since 1.5.0) | Synchronously derives limits from what the provider already knows (safe-default without prior detection). |
| `createBatteriesTools` | `tools/batteries.js` | Returns only the standard tool array for `createAgent`/`createRuntime`. |
| `createVideoFrameExtractor` | `tools/media/frames/index.js` | Extracts bounded JPEG frames from a video with FFmpeg. |
| `prepareVideoAttachments` | `tools/media/frames/index.js` | Converts extracted frames into AgentKit image attachments + context text. |
| `createMcpTools` | `tools/mcp/index.js` (since 1.4.0) | Connects to an MCP server (Streamable HTTP or stdio) and maps its tools onto the core contract. |

- Default batteries (`createBatteriesTools` / `createBatteriesAgent` / `createBatteriesRuntime`): `calculator`, `web_search`, `fetch_page`, `create_file`.
- Opt-in batteries: `runCommand`, `transcribeAudio`, `speak`. They are **not registered** unless an explicit options object is passed; `runCommand: true` throws. `speak`/`transcribeAudio` accept `{ baseUrl, ... }` or a prebuilt `speaker`/`transcriber`.
- `createBatteriesAgent({ provider, ... })` returns the `createAgent` shape (`{ createSession() }`). Remaining options (`limits`, `clarification`, `onEvent`, `permissions`, `summarizer`, `context`) are forwarded to `createAgent`.
- `createBatteriesRuntime({ provider, ... })` returns the `createRuntime` shape (`send`, `getSession`, `deleteScope`, `sweepNow`, `close`, `stats`). Scope each conversation with `scopeId` on every `send()`; remaining options (`store`, `queue`, `lifecycle`, `hooks`, `system`, ...) are forwarded to `createRuntime`.
- **1.3.0**: the injectable `web_search` `search` interface receives the tool context as a second argument (`{scopeId, sessionId, messageId, callId, signal}`), so a provider can attribute/capture searches per conversation. Providers that ignore it keep working. The dead `fetchPages` option of `createWebSearchTool` was removed (never read).
- **1.4.0**: MCP bridge (`tools/mcp/`, depends on the official `@modelcontextprotocol/sdk`). `createMcpTools({ server, url | command, args, env, cwd, headers, timeoutMs, maxTools })` returns `{ tools, warnings, serverInfo, close }`: names are sanitized and ALWAYS prefixed `{server}__{tool}` (a remote server cannot shadow a native tool or `ask_user`), `inputSchema` becomes ajv `parameters`, `annotations` map to `readOnly/destructive/openWorld` (conservative without hints), `isError` becomes a structured `{ error }` payload, and `resource` is `mcp:{server}:{tool}` for permission rules. `maxTools` (32) caps the context window. The URL/command is host-configured, same trust as the provider `baseUrl`: no SSRF guard, and the results are untrusted input.
- **1.5.0**: aligned, self-adjusting timeouts. `providerTimeoutMs` follows (and is clamped by) the turn `timeoutMs`, defaults are both 120 000 ms, and `limits: "auto"` derives them from the model profile (`agentKit.suggestLimits`, `agentKit.suggestLimitsForOllamaModel`, `agentKit.detectHostHints`). **Sandbox exposes the two helpers of `compose/batteries-runtime.js` that the namespace does not include**: `autoLimitsFromProvider(provider)` (synchronous: reads `modelInfo()`/`capabilities()` from memory; without prior detection it returns the safe-default profile, 360 s) and `createBatteriesRuntimeAsync(options)` (the complete auto: it refreshes the real Ollama capabilities first — model size and context window, best-effort, never throws — and then resolves the limits). It exists because `createBatteriesRuntime({ limits: "auto" })` resolves in its constructor and therefore cannot see the detection the core performs lazily on the first turn of a session.
- Video helpers are honest adapters, not native video analysis: strategy is `frames` (or `frames+stt` with an injected `transcriber`), sampling is uniform and bounded (`maxFrames` 6, `maxDurationSec` 60, `width` 512).
- **There is no dedicated image-generation or image-analysis helper** in the package. `createImageFromHTML` (already exposed by libOpenFusionAPI) renders HTML/URL to an image buffer.

## Agent Guidance

- Start with the local handler docs; do not invent exports. Inspect `Object.keys(agentKit)` for the core and read the generated helper pages for the off-core ones.
- Prefer `createBatteriesAgent` when the endpoint needs a ready-to-run agent with standard tools; use `createBatteriesRuntime` for multi-conversation hosts that need `scopeId` isolation; use `createBatteriesTools` when you already manage the agent/session.
- Use `createMcpTools` to give an agent the tools of an MCP server — the platform's own MCP gateway (`/api/{app}/mcp/server/{env}`) is the natural first candidate. Always `close()` the bridge.
- With local models prefer `createBatteriesRuntimeAsync({ limits: "auto" })` over invented timeouts (it refreshes the real capabilities first); explicit values always win.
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
| Timeouts of a turn | `createBatteriesRuntimeAsync({ limits: "auto" })` for full auto, `autoLimitsFromProvider` to inspect, or explicit `timeoutMs`/`providerTimeoutMs` | `createBatteriesRuntime({ limits: "auto" })` resolves synchronously: without prior detection it silently returns the safe-default profile | Believing the numbers are model-derived when they are the conservative default |
| Opt-in tools | Pass a config object (`{ allowedBinaries }`, `{ baseUrl }`, prebuilt speaker/transcriber) | `true` on those tools is invalid | `TypeError` at agent construction |
| Video helpers | `createVideoFrameExtractor` + `prepareVideoAttachments` | Old sandbox exposed `extractVideoFrames` / `describeMediaSupport` (removed) | Endpoint migrated to a helper that no longer exists |
| Images | `createImageFromHTML` for HTML→image; media frames for video | No image-analysis helper exists in the package | Assuming a nonexistent image tool |
| Generated docs | Edit `functionVars.js`, run `npm run docs:js-api` | Hand-edited `libraries/*.md` are wiped | Lost documentation on regeneration |

## Verification Metadata

- Last verified date: 2026-12-12
- Verified package version in this repository: `@rdsslab/agentkit` 1.5.0 (`0e01a40`)
- Verified against upstream: https://github.com/rdsslab/libAgentKit (`CHANGELOG.md`, `tools/batteries.js`, `tools/media/frames/README.md`)
- Verified by: libOpenFusionAPI maintenance workflow

## Change Response Playbook

When AgentKit changes:

1. Re-check `Object.keys(agentKit)` and the `tools/` tree in the installed version.
2. Update `src/lib/server/functionVars.js` (metadata + `fn`) and regenerate the JS library docs.
3. Refresh this contract snapshot and `src/docs/handlers/JS/AI_SKILL.md`.
4. Run `node dev/test/agentkit_batteries_functionvars_test.js`.
5. Add a CHANGELOG entry under `Unreleased`.
