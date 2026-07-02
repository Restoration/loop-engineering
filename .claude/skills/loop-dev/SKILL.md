---
name: loop-dev
version: 0.2.0
description: Autonomous app-development loop — one invocation = one backlog task taken from plan → implement → verify → record → commit. Drive it with `/loop /loop-dev` for continuous self-paced operation. Use when asked to "run the dev loop", "work the backlog", or set up an autonomous development loop.
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Grep
  - Glob
  - AskUserQuestion
---

# loop-dev — autonomous app-development loop

This skill is **one iteration** of a self-running development loop. It is designed to
be driven by the built-in `/loop` skill so it re-runs continuously and self-paces:

```
/loop /loop-dev               # continuous, model self-paced (high autonomy)
/loop 15m /loop-dev           # fixed 15-min cadence (CI-style)
/loop-dev                     # run exactly one iteration by hand
```

Each invocation does the **smallest safe unit of work**: take the next pending
backlog task, implement it, verify it, log it, and (if a git repo) commit it. Then
return. The loop engine handles re-invocation.

## Target directory

The "target" is the app being built. Resolve it in this order:
1. An explicit path/name in the skill args (e.g. `loop-dev lofitube`).
2. The current working directory if it already contains `.loop/`.
3. Otherwise ask the user once which directory to operate in (AskUserQuestion).

All loop state lives in `<target>/.loop/`.

## Mode detection

- **INIT mode** — `<target>/.loop/BACKLOG.md` does **not** exist → scaffold the
  workspace (see below), seed an initial backlog from the user's goal, then STOP and
  ask the user to review `BACKLOG.md` before starting the loop. Never auto-start
  implementation on the first run.
- **RUN mode** — `<target>/.loop/BACKLOG.md` exists → execute one iteration.

## INIT mode

1. Create `<target>/.loop/` with three files copied from the `templates/`
   directory that sits next to this SKILL.md: `BACKLOG.md`, `PRINCIPLES.md`,
   `STATE.md`.
2. Ask the user for the app goal/spec in 1–3 sentences if not already given.
3. Decompose the goal into a backlog of small, independently-shippable tasks
   (each ≈ <1 hr of work, with a clear "done = verifiable" check). Write them as
   `- [ ]` items under `## Pending` in `BACKLOG.md`, most-foundational first.
   If `<target>` has no `.gitignore`, make creating one the first pending task.
4. Fill in the `## Setup` block of STATE.md: whether `<target>` is a git repo
   (commits are skipped if not), the verify command if known, and the working
   branch name (see Commit below).
5. STOP. Print the backlog path and tell the user to review it, then run
   `/loop /loop-dev` to start.

## RUN mode — the iteration

1. **Pick** the first `- [ ]` task under `## Pending` in `BACKLOG.md`. If none,
   go to **Backlog empty** below.
2. **Read** `PRINCIPLES.md` and the last entry in `STATE.md` for context/decisions.
3. **Plan** briefly: restate the task and its verifiable done-check.
4. **Implement** only what that one task needs. Stay within scope; if you discover
   new required work, append it as new `- [ ]` items rather than expanding the
   current task.
5. **Verify** using the task's done-check — run tests / build / lint / a smoke
   command. If the project has no tests yet and the task is to add some, that is the
   verification.
6. **Record**: append a dated entry to `STATE.md` either way — what changed, files
   touched, verify result (pass/fail + output summary), any decisions/assumptions.
   On pass, also move the task to `## Done` (as `- [x]`) in `BACKLOG.md`.
7. **Commit or clean up** (git repos only; if not a git repo, skip and note it):
   - Use the working branch recorded in STATE.md's `## Setup`; if none is recorded
     yet, branch off the default branch, record the branch name there, and use it
     for every subsequent iteration. Never push unless the user asked.
   - **Verification passed** → `git add -A && git commit` with a concise message.
   - **Verification failed** → do NOT leave the working tree dirty for the next
     iteration. Revert the attempt (`git checkout -- . && git clean -fd`, scoped to
     `<target>`) but keep the STATE.md failure entry and commit just that. The
     failed task stays `- [ ]` in Pending.
8. **Return.** One task per iteration — do not greedily chain. The loop engine
   re-invokes for the next one.

### On verification failure

The STATE.md failure entry is the failure counter. Step 2 of the next iteration
reads the last entry: if it records a failure for the **same task** you just picked,
this is attempt two — try a different approach informed by the logged failure. If
attempt two also fails, move the task to `## Blocked` in BACKLOG.md (as `- [!]`,
with a one-line reason), log it, and stop the loop for human input.

## Autonomy guardrails (stop / ask conditions)

High autonomy, but halt the loop (write a `## BLOCKED` note in STATE.md and stop,
do not schedule another iteration) when any of these hit — the loop engine will
surface the stop to the user:

- The **same task fails verification twice** in a row → move it to `## Blocked`
  as `- [!]` (see "On verification failure"), log the failure, and stop for
  human input.
- A task requires a **decision not covered by PRINCIPLES.md** (product direction,
  external API keys/secrets, irreversible/destructive action, money, deploy).
- A task would touch files **outside `<target>`**.
- The working tree is **dirty from an unrelated source** before the iteration
  starts (don't bury someone else's changes).

When you stop, state plainly why and what input you need. Do not fake progress.

## Backlog empty

If `## Pending` has no tasks: do **not** invent feature creep. Write a short
`## MILESTONE` note in STATE.md summarizing what shipped, and stop the loop. The
user decides the next milestone (they can add tasks and re-run `/loop /loop-dev`).

## Honesty rules

- Report verification results truthfully — if tests fail, say so with output.
- If you skipped a step (no git, no tests), say so in STATE.md.
- Never mark a task `- [x]` unless its done-check actually passed.
