/**
 * Provider layer re-export for @rdsslab/agentkit 0.10.0+.
 *
 * agentkit 0.10.0 is a minimalist agent harness core with a different surface
 * than 0.5.x. It exports createAgent, AgentSession, providers
 * (createOllamaProvider, createOpenAICompatibleProvider), tools
 * (defineTool, createToolRegistry), artifacts, contracts, errors, events,
 * limits, compaction, token estimation, etc.
 *
 * It does NOT export askIAWithProviderMCP, createAIProviderMCPClient,
 * listMcpTools or __internalIAForTests. Those higher-level AI+MCP helpers
 * existed in 0.5.x (in src/ia.js) and are not part of the 0.10.0 core.
 *
 * This file re-exports the public surface of @rdsslab/agentkit so the platform
 * keeps its internal import path (./ia.js). Legacy helper names are kept as
 * functions that throw a descriptive error when called.
 */

export * from "@rdsslab/agentkit";

function _legacyNotImplemented(name) {
  return (..._args) => {
    throw new Error(
      `${name} is not available in @rdsslab/agentkit 0.10.0. ` +
      "Use the core API: createAgent, AgentSession, " +
      "createOllamaProvider, createOpenAICompatibleProvider, " +
      "defineTool, createToolRegistry."
    );
  };
}

export const askIAWithProviderMCP = _legacyNotImplemented("askIAWithProviderMCP");
export const createAIProviderMCPClient = _legacyNotImplemented("createAIProviderMCPClient");
export const listMcpTools = _legacyNotImplemented("listMcpTools");
export const __internalIAForTests = {};
