---
name: setup-ramenstack
description: Configure which models Ramenstack uses per role and at what reasoning budget. Detects your available models and writes a rule file that overrides the skill defaults. Use for /ramenstack:setup-ramenstack, "configure ramenstack models", "ramenstack budget", or changing Ramenstack's model choices.
---

# Setup Ramenstack

Write `~/.claude/rules/ramenstack-models.md`, a rule that Claude Code loads into every new session and that sets Ramenstack's model per role.

## Steps

### 1. Detect available models

Read the `model` and `effort` values that the `Agent` tool accepts in this session. That is the dependable source. The models are normally `opus`, `sonnet`, `haiku`, and `fable`. Ramenstack uses the efforts `low`, `medium`, `high`, and `xhigh`. If you cannot read them, ask the user which models they have access to. Never write a model you have not confirmed is available. The alias `inherit` is always valid even though it is not a detected model.

A role's value is a model and an effort, such as `opus xhigh`. The effort is the last word.

### 2. Load current state

The default role-to-model mapping is the rule shape shown in step 5 below. If `~/.claude/rules/ramenstack-models.md` already exists, read it and treat its `# budget` line and its role values as the current choices. Otherwise start from those defaults. A line whose role is not in step 5 is not a role Ramenstack reads. Drop it.

Every other value is the user's choice and stays, including every `inherit` value. Tell the user which lines you dropped.

### 3. Budget, map, and confirm

**(a) Ask for a budget.** Prefer `AskUserQuestion` over free text. Offer these three options with these exact labels, and name the current budget when the rule records one. With no rule, say that `large` matches the skill defaults.

- `large — xhigh reasoning`
- `medium — high reasoning`
- `small — medium reasoning`

**(b) Apply it.** Build the working table from the skill defaults, and on a re-run keep any role you changed by model, list, or alias (`inherit`). Each role has a target effort, which is its default's effort moved by the budget. `large` keeps it, `medium` lowers it one step, and `small` lowers it two steps, on the ladder `xhigh` > `high` > `medium` > `low`. No role runs above `xhigh`, and a target at the bottom of the ladder stays there. Most defaults are at `xhigh`, and each budget label names where those land. Set the effort of every model in the role, panel entries included, to the role's target. If the `Agent` tool does not accept that effort, use the highest effort it accepts at or below the target, else mark the role as needing a choice. `inherit` does not change. So `medium` turns `opus xhigh` into `opus high` and `opus high` into `opus medium`, and `small` turns them into `opus medium` and `opus low`.

**(c) Show the roles and confirm.** Show every role with its model, marking any model not in the detected set as needing a choice. Also list each line step 2 dropped. Ask whether to accept as-is or change specific roles, offering the detected models at `xhigh` or below plus `inherit` (this role runs on the session's model) as the options. Prefer `AskUserQuestion` over free text when the choices fit its limit of four options. For panel roles (arena runners, interrogate reviewers) the value is a list, and one subagent runs per entry, `inherit` entries included, so the list length sets the count. `arena cross-judge pool` is also a list, but Arena runs one judge. It tries only values whose model differs from the session's model, in list order, so order it by preference. An `inherit` value never judges. `swarm workers` is the default model for every worker unless a race or comparison assigns another model per arm.

### 4. Validate

Every model written must be in the detected set and at `xhigh` or below. `inherit` always passes. If a chosen model is not available, stop and ask again.

### 5. Write the rule

Write `~/.claude/rules/ramenstack-models.md` with no frontmatter, the `# defaults: 1` line, a `# budget` line with the chosen label and the effort that label names, and one line per role, using the same labels ramen-mode uses. Create `~/.claude/rules/` if it does not exist. Overwrite the whole file so re-runs stay idempotent. Shape:

```
# Ramenstack model configuration. One line per role. Delete a line to fall back to the skill default.
# A value is a model and an effort, such as `opus xhigh`. `inherit` as a value: the role runs on the session's model (omit `model` and `effort` on the Agent call and spawn `general-purpose`). An `inherit` entry in a panel list still counts toward its fan-out.
# defaults: 1
# budget: large (xhigh)
feature, refactoring: opus xhigh
bug-fix: opus xhigh
perf-issue: opus xhigh
hillclimb: opus xhigh
judgment and prose: opus xhigh
arena runners: fable high, opus high, sonnet high
arena cross-judge pool: opus high, sonnet high
swarm workers: opus high
interrogate reviewers: fable high, opus high, sonnet high
```

### 6. Confirm

Tell the user the rule was written and that it applies to new sessions. Re-running this skill updates it.

### 7. Offer a verification skill (optional)

Check whether the project has a way to drive the real app for proof (a `verify-*` skill, or an existing harness). If not, offer once: "want a project-local verification skill, so agents can drive the app the way a user does and prove changes work? I can generate one with /ramenstack:create-verification-skill." On yes, run the **create-verification-skill** skill by reading `../create-verification-skill/SKILL.md` from this skill's folder in full and following it. On no, move on without pushing.

### 8. Offer a formal verification skill (optional)

Check whether the project already has a formal verification skill (a project skill that runs a model checker, a proof, or another verifier against the code). If not, offer once: "want a formal verification skill, so agents can prove a key property of your code holds in every case in scope, not only the cases tests reach? I can generate one with /ramenstack:create-formal-verification-skill." On yes, run the **create-formal-verification-skill** skill by reading `../create-formal-verification-skill/SKILL.md` from this skill's folder in full and following it. On no, move on without pushing.
