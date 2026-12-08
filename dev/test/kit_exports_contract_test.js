// Contrato estático entre la plataforma y @rdsslab/agentkit 0.10.0.
// Falla en link-time si el kit deja de exportar la API canónica o si alguien
// reintroduce los alias eliminados. No necesita base de datos ni red.
import assert from "node:assert/strict";
import * as ia from "../../src/lib/server/ia.js";
import * as agentKit from "../../src/lib/server/agentKit/index.js";
import { listFunctionsVars } from "../../src/lib/server/functionVars.js";
import { ALL_RULES } from "../../src/lib/validation/rules/index.js";

assert.equal(typeof ia.askIAWithProviderMCP, "function", "ia.js must export the canonical helper");
assert.equal("askAIWithTools" in ia, false, "legacy askAIWithTools must stay removed");
assert.equal("askIAWithMCP" in ia, false, "legacy askIAWithMCP must stay removed");
assert.equal("askAgentText" in agentKit, false, "legacy askAgentText must stay removed");

for (const name of [
  "enhancedAskAgent",
  "resolveRuntimeProfile",
  "resolveRuntimeDefaults",
  "detectHiddenReasoning",
  "probeRuntimeProfile",
  "profileModel",
  "parseRuntimeProfile",
  "resolveRuntimeGuidance",
  "getDecompositionPrompt",
  "addSystemInstruction",
  "validateSelfContainedWeb",
  "resolveWebStrategy",
  "continueWebAnswer",
  "shouldContinueWeb",
]) {
  assert.equal(typeof agentKit[name], "function", `agentkit 0.10.0 must expose ${name}`);
}

const listed = listFunctionsVars({ headers: {} }, { openfusionapi: {} }, "dev");
for (const name of ["askIAWithProviderMCP", "enhancedAskAgent", "resolveRuntimeProfile", "profileModel"]) {
  assert.equal(typeof listed[name].fn, "function", `${name} must be exposed to JS handlers`);
}
assert.equal("askAIWithTools" in listed, false, "legacy helper must not be exposed to handlers");
assert.equal("askIAWithMCP" in listed, false, "legacy helper must not be exposed to handlers");

assert.equal(
  ALL_RULES.some((rule) => rule.id === "ask-ia-with-mcp-legacy-wrapper"),
  false,
  "the validation rule for the removed legacy helper must be gone"
);

console.log("kit exports contract ok");
