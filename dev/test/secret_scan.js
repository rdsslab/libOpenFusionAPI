/**
 * @file secret_scan.js
 * @description Detector de secretos commiteados. Pensado para correr en CI
 * (`npm run test:secrets`) y en local antes de subir nada.
 *
 * No pretende sustituir a `gitleaks`/`trufflehog` (que además revisan el
 * historial), sino cubrir los patrones concretos de este proyecto con una
 * allowlist honesta: los ficheros que contienen valores comprometidos a
 * propósito —para comprobar que no vuelvan— se listan aquí y se explican.
 *
 * Uso:
 *   node dev/test/secret_scan.js            # escanea el working tree
 *   node dev/test/secret_scan.js --staged   # escanea lo que se va a subir
 */

import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { extname } from "node:path";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/\/$/, "");

/** Patrones con nombre de familia, para que el fallo explique qué buscar. */
const PATTERNS = [
  {
    name: "telegram-bot-token",
    pattern: /\b\d{8,10}:AA[A-Za-z0-9_\-]{33,}\b/g,
    hint: "Token de bot de Telegram. Usa variables de entorno o un placeholder.",
  },
  {
    name: "jwt",
    pattern: /\beyJ[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\b/g,
    hint: "JWT completo. Sustituye por FAKE_JWT (dev/test/known_leaked_secrets.js).",
  },
  {
    name: "private-key-block",
    pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g,
    hint: "Clave privada embebida.",
  },
  {
    name: "known-leaked-password",
    pattern: /sup3r@0penfusion!|cl13nt@0penfusion!|adm1n@0penfusion!|d3m0@0penfusion!|of@pims!2026#db/gi,
    hint: "Contraseña retirada en la auditoría de seguridad.",
  },
];

/**
 * Ficheros donde estos valores aparecen de forma legítima.
 *
 *  - `known_leaked_secrets.js`: los contiene a propósito (lista de denegación).
 *  - los tests que la usan: comprueban que no vuelvan.
 *  - `.env*` y docs: plantillas y ejemplos.
 *  - `test_usage.js`: es un ejemplo para desarrolladores y necesita un token con
 *    **forma válida** de Telegram para ejercitar la validación de formato. El valor
 *    (`FAKE_TELEGRAM_TOKEN`) es explícitamente falso y no autentica contra nadie.
 */
const ALLOWLIST = [
  "dev/test/known_leaked_secrets.js",
  "dev/test/demo_seed_secrets_test.js",
  "dev/test/seed_password_test.js",
  "dev/test/secret_scan.js",
  "dev/test/README.md",
  "CHANGELOG.md",
  "env.example",
  "src/lib/server/bot-manager/test_usage.js",
].map((rel) => `${ROOT}/${rel}`);

/** Extensiones que se miran. Binarios y empaquetados quedan fuera. */
const SCAN_EXTENSIONS = new Set([
  ".js", ".mjs", ".cjs", ".ts", ".json", ".md", ".yml", ".yaml", ".env",
  ".example", ".sh", ".txt",
]);

function listFiles() {
  const staged = process.argv.includes("--staged");
  const cmd = staged ? "diff" : "ls-files";
  const args = staged
    ? ["--name-only", "--cached", "--diff-filter=ACMR", "-z"]
    : ["-z"];
  const out = execFileSync("git", [cmd, ...args], {
    cwd: ROOT,
    maxBuffer: 64 * 1024 * 1024,
  });
  return out
    .toString("utf8")
    .split("\0")
    .filter(Boolean);
}

function shouldScan(rel) {
  if (ALLOWLIST.includes(`${ROOT}/${rel}`)) return false;
  if (rel.startsWith("node_modules/") || rel.startsWith("graphify-out/")) return false;
  if (rel === ".env" || rel.endsWith("/.env")) return false;
  return SCAN_EXTENSIONS.has(extname(rel));
}

function scan(rel) {
  const path = `${ROOT}/${rel}`;
  if (!existsSync(path)) return [];
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch (e) {
    return [];
  }
  const findings = [];
  for (const { name, pattern, hint } of PATTERNS) {
    pattern.lastIndex = 0;
    const matches = text.match(pattern);
    if (matches) {
      findings.push({
        kind: name,
        count: matches.length,
        hint,
        sample: matches[0].slice(0, 12) + "…",
      });
    }
  }
  return findings;
}

function main() {
  const files = listFiles();
  const findings = [];
  for (const rel of files) {
    if (!shouldScan(rel)) continue;
    findings.push(...scan(rel).map((f) => ({ file: rel, ...f })));
  }

  if (findings.length === 0) {
    console.log(`secret_scan: OK (${files.length} ficheros revisados, 0 hallazgos)`);
    return;
  }

  console.error(`secret_scan: ${findings.length} hallazgo(s)\n`);
  for (const f of findings) {
    console.error(
      `  ${f.file} (${f.kind}, x${f.count}) ej: ${f.sample}\n     → ${f.hint}`,
    );
  }
  process.exitCode = 1;
}

main();