#!/usr/bin/env node
// Record the upstream files this port was made from, or report what changed upstream since.
//
//   node scripts/upstream-snapshot.mjs <checkout of github.com/cursor/plugins>          compare with upstream/manifest.tsv
//   node scripts/upstream-snapshot.mjs <checkout of github.com/cursor/plugins> --write  rewrite upstream/manifest.tsv
//
// The manifest holds one line per upstream file: sha256, "x" for an executable file or "-", and the path.
// scripts/check-port.mjs reads it to prove that every upstream file is ported, copied or deliberately dropped.

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST = join(ROOT, "upstream", "manifest.tsv");
const MAP = JSON.parse(readFileSync(join(ROOT, "upstream", "port-map.json"), "utf8"));

const [checkout, flag] = process.argv.slice(2);
if (!checkout || !existsSync(join(checkout, "pstack"))) {
  console.error("usage: node scripts/upstream-snapshot.mjs <checkout of github.com/cursor/plugins> [--write]");
  process.exit(2);
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (name === ".DS_Store" || name === "node_modules" || name === ".git") return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function snapshot() {
  const lines = [];
  for (const source of MAP.sources) {
    const path = join(checkout, source);
    if (!existsSync(path)) {
      console.error(`FAIL upstream no longer has ${source}`);
      process.exit(1);
    }
    for (const file of statSync(path).isDirectory() ? walk(path) : [path]) {
      const sha = createHash("sha256").update(readFileSync(file)).digest("hex");
      const mode = (statSync(file).mode & 0o111) !== 0 ? "x" : "-";
      lines.push(`${sha}\t${mode}\t${relative(checkout, file).split("\\").join("/")}`);
    }
  }
  return lines.sort((a, b) => a.split("\t")[2].localeCompare(b.split("\t")[2]));
}

const next = snapshot();
if (flag === "--write") {
  writeFileSync(MANIFEST, next.join("\n") + "\n");
  console.log(`wrote ${next.length} files to upstream/manifest.tsv`);
  process.exit(0);
}

const parse = (lines) => new Map(lines.filter(Boolean).map((line) => [line.split("\t")[2], line]));
const before = parse(existsSync(MANIFEST) ? readFileSync(MANIFEST, "utf8").split("\n") : []);
const after = parse(next);
const added = [...after.keys()].filter((path) => !before.has(path));
const removed = [...before.keys()].filter((path) => !after.has(path));
const changed = [...after.keys()].filter((path) => before.has(path) && before.get(path) !== after.get(path));
for (const path of added) console.log(`added    ${path}`);
for (const path of removed) console.log(`removed  ${path}`);
for (const path of changed) console.log(`changed  ${path}`);
console.log(`${added.length} added, ${removed.length} removed, ${changed.length} changed since ${MAP.upstream.commit.slice(0, 12)}`);
process.exit(added.length + removed.length + changed.length > 0 ? 1 : 0);
