// Smoke test de arranque en frío: importa el mismo grafo que carga la plataforma
// al resolver los helpers JS. Si un cambio del kit rompe un named import, este
// script falla antes de construir la imagen, con el error de ESM original.
import assert from "node:assert/strict";
import * as ia from "../../src/lib/server/ia.js";
import { listFunctionsVars } from "../../src/lib/server/functionVars.js";

assert.equal(typeof ia.askIAWithProviderMCP, "function");
const listed = listFunctionsVars({ headers: {} }, { openfusionapi: {} }, "dev");
assert.equal(typeof listed.askIAWithProviderMCP.fn, "function");
assert.equal(typeof listed.askAgent.fn, "function");
assert.equal(typeof listed.agentKit.fn.enhancedAskAgent, "function");
console.log("runtime smoke ok");
