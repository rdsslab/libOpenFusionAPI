/**
 * @file no_eval_test.js
 * @description Impide que el runtime vuelva a ejecutar código arbitrario.
 *
 * El runtime evalúa código de endpoints y de bots con `node:vm`
 * (`src/lib/server/createFunctionVM.js`, `bot-manager/worker.js`), que es la vía
 * correcta: sin acceso a `require`, con timeout y sin `import` dinámico libre.
 * `src/lib/server/vm.js` era lo contrario —un `new Function` crudo— y estuvo
 * commiteado sin ningún llamador (issue #19). Se borró, pero nada impedía
 * añadirlo otra vez.
 *
 * Este test recorre `src/` y falla si aparece `new Function` o `eval`. No mira
 * `dev/test`: allí las pruebas compilan código a propósito, con datos locales.
 */

import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const PATTERNS = [
  { name: "new Function", regex: /\bnew\s+Function\s*\(/g },
  { name: "eval", regex: /(^|[^.\w$])eval\s*\(/g },
];

/**
 * Ficheros donde el patrón es legítimo.
 *
 * Vacío a propósito: en `src/` no debería haber ninguno. Si algún día hace falta,
 * se añade con una justificación escrita, no en silencio.
 */
const ALLOWLIST = [];

/**
 * Lista los ficheros de `src/` desde el disco, no con `git ls-files`: un fichero
 * recién creado y sin commitar entra en el patrón prohibido igual que uno
 * commiteado, y el test tiene que verlo antes del commit.
 */
function listFiles() {
  const srcDir = join(ROOT, "src");
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        walk(full);
      } else if (/\.(js|mjs|cjs)$/.test(entry)) {
        out.push(relative(ROOT, full));
      }
    }
  };
  walk(srcDir);
  return out;
}

function findings() {
  const found = [];
  for (const rel of listFiles()) {
    if (ALLOWLIST.includes(rel)) continue;
    const path = `${ROOT}/${rel}`;
    if (!existsSync(path)) continue;
    let text;
    try {
      text = readFileSync(path, "utf8");
    } catch (e) {
      continue;
    }
    for (const { name, regex } of PATTERNS) {
      regex.lastIndex = 0;
      const matches = text.match(regex);
      if (matches) {
        found.push(`${rel}: ${name} (x${matches.length})`);
      }
    }
  }
  return found;
}

const found = findings();
if (found.length > 0) {
  console.error(`no_eval_test: ${found.length} hallazgo(s)\n`);
  for (const f of found) console.error(`  ${f}`);
  console.error(
    "\n  El runtime ejecuta código de terceros con node:vm (createFunctionVM.js).\n" +
      "  new Function/eval dan acceso total al proceso: usa createFunctionVM.js.",
  );
  process.exitCode = 1;
} else {
  console.log(`no_eval_test: OK (${listFiles().length} ficheros de src/ revisados)`);
}

assert.equal(found.length, 0);