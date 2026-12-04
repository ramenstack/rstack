# How Ramenstack ports pstack to Claude Code

Ramenstack is a port of [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, a Cursor plugin, to a native Claude Code plugin. Upstream ships its own Claude Code build. That build leaves every skill in Cursor vocabulary and has the agent translate at run time through an adapter file. Ramenstack rewrites each file instead, so nothing is translated at run time and no adapter is loaded.

This page is the reference for that rewrite: every mapping, every deliberate difference, how the port is checked, and how to bring in a newer pstack.

## Provenance

| | |
| --- | --- |
| Upstream repository | https://github.com/cursor/plugins |
| Commit | `aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb` (2026-12-03) |
| pstack version | 0.15.51 |
| Also taken | `deslop`, `control-cli`, `control-ui` from `cursor-team-kit` at the same commit |
| Ported on | Claude Code 2.1.333 |
| Ledger | `upstream/manifest.tsv` holds a checksum for each of the 647 upstream files. `upstream/port-map.json` says what happened to each. |

Of the 647 upstream files, 499 are byte-for-byte copies (mostly the statechart toolkit and its test corpus), 127 are ported, and 21 are dropped. `node scripts/check-port.mjs --stats` prints the current counts.

## Names

| pstack | Ramenstack |
| --- | --- |
| plugin `pstack` | plugin `ramenstack` |
| `/poteto-mode`, "Poteto mode" | `/ramenstack:ramen-mode`, "Ramen mode" |
| `/poteto-help` | `/ramenstack:ramen-help` |
| `/setup-pstack` | `/ramenstack:setup-ramenstack` |
| subagent `poteto-agent` | subagent `ramenstack:ramen-agent` |
| subagent `comment-sicko` | subagent `ramenstack:comment-sicko` |
| `~/.cursor/rules/pstack-models.mdc` | `~/.claude/rules/ramenstack-models.md` |
| `references/bugbot-triage.md` | `references/review-bot-triage.md` |
| any other skill `/<name>` | `/ramenstack:<name>`, same name |

The upstream author's handle and biography never appear as the port's own voice. Credit lives in `README.md`, `LICENSE`, `NOTICE.md` and this page.

## How skills load and call each other

- 59 of pstack's 60 skills set `disable-model-invocation: true`. In Claude Code that keeps the skill's name and description out of context, and the `Skill` tool refuses it. Typing `/ramenstack:<name>` still loads it in full, with a first line `Base directory for this skill: <absolute path>`. Ramenstack keeps the flag on the same skills and puts it on the three from `cursor-team-kit`. Only `setup-ramenstack` is left for Claude to load unasked, as upstream does. An enabled Ramenstack therefore adds one skill description and two agent descriptions to a session's context. `claude plugin details` projects more, because it counts every skill.
- A skill runs another Ramenstack skill by reading `../<name>/SKILL.md`, relative to its own folder, in full, and following it. `Read` works on every skill file. The `Skill` tool does not, and `ramen-mode` says so.
- Skill bodies use paths relative to the skill's folder. They never use `${CLAUDE_SKILL_DIR}` or `${CLAUDE_PLUGIN_ROOT}`. Claude Code substitutes those only in a skill that it loads itself, not in a file that an agent reads, and most Ramenstack skill text reaches the agent as a file read. The two agent files are always loaded by Claude Code, so they do use `${CLAUDE_PLUGIN_ROOT}`. A headless run confirmed it: `ramen-agent`, given no path, read the mode skill from the plugin's own folder.
- A subagent definition cannot preload a `disable-model-invocation` skill through `skills:`. `ramen-agent` therefore reads `skills/ramen-mode/SKILL.md` itself, by the path in its kickoff or by `${CLAUDE_PLUGIN_ROOT}`.
- Frontmatter drops Cursor's `icon` and `color`. `name` equals the folder name.
- Text names a skill as `/ramenstack:<name>`, wherever upstream writes `/<name>`.
- A typed skill stays loaded for the rest of the session. That replaces Cursor's Custom Mode, which Claude Code does not have.

## Tools

| Cursor | Claude Code |
| --- | --- |
| `Task` | `Agent` |
| `AskQuestion` | `AskUserQuestion`. It takes four options at most, and it is absent in `claude -p` and in every subagent, so the text falls back to a plain question. |
| the todolist tool | "the task list": the session's task tools when it has them, otherwise a numbered checklist in the reply. Current models have no task tool by default. |
| image generation | an image-generation tool when the session has one, otherwise a small SVG file |
| embedded pictures and video | embedded where the surface can show them, otherwise a file path |

## Subagents

| Cursor | Claude Code |
| --- | --- |
| `subagent_type: generalPurpose` | `subagent_type: "general-purpose"` |
| `subagent_type: "poteto-agent"` | `subagent_type: "ramenstack:ramen-agent"` |
| `subagent_type: "comment-sicko"` | `subagent_type: "ramenstack:comment-sicko"` |
| `readonly: true` | `general-purpose`, with "do not edit files" in the brief. Claude Code's `Explore` type is read-only, but it is built to locate code, not to judge or explain it. |
| "agent mode, because readonly strips MCP" | dropped. Every Claude Code subagent type keeps the session's MCP tools. |
| `run_in_background: true` | dropped. A subagent runs in the background by default and reports when it finishes. |
| `is_background: true` in an agent file | `background: true` |
| `environment: "cloud"`, "a Cursor cloud agent" | `isolation: "worktree"`: a subagent in its own git worktree |
| `environment: "local"` | no `isolation` |
| `cloud_base_branch: <b>` | the brief names the branch or commit to check out first. A worktree starts from the default branch, and Claude Code has no per-agent base. |
| resume a subagent | `SendMessage` to the agent's ID or name |
| agent file `model: claude-opus-5-5-xhigh-fast` | `model: opus` and `effort: xhigh` |
| Cursor Projects and Project workers | a separate Claude Code session, such as one started with `claude --bg` |

A Claude Code subagent may start its own subagents, three layers below the main conversation at most. pstack's rule that a delegate's workers also read `worker.md` therefore carries over unchanged.

## Models

- A role value is a model and an effort: `opus xhigh`. The models are `opus`, `sonnet`, `haiku` and `fable`. The efforts are `low`, `medium`, `high` and `xhigh`. No role runs above `xhigh`, as upstream.
- `inherit` replaces both `inherit-parent` and `auto`: the role runs on the session's model.
- Fast mode is a session setting in Claude Code, so every `-fast` suffix is dropped.
- Claude Code runs only Claude models. Wherever pstack asks for "another vendor" to get an independent check, Ramenstack asks for another model. That applies to the arena cross-judge, the eval judge, the review of a decision trail, and the judge in `no-prose`. A different model is weaker independence than a different vendor, and the arena skill says so.

| Role | pstack default | Ramenstack default |
| --- | --- | --- |
| feature and refactoring, bug-fix, perf-issue, hillclimb, judgment and prose | `claude-opus-5-5-xhigh-fast` | `opus xhigh` |
| swarm workers | `claude-opus-5-5-high-fast` | `opus high` |
| arena runners, interrogate reviewers | `claude-fable-5-2-high`, `claude-opus-5-5-high-fast`, `gemini-4-neon-xhigh` | `fable high`, `opus high`, `sonnet high` |
| arena cross-judge pool | `claude-opus-5-5-high-fast`, `gemini-4-neon-xhigh` | `opus high`, `sonnet high` |

The rule file starts at `# defaults: 1`. pstack's migrations for older Cursor defaults are dropped, because no Ramenstack rule file can predate this port. pstack's family rules are dropped too: in Claude Code a model's family is its name.

## Paths

| Cursor | Claude Code |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `.claude/skills/`, `~/.claude/skills/`. Claude Code has no category folders inside them. |
| `.cursor/rules/`, an always-applied `.mdc` rule | `.claude/rules/`, a plain `.md` rule with no frontmatter |
| `~/.cursor/plugins/` | `~/.claude/plugins/` |
| `~/.cursor/projects/<slug>/agent-transcripts/<uuid>/<uuid>.jsonl` | `~/.claude/projects/<slug>/<session-id>.jsonl`. The slug is the working directory's absolute path with every character that is not a letter or a digit turned into `-`. Subagent transcripts are in `<session-id>/subagents/`. `$CLAUDE_CODE_SESSION_ID` holds the running session's ID. A slug over 200 characters is cut and gets a hash. A session started inside a worktree has its own folder. |
| `.cursor/worktrees/` | `.claude/worktrees/` |

## Cursor products

| Cursor | Ramenstack |
| --- | --- |
| Cursor's `/loop` | Claude Code's `/loop` |
| Custom Modes | not needed: a typed skill stays loaded for the session |
| Bugbot | "review bots": Claude Code Review, Bugbot, or any other automated reviewer. The triage reference is generalized. The PR watcher's code still recognizes Bugbot threads, because Bugbot can review any GitHub pull request. |
| Cursor cloud agents | subagents in worktrees |
| Cursor Automations, webhook routines | cloud scheduled tasks, made with `/schedule`, with a schedule, a GitHub event or an API trigger |
| the `create-skill` built-in | writing the `SKILL.md` directly, and the optional `skill-creator` skill when the session has it |
| `deslop`, `control-cli`, `control-ui` from `cursor-team-kit` | bundled |
| Cursor's built-in babysit and `/autopilot` | not mentioned. PR status goes to the Babysit playbook. |
| Origin, Cursor's forge CLI | kept as upstream writes it. It is a forge, not an editor feature, and every use is behind `command -v origin`. |

## Deliberate differences

1. **`deslop`, `control-cli` and `control-ui` are bundled.** pstack calls them and tells the user to install `cursor-team-kit`, which Claude Code cannot install.
2. **`make-bot-ui` is redesigned.** Upstream wakes a bot on the same computer through a Cursor webhook routine and collects the sender key with a secret-request card. Ramenstack wakes a cloud scheduled task through its API trigger, and the user saves the token to a file. The cloud session cannot read the local computer, so the server resends a failed POST itself. The request shape comes from the Claude Code documentation and has not been run end to end, because only the web page can create the trigger token.
3. **The PR watcher runs on Node as well as Bun.** `watch-pr` is a shell launcher that picks Bun or a Node that runs TypeScript directly. `bootstrap.ts` installs with `npm install` from `package-lock.json` on Node and with `bun install` from `bun.lock` on Bun. Upstream's launcher needs Bun.
4. **The worktree audit works without ripgrep.** Inside Claude Code, `rg` is usually a shell function that a script cannot call, so `worktree-audit.sh` falls back to `grep`. It also looks for transcripts in the folder of a session that was started inside the worktree.
5. **The arena judge is `general-purpose`, told not to edit.** See the Subagents table.
6. **No version in `plugin.json`.** Claude Code then treats each commit as a new version, so `claude plugin update` always brings the latest merge. A pinned version would hold installed copies back until someone bumped it. `scripts/check-port.mjs` fails if a version appears.
7. **Not ported: the benny automation pack.** It runs on Cursor Automations with Slack triggers. Upstream leaves it out of its own Claude Code build, and Claude Code has no trigger that fires on a Slack message.
8. **Not ported: the guide's illustrations and the logo.** They show upstream's command names and Cursor's mascot.

## How the port is checked

```bash
scripts/test.sh
```

| Check | What it proves |
| --- | --- |
| `node scripts/check-port.mjs` | Every upstream file is ported, copied byte-for-byte or dropped with a reason. No file is unaccounted for. No Cursor-only name is left. Frontmatter holds only fields Claude Code reads. Every relative link and every `/ramenstack:<name>` resolves. |
| shell syntax and ShellCheck | Every shell script parses, and ShellCheck finds nothing at warning level or above. |
| `claude plugin validate .` | Claude Code accepts the plugin and the marketplace manifest, and exposes 63 skills and 2 agents under the `ramenstack:` namespace. |
| PR watcher types | The watcher's TypeScript compiles under `tsc --strict`. |
| statechart suite | 491 tests on Node. 88 of them need the TLA+ tools or Lean and skip without them. |
| PR watcher suite | 54 tests, under Bun's test runner when Bun is installed, otherwise under Vitest standing in for it. |

The first four rows are the lint checks, which `scripts/test.sh --lint` runs alone, and `--suites` runs the last two. GitHub Actions runs both on every pull request and every push to `main`, the suites once on Node and once on Bun. In CI a missing tool fails the run instead of skipping its check.

`upstream/lint.json` holds the vocabulary rules and their few exceptions.

## Syncing with a newer pstack

1. Check out https://github.com/cursor/plugins at the new commit.
2. `node scripts/upstream-snapshot.mjs <checkout>` lists the upstream files that were added, removed or changed since the recorded commit.
3. For each changed file that Ramenstack ports, compare upstream's old and new versions and carry the change into the ported file by hand. For a new file, add a rule to `upstream/port-map.json` when the default does not fit, run `node scripts/import-upstream.mjs <checkout> --ported` to create it, then `node scripts/port-mechanical.mjs <path>` for the renames that are always right.
4. `node scripts/import-upstream.mjs <checkout>` refreshes the byte-for-byte copies.
5. `node scripts/upstream-snapshot.mjs <checkout> --write` records the new checksums. Update the commit and version in `upstream/port-map.json` and on this page.
6. `scripts/test.sh` must pass.
