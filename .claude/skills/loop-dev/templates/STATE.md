# Loop state log

> Append-only journal written by `loop-dev`, newest at the bottom. One entry per
> iteration: what changed, files touched, verify result, decisions/assumptions.
> Used for resume and audit. Read the last entry before each iteration.

## Setup

- git: <yes / no — commits skipped if no>
- branch: <working branch all iterations commit to, e.g. `loop/lofitube`>
- verify command: <e.g. `npm test`, `go test ./...`, or "none yet">

---

<!-- Iteration entries appended below — on failure too (the last entry doubles as
the failure counter: same task failing in two consecutive entries → blocked). Format:

## 2026-06-18 — <task title>
- changed: <summary; on failure, note the attempt was reverted>
- files: <paths>
- verify: <pass/fail + command + result>
- notes: <decisions, assumptions, follow-ups added to backlog>
-->
