---
name: ramen-help
description: Guides users through Ramenstack setup, /ramenstack:ramen-mode, and picking the skill, playbook, or principle for a task. Type /ramenstack:ramen-help with a question.
disable-model-invocation: true
---

# Ramen help

Answer the user's question about Ramenstack, hand them a prompt they can send, and link the file the answer came from. For a help question, don't start the work. The user asked how, and a Ramenstack run spends real tokens, so let them send the prompt.

A message that asks for work, such as "use Ramenstack to fix this bug", is not a help question. Read [`ramen-mode`](../ramen-mode/SKILL.md), do the work under it, and mention once that typing `/ramenstack:ramen-mode` keeps it loaded for the rest of the session.

This file maps questions to the skills and guide pages that hold the answers. Those files own the details. Read the file you route to before you quote it, and trust it when it disagrees with this map. The links here point into the installed plugin, which the user may not be able to open, so give the user the file's public copy: `https://github.com/ramenstack/rstack/blob/main/` followed by its path.

## Find out what they need

Infer the need from the message and the conversation. A named situation, such as "which skill reviews a PR?", goes straight to its section. If the need is still unclear, ask one multiple-choice question, in plain text, with these options, then answer only the section they pick:

- Get set up
- Start a task with `/ramenstack:ramen-mode`
- Pick a skill for a situation
- Fix a run that went wrong
- Make Ramenstack my own

Check the state that changes the answer, and mention it only when it does:

- No `~/.claude/rules/ramenstack-models.md` means `/ramenstack:setup-ramenstack` hasn't run for this user, so every role uses its default model.
- No `verify-*` skill or other app harness in the project means agents have no scripted way to drive the app. Mention `/ramenstack:create-verification-skill` when the question is about proving a change works.
- No formal verification skill in the project means no property is checked past what tests reach. Mention `/ramenstack:create-formal-verification-skill` when the question is about a race, an invariant, or another case tests rarely hit. When one exists and the code it covers changed after the commit it records as last in sync, mention `/ramenstack:maintain-formal-verification-skill` if the question touches that code.

When the model rule is missing and it matters, ask whether the user wants to pick a model for each role and a reasoning budget now. It matters when the user is new, the question is about setup or cost, or the answer depends on which models run. Ask at most once per chat. If the need is also unclear, ask both questions together. Offer two choices:

- Now: give them `/ramenstack:setup-ramenstack` to type, and answer their question too.
- Later: answer their question, and add one line saying every role keeps its default model until they run `/ramenstack:setup-ramenstack`.

## Get set up

1. Install with `/plugin marketplace add ramenstack/rstack`, then `/plugin install ramenstack@ramenstack`.
2. Run [`/ramenstack:setup-ramenstack`](../setup-ramenstack/SKILL.md). It asks for a reasoning budget, maps a model to each role, and writes a rule. The rule applies to new sessions. Then it offers once each to generate a verification skill and a formal verification skill for the project, unless the project already has one.
3. Start a real task with `/ramenstack:ramen-mode`, a goal, and a check that can pass or fail.

Installing changes nothing until the user invokes a skill. Only `/ramenstack:setup-ramenstack` loads from the user's words. The [README](../../README.md) and [guide page 1](../../docs/guide/01-setup.md) have the details. Offer to word their first prompt with them, per [`references/prompting.md`](references/prompting.md).

If cost is the worry, say where the tokens go and how to spend fewer. Ramenstack spends extra tokens on subagents and review panels. Rerun `/ramenstack:setup-ramenstack` and pick a smaller budget or cheaper models. A role set to `inherit` runs on the session's model, which saves tokens when the session runs on a cheaper model. A shorter panel list runs fewer subagents, one for each entry. Save `/ramenstack:ramen-mode` for work that needs rigor.

Ramenstack is a Claude Code port of pstack, a Cursor plugin. Each command takes a `ramenstack:` prefix, such as `/ramenstack:ramen-mode`. The short form, such as `/ramen-mode`, also works while no other command has that name.

Other tools can read the skills, because they use the Agent Skills format. But most workflow skills, including `/ramenstack:ramen-mode`, `/ramenstack:how`, and `/ramenstack:teach`, spawn Claude Code subagents, some with per-role models, and `/loop` is a Claude Code feature, so those parts may not work there.

## Start a task with `/ramenstack:ramen-mode`

`/ramenstack:ramen-mode` matches the task to a playbook, copies the playbook's steps into the task list, and runs the other skills as the steps need them. A good prompt states the goal and how to tell it's done. It doesn't list skills, because a hand-written sequence tends to drop or reorder steps the playbook would keep. Read [`references/prompting.md`](references/prompting.md) before you help word one. [Guide page 2](../../docs/guide/02-ramen-mode.md) has examples.

`/ramenstack:ramen-mode` stays on once the user types it:

- Typing `/ramenstack:ramen-mode` loads the skill into the session. It stays in context for the turns that follow.
- When a long session compacts, Claude Code keeps the first 5,000 tokens of each skill the user typed recently, up to 25,000 tokens in all. That covers this one unless many skills were typed since.
- A new session, or `/clear`, starts without it. Start each new session with `/ramenstack:ramen-mode`.

Link [Claude Code's skills docs](https://code.claude.com/docs/en/skills) when this comes up. Mid-chat, "new task" makes the mode match a fresh playbook. `/ramenstack:ramen-mode` already uses `ramen-agent` for the subagents its playbook steps spawn. To get the same style from a subagent of your own, spawn it with `subagent_type: "ramenstack:ramen-agent"`.

## Pick a skill

The default answer is `/ramenstack:ramen-mode`, which runs most of the others when its steps need them. Name a skill directly when the user wants more or less of something than the playbook gives. Read the skill before you recommend it, and give one example prompt.

| The user wants to | Skill |
|---|---|
| Do any non-trivial task with rigor | [`/ramenstack:ramen-mode`](../ramen-mode/SKILL.md) |
| Check that the agent understood their goal and the problem before it starts | [`/ramenstack:in-your-own-words`](../in-your-own-words/SKILL.md) |
| Get a prompt rewritten deeper, not bigger, before sending it: what a top professional would add, their raw material and methods, and an outside check. It returns the prompt and doesn't do the task | [`/ramenstack:sharpen`](../sharpen/SKILL.md) |
| Learn the expert words for what they're building, including words borrowed from neighboring fields, with every cited source checked, and get their description rewritten with them | [`/ramenstack:reframe`](../reframe/SKILL.md) |
| Know how code works now, or where new code should live | [`/ramenstack:how`](../how/SKILL.md) |
| Know why code is shaped this way, or where a number came from | [`/ramenstack:why`](../why/SKILL.md) |
| Understand a change or subsystem, explained plainly | [`/ramenstack:teach`](../teach/SKILL.md) |
| Catch up on their own recent work on a topic | [`/ramenstack:recall`](../recall/SKILL.md) |
| Catch up on what changed in this chat since their last message, in plain words and small visuals, with every item waiting on them listed and decidable from the reply alone | [`/ramenstack:ketchup`](../ketchup/SKILL.md) |
| Catch up like `/ramenstack:ketchup`, in a short subtitled video of slides, with the waiting calls as text under it | [`/ramenstack:ketchup-video`](../ketchup-video/SKILL.md) |
| Know what a small diff could break outside itself | [`/ramenstack:blast-radius`](../blast-radius/SKILL.md) |
| Settle types and module shape before code that crosses a function boundary | [`/ramenstack:architect`](../architect/SKILL.md) |
| Get several attempts at one brief, merged into the best one | [`/ramenstack:arena`](../arena/SKILL.md) |
| Run parallel checks over slices, or race workers, each in its own worktree | [`/ramenstack:swarm`](../swarm/SKILL.md) |
| Have different models review a diff and try to break it | [`/ramenstack:interrogate`](../interrogate/SKILL.md) |
| Fix a bug test-first when a cheap local test exists | [`/ramenstack:tdd`](../tdd/SKILL.md) |
| Apply TypeScript rules to `.ts` or `.tsx` work | [`/ramenstack:typescript-best-practices`](../typescript-best-practices/SKILL.md) |
| Strip comments before review, using a reviewer that didn't write them | [`/ramenstack:no-comments`](../no-comments/SKILL.md) |
| Strip AI slop from a code diff before commit | [`/ramenstack:deslop`](../deslop/SKILL.md) |
| Drive and inspect an interactive CLI or TUI with a local harness | [`/ramenstack:control-cli`](../control-cli/SKILL.md) |
| Drive and inspect a web, IDE, or Electron UI with a local browser harness | [`/ramenstack:control-ui`](../control-ui/SKILL.md) |
| Clean AI tells out of prose | [`/ramenstack:unslop`](../unslop/SKILL.md) |
| Write docs, an RFC, a README, a PR description, or a commit message to a standard | [`/ramenstack:technical-writing`](../technical-writing/SKILL.md) |
| Hear the last reply again in plain words | [`/ramenstack:bro`](../bro/SKILL.md) |
| Give agents a scripted way to drive the app and prove behavior | [`/ramenstack:create-verification-skill`](../create-verification-skill/SKILL.md) |
| Bring a verification skill and its feature map back in line with the app | [`/ramenstack:maintain-verification-skill`](../maintain-verification-skill/SKILL.md) |
| Formally verify a race, invariant, or other property that tests rarely reach | [`/ramenstack:create-formal-verification-skill`](../create-formal-verification-skill/SKILL.md) |
| Bring a formal verification back in line after the code it covers changed, and learn whether a failure is drift or a bug | [`/ramenstack:maintain-formal-verification-skill`](../maintain-formal-verification-skill/SKILL.md) |
| Show a TLA+ model or a Lean 4 proof as Mermaid charts, with the shortest path to each rule break or unproven gap | [`/ramenstack:statechart`](../statechart/SKILL.md) |
| Vet a performance number before reporting or acting on it | [`/ramenstack:benchmark-checklist`](../benchmark-checklist/SKILL.md) |
| Run a large or cross-cutting change, or one to review after stepping away | [`/ramenstack:figure-it-out`](../figure-it-out/SKILL.md) |
| Keep a decision log during a run, and review it afterward | [`/ramenstack:show-me-your-work`](../show-me-your-work/SKILL.md) |
| Pick a model for each role and a reasoning budget | [`/ramenstack:setup-ramenstack`](../setup-ramenstack/SKILL.md) |
| Turn their own working habits into a personal mode skill | [`/ramenstack:automate-me`](../automate-me/SKILL.md) |
| Turn what a finished task taught into skill edits | [`/ramenstack:reflect`](../reflect/SKILL.md) |
| Stop agents from repeating the same mistakes in this repo | [`/ramenstack:correct`](../correct/SKILL.md) |
| Audit agent-facing prose, replace enforceable rules with code and checks, and prune the rest by blinded ablation | [`/ramenstack:no-prose`](../no-prose/SKILL.md) |
| Build a page whose buttons wake a cloud scheduled task over its API trigger | [`/ramenstack:make-bot-ui`](../make-bot-ui/SKILL.md) |
| Find their way around Ramenstack | `/ramenstack:ramen-help` |

If a skill directory next to this one is missing from the table, read its frontmatter and route by its description. The `principle-*` directories are covered under principles below.

Close calls:

- `/ramenstack:how` explains what the code does. `/ramenstack:why` explains the reasons. `/ramenstack:teach` runs one or both and explains the result plainly.
- `/ramenstack:arena` gives every worker the same brief and merges the best parts. `/ramenstack:swarm` splits work into slices or a race and returns one report.
- `/ramenstack:interrogate` reviews the diff. `/ramenstack:blast-radius` looks for breakage outside the diff and proves the one fact that makes the change safe.
- `/ramenstack:recall` rebuilds context across recent chats. `/ramenstack:ketchup` covers only this chat since the user's last message. Resuming one specific chat or branch is the Session pickup playbook.
- `/ramenstack:figure-it-out` designs one rigorous run. The Autonomous run playbook drives one task to a finish condition.
- `/ramenstack:correct` starts from recurring agent mistakes and encodes fixes. `/ramenstack:no-prose` audits existing docs, rules, and skills top-down and deletes prose that fails blinded ablation.

Not in Ramenstack:

- `/loop`, `/goal`, and `/schedule` are Claude Code built-ins.
- Ramenstack has no `/orchestrate` skill. If the slash menu shows `/orchestrate`, another plugin provides it.

## Playbooks and principles

Playbooks are step lists inside `/ramenstack:ramen-mode`, not skills, so they have no slash command. Inside `/ramenstack:ramen-mode`, describing the task picks one, and these phrases name one directly:

- "babysit this pr" or "check on pr 123" runs Babysit. It drives the PR to merge-ready and stops there. It doesn't merge unless the user asks to merge, land, or ship.
- "land the stack" runs Shipping.
- "take over this branch" runs Session pickup.
- "pause safely" runs Pause safely.
- "full autopilot on this queue" runs Autopilot-full. "autopilot, don't merge" runs Autopilot-stack.
- "run the eval playbook" runs Eval.

Without `/ramenstack:ramen-mode`, a phrase such as "babysit this pr" gets Claude Code's own handling of the job, not the playbook. The Playbooks section of [`ramen-mode`](../ramen-mode/SKILL.md) lists every playbook. [Guide page 6](../../docs/guide/06-verify-and-ship.md) covers opening, babysitting, and landing a PR.

Ramenstack has no planning skill. Claude Code's plan mode works alongside it. For work that spans phases or stacked PRs, asking `/ramenstack:ramen-mode` for a plan runs the [Multi-phase plan playbook](../ramen-mode/playbooks/multi-phase-plan.md), which writes the plan and doesn't implement it. For a design question, the Prototype playbook or `/ramenstack:architect` settles it in code first.

Principles are one-rule skills that `/ramenstack:ramen-mode` reads and cites in its replies. The user rarely invokes one. They steer with the names instead, as in "apply prove it works. show me the real output." Typing `/ramenstack:principle-<name>` still loads one on demand. [Guide page 8](../../docs/guide/08-principles.md) lists them.

## Fix a run that went wrong

| Symptom | Fix |
|---|---|
| The mode stopped applying | The session is new or was cleared, or a long session compacted past it. Type `/ramenstack:ramen-mode` again. |
| A question got treated as the next step of the last task | Say "new task", or say the turn doesn't need the mode. |
| A new model choice had no effect | The rule from `/ramenstack:setup-ramenstack` applies to new sessions. Start one. |
| Runs cost more than expected | See the cost paragraph under Get set up. |
| A skill didn't load on its own | Only `/ramenstack:setup-ramenstack` loads from the user's words. The others load when the user types them or when `/ramenstack:ramen-mode` runs them, and it doesn't run every skill. |
| Parallel agents overwrote each other | Give each agent its own worktree, with `isolation: "worktree"` on its `Agent` call. |
| An overnight run moved but finished nothing | `/loop` needs a check that can pass or fail, not a duration. See [guide page 7](../../docs/guide/07-overnight.md). |
| The reply claims success from a green build | Ask for the real command, flow, stored value, or profile. That's the prove-it-works principle. |

For a run that drifts, [`references/prompting.md`](references/prompting.md) has one-line steers. [Guide page 10](../../docs/guide/10-recipes-and-pitfalls.md) has more pitfalls and the recipes worth copying.

## Make Ramenstack my own

- [`/ramenstack:automate-me`](../automate-me/SKILL.md) drafts a personal mode skill from the user's own history, to use alongside `/ramenstack:ramen-mode`.
- [`/ramenstack:reflect`](../reflect/SKILL.md) after a session turns its lessons into skill edits the user approves.
- `/ramenstack:ramen-mode write a skill for <workflow>` runs the authoring playbook. The eval playbook tests a skill change blind.
- Fix a misbehaving skill in its own PR, not inside the feature work where it went wrong.

[Guide page 9](../../docs/guide/09-make-it-yours.md) covers each of these.

## Reply

Lead with the answer. Give at most one example prompt in a code block, adapted from [`references/recipes.md`](references/recipes.md) when one fits, then the link to that file. Keep it short unless the user asked for the whole map.
