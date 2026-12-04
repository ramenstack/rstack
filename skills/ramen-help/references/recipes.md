# Prompts worth copying

Swap in the real paths, skills, and done checks. Informal wording works.

## Understand

- `/ramenstack:ramen-mode read <thread>. restate the underlying issue in your own words, in plain english.`
- `/ramenstack:in-your-own-words <long or messy ask>`
- `/ramenstack:sharpen <the prompt you're about to send>`
- `/ramenstack:reframe <what you're building, in your own words>`
- `/ramenstack:ramen-mode investigate why <symptom>. give me what we know, what data you used, and your best hypotheses. don't change any code yet.`
- `/ramenstack:ramen-mode use how to understand <subsystem>. then use why to find out why it broke recently.`
- `/ramenstack:recall my work on <topic> from last week, then read <issue>.`
- `/ramenstack:teach me why you implemented it this way and not <other way>. what did you trade off?`
- `/ramenstack:ramen-mode take over this branch. read the decision log, find what's done, and continue. don't redo finished work.`

## Build

- Bug: `/ramenstack:ramen-mode <symptom>. repro first, then fix and verify.`
- Bug in an app: `/ramenstack:ramen-mode repro this with /verify-<app>. if it repros on main, fix it and show me a video as proof.`
- Bug with a cheap test: `/ramenstack:ramen-mode repro <bug> first. if there's a cheap test path, /ramenstack:tdd it. then fix and rerun.`
- Feature: `/ramenstack:ramen-mode add <behavior>. <current output> stays byte-identical. verify both.`
- Refactor: `/ramenstack:ramen-mode move <code> into one module, zero behavior change. record the current output first and prove it's unchanged after.`
- Perf: `/ramenstack:ramen-mode <operation> takes <time> on <fixture>. trace it, fix the measured cause, show me before and after.`

## Design and plan

- `/ramenstack:ramen-mode prototype a few options for <feature>. take screenshots or videos for me to compare.`
- `/ramenstack:ramen-mode we need <feature>. /ramenstack:architect it first, and answer open questions with prototypes. let me review before proceeding.`
- `/ramenstack:ramen-mode write a tutorial for how i would use <new package> first. then /ramenstack:teach me why it beats the current one.`
- `/ramenstack:arena give a second opinion on this thread and our approach.`
- `/ramenstack:ramen-mode turn this design into a plan. small verifiable PRs, each with its own verification steps.`
- `/ramenstack:ramen-mode plan the migration of <library> to <target>. small verifiable PRs. the result must match the original exactly, bugs included.`

## Review and ship

- `/ramenstack:interrogate the whole branch, but skeptically. don't change anything yet. no nitpicks unless it's a real bug or regression.` Read the Dropped list too.
- `/ramenstack:no-prose <dir or repo>` audits agent-facing markdown, encodes enforceable rules in code and lints, and prunes the rest by blinded ablation.
- `/ramenstack:create-formal-verification-skill prove <property> holds in <module>, even when <steps> interleave or retry.` After merges or refactors in that code: `/ramenstack:maintain-formal-verification-skill`.
- `/ramenstack:swarm check every package under <dir> against its check script. one worker per package. one report.`
- `/ramenstack:ramen-mode open the pr. small ordered commits, evidence in the description.`
- `/ramenstack:ramen-mode babysit this pr. get it green.` For status only: `/ramenstack:ramen-mode check on pr <number>. anything outstanding?`
- `/ramenstack:ramen-mode land the stack.`

## Away and back

- `/ramenstack:ramen-mode im going to bed. <goal> in a fresh worktree off <base>. done means <checks>. keep a decision log. don't ask me before committing. keep going until done. if you're truly stuck after a few hours, stop and write up why.`
- `/ramenstack:show-me-your-work catch me up on what you did last night.` Read its Attention section first.
- `/ramenstack:ketchup` catches you up on this chat since your last message and lists every call that waits on you.
- `/ramenstack:ramen-mode full autopilot on this queue. each item is independent.`
- `/ramenstack:ramen-mode autopilot these changes, but don't merge. i'll land them.`
- `/ramenstack:reflect capture what we learned so the next run doesn't repeat it.` Approve only edits that change a future decision.
- `/ramenstack:bro` restates the last reply in plain words.
