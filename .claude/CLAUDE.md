# Ramenstack

A Claude Code plugin: a native port of pstack. The repository root is both the plugin and its marketplace. `docs/PORTING.md` is the reference for every mapping and every deliberate difference from upstream.

- Run `scripts/test.sh` before every commit. `scripts/test.sh --lint` runs the lint checks only, `--suites` the test suites only. CI runs the same script.
- A change to a mapping goes into `docs/PORTING.md` in the same commit.
- A file that `upstream/port-map.json` marks `verbatim` is a byte-for-byte upstream copy. Do not edit it. If it must diverge, change its rule to `ported` first.
- Skill bodies use paths relative to the skill's folder. Only `agents/*.md` may use `${CLAUDE_PLUGIN_ROOT}`.
- Never add a `version` to `.claude-plugin/plugin.json` or to the marketplace entry.
- A new file under `skills/`, `agents/`, `docs/guide/` or `.claude-plugin/` that has no upstream source goes in the `added` list of `upstream/port-map.json`.
- For a newer pstack, follow "Syncing with a newer pstack" in `docs/PORTING.md`.
- Docs ship as Markdown and HTML. After editing `README.md`, `NOTICE.md` or `docs/**`, rebuild `docs/html/`.
