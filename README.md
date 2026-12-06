# Ramenstack

[![CI](https://github.com/ramenstack/rstack/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ramenstack/rstack/actions/workflows/ci.yml)

If you want to go fast, go deep first. Ramenstack is a Claude Code plugin of rigorous agent workflows: one mode skill, twenty-two playbooks, twenty-four engineering principles, and the review, verification and writing skills they call. It helps you write less, but higher quality code, so that you can run agents in parallel and trust what they hand back.

Ramenstack is a port of [pstack](https://github.com/cursor/plugins/tree/main/pstack), the Cursor plugin by Lauren Tan (poteto), who built these skills for daily engineering work. pstack's own Claude Code build keeps Cursor's vocabulary and has the agent translate it at run time. Ramenstack rewrites every file to be native to Claude Code instead: its tools, subagents, models, paths and scheduling. [How the port works](./docs/PORTING.md) lists every mapping and every deliberate difference.

## Install

```text
/plugin marketplace add ramenstack/rstack
/plugin install ramenstack@ramenstack
```

On Claude Code 2.1.275 or later, one line does both: `/plugin install ramenstack --marketplace ramenstack/rstack`.

Auto-update is off by default for this marketplace, so Ramenstack stays on the commit you installed. To turn it on, run `/plugin`, open the **Marketplaces** tab, select `ramenstack`, and choose **Enable auto-update**. To update once by hand, run `claude plugin update ramenstack@ramenstack`.

Claude Code prefixes plugin commands and agents, so the mode skill is `/ramenstack:ramen-mode` and its delegate is `ramenstack:ramen-agent`. The short form, such as `/ramen-mode`, also works while no other command has that name.

Ramenstack was ported and tested on Claude Code 2.1.333. The pull-request playbooks use the GitHub CLI (`gh`). The bundled scripts run on Node 22.18 or later (not 23.0 to 23.5) or on Bun 1.1.5 or later. `/ramenstack:statechart` also needs Java with the TLA+ tools for TLA+ models, and Lean 4 for proofs.

## Get started

Two steps:

1. Run [`/ramenstack:setup-ramenstack`](./skills/setup-ramenstack/SKILL.md), pick a reasoning budget, and choose which models you want.
2. Use [`/ramenstack:ramen-mode`](./skills/ramen-mode/SKILL.md) whenever you're doing anything that requires rigor.

New here? The [quick start](./docs/QUICKSTART.md) takes you from install to a first task on one page, and the [Ramenstack guide](./docs/guide/README.md) walks you through a first real task, from setup and prompting through verification and overnight runs. Stuck, or unsure which skill fits? Ask [`/ramenstack:ramen-help`](./skills/ramen-help/SKILL.md).

That's it. The other skills are situational, and the mode skill uses them for you as needed. Out of the box, code delegates (feature, refactoring, bug fix, perf, hillclimb), prose, and judgment go to Opus at xhigh, and no role runs above xhigh. Outside a review panel, Fable runs only when you name it or after two Opus runs of the same brief fail. The default panel is Fable, Opus and Sonnet. [`/ramenstack:setup-ramenstack`](./skills/setup-ramenstack/SKILL.md) changes any of it.

## Usage

Use [`/ramenstack:ramen-mode`](./skills/ramen-mode/SKILL.md) at the start of a task. It reads your request, picks from a set of playbooks, and runs the other skills as the steps need them.

Type `/ramenstack:ramen-mode` first and your task after it, in one message.

### Just use [`/ramenstack:ramen-mode`](./skills/ramen-mode/SKILL.md)

This skill is the main shortcut for rigorous engineering work. It comes with twenty-two playbooks:

```
/ramenstack:ramen-mode this pr has a subtle bug where the scroll drifts every 750ms even when idle. repro
first, then fix and verify.
```

```
/ramenstack:ramen-mode i'm going to bed. land the stack even if ci flakes. i want everything merged by
morning.
```

<details>
<summary>The twenty-two playbooks</summary>

| Playbook | For |
|---|---|
| [investigation](./skills/ramen-mode/playbooks/investigation.md) | A read-only question. How does x work, why was y built this way, are we sure. |
| [bug fix](./skills/ramen-mode/playbooks/bug-fix.md) | Reproduce a defect, root-cause it, and fix with runtime evidence. |
| [perf](./skills/ramen-mode/playbooks/perf-issue.md) | Trace a measured slowness and improve it against a baseline. |
| [hillclimb](./skills/ramen-mode/playbooks/hillclimb.md) | Sustained, scientific improvement of one metric against a target, looping hypotheses with before/after measurement and one commit per accepted win. |
| [runtime forensics](./skills/ramen-mode/playbooks/runtime-forensics.md) | Diagnose a live symptom (leak, idle-cpu spin, glitch) from instrumentation. |
| [trace forensics](./skills/ramen-mode/playbooks/trace-forensics.md) | Diagnose a captured profiling artifact (cpuprofile, trace, spindump, heap snapshot). |
| [feature](./skills/ramen-mode/playbooks/feature.md) | New or changed behavior, built from a named data shape. |
| [refactoring](./skills/ramen-mode/playbooks/refactoring.md) | A behavior-preserving change to structure or shape. |
| [prototype](./skills/ramen-mode/playbooks/prototype.md) | A throwaway sketch to make a design or behavioral decision cheaply, or to settle an empirical fork by observing it. |
| [visual parity](./skills/ramen-mode/playbooks/visual-parity.md) | Pixel-exact UI equivalence between two implementations. |
| [authoring a skill](./skills/ramen-mode/playbooks/authoring-a-skill.md) | Writing or editing a SKILL.md. |
| [eval](./skills/ramen-mode/playbooks/eval.md) | Test how a skill or prompt change affects agent behavior, blinded. |
| [babysit](./skills/ramen-mode/playbooks/babysit.md) | Drive a PR or a stack to merge-ready: conflicts, review threads, CI. |
| [shipping](./skills/ramen-mode/playbooks/shipping.md) | Independently verify a green stack, then land the contiguous verified run bottom-up through GitHub by default or origin when available. |
| [autonomous run](./skills/ramen-mode/playbooks/autonomous-run.md) | Drive a long task to completion without stopping. |
| [autopilot-full](./skills/ramen-mode/playbooks/autopilot-full.md) | Run independent PRs to merged with one owner per PR. A swarm verifies each code-ready head, and every later change to the patch gets a fresh check. |
| [autopilot-stack](./skills/ramen-mode/playbooks/autopilot-stack.md) | Autopilot-full without the merge. Build and verify PRs for the operator to review and land, stacking a PR only on a PR it builds on. |
| [session pickup](./skills/ramen-mode/playbooks/session-pickup.md) | Resume or take over a prior agent's in-flight work. |
| [pause safely](./skills/ramen-mode/playbooks/pause-safely.md) | Suspend in-flight work cleanly so it can be resumed later. |
| [multi-phase plan](./skills/ramen-mode/playbooks/multi-phase-plan.md) | Work that spans phases or stacked PRs. |
| [worktree cleanup](./skills/ramen-mode/playbooks/worktree-cleanup.md) | Reclaim disk by pruning merged or abandoned worktrees and stale iOS simulators, safety-gated. |
| [opening a PR](./skills/ramen-mode/playbooks/opening-a-pr.md) | Open a ready PR from small ordered commits with a conventional commits title and a briefing-style body. Invoked at the end of every other playbook. |

</details>



When invoked it:

1. Matches your task to a [playbook](./skills/ramen-mode/playbooks/) and opens a task list whose first items are its steps, copied in verbatim.
2. Routes to the other skills as the steps fire.
3. Writes unslopped replies framed for the consumer and the maintainer.

The full rules and playbooks live in [`skills/ramen-mode/SKILL.md`](./skills/ramen-mode/SKILL.md).

[`/ramenstack:ramen-mode`](./skills/ramen-mode/SKILL.md) stays on across turns. Once you type it, the skill stays loaded for the rest of the session. A new session, or `/clear`, starts without it.

[`/ramenstack:ramen-mode`](./skills/ramen-mode/SKILL.md) works well with Claude Code's `/loop` and `/goal` commands. An agent can work for many hours without sacrificing rigor.

## Skills

[`/ramenstack:ramen-mode`](./skills/ramen-mode/SKILL.md) runs most of these for you when a step needs them (`why`, `architect`, `arena`, `swarm`, `interrogate`, `unslop`, `no-comments`, `technical-writing`, `tdd`, and the principles). The table below is for when you want one directly:

```
/ramenstack:how do we cancel runs? do we have an n+1 when we look up every run to cancel?
```

```
/ramenstack:interrogate review this pr.
```

<details>
<summary>All skills</summary>

| Skill | Use it when |
|---|---|
| [`/ramenstack:ramen-mode`](./skills/ramen-mode/SKILL.md) | Default entry point for any non-trivial task. |
| [`/ramenstack:ramen-help`](./skills/ramen-help/SKILL.md) | You're new to Ramenstack, or unsure which skill, playbook, or principle fits. Finds out what you're trying to do, answers that part, and hands you a prompt to type. Runs only when you type `/ramenstack:ramen-help`. |
| [`/ramenstack:in-your-own-words`](./skills/in-your-own-words/SKILL.md) | You want the agent to play back your goal and the problem before it starts. Runs only when you type `/ramenstack:in-your-own-words`. |
| [`/ramenstack:sharpen`](./skills/sharpen/SKILL.md) | You want a prompt made deeper, not bigger, before you send it: what a top professional would do that you didn't ask for, the raw material they'd start from, their methods and tools, and an outside check that the result is right. Hands back the rewritten prompt, which asks the agent to prototype any choice an experiment can settle and leaves product and preference choices to you. Doesn't do the task. Runs only when you type `/ramenstack:sharpen`. |
| [`/ramenstack:reframe`](./skills/reframe/SKILL.md) | You can't name what you're building, so you can't ask an agent for it clearly. Starts from your files and your own words. If they could describe more than one problem, it lists the two or three it could be, with the sign that tells each apart, and picks the likeliest. Then it gives 8 to 12 expert terms ranked by how much they'd change what you build, each tied to the part of your description it names and to a real project whose link it checked. Borrows terms from 2 or 3 neighboring fields that solved the same problem under other names, says where each analogy breaks, then rewrites your description with the new words. Runs only when you type `/ramenstack:reframe`. |
| [`/ramenstack:how`](./skills/how/SKILL.md) | You want a walkthrough of how a subsystem works. |
| [`/ramenstack:why`](./skills/why/SKILL.md) | You want to know why something was built this way. Answers from the record, not the code: the commits and PR discussions that introduced it and each later change, and other sources when that trail is thin. Cites what the authors wrote, marks its own inferences, and says what the record does not answer. |
| [`/ramenstack:recall`](./skills/recall/SKILL.md) | You're starting or resuming work and want your recent context on a topic rebuilt from your own chat history and the shared record, handed back as a tight current-state brief. |
| [`/ramenstack:ketchup`](./skills/ketchup/SKILL.md) | You want what changed in this chat since your last message, in plain words and small visuals, with every item waiting on you listed and decidable from the reply alone, even when that makes the reply long. |
| [`/ramenstack:ketchup-video`](./skills/ketchup-video/SKILL.md) | You want the `/ramenstack:ketchup` catch-up as a short subtitled video of slides, with the calls waiting on you as text under it. |
| [`/ramenstack:blast-radius`](./skills/blast-radius/SKILL.md) | You have a small-looking change and want to know what else it could break, with the one fact it's safe because of proven by running code, not asserted. |
| [`/ramenstack:architect`](./skills/architect/SKILL.md) | You're about to write code that crosses a function boundary and want the caller's usage, types, and module shape settled first. |
| [`/ramenstack:arena`](./skills/arena/SKILL.md) | You want N parallel attempts at the same thing, then to grab the best parts of each. |
| [`/ramenstack:swarm`](./skills/swarm/SKILL.md) | You want N parallel workers across different slices or races, then one aggregated report. |
| [`/ramenstack:interrogate`](./skills/interrogate/SKILL.md) | You have a diff and want different models to try to break it, keeping only findings a run proves. |
| [`/ramenstack:automate-me`](./skills/automate-me/SKILL.md) | You want your own `-mode` skill, drafted from how you've actually worked. |
| [`/ramenstack:make-bot-ui`](./skills/make-bot-ui/SKILL.md) | You want a page or dashboard whose buttons wake a cloud scheduled task over its API trigger, including the token handoff and Tailscale. |
| [`/ramenstack:setup-ramenstack`](./skills/setup-ramenstack/SKILL.md) | You want to pick which models Ramenstack uses per role. Detects your models and writes a config rule. |
| [`/ramenstack:reflect`](./skills/reflect/SKILL.md) | A long task landed and you want the recipe captured as a skill edit. |
| [`/ramenstack:correct`](./skills/correct/SKILL.md) | You keep correcting agents for the same mistakes. Mines history for mistake classes, fixes each at the highest level that works (architecture, then types, lint, and CI, then tests, with docs last), and keeps a table pairing each rule with what enforces it. |
| [`/ramenstack:no-prose`](./skills/no-prose/SKILL.md) | You want to cut agent-facing markdown bloat. Inventories docs, rules, and skills, replaces enforceable claims with code, types, lints, or tests, deletes dead prose, and drops surviving text that fails blinded ablation. |
| [`/ramenstack:teach`](./skills/teach/SKILL.md) | You want to actually understand a change or subsystem, not just have it summarized. Runs how + why and weaves one plain explanation, built up diagram by diagram. |
| [`/ramenstack:tdd`](./skills/tdd/SKILL.md) | You're fixing a bug and there's a cheap local test path. Write the failing test first, then the fix. |
| [`/ramenstack:benchmark-checklist`](./skills/benchmark-checklist/SKILL.md) | You ran a benchmark or measured a speedup or regression. Vets the number (limiter, tuning, errors, repeat runs, end-to-end relevance) before you report or act on it. |
| [`/ramenstack:no-comments`](./skills/no-comments/SKILL.md) | Strip comments before review; spawns Comment Sicko, fixes accepted findings, offers encodings for claimed constraints. |
| [`/ramenstack:deslop`](./skills/deslop/SKILL.md) | You're about to commit. Removes AI slop from the diff: needless comments, abnormal defensive checks, casts to `any`, deep nesting. |
| [`/ramenstack:control-cli`](./skills/control-cli/SKILL.md) | You need to drive, inspect, or profile an interactive CLI or TUI with a repeatable local harness. |
| [`/ramenstack:control-ui`](./skills/control-ui/SKILL.md) | You need to drive and inspect a web, IDE, or Electron UI through local browser automation, with screenshots as evidence. |
| [`/ramenstack:typescript-best-practices`](./skills/typescript-best-practices/SKILL.md) | You're reading or editing TypeScript. Grounds the type-system-discipline principle in syntax. |
| [`/ramenstack:figure-it-out`](./skills/figure-it-out/SKILL.md) | No bundled playbook fits. Designs a rigorous, auditable playbook for the task. |
| [`/ramenstack:show-me-your-work`](./skills/show-me-your-work/SKILL.md) | You want a reviewable decision trail. Logs decisions to a TSV you can commit. |
| [`/ramenstack:create-verification-skill`](./skills/create-verification-skill/SKILL.md) | Your project has no scripted way to prove app behavior. Generates a project-local verify skill with a feature map, for any language or platform. |
| [`/ramenstack:maintain-verification-skill`](./skills/maintain-verification-skill/SKILL.md) | Your verify skill's feature map has drifted from the app. Source wave + one live pass, at most one PR of proven corrections. |
| [`/ramenstack:create-formal-verification-skill`](./skills/create-formal-verification-skill/SKILL.md) | Tests can't reach the case that breaks a race, retry, state machine, parser, or unsafe code. Verifies one property with the tool that fits and generates a project-local skill to recheck it on every change. |
| [`/ramenstack:maintain-formal-verification-skill`](./skills/maintain-formal-verification-skill/SKILL.md) | Code your formal verification covers has changed since it was last checked. Updates the model, harness, or properties to match the code, reruns, and says whether each failure is drift in the verification or a bug in the code. |
| [`/ramenstack:statechart`](./skills/statechart/SKILL.md) | Someone who owns the behavior or proof needs to see it, not read a spec. Checks a TLA+ model or a lean 4 proof, draws it as mermaid, marks each rule break or unproven gap, and gives the shortest path to each one. |
| [`/ramenstack:unslop`](./skills/unslop/SKILL.md) | You're cleaning up writing. Removes AI tells. |
| [`/ramenstack:bro`](./skills/bro/SKILL.md) | You want the last message restated in plain human language, no jargon. |
| [`/ramenstack:technical-writing`](./skills/technical-writing/SKILL.md) | Layered doc standard (Diátaxis + Google developer style + STE + Global English) for docs, RFCs, READMEs, PR descriptions, commit messages. |

</details>



### Examples

Most tasks start with [`/ramenstack:ramen-mode`](./skills/ramen-mode/SKILL.md), which routes to a playbook. The other skills fire as the steps need them. A few are worth reaching for directly.


<details>
<summary>All the examples</summary>

```
bug fix:           /ramenstack:ramen-mode this pr has a subtle bug where the scroll drifts every 750ms even
                   when idle. repro first, then fix and verify.
perf:              /ramenstack:ramen-mode a big list takes a second or two to load even though we virtualize.
                   run a cpu trace and tell me why.
feature:           /ramenstack:ramen-mode build a small feature behind a feature flag. verify it really works.
prototype:         /ramenstack:ramen-mode build two prototypes of the markdown renderer so we can compare.
                   spawn an agent for each.
multi-phase:       /ramenstack:ramen-mode open source these skills as a plugin. nothing internal leaks, work
                   in a temp dir, show me the dependency graph first.
overnight run:     /ramenstack:ramen-mode i'm going to bed. land the stack even if ci flakes. i want
                   everything merged by morning.
babysit:           /ramenstack:ramen-mode check on pr 123. anything outstanding?
visual parity:     /ramenstack:ramen-mode the row spacing is too tall when this flag is on. the second image
                   is correct. repro and fix until it matches.
figure it out:     /ramenstack:ramen-mode i'm stepping away. migrate every caller from the synchronous store
                   to the new async one, keeping behavior identical. i want to trust it was done
                   right when i'm back.
how:               /ramenstack:how do we cancel runs? do we have an n+1 when we look up every run to cancel?
why:               /ramenstack:why is this feature flag not on yet?
architect:         /ramenstack:architect design this instrumentation to be high signal with no false
                   positives, before any code.
arena:             /ramenstack:arena take my prompt to the arena verbatim. i want to compare their proposals
                   with yours.
swarm:             /ramenstack:swarm check every package under packages/ against its check.sh. one worker per
                   package. one report.
interrogate:       /ramenstack:interrogate review this pr.
tdd:               /ramenstack:tdd implement
unslop:            can we unslop and tighten the new changes?
reflect:           /ramenstack:reflect that took too long. capture what we learned so the next run doesn't
                   repeat it.
correct:           /ramenstack:correct
no-prose:          /ramenstack:no-prose
show-me-your-work: /ramenstack:show-me-your-work keep a decision trail i can review when i'm back.
automate-me:       /ramenstack:automate-me
help:              /ramenstack:ramen-help which skill should i use to review this branch?
```

</details>

## The `ramen-agent` and Comment Sicko subagents

[`/ramenstack:ramen-mode`](./skills/ramen-mode/SKILL.md) runs in the chat that receives it. That chat owns the playbook, the task list, and every subagent spawn.

Ramenstack also ships [`subagent_type: "ramenstack:ramen-agent"`](./agents/ramen-agent.md) as the wrapper for delegates spawned during a run. It reads `ramen-mode` in full, including its inline principles index, before doing any work. Substituting `general-purpose` skips that read and drifts. Do not spawn `ramen-agent` to run the playbook itself.

[`/ramenstack:ramen-mode`](./skills/ramen-mode/SKILL.md) and [`subagent_type: "ramenstack:ramen-agent"`](./agents/ramen-agent.md) route through the same wrapper.

Ramenstack also ships [Comment Sicko](./agents/comment-sicko.md), a comment reviewer available as `subagent_type: "ramenstack:comment-sicko"`. Usually invoke it through [`/ramenstack:no-comments`](./skills/no-comments/SKILL.md), not directly.

## Principles

Twenty-four short skills, one principle each. `ramen-mode` indexes them inline and reads that index at task start. The standalone files are there so other skills can reference a principle by name, and so the index can point at the full rule for each.

<details>
<summary>All twenty-four principles</summary>

| Principle | Group | Rule |
|---|---|---|
| [laziness-protocol](./skills/principle-laziness-protocol/SKILL.md) | Core | Bias toward deletion and the smallest change that solves the problem. |
| [foundational-thinking](./skills/principle-foundational-thinking/SKILL.md) | Core | Apply before writing logic: choosing core types and data structures, sequencing scaffold-vs-feature work, asking what concurrent actors share. Get the data structures right so downstream code becomes obvious. |
| [redesign-from-first-principles](./skills/principle-redesign-from-first-principles/SKILL.md) | Core | Redesign as if the requirement had been a foundational assumption from day one, instead of bolting it on. |
| [attack-the-premise](./skills/principle-attack-the-premise/SKILL.md) | Core | Apply when two or more fixes that share one premise have failed the same gate. Write the premise down and test it directly before you write another fix that assumes it. |
| [subtract-before-you-add](./skills/principle-subtract-before-you-add/SKILL.md) | Core | Remove dead weight, redundant validators, and stub references first, then build on the simpler base. |
| [minimize-reader-load](./skills/principle-minimize-reader-load/SKILL.md) | Core | Count layers between question and answer, and hidden state in the reader's head; collapse one-caller wrappers and shrink mutable scope. |
| [outcome-oriented-execution](./skills/principle-outcome-oriented-execution/SKILL.md) | Core | Apply during planned rewrites and migrations with explicit phase boundaries. Converge on the target architecture; don't preserve smooth intermediate states with throwaway compatibility code. |
| [experience-first](./skills/principle-experience-first/SKILL.md) | Core | Choose user delight over implementation convenience; ship fewer polished features over more rough ones. |
| [exhaust-the-design-space](./skills/principle-exhaust-the-design-space/SKILL.md) | Core | Build 2-3 competing prototypes and compare side by side before committing. |
| [build-the-lever](./skills/principle-build-the-lever/SKILL.md) | Core | Apply to any non-trivial work, not just bulk work: edits, migrations, analyses, checks. Build the tool that does it or proves it (codemod, script, generator, or a skill your subagents follow) instead of working by hand. The tool is the artifact a reviewer can rerun. |
| [model-the-domain](./skills/principle-model-the-domain/SKILL.md) | Architecture | Encode the domain in a structure instead of scattered conditionals. |
| [boundary-discipline](./skills/principle-boundary-discipline/SKILL.md) | Architecture | Concentrate guards at system boundaries (CLI, config, network, external APIs); trust internal types and keep business logic in pure functions. |
| [type-system-discipline](./skills/principle-type-system-discipline/SKILL.md) | Architecture | Make illegal states unrepresentable, brand semantic primitives, parse external data at boundaries, exhaust variants, derive from authoritative schemas. |
| [make-operations-idempotent](./skills/principle-make-operations-idempotent/SKILL.md) | Architecture | Converge to the same end state regardless of partial prior runs. |
| [migrate-callers-then-delete-legacy-apis](./skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md) | Architecture | Migrate callers and delete the old API in the same wave instead of preserving compatibility layers. |
| [separate-before-serializing-shared-state](./skills/principle-separate-before-serializing-shared-state/SKILL.md) | Architecture | Eliminate the sharing first; serialize structurally only when one shared writer is a real invariant. |
| [prove-it-works](./skills/principle-prove-it-works/SKILL.md) | Verification | Apply after completing a task, before declaring done. Verify against the real artifact (run the feature, read the actual value, inspect the diff), not a proxy, self-report, or 'it compiles.'. |
| [fix-root-causes](./skills/principle-fix-root-causes/SKILL.md) | Verification | Trace each symptom back to the first place the system went wrong and fix it there. A guard is a fix only when the state it handles is legitimate. |
| [sequence-verifiable-units](./skills/principle-sequence-verifiable-units/SKILL.md) | Verification | Apply to multi-step work (sweeps, migrations, runs of similar edits) and to how you stack commits and PRs. Break work into small units that each end in a verifiable state, check each before the next, and order delivery so the sequence proves itself to a reviewer. |
| [test-behavior-not-implementation](./skills/principle-test-behavior-not-implementation/SKILL.md) | Verification | Apply when you write, change, or keep a test. Assert what the code's users can observe, so the test fails when that behavior breaks and keeps passing when only the internals change. |
| [explain-the-number](./skills/principle-explain-the-number/SKILL.md) | Verification | Apply before you trust, report, or act on a number you measured: a speedup, a regression, a throughput, a latency, or an eval result. Find what limits it, and rule out that it measured something other than the work you think. |
| [guard-the-context-window](./skills/principle-guard-the-context-window/SKILL.md) | Delegation | Route bulk to subagents; keep summaries in the main thread, not raw payloads. |
| [never-block-on-the-human](./skills/principle-never-block-on-the-human/SKILL.md) | Delegation | Proceed, present the result, let the human course-correct after the fact; reserve confirmation for irreversible actions. |
| [encode-lessons-in-structure](./skills/principle-encode-lessons-in-structure/SKILL.md) | Meta | Encode the rule as a lint, metadata flag, runtime check, or script instead of more text. |

</details>

## What differs from pstack

- Every skill is `/ramenstack:<name>`. `poteto-mode`, `poteto-help`, `poteto-agent` and `setup-pstack` are `ramen-mode`, `ramen-help`, `ramen-agent` and `setup-ramenstack`.
- A role's model is a Claude Code model and effort, such as `opus xhigh`. Claude Code runs only Claude models, so a review panel is three different Claude models, and a check that pstack gives to another vendor's model goes to another Claude model.
- `deslop`, `control-cli` and `control-ui`, which pstack borrows from Cursor's `cursor-team-kit` plugin, ship inside Ramenstack.
- A worker that pstack runs as a Cursor cloud agent runs as a subagent in its own git worktree.
- `/ramenstack:make-bot-ui` wakes a Claude Code cloud scheduled task through its API trigger. That part follows the Claude Code documentation and has not been run end to end.
- The PR watcher and the worktree audit run without Bun or ripgrep installed.
- Not ported: the benny automation pack, which needs Cursor Automations and a Slack trigger, and the guide's illustrations.

[How the port works](./docs/PORTING.md) has the full list.

## Not in Ramenstack

- `/loop`, `/goal` and `/schedule` are Claude Code built-ins. Inside `ramen-mode`, PR-status requests go to the [Babysit playbook](./skills/ramen-mode/playbooks/babysit.md).
- The Authoring a skill playbook uses the `skill-creator` skill when your session has it.

## Why are there no planning skills?

Claude Code already has a plan mode, and it works alongside Ramenstack. Ramenstack keeps pstack's position that the best spec is code. If you do want a plan, [`/ramenstack:ramen-mode`](./skills/ramen-mode/SKILL.md) covers it, but it's not a default.

## Make it yours

`ramen-mode` encodes one engineer's style. You may not want exactly that.

Type [`/ramenstack:automate-me`](./skills/automate-me/SKILL.md). It mines your recent transcripts, drafts a `<your-name>-mode` skill from how you've actually worked, and routes through Ramenstack underneath. You keep Ramenstack as the base and end up with your own routing skill alongside `ramen-mode`.

Models are configurable too. Type [`/ramenstack:setup-ramenstack`](./skills/setup-ramenstack/SKILL.md). It detects the models you have access to and writes a small rule file, which Claude Code loads into every new session, mapping each role (code, judgment, the review panels) to a model. Every skill reads it and falls back to sensible defaults when the rule is absent, so you override only what you want.

## Development

```bash
scripts/test.sh
```

That runs the lint checks and then the test suites. `scripts/test.sh --lint` runs only the lint checks: the port check, shell syntax and ShellCheck, Claude Code's plugin validator, and the PR watcher's types. `scripts/test.sh --suites` runs only the test suites of the bundled scripts. GitHub Actions runs the same script on every pull request and every push to `main`, as three checks: **Lint**, **Tests on Node** and **Tests on Bun**. A tool missing on your machine is skipped there, but in CI it fails the run, so GitHub never skips a check. `node scripts/check-port.mjs` alone proves that every upstream file is ported, copied byte-for-byte or deliberately dropped, and that no Cursor-only name is left. [How the port works](./docs/PORTING.md) covers syncing with a newer pstack.

## Credits and license

pstack is the work of Lauren Tan. `deslop`, `control-cli` and `control-ui` come from Cursor's `cursor-team-kit`. Both are MIT licensed, and their license texts are in [`licenses/`](./licenses/). Ramenstack is MIT licensed too. See [LICENSE](./LICENSE) and [NOTICE.md](./NOTICE.md).
