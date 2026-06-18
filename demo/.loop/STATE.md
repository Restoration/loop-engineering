# Loop state log

> Append-only journal written by `loop-dev`, newest at the bottom. One entry per
> iteration: what changed, files touched, verify result, decisions/assumptions.
> Used for resume and audit. Read the last entry before each iteration.

## Setup

- git: no — commits skipped (demo/ is not a git repo)
- verify command: `node --test`

---

## 2026-06-18 — Scaffold project
- changed: created zero-dep package.json, todo.js entrypoint (usage/help dispatch, importable `run`/`USAGE`), and a smoke test.
- files: demo/package.json, demo/todo.js, demo/test/smoke.test.js
- verify: PASS — `node todo.js` exits 0 with usage; `node --test` → 1 pass / 0 fail.
- notes: commit skipped (not a git repo). `run()` returns exit code and is import-safe so future command tests can call it directly. Next: Storage layer.

## 2026-06-18 — Iterations 2–6 (self-run via /loop)
Ran the remaining backlog consecutively in-session (pure local compute, nothing external to wait on), one feature per iteration, each with its own test.
- iter 2 storage: `load()`/`save()` over `.todos.json` (file path injectable via `TODO_FILE` / arg for test isolation); missing/corrupt file → `[]`.
- iter 3 add: `add(text)` appends `{text,done:false}` and persists.
- iter 4 list: `format(todos)` → numbered `N. [ ]/[x] text`; empty → `(no todos)`.
- iter 5 done: `complete(n)` flips status; throws `No todo #n` on bad index.
- iter 6 rm: `remove(n)` splices item; throws on bad index.
- files: demo/todo.js, demo/test/commands.test.js
- verify: PASS — `node --test` → 7 pass / 0 fail; e2e (`add→done→list→rm→list`) prints expected output.
- notes: commit skipped (not a git repo). Backlog now empty.

## MILESTONE — TODO CLI v0.1 complete
Shipped a working zero-dep Node TODO CLI: add / list / done / rm with JSON persistence,
7 passing tests. Loop stopped (no pending tasks). Add new tasks to BACKLOG.md and
re-run `/loop loop-dev` for the next milestone.
