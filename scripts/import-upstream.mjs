#!/usr/bin/env node
// Copy upstream files into this repository at the paths upstream/port-map.json gives them.
//
//   node scripts/import-upstream.mjs <checkout of github.com/cursor/plugins>            refresh the byte-for-byte copies
//   node scripts/import-upstream.mjs <checkout of github.com/cursor/plugins> --ported   also create ported files that
//                                                                                       do not exist yet, as pristine
//                                                                                       upstream text ready to port
//
// The checkout must be at the commit upstream/manifest.tsv records. A ported file that exists is never overwritten.

import { createHash } from "node:crypto";
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MAP = JSON.parse(readFileSync(join(ROOT, "upstream", "port-map.json"), "utf8"));
const [checkout, flag] = process.argv.slice(2);
if (!checkout || !existsSync(join(checkout, "pstack"))) {
  console.error("usage: node scripts/import-upstream.mjs <checkout of github.com/cursor/plugins> [--ported]");
  process.exit(2);
}

const under = (path, prefix) => (prefix.endsWith("/") ? path.startsWith(prefix) : path === prefix);
const counts = { verbatim: 0, ported: 0, kept: 0, dropped: 0 };
for (const line of readFileSync(join(ROOT, "upstream", "manifest.tsv"), "utf8").split("\n").filter(Boolean)) {
  const [sha, mode, path] = line.split("\t");
  const rule = MAP.rules.find((candidate) => under(path, candidate.from));
  if (!rule) {
    console.error(`FAIL ${path} has no rule in upstream/port-map.json`);
    process.exit(1);
  }
  if (rule.how === "dropped") {
    counts.dropped++;
    continue;
  }
  const source = join(checkout, path);
  if (createHash("sha256").update(readFileSync(source)).digest("hex") !== sha) {
    console.error(`FAIL ${path} in the checkout is not the file upstream/manifest.tsv records. Check out ${MAP.upstream.commit}.`);
    process.exit(1);
  }
  const to = rule.from.endsWith("/") ? rule.to + path.slice(rule.from.length) : rule.to;
  const target = join(ROOT, to);
  if (rule.how === "ported" && (flag !== "--ported" || existsSync(target))) {
    counts.kept++;
    continue;
  }
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
  chmodSync(target, mode === "x" ? 0o755 : 0o644);
  counts[rule.how]++;
}
console.log(`${counts.verbatim} copied byte-for-byte, ${counts.ported} ported files created, ${counts.kept} ported files left alone, ${counts.dropped} dropped`);
