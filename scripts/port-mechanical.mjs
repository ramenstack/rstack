#!/usr/bin/env node
// Apply the renames that are always right when pstack text moves to Ramenstack on Claude Code.
// Run it on freshly imported upstream Markdown. It is idempotent, and it never touches a byte-for-byte copy.
// It does the mechanical part only: scripts/check-port.mjs lists what still needs a person.
//
//   node scripts/port-mechanical.mjs [--dry-run] [path ...]     default paths: skills agents docs/guide README.md

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MAP = JSON.parse(readFileSync(join(ROOT, "upstream", "port-map.json"), "utf8"));
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const paths = args.filter((arg) => !arg.startsWith("--"));
const verbatim = MAP.rules.filter((rule) => rule.how === "verbatim").map((rule) => rule.to);
const under = (path, prefix) => (prefix.endsWith("/") ? path.startsWith(prefix) : path === prefix);

function walk(path) {
  const full = join(ROOT, path);
  if (!existsSync(full)) return [];
  if (!statSync(full).isDirectory()) return [path];
  return readdirSync(full).flatMap((name) => (name === "node_modules" ? [] : walk(posix.join(path, name))));
}

const skills = readdirSync(join(ROOT, "skills")).sort((a, b) => b.length - a.length);
const RENAMES = [
  [/poteto-mode-tools/g, "ramen-mode-tools"],
  [/poteto-mode/g, "ramen-mode"],
  [/poteto-help/g, "ramen-help"],
  [/poteto-agent/g, "ramen-agent"],
  [/setup-pstack/g, "setup-ramenstack"],
  [/Poteto mode/g, "Ramen mode"],
  [/~\/\.cursor\/rules\/pstack-models\.mdc/g, "~/.claude/rules/ramenstack-models.md"],
  [/pstack-models\.mdc/g, "ramenstack-models.md"],
  [/generalPurpose/g, "general-purpose"],
  [/AskQuestion/g, "AskUserQuestion"],
  [/inherit-parent/g, "inherit"],
  [/subagent_type: "(ramen-agent|comment-sicko)"/g, 'subagent_type: "ramenstack:$1"'],
  [/\btodo ?list\b/g, "task list"],
  [/\bTodo ?list\b/g, "Task list"],
  // A skill named with a bare slash. In Claude Code a plugin skill is /ramenstack:<name>.
  [new RegExp(`(?<![\\w/:.-])/(${skills.join("|")})(?![\\w/-]|\\.\\w)`, "g"), "/ramenstack:$1"],
  // The product name in prose. Paths, URLs and identifiers are left for a person.
  [/(?<![\w/.:@~-])pstack(?![\w/.:-])/g, "Ramenstack"],
];

let changed = 0;
for (const path of (paths.length ? paths : ["skills", "agents", "docs/guide", "README.md"]).flatMap(walk)) {
  if (!path.endsWith(".md") || verbatim.some((prefix) => under(path, prefix))) continue;
  const before = readFileSync(join(ROOT, path), "utf8");
  const after = RENAMES.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), before);
  if (after === before) continue;
  changed++;
  if (!dryRun) writeFileSync(join(ROOT, path), after);
}
console.log(`${changed} files ${dryRun ? "would change" : "changed"}`);
