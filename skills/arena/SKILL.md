---
name: arena
description: "Spawn N parallel candidates at the same task, pick a base, graft the strongest parts of the losers into it. Use for /ramenstack:arena, 'arena this', 'throw it in the arena', or when one attempt at a non-trivial artifact would lock in the wrong shape."
disable-model-invocation: true
---

# Arena

A skill named here lives at `../<name>/SKILL.md` from this skill's folder, and a principle at `../principle-<name>/SKILL.md`. To run one, read that file in full and follow it. The `Skill` tool refuses them.

Open a task list with one entry per phase (Frame, Fan out, Cross-judge, Pick, Graft, Verify) before launching anything.

## Phase A: Frame

Every candidate gets the same prompt, so the prompt is the contract.

1. State the artifact each candidate is producing.
2. Derive the rubric, 3-6 concrete gradeable criteria for what success looks like on *this* task. It is the picker's tool in Phase D. Candidates only see the task.
3. Pick the runners from the `arena runners` line in `~/.claude/rules/ramenstack-models.md`, by default `fable high`, `opus high`, and `sonnet high`. Each entry is a model and an effort. Pass them as `model` and `effort`. An `inherit` entry is the session's model, so omit `model` and `effort` and spawn `general-purpose`. If the `Agent` tool rejects a model, give the seat another model that it accepts or drop the seat, keep at least two runners, and say so. Spawn more for multiple design directions, and repeat one model when the work is generation-bound, not judgment-sensitive. Pick each subagent's reasoning level per the Subagents section of the **ramen-mode** skill.
4. Give each candidate its own output location (a git worktree where possible, otherwise `/tmp/arena-<slug>/candidate-<n>/`), per the **separate-before-serializing-shared-state** principle skill. Create each worktree yourself with `git worktree add`, at the commit the task starts from, and pass its path. Do not use `isolation: "worktree"` here, because that worktree starts from the default branch and you cannot prepare it first.

## Phase B: Fan out

Spawn all N subagents in one message, so that they run in parallel, each with the task, the path to the shared grounding, its own output path, and instructions to produce the artifact and a short rationale naming the alternatives it considered and what it rejected.

If a candidate produces no output, proceed with N-1 and note the dropout.

## Phase C: Cross-judge

After all Phase B candidates complete, spawn one judge from the `arena cross-judge pool` line in `~/.claude/rules/ramenstack-models.md`, by default `opus high`, `sonnet high`. Spawn it as `general-purpose` and tell it in its brief not to edit files. The judge never runs on the session's own model, so use the first entry whose model differs from it. Claude Code runs only Claude models, so the judge differs from you by model, not by vendor. That is weaker independence than another vendor's model gives, so say so in the synthesis note when the judge's agreement confirms your pick. An `inherit` entry is the session's model, so it never judges. If you do not know the session's model, use the first entry and say that the model check did not run. If the `Agent` tool rejects a model, use the next such entry, or skip the judge, and say so. While you read in Phase D, the judge scores each candidate, by path label, on each rubric criterion and recommends a base.

## Phase D: Pick a base

Read every candidate end to end before picking. Score each against the rubric criterion by criterion, not on holistic feel, and compare with the cross-judge when Phase C ran one. Agreement on the base confirms the pick. Disagreement means one of you is biased or the rubric was ambiguous. Read both rationales before deciding.

Pick the base a future maintainer can extend most easily without breaking invariants. When two feel tied, prefer the cleaner boundary or smaller API, per the Laziness Protocol.

## Phase E: Graft

Walk each losing candidate once more for what is worth porting into the base, usually one or two things per candidate, not most of it. Fold each graft in by hand, per the **redesign-from-first-principles** principle skill, so the result stays coherent under one mental model. Don't paste mechanically.

If the candidates converge on one shape, that is strong agreement. Note it and ship the consensus shape. No graft is needed. If they wildly diverge, Phase A was under-specified. Reframe and re-run rather than averaging the divergence.

## Phase F: Verify

Verify the synthesized artifact like any other output, per the **prove-it-works** principle skill. If verification finds a problem the arena missed, either Phase A was wrong (re-frame and re-run) or a candidate caught it and you missed the graft (go back to Phase E). Don't paper over it.

## Outputs

One synthesized artifact, with a short synthesis note alongside naming the base and why, the cross-judge's verdict or that Phase C skipped the judge, each graft with its source candidate, what was rejected and why, any convergence or dropouts, and the verification result.
