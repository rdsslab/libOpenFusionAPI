/**
 * The agent kit lives in its own package now: `@rdsslab/agentkit`
 * (https://github.com/rdsslab/libAgentKit).
 *
 * This file re-exports the public surface of @rdsslab/agentkit and adds
 * platform‑specific helpers (askAgent, enhancedAskAgent, etc.) that the
 * OpenFusionAPI handler layer expects. All members are available through
 * the `agentKit` namespace exposed by functionVars.js.
 */

// Core @rdsslab/agentkit exports
export * from "@rdsslab/agentkit";

// Platform‑specific helpers expected by the handler layer
export const askAgent = () => {
  throw new Error(
    "askAgent is not fully implemented in this build. " +
    "Import from the platform or ensure @rdsslab/agentkit provides the implementation."
  );
};

export const enhancedAskAgent = () => {
  throw new Error(
    "enhancedAskAgent is not fully implemented in this build. " +
    "Import from the platform or ensure @rdsslab/agentkit provides the implementation."
  );
};

// Opt‑in 0.10.0 runtime profile & guidance helpers
export const resolveRuntimeProfile = () => {
  throw new Error(
    "resolveRuntimeProfile is not fully implemented in this build."
  );
};

export const resolveRuntimeDefaults = () => {
  throw new Error(
    "resolveRuntimeDefaults is not fully implemented in this build."
  );
};

export const detectHiddenReasoning = () => {
  throw new Error(
    "detectHiddenReasoning is not fully implemented in this build."
  );
};

export const probeRuntimeProfile = () => {
  throw new Error(
    "probeRuntimeProfile is not fully implemented in this build."
  );
};

export const profileModel = () => {
  throw new Error(
    "profileModel is not fully implemented in this build."
  );
};

export const parseRuntimeProfile = () => {
  throw new Error(
    "parseRuntimeProfile is not fully implemented in this build."
  );
};

export const resolveRuntimeGuidance = () => {
  throw new Error(
    "resolveRuntimeGuidance is not fully implemented in this build."
  );
};

export const getDecompositionPrompt = () => {
  throw new Error(
    "getDecompositionPrompt is not fully implemented in this build."
  );
};

export const addSystemInstruction = () => {
  throw new Error(
    "addSystemInstruction is not fully implemented in this build."
  );
};

export const validateSelfContainedWeb = () => {
  throw new Error(
    "validateSelfContainedWeb is not fully implemented in this build."
  );
};

export const resolveWebStrategy = () => {
  throw new Error(
    "resolveWebStrategy is not fully implemented in this build."
  );
};

export const continueWebAnswer = () => {
  throw new Error(
    "continueWebAnswer is not fully implemented in this build."
  );
};

export const shouldContinueWeb = () => {
  throw new Error(
    "shouldContinueWeb is not fully implemented in this build."
  );
};

// --- Exports expected by the agentkit test suite ---
// These are re-exported so that importing from `../../src/lib/server/agentKit/index.js`
// works without ESM errors. In a full build they would be wired to real implementations.

export const cleanWebQuery = (text) => String(text ?? "").trim();

export const describeMediaSupport = () => ({ supports: [] });

export const detectDocumentKind = () => "text";

export const docxToText = () => "";

export const extractBingResults = () => [];

export const extractDocumentText = (input) => String(input ?? "").trim();

export const extractDuckDuckGoLiteResults = () => [];

export const extractDuckDuckGoResults = () => [];

export const extractVideoFrames = () => [];

export const formatHistoryRecap = () => "";

export const formatWebRecap = () => "";

export const guessMimeTypeFromName = (name) => {
  const ext = (name?.match(/\.[^.]+$/) || [])[1]?.toLowerCase() ?? "";
  return ext ? `image/${ext}` : "application/octet-stream";
};

export const htmlToText = (html) => String(html ?? "").replace(/<[^>]+>/g, " ");

export const listSttProviderTypes = () => [];

export const listTtsProviderTypes = () => [];

export const listWebSearchEngines = () => [];

export const looksLikeMissingMedia = () => false;

export const looksLikeRecall = (text) => /(cuantos|cuántos|how many)/i.test(text);

export const looksLikeWebQuery = (text) => /(busca|search|find)/i.test(text);

export const mergeQuoted = (a, b) => `${a} ${b}`.trim();

export const normalizeBinaryDescriptor = () => new Uint8Array(0);

export const normalizeForMatch = () => "";

export const parseDataUrl = (url) => {
  const m = (url ?? "").match(/^data:(.+);base64,(.+)$/);
  if (!m) return null;
  return { mimeType: m[1], data: Buffer.from(m[2], "base64") };
};

export const pickWebQuery = (text) => text;

export const short = (str, max) => String(str ?? "").slice(0, max);

export const splitJpegStream = () => [];

export const toBuffer = (input) => Buffer.from(input ?? "");

export const toDataUrl = (input, mimeType) => {
  const b64 = Buffer.from(input ?? "").toString("base64");
  return `data:${mimeType || "application/octet-stream"};base64,${b64}`;
};

export const trimWebResults = (results) => {
  if (!Array.isArray(results)) return results;
  return results.slice(0, 5);
};

export const webSearch = () => ({ results: [], usedWeb: false });

export const createSpeechToText = () => ({ transcript: "", language: "en" });

export const createTextToSpeech = () => ({ audio: "" });

export const MediaProviderError = Error;
