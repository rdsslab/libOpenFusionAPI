# JS Handler Libraries Index

Below is the index of available libraries and functions inside the JS handler VM sandbox.

| Library / Variable | Signature | Description | Recommended Use Case |
|---|---|---|---|
| [\$_CUSTOM_HEADERS_](./$_CUSTOM_HEADERS_.md) | `$_CUSTOM_HEADERS_` | Map of custom response headers to send together with $_RETURN_DATA_. | Set headers here before assigning binary or special response payloads to $_RETURN_DATA_. |
| [\$_ENV_](./$_ENV_.md) | `$_ENV_` | Current runtime environment (dev, qa, prd). | This variable is injected automatically based on the server environment and can be used for environment-specific logic in handlers. |
| [\$_EXCEPTION_](./$_EXCEPTION_.md) | `$_EXCEPTION_(options)` | Interrupts the program flow and throws an exception with a specific message and status code. | If the caller can fix the error (invalid field, business rule), say so in `message` and put the offending values in `data.public`. |
| [\$_RETURN_DATA_](./$_RETURN_DATA_.md) | `$_RETURN_DATA_` | Primary output slot for JS handlers. | Prefer assigning to $_RETURN_DATA_ over calling reply.send() directly unless you need low-level Fastify control. |
| [\$_RETURN_STATUS_](./$_RETURN_STATUS_.md) | `$_RETURN_STATUS_` | Optional success status for JS and MONGODB handlers. | Use it whenever 200 would be a lie about what happened: 201 when something was created, 200 when it was a duplicate, 202 when work was only enqueued, 204 on delete. |
| [AbortController](./AbortController.md) | `AbortController()` | A controller object that allows you to abort one or more Web APIs (like fetch requests). | - |
| [Array](./Array.md) | `Array()` | Global Array constructor. | - |
| [ArrayBuffer](./ArrayBuffer.md) | `ArrayBuffer()` | Global ArrayBuffer constructor. | - |
| [Blob](./Blob.md) | `Blob()` | Global Blob constructor. | - |
| [Boolean](./Boolean.md) | `Boolean()` | Global Boolean constructor. | - |
| [Buffer](./Buffer.md) | `Buffer()` | Global Buffer constructor (Node. | - |
| [Date](./Date.md) | `Date()` | Constructor for creating and managing dates. | - |
| [FormData](./FormData.md) | `FormData()` | Global FormData constructor. | - |
| [JSON](./JSON.md) | `JSON` | A built-in object that contains methods for parsing JavaScript Object Notation (JSON) and converting values to JSON. | - |
| [Map](./Map.md) | `Map()` | Standard JavaScript Map constructor for key-value collections. | - |
| [Math](./Math.md) | `Math` | A built-in object that has properties and methods for mathematical constants and functions. | - |
| [Number](./Number.md) | `Number()` | Global Number constructor. | - |
| [Object](./Object.md) | `Object()` | Global Object constructor. | - |
| [OpenAI](./OpenAI.md) | `OpenAI` | Official OpenAI SDK for calling language, reasoning, and multimodal models from JS handlers. | Use this when the endpoint must call an external OpenAI model directly instead of delegating to another internal endpoint. |
| [Promise](./Promise.md) | `Promise()` | Global Promise constructor. | - |
| [PromiseSequence](./PromiseSequence.md) | `PromiseSequence` | Utility for processing async tasks sequentially or in controlled batches. | Use this when order matters or when downstream systems require throttled execution. |
| [QRCodeStyling](./QRCodeStyling.md) | `QRCodeStyling` | Library to generate styled QR codes. | Use this for generating customized and styled QR codes. |
| [RegExp](./RegExp.md) | `RegExp()` | Global RegExp constructor. | - |
| [Set](./Set.md) | `Set()` | Standard JavaScript Set constructor for collections of unique values. | - |
| [String](./String.md) | `String()` | Global String constructor. | - |
| [TextDecoder](./TextDecoder.md) | `TextDecoder()` | Standard Web API TextDecoder constructor to decode a stream of bytes into a string (available globally in Node. | - |
| [TextEncoder](./TextEncoder.md) | `TextEncoder()` | Standard Web API TextEncoder constructor to encode a string into a stream of bytes (Uint8Array) using UTF-8 (available globally in Node. | - |
| [URL](./URL.md) | `URL()` | Standard Web API URL constructor to parse, construct, and validate URLs (available globally in Node. | - |
| [URLSearchParams](./URLSearchParams.md) | `URLSearchParams()` | Standard Web API URLSearchParams constructor to work with query string parameters of a URL (available globally in Node. | - |
| [Uint8Array](./Uint8Array.md) | `Uint8Array()` | Global Uint8Array typed array constructor. | - |
| [WeakMap](./WeakMap.md) | `WeakMap()` | Standard JavaScript WeakMap constructor for collections of key-value pairs where keys must be objects. | - |
| [WeakSet](./WeakSet.md) | `WeakSet()` | Standard JavaScript WeakSet constructor for collections of unique objects. | - |
| [agentKit](./agentKit.md) | `agentKit` | Namespace of @rdsslab/agentkit, exposed as a library for JS handlers. | Inspect `Object.keys(agentKit)` to confirm the available exports for the installed version before relying on a specific API. |
| [archiver](./archiver.md) | `archiver([new archiver.ZipArchive({ comment?, store?, forceZip64?, namePrependSlash?, zlib?: { level } })], [new archiver.TarArchive({ gzip?, gzipOptions? })], [new archiver.JsonArchive({ ... })], [archive.append(source, { name, date?, mode?, prefix?, type? })], [archive.file(filepath, data) / archive.directory(dirpath, destpath, data) / archive.glob(pattern, options, data) / archive.symlink(filepath, target, mode)], [await archive.finalize()])` | Streaming interface for archive generation, exposed as the ESM namespace of the `archiver` package. | Use `archiver` when the endpoint must package several payloads into a single downloadable artifact: a ZIP of reports, a TAR.GZ of logs, and so on. |
| [atob](./atob.md) | `atob()` | Decodes a string of data which has been encoded using Base64 encoding (available globally in Node. | - |
| [autoLimitsFromProvider](./autoLimitsFromProvider.md) | `autoLimitsFromProvider(provider)` | Derives the turn timeouts (and provider-call deadline) from what the provider already knows in memory: model size, context window and host hints. | Use it to log or adapt to the limits that will be applied (`limits: autoLimitsFromProvider(provider)`), or to pass explicit values with full knowledge instead of copying numbers. |
| [batteriesSystemPrompt](./batteriesSystemPrompt.md) | `batteriesSystemPrompt([tools])` | Generates the measured system prompt for small models from the registered batteries tools (English, no phantom tools). | Use this when you build an agent/runtime manually with `createBatteriesTools()` and want the same measured default prompt. |
| [btoa](./btoa.md) | `btoa()` | Creates a Base64-encoded ASCII string from a string of binary data (available globally in Node. | - |
| [canvas](./canvas.md) | `canvas` | Node canvas library required for qr-code-styling. | - |
| [clearInterval](./clearInterval.md) | `clearInterval()` | Cancels a timed, repeating action which was previously established by a call to setInterval(). | - |
| [clearTimeout](./clearTimeout.md) | `clearTimeout()` | Cancels a timeout previously established by calling setTimeout(). | - |
| [console](./console.md) | `console` | Provides access to the browser/runtime debugging console. | - |
| [createBatteriesAgent](./createBatteriesAgent.md) | `createBatteriesAgent(provider, [calculator], [webSearch], [fetchPage], [createFile], [runCommand], [transcribeAudio], [speak], [extraTools], [tools], [agentOptions])` | Creates an AgentKit agent already configured with the standard tool set (`calculator`, `web_search`, `fetch_page`, `create_file` by default), without wiring each tool by hand. | Prefer this factory when the endpoint needs a ready-to-run agent with standard tools; use `createBatteriesTools` if you only need the tool array. |
| [createBatteriesRuntime](./createBatteriesRuntime.md) | `createBatteriesRuntime(provider, [calculator], [webSearch], [fetchPage], [createFile], [runCommand], [transcribeAudio], [speak], [extraTools], [tools], [runtimeOptions])` | Creates an AgentKit runtime already configured with the standard tool set (`calculator`, `web_search`, `fetch_page`, `create_file` by default), for multi-conversation hosts. | Use this for bot/multi-user hosts that need isolated scopes; use `createBatteriesAgent` when a single in-memory session is enough. |
| [createBatteriesRuntimeAsync](./createBatteriesRuntimeAsync.md) | `createBatteriesRuntimeAsync(options)` | Same as `createBatteriesRuntime` but with `limits: "auto"` fully applied: it first refreshes the provider's real capabilities (Ollama: model size and context window, best-effort) and then resolves the timeouts from the detected profile. | Prefer this over `createBatteriesRuntime({ limits: "auto" })` when the endpoint should run with limits derived from the model that is actually loaded. |
| [createBatteriesTools](./createBatteriesTools.md) | `createBatteriesTools([calculator], [webSearch], [fetchPage], [createFile], [runCommand], [transcribeAudio], [speak], [extraTools])` | Returns the standard AgentKit tool list according to configuration, ready for `createAgent` or `createRuntime`. | Use this when you already manage the agent/session yourself and only need the standard tool array. |
| [createImageFromHTML](./createImageFromHTML.md) | `createImageFromHTML([html], [url], [type], [quality], [fullPage])` | Renders HTML content or a URL into an image buffer. | Use this when the endpoint must return a screenshot-like image artifact generated on demand. |
| [createMcpTools](./createMcpTools.md) | `createMcpTools([server], [url], [headers], [command], [args], [env], [cwd], [timeoutMs], [maxTools])` | Connects to an MCP (Model Context Protocol) server and returns its tools already mapped to the AgentKit core contract, ready to spread into `createAgent({ tools: [. | Use it to give an agent the endpoints of this very platform as tools (`/api/{app}/mcp/server/{env}`) or to consume external MCP servers; prefer the HTTP transport for remote servers and stdio only for servers you installed yourself. |
| [createPDFFromHTML](./createPDFFromHTML.md) | `createPDFFromHTML([html], [url], [format], [landscape], [margin], [printBackground])` | Generates a PDF document from an HTML string or a URL. | Use this for report exports, tickets, or printable documents assembled inside the handler. |
| [createVideoFrameExtractor](./createVideoFrameExtractor.md) | `createVideoFrameExtractor([implementation], [transcriber], [maxFrames], [maxDurationSec], [width])` | Extracts a bounded sequence of JPEG frames from a video with FFmpeg, for models that accept images but not native video input. | Use this when a vision-capable model must inspect a video: extract frames, then call `prepareVideoAttachments` and send the returned image attachments with its `contextText`. |
| [crypto](./crypto.md) | `crypto` | Node. | - |
| [decodeURI](./decodeURI.md) | `decodeURI()` | Decodes a Uniform Resource Identifier (URI) previously created by encodeURI. | - |
| [decodeURIComponent](./decodeURIComponent.md) | `decodeURIComponent()` | Decodes a Uniform Resource Identifier (URI) component previously created by encodeURIComponent. | - |
| [dnsPromises](./dnsPromises.md) | `dnsPromises` | The DNS module enables name resolution functions. | - |
| [encodeURI](./encodeURI.md) | `encodeURI()` | Encodes a complete Uniform Resource Identifier (URI). | - |
| [encodeURIComponent](./encodeURIComponent.md) | `encodeURIComponent()` | Encodes a Uniform Resource Identifier (URI) component by replacing certain characters with UTF-8 escape sequences. | - |
| [ffmpeg](./ffmpeg.md) | `ffmpeg(run(args, options?), args, [options.timeoutMs], [options.cwd], [options.env], [options.stdin], [options.maxStdoutBytes], [options.maxStderrBytes], [options.stdoutEncoding], [options.stderrEncoding])` | Safe wrapper to run the system `ffmpeg` binary from JS handlers. | Always pass arguments as a string array and never build a shell command string. Treat file paths/options derived from request input as untrusted: validate/allowlist them before use. |
| [ffprobe](./ffprobe.md) | `ffprobe(run(args, options?), args, [options.timeoutMs], [options.cwd], [options.env], [options.maxStdoutBytes], [options.maxStderrBytes], [options.stdoutEncoding], [options.stderrEncoding])` | Safe wrapper to run the system `ffprobe` binary from JS handlers. | For metadata extraction prefer JSON output (`-of json`) and parse `result.stdout` after checking `result.ok`. |
| [forge](./forge.md) | `forge` | A native implementation of TLS (and various other cryptographic tools) in JavaScript. | - |
| [json_to_xlsx_buffer](./json_to_xlsx_buffer.md) | `json_to_xlsx_buffer([data])` | Builds an XLSX workbook in memory and returns the binary buffer plus download metadata. | If the endpoint should download a file, set $_CUSTOM_HEADERS_ from the returned metadata and assign only result.buffer to $_RETURN_DATA_. |
| [jwt](./jwt.md) | `jwt` | An implementation of JSON Web Tokens. | - |
| [ldap](./ldap.md) | `ldap([new Client({ url, tlsOptions? })], [client.bind(userDN, password, controls?)], [client.search(baseDN, { scope?, filter?, attributes?, sizeLimit?, timeLimit?, paged? })], [client.add(dn, attributes) / client.modify(dn, changes) / client.del(dn)], [client.unbind()], [ldap.Filter.escape(value)], [ldap.escapeFilter`(attr=${value})` (tagged template)])` | Modern Promise-based LDAP client for connecting to LDAP v3 and Active Directory servers directly from JS handlers. | Use `ldap` (alias `ldapts`) when the endpoint must query LDAP/Active Directory or validate user credentials against the directory. |
| [ldapts](./ldapts.md) | `ldapts` | Alias of `ldap` for the `ldapts` npm package. | Use `ldapts` only in code already written against the package name; prefer `ldap` for new code. |
| [luxon](./luxon.md) | `luxon` | Friendly wrapper for JavaScript dates and times. | - |
| [mongoose](./mongoose.md) | `mongoose` | MongoDB ODM for defining schemas, models, and queries with validation support. | Prefer MONGODB handlers for direct data access endpoints; use mongoose in JS handlers when you need schema logic, orchestration, or mixed business rules. |
| [nodemailer](./nodemailer.md) | `nodemailer` | Nodemailer makes sending email from a Node. | The runtime wrapper strips mailOptions.envelope.size before sendMail() so untrusted request bodies cannot inject that SMTP parameter. |
| [ofapi](./ofapi.md) | `ofapi` | OpenFusionAPI runtime helpers exposed to JS handlers. | Use ofapi.throw when you need a structured HTTP error from JS handler code. |
| [parseFloat](./parseFloat.md) | `parseFloat()` | Parses a string argument and returns a floating point number. | - |
| [parseInt](./parseInt.md) | `parseInt()` | Parses a string argument and returns an integer of the specified radix. | - |
| [pdfjs](./pdfjs.md) | `pdfjs` | PDF parsing library for reading text, metadata, and page structure from PDF documents. | Use this when the endpoint must inspect uploaded or downloaded PDFs; do not use it for PDF generation workflows. |
| [prepareVideoAttachments](./prepareVideoAttachments.md) | `prepareVideoAttachments(extracted, [label])` | Turns a video frame extraction result into image attachments and context text that an AgentKit session can send to a vision-capable model. | Use it immediately after `createVideoFrameExtractor`; do not hand-build frame attachments when this helper is available. |
| [reply](./reply.md) | `reply` | Fastify Reply object for low-level response control. | Use reply directly only when $_RETURN_DATA_ and $_CUSTOM_HEADERS_ are not enough for the desired response behavior. |
| [request](./request.md) | `request` | Fastify Request object with body, query, headers, params, and request metadata. | For GET endpoints, use request.query. For JSON POST endpoints, use request.body. |
| [request_xlsx_body_to_json](./request_xlsx_body_to_json.md) | `request_xlsx_body_to_json(request)` | Reads uploaded XLSX files from a multipart/form-data request and converts their sheets into JSON rows. | Use this helper only when the endpoint receives an uploaded spreadsheet; do not use it for plain JSON requests. |
| [sequelize](./sequelize.md) | `sequelize` | Sequelize is a modern TypeScript and Node. | Choose sequelize here only when you need transactions, model logic, or multi-step orchestration in JS instead of a single SQL statement. |
| [sequentialPromises](./sequentialPromises.md) | `sequentialPromises` | Legacy alias of PromiseSequence kept for backward compatibility. | Deprecated alias. Prefer PromiseSequence in new endpoint code. |
| [setInterval](./setInterval.md) | `setInterval()` | Schedules execution of a repeating callback after every delay milliseconds. | - |
| [setTimeout](./setTimeout.md) | `setTimeout()` | Schedules execution of a one-time callback after delay milliseconds. | - |
| [sftpClient](./sftpClient.md) | `sftpClient` | SFTP client based on ssh2-sftp-client for secure file transfers (list/put/get/mkdir/mkdelf) over SSH. | Use sftpClient when an endpoint must move/list/delete files on an SFTP server as part of its business logic. |
| [uFetch](./uFetch.md) | `uFetch([constructor(url?, redirect_in_unauthorized?, timeoutOptions?)], [request(url, method, data, headers, options, body, timeout)], [get|post|put|patch|delete({ url, data, body, headers, options, timeout })], [batch({ url, method, items, headers, options, config })], [batch_old(url, method, items, headers, options, config)])` | Universal HTTP client for Node. | For internal OpenFusionAPI endpoints in the same instance, prefer uFetchAutoEnv instead of hardcoding dev/qa/prd URLs. |
| [uFetchAutoEnv](./uFetchAutoEnv.md) | `uFetchAutoEnv([create(url, shouldApplyAuto = true)], [auto(url)])` | OpenFusionAPI helper that wraps uFetch for same-instance calls. | Prefer relative internal URLs such as /api/myapp/resource/auto instead of hardcoded localhost URLs. |
| [uuid](./uuid.md) | `uuid` | UUID package to generate RFC4122 UUIDs. | - |
| [xlsx](./xlsx.md) | `xlsx` | SheetJS Community Edition offers battle-tested open-source solutions for extracting useful data from almost any complex spreadsheet and generating new spreadsheets that will work with legacy and modern software alike. | Use xlsx when you need direct workbook/worksheet operations. Use json_to_xlsx_buffer when you only need a quick downloadable XLSX file. |
| [xlsx_style](./xlsx_style.md) | `xlsx_style` | Styled XLSX builder based on SheetJS, useful when the exported workbook needs fonts, fills, borders, or alignment. | Prefer xlsx_style over xlsx when presentation matters in the generated spreadsheet. |
| [xml2js](./xml2js.md) | `xml2js` | Simple XML to JavaScript object converter. | - |
| [xmlCrypto](./xmlCrypto.md) | `xmlCrypto` | It is a Node. | - |
| [xmlFormatter](./xmlFormatter.md) | `xmlFormatter` | Formats XML into a readable, pretty-printed string. | Useful for debugging SOAP/XML payloads before returning them or saving them to logs. |
| [xmldom](./xmldom.md) | `xmldom` | A JavaScript implementation of W3C DOM for Node. | - |
| [z](./z.md) | `z` | Zod schema builder and validator, exposed in the JS handler as the variable z. | The runtime key is z, even though the imported module is named Zod in this source file. |

> Auto-generated from `src/lib/server/generateDocs.js`.
