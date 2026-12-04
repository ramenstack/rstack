#!/usr/bin/env node
// Prove that the port is complete and native to Claude Code. Exit 1 on any finding.
//
//   node scripts/check-port.mjs            run every check
//   node scripts/check-port.mjs --stats    also print how each upstream file was handled
//   node scripts/check-port.mjs --all      print every finding, not the first 200
//
// 1. Ledger      every upstream file in upstream/manifest.tsv is ported, copied byte-for-byte, or dropped
//                with a reason, as upstream/port-map.json says. A "verbatim" file must match its checksum.
// 2. Strays      every shipped file traces back to an upstream file or is listed under "added".
// 3. Vocabulary  no Cursor-only name is left in the shipped text (upstream/lint.json).
// 4. Frontmatter each skill and agent has the fields Claude Code reads, and no others.
// 5. Links       relative Markdown links and /ramenstack:<skill> references resolve.
// 6. Manifests   plugin.json and marketplace.json agree with each other.

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(ROOT, path), "utf8");
const json = (path) => JSON.parse(read(path));
const MAP = json("upstream/port-map.json");
const LINT = json("upstream/lint.json");
const PLUGIN = json(".claude-plugin/plugin.json");

const findings = [];
const fail = (check, message) => findings.push(`${check}: ${message}`);

function walk(dir) {
  const full = join(ROOT, dir);
  if (!existsSync(full)) return [];
  if (!statSync(full).isDirectory()) return [dir];
  return readdirSync(full).flatMap((name) =>
    name === ".DS_Store" || name === "node_modules" ? [] : walk(posix.join(dir, name))
  );
}

const under = (path, prefix) => (prefix.endsWith("/") ? path.startsWith(prefix) : path === prefix);
const isExecutable = (path) => (statSync(join(ROOT, path)).mode & 0o111) !== 0;
const sha256 = (path) => createHash("sha256").update(readFileSync(join(ROOT, path))).digest("hex");

// ---- 1. Ledger -------------------------------------------------------------------------------------------------

function resolve(upstreamPath) {
  for (const rule of MAP.rules) {
    if (!under(upstreamPath, rule.from)) continue;
    if (rule.how === "dropped") return { how: "dropped", why: rule.why, rule };
    const to = rule.from.endsWith("/") ? rule.to + upstreamPath.slice(rule.from.length) : rule.to;
    return { how: rule.how, to, rule };
  }
  return undefined;
}

const upstream = read("upstream/manifest.tsv")
  .split("\n")
  .filter(Boolean)
  .map((line) => {
    const [sha, mode, path] = line.split("\t");
    return { sha, executable: mode === "x", path };
  });

const targets = new Map();
const stats = { verbatim: 0, ported: 0, "ported, unchanged": 0, dropped: 0 };
for (const rule of MAP.rules) {
  if (!["verbatim", "ported", "dropped"].includes(rule.how)) fail("ledger", `rule for ${rule.from} has how ${JSON.stringify(rule.how)}`);
  if (rule.how === "dropped" && !rule.why) fail("ledger", `rule for ${rule.from} drops files without a why`);
  if (rule.how !== "dropped" && !rule.to) fail("ledger", `rule for ${rule.from} has no to`);
  if (rule.how !== "dropped" && rule.from.endsWith("/") !== rule.to?.endsWith("/")) fail("ledger", `rule for ${rule.from} maps a folder to a file or a file to a folder`);
  if (!upstream.some((file) => under(file.path, rule.from))) fail("ledger", `rule for ${rule.from} matches no upstream file`);
}
for (const file of upstream) {
  const hit = resolve(file.path);
  if (!hit) {
    fail("ledger", `${file.path} has no rule in upstream/port-map.json`);
    continue;
  }
  if (hit.how === "dropped") {
    stats.dropped++;
    continue;
  }
  if (targets.has(hit.to)) fail("ledger", `${file.path} and ${targets.get(hit.to)} both map to ${hit.to}`);
  targets.set(hit.to, file.path);
  if (!existsSync(join(ROOT, hit.to))) {
    fail("ledger", `${hit.to} is missing (from ${file.path})`);
    continue;
  }
  const same = sha256(hit.to) === file.sha;
  if (hit.how === "verbatim" && !same) fail("ledger", `${hit.to} is marked verbatim but differs from ${file.path}`);
  if (isExecutable(hit.to) !== file.executable) fail("ledger", `${hit.to} is ${file.executable ? "not " : ""}executable, unlike ${file.path}`);
  stats[hit.how === "ported" && same ? "ported, unchanged" : hit.how]++;
}

// ---- 2. Strays -------------------------------------------------------------------------------------------------

const shipped = LINT.shipped.flatMap(walk);
for (const path of shipped) {
  if (targets.has(path) || MAP.added.some((entry) => under(path, entry))) continue;
  fail("stray", `${path} comes from no upstream file and is not listed under "added" in upstream/port-map.json`);
}
for (const entry of MAP.added) {
  if (!shipped.some((path) => under(path, entry)) && !existsSync(join(ROOT, entry))) fail("stray", `"added" lists ${entry}, which does not exist`);
}

// ---- 3. Vocabulary ---------------------------------------------------------------------------------------------

const TEXT = /\.(md|json|ya?ml|ts|mjs|js|sh|tsv|txt)$/;
const scanned = LINT.scan
  .flatMap(walk)
  .filter((path) => !LINT.skip.some((prefix) => under(path, prefix)))
  .filter((path) => TEXT.test(path) || !posix.basename(path).includes("."));
for (const term of LINT.terms) {
  const re = new RegExp(term.re, term.flags ?? "");
  for (const path of scanned) {
    const allowed = (term.allow ?? []).filter((entry) => under(path, entry.file));
    if (allowed.some((entry) => !entry.line)) continue;
    read(path)
      .split("\n")
      .forEach((line, index) => {
        if (!re.test(line)) return;
        if (allowed.some((entry) => new RegExp(entry.line).test(line))) return;
        fail("vocabulary", `${path}:${index + 1} ${term.id} (${term.why}): ${line.trim().slice(0, 140)}`);
      });
  }
}

// ---- 4. Frontmatter --------------------------------------------------------------------------------------------

const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function frontmatter(path) {
  const block = read(path).match(/^---\n([\s\S]*?)\n---\n/)?.[1];
  if (block === undefined) return undefined;
  const fields = new Map();
  let key;
  for (const line of block.split("\n")) {
    const top = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (top) {
      key = top[1];
      fields.set(key, /^[>|][+-]?$/.test(top[2]) ? "" : top[2].replace(/^(["'])([\s\S]*)\1$/, "$2"));
    } else if (key && /^\s+\S/.test(line)) {
      fields.set(key, `${fields.get(key)} ${line.trim()}`.trim());
    } else if (line.trim() !== "") {
      fail("frontmatter", `${path} has a frontmatter line that is neither a field nor a continuation: ${line}`);
    }
  }
  return fields;
}

function checkFields(path, fields, allowed, name) {
  if (!fields) return fail("frontmatter", `${path} has no frontmatter`);
  for (const key of fields.keys()) if (!allowed.includes(key)) fail("frontmatter", `${path} has the field ${key}, which Claude Code does not read`);
  if (fields.get("name") !== name) fail("frontmatter", `${path} has name ${JSON.stringify(fields.get("name") ?? "")}, not ${name}`);
  if (!NAME.test(name) || name.length > 64) fail("frontmatter", `${path}: ${name} is not lowercase words joined by hyphens, 64 characters at most`);
  const description = fields.get("description") ?? "";
  if (description.length === 0) fail("frontmatter", `${path} has no description`);
  if (description.length > LINT.descriptionLimit) fail("frontmatter", `${path} has a description of ${description.length} characters, over ${LINT.descriptionLimit}`);
}

const skillsDir = join(ROOT, "skills");
const skills = existsSync(skillsDir) ? readdirSync(skillsDir).filter((name) => statSync(join(skillsDir, name)).isDirectory()) : [];
for (const skill of skills) {
  const path = `skills/${skill}/SKILL.md`;
  if (!existsSync(join(ROOT, path))) {
    fail("frontmatter", `skills/${skill} has no SKILL.md`);
    continue;
  }
  const fields = frontmatter(path);
  checkFields(path, fields, LINT.skillFields, skill);
  const explicit = fields?.get("disable-model-invocation") === "true";
  if (explicit === LINT.modelInvocable.includes(skill)) fail("frontmatter", `${path}: disable-model-invocation must be ${LINT.modelInvocable.includes(skill) ? "absent" : "true"}; upstream/lint.json lists the skills Claude may load without being asked`);
}
// A skill typed on its own has no other skill loaded, and the Skill tool refuses every Ramenstack skill but one.
// So a skill that names another skill must say where that skill's file is.
for (const skill of skills) {
  const path = `skills/${skill}/SKILL.md`;
  if (!existsSync(join(ROOT, path))) continue;
  const body = read(path).replace(/^---\n[\s\S]*?\n---\n/, "");
  const named = [
    ...body.matchAll(/\*\*([a-z0-9-]+)\*\*(?: principle)? skill/g),
    ...body.matchAll(/`\/ramenstack:([a-z0-9-]+)`/g),
    ...body.matchAll(/\*\*(principle-[a-z-]+)\*\*/g),
  ].map((match) => match[1]).filter((name) => name !== skill);
  if (named.length > 0 && !/\.\.\/(<name>|[a-z0-9-]+)\/SKILL\.md/.test(body)) {
    fail("links", `${path} names the ${named[0]} skill but never says where a sibling skill's file is (../<name>/SKILL.md)`);
  }
}

const agents = walk("agents").filter((path) => path.endsWith(".md"));
for (const path of agents) checkFields(path, frontmatter(path), LINT.agentFields, posix.basename(path, ".md"));

// ---- 5. Links --------------------------------------------------------------------------------------------------

const LINK = /\]\(([^)\s]+)\)/g;
const agentNames = agents.map((path) => posix.basename(path, ".md"));
const markdown = [...new Set([...LINT.scan, ...LINT.docs].flatMap(walk))]
  .filter((path) => path.endsWith(".md"))
  .filter((path) => !LINT.skip.some((prefix) => under(path, prefix)));
for (const path of markdown) {
  const text = read(path);
  for (const [, href] of text.matchAll(LINK)) {
    const target = href.replace(/[#?].*/, "");
    if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
    const resolved = posix.normalize(posix.join(posix.dirname(path), target));
    if (resolved.startsWith("..") || !existsSync(join(ROOT, resolved))) fail("links", `${path} links to ${href}, which does not exist`);
  }
  for (const match of text.matchAll(/(?<![\w/-])\/?ramenstack:([a-z0-9-]+)/g)) {
    const name = match[1];
    // `ramenstack:principle-<name>` is a pattern, not a name.
    if (text[match.index + match[0].length] === "<") continue;
    if (!skills.includes(name) && !agentNames.includes(name)) fail("links", `${path} names ramenstack:${name}, which is neither a skill nor an agent`);
  }
  const bare = new RegExp(`(?<![\\w/:.-])/(${skills.join("|")})(?![\\w/-]|\\.\\w)`, "g");
  const shortForms = LINT.bareSlash.filter((entry) => under(path, entry.file));
  text.split("\n").forEach((line, index) => {
    if (shortForms.some((entry) => new RegExp(entry.line).test(line))) return;
    for (const [, name] of line.matchAll(bare)) fail("links", `${path}:${index + 1} names /${name}; in Claude Code the user types /ramenstack:${name}`);
  });
}

// ---- 6. Manifests ----------------------------------------------------------------------------------------------

if (PLUGIN.name !== "ramenstack") fail("manifests", `.claude-plugin/plugin.json has name ${JSON.stringify(PLUGIN.name)}`);
// No version on purpose: Claude Code then tracks commits, so every merge reaches installed copies without a manual bump.
if (PLUGIN.version !== undefined) fail("manifests", ".claude-plugin/plugin.json sets a version, which pins installed copies until someone remembers to bump it");
if (existsSync(join(ROOT, ".claude-plugin/marketplace.json"))) {
  const entry = json(".claude-plugin/marketplace.json").plugins?.find((plugin) => plugin.name === PLUGIN.name);
  if (!entry) fail("manifests", "marketplace.json does not list the ramenstack plugin");
  else if (entry.version !== undefined) fail("manifests", "marketplace.json sets a version for ramenstack, which pins installed copies");
}
if (LINT.skillCount !== skills.length) fail("manifests", `${skills.length} skills on disk, upstream/lint.json expects ${LINT.skillCount}`);

// ---- Report ----------------------------------------------------------------------------------------------------

const shown = process.argv.includes("--all") ? findings : findings.slice(0, 200);
for (const finding of shown) console.log(`FAIL ${finding}`);
if (findings.length > shown.length) console.log(`... and ${findings.length - shown.length} more (--all prints every finding)`);
if (process.argv.includes("--stats") || findings.length === 0) {
  console.log(
    `${upstream.length} upstream files: ${stats.verbatim} copied byte-for-byte, ${stats.ported} ported, ` +
      `${stats["ported, unchanged"]} ported without needing a change, ${stats.dropped} dropped. ` +
      `${skills.length} skills, ${agents.length} agents, ${scanned.length} files scanned for Cursor vocabulary, ${markdown.length} Markdown files link-checked.`
  );
}
console.log(findings.length === 0 ? "port check passed" : `port check failed: ${findings.length} findings`);
process.exit(findings.length === 0 ? 0 : 1);
