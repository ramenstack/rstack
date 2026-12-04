# Set up Ramenstack

In this page you install the plugin, pick which models Ramenstack uses, and run your first task. Setup is one command plus a short conversation.

## Install the plugin

In Claude Code, run:

```text
/plugin marketplace add ramenstack/rstack
/plugin install ramenstack@ramenstack
```

Claude Code confirms the plugin is installed. It prefixes plugin commands, so each command in this guide starts with `ramenstack:`, such as `/ramenstack:setup-ramenstack`. The short form, such as `/setup-ramenstack`, also works while no other command has that name. To pick up later changes, run `claude plugin update ramenstack@ramenstack`.

## Pick your models

Run:

```text
/ramenstack:setup-ramenstack
```

[`/ramenstack:setup-ramenstack`](../../skills/setup-ramenstack/SKILL.md) detects the models you have access to, asks for a reasoning budget, shows you each role (code delegates, judgment, the review panels), and asks what you want. Answer the questions. It writes `~/.claude/rules/ramenstack-models.md`, a small rule every Ramenstack skill reads.

The defaults are the same as the `large` budget. Code, prose, and judgment run on Opus at `xhigh` reasoning, and the review panels and swarm workers run at `high`. No role runs above `xhigh`. Outside a review panel, Fable runs only when you name it for a task or after two Opus runs of the same brief fail their check. `medium` lowers each role one level and `small` lowers it two, and both spend fewer tokens.

You only override what you care about. A role with no line in the rule keeps the skill's default. To restore a default, delete that role's line. A rerun of `/ramenstack:setup-ramenstack` keeps every value in the rule. If a default changes later, delete that role's line, or the file, to pick up the new default.

You might be wondering how to keep a role on the model your session already uses. Set the role to `inherit` and Ramenstack omits the subagent's `model` and `effort`, so the subagent runs on your session's model. `inherit` is an alias, not a model. For a panel role the value is a list, and one subagent runs per entry, so the list length sets the panel size. Setup also configures `swarm workers`, the default model for every `/ramenstack:swarm` worker unless a race names a model for each arm.

## Accept the verification offers, or don't

At the end of setup, `/ramenstack:setup-ramenstack` looks for a way to prove app behavior in your project, either a `verify-*` skill or an existing harness. If it finds neither, it offers once to generate one with [`/ramenstack:create-verification-skill`](../../skills/create-verification-skill/SKILL.md).

Say yes and it writes `.claude/skills/verify-<app>/`, a project-local skill that teaches agents to drive your app the way a user does. It proves the skill works once before handing it over. Say no and setup moves on. You can run `/ramenstack:create-verification-skill` yourself any time. [Verify and ship](./06-verify-and-ship.md#create-a-project-verification-skill) covers it in depth.

If you're new to Ramenstack, say yes. An agent that can check its own work keeps going until the check passes. An agent that can't hands every result back to you to check by hand. Of everything in this guide, the verification skill pays off the most.

Then setup offers once to generate a formal verification skill with [`/ramenstack:create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md), unless the project already has one. Tests check the cases someone thought to write. A formal verification skill checks one key property of your code, such as "a job never runs twice at once", in every case within a stated scope. Say yes when your code has concurrency, retries, a state machine, or a parser, where a bug is costly and tests rarely reach the case that breaks. Otherwise say no, and run it later if that changes. [Verify and ship](./06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) covers it.

After setup, start a new chat. The model rule applies to new sessions.

## Keep the cost in check

Ramenstack spends extra tokens on subagents and review panels. That's the price of the rigor. To spend fewer:

- Rerun `/ramenstack:setup-ramenstack` and pick a smaller reasoning budget or cheaper models. A strong model in the main chat with cheaper, faster models in the code roles is a good split.
- Set a role to `inherit` so it runs on the session's own model.
- Shorten a panel list. Each entry runs one subagent.
- Save `/ramenstack:ramen-mode` for work that needs rigor. A small, obvious edit doesn't.

## Run your first task

Pick something real but small, and describe it the way you'd describe it to a colleague:

```text
/ramenstack:ramen-mode add a --json flag to this command. text output stays byte-identical. verify both.
```

Watch the task list. Its first items are the matched playbook's steps copied in, the Feature playbook for this prompt.

From here you can type normal follow-ups. Once you type `/ramenstack:ramen-mode`, the skill stays loaded for the rest of the session, so later turns keep following it. A new session, or `/clear`, starts without it, so type it again there.

Next: [Route work through `/ramenstack:ramen-mode`](./02-ramen-mode.md).
