/**
 * @file parse_boolean_flag_test.js
 * @description Regresion de `lightweight=false` en `/bots/logs`.
 *
 * Por query string el flag llega como `"false"` (string truthy). La version
 * anterior comparaba `lightweight !== false`, que con `"false"` da `true` y
 * dejaba el modo completo inalcanzable: `message`, `metadata` y
 * `provider_response` nunca se proyectaban, aunque el agente los pidiera.
 *
 * El test cubre la normalizacion pura y, ademas, que los dos endpoints que
 * aceptan el flag (`/logs` y `/bots/logs`) la usen en vez de comparar contra
 * el booleano sin normalizar. Necesita servidor ni base de datos.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseBooleanFlag } from "../../src/lib/server/parseBooleanFlag.js";

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`  ✗ ${name}`);
    console.error(`    ${error.message}`);
  }
}

const BOTS_SOURCE = readFileSync(
  new URL(
    "../../src/lib/server/functions/system/prd/bots/index.js",
    import.meta.url,
  ),
  "utf8",
);
const LOGS_SOURCE = readFileSync(
  new URL(
    "../../src/lib/server/functions/system/prd/logs/index.js",
    import.meta.url,
  ),
  "utf8",
);

test("parseBooleanFlag acepta true y \"true\"", () => {
  assert.equal(parseBooleanFlag(true), true);
  assert.equal(parseBooleanFlag("true"), true);
});

test("parseBooleanFlag desactiva \"false\" y cualquier otro valor", () => {
  for (const raw of [false, "false", "FALSE", "", 0, 1, null, undefined, {}]) {
    assert.equal(
      parseBooleanFlag(raw),
      false,
      `parseBooleanFlag(${JSON.stringify(raw)}) deberia ser false`,
    );
  }
});

test("/bots/logs normaliza el flag en vez de comparar contra false", () => {
  assert.ok(
    BOTS_SOURCE.includes("parseBooleanFlag"),
    "/bots/logs no usa parseBooleanFlag",
  );
  assert.ok(
    !BOTS_SOURCE.includes("lightweight: lightweight !== false"),
    "/bots/logs conserva la comparacion que rompia lightweight=false",
  );
});

test("/logs normaliza el flag en vez de comparar contra false", () => {
  assert.ok(
    LOGS_SOURCE.includes("parseBooleanFlag"),
    "/logs no usa parseBooleanFlag",
  );
  assert.ok(
    !LOGS_SOURCE.includes('raw === "true" || raw === true'),
    "/logs conserva la normalizacion duplicada en vez del helper",
  );
});

console.log(
  `\nparse_boolean_flag_test: ${passed} passed, ${failed} failed${failed ? "" : " ✅"}\n`,
);
process.exit(failed ? 1 : 0);
