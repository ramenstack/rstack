# Quick start

Ramenstack adds one mode skill to Claude Code, `/ramenstack:ramen-mode`. You give it a task. It picks a playbook, runs the right skills as each step needs them, and shows you the evidence. This page takes you from install to a first verified task. [The Ramenstack guide](./docs/guide/README.md) goes deeper.

## Before you start

- Claude Code. Ramenstack is tested on 2.1.333.
- The GitHub CLI (`gh`), signed in, for the pull-request playbooks.
- Node 22.18 or later (not 23.0 to 23.5), or Bun 1.1.5 or later, for the bundled scripts.

## 1. Install

In Claude Code, run:

```text
/plugin marketplace add ramenstack/rstack
/plugin install ramenstack@ramenstack
```

On Claude Code 2.1.275 or later, one line does both: `/plugin install ramenstack --marketplace ramenstack/rstack`.

New sessions load the plugin. In a session that was already open, run `/reload-plugins`. To check the install from a terminal, run `claude plugin list` and look for `ramenstack@ramenstack` marked enabled.

## 2. Pick your models (optional)

```text
/ramenstack:setup-ramenstack
```

[Setup](./skills/setup-ramenstack/SKILL.md) detects the models you can use, asks for a reasoning budget (`large`, `medium` or `small`), and writes `~/.claude/rules/ramenstack-models.md`. Skip it and every role keeps its default: Opus at `xhigh` for code, prose and judgment, and a review panel of Fable, Opus and Sonnet.

At the end, setup offers to generate a verification skill for your project. If you're new, say yes. An agent that can check its own work keeps going until the check passes.

The model rule applies to new sessions, so start a new chat after setup.

## 3. Run your first task

Type `/ramenstack:ramen-mode`, then your task, in one message. Give it a goal and a way to check it:

```text
/ramenstack:ramen-mode add a --json flag to this command. text output stays byte-identical. verify both.
```

Ramenstack matches the task to a playbook, Feature for this one, copies the playbook's steps into a task list, and works through them. You don't name the playbook or the skills.

Once you type it, the skill stays loaded for the rest of the session, so follow-ups keep its rules. After `/clear`, or in a new session, type it again.

## Prompts to try

| You want to | Type |
| --- | --- |
| Fix a bug, with proof | `/ramenstack:ramen-mode the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.` |
| Understand code before you change it | `/ramenstack:how do we cancel runs? do we have an n+1 when we look up every run to cancel?` |
| Review a pull request | `/ramenstack:interrogate review this pr.` |
| Get a pull request merge-ready | `/ramenstack:ramen-mode get this pr merge-ready: fix ci and answer the review threads.` |
| Find the right skill | `/ramenstack:ramen-help which skill should i use to review this branch?` |

[`/ramenstack:ramen-help`](./skills/ramen-help/SKILL.md) answers and hands you a prompt to send. It doesn't start the work.

## Keep the cost in check

Ramenstack spends extra tokens on subagents and review panels. That's the price of the rigor. Save `/ramenstack:ramen-mode` for work that needs it, and rerun `/ramenstack:setup-ramenstack` to pick a smaller budget or cheaper models.

## Stay up to date

Auto-update is off by default for this marketplace. To update by hand, run this in a terminal:

```bash
claude plugin update ramenstack@ramenstack
```

To turn auto-update on, run `/plugin`, open the **Marketplaces** tab, select `ramenstack`, and choose **Enable auto-update**.

To remove Ramenstack, run `claude plugin uninstall ramenstack@ramenstack`.

## Next

- [The Ramenstack guide](./docs/guide/README.md): ten pages, from setup to overnight runs.
- [README](./README.md): every playbook, skill and principle.
- [How the port works](./docs/PORTING.md): every mapping and every deliberate difference from upstream.
