# my-pj — loop-engineered app development

This repo manages custom Claude Code **skills** and uses **loop engineering** to
automate app development: a self-running loop that takes one backlog task at a time,
implements it, verifies it, records it, and repeats until the backlog is empty.

## Layout

```
my-pj/
├── .claude/
│   └── skills/
│       └── loop-dev/            # CANONICAL copy of the autonomous dev-loop skill
│           ├── SKILL.md
│           └── templates/       # BACKLOG / PRINCIPLES / STATE scaffolds
├── scripts/
│   └── link-skill.sh           # symlink the skill into ~/.claude/skills
├── demo/                        # example app built by the loop (TODO CLI)
│   └── .loop/                   # loop state for that app
└── README.md
```

### Canonical location & symlink

The copy under **`.claude/skills/loop-dev/` in this repo is the source of truth.**
Claude Code discovers skills from `~/.claude/skills/`, so that path is a **symlink**
back into this repo:

```
~/.claude/skills/loop-dev  ->  <repo>/.claude/skills/loop-dev
```

Edit the skill in the repo; the user-wide entry reflects changes automatically (no
copying, no drift). After cloning this repo to a new machine, recreate the link with:

```
./scripts/link-skill.sh        # idempotent; safe to re-run
```

## How the loop works

Responsibilities are split into two pieces:

| Piece | Role |
|-------|------|
| `/loop` (built-in) | **Engine.** Re-invokes `loop-dev` continuously, self-pacing. |
| `loop-dev` (this skill) | **One iteration.** Pick next backlog task → plan → implement → verify → record → commit → return. |

Per-app loop state lives in `<app>/.loop/`:

- **`BACKLOG.md`** — task ledger. Each iteration takes the first `- [ ]` under
  `## Pending`. States: `- [ ]` pending · `- [x]` done · `- [!]` blocked.
- **`PRINCIPLES.md`** — guardrails for autonomous decisions. Edit this to steer the
  loop without babysitting it. Anything not covered here makes the loop stop and ask.
- **`STATE.md`** — append-only journal of every iteration (what changed, files,
  verify result, decisions). Used for resume and audit.

## Usage

### 1. Scaffold a new app (INIT)

```
/loop-dev <dir>         # e.g. /loop-dev demo
```

First run on a target with no `.loop/` enters **INIT mode**: it creates
`<dir>/.loop/`, asks for the app goal, decomposes it into a small-task backlog, then
**stops for review**. It never auto-implements on the first run.

### 2. Review the backlog

Open `<dir>/.loop/BACKLOG.md`, adjust tasks/order, and add any project rules to
`<dir>/.loop/PRINCIPLES.md`.

### 3. Run the loop

```
/loop /loop-dev         # continuous, model self-paced (high autonomy)
/loop 15m /loop-dev     # fixed 15-min cadence (CI-style)
/loop-dev <dir>         # run exactly ONE iteration by hand
```

The loop runs until the backlog empties (it writes a `## MILESTONE` note and stops)
or it hits a guardrail.

## Autonomy guardrails

High autonomy, but the loop **halts and asks** when:

- the same task fails verification twice (marked `- [!]` blocked),
- a decision isn't covered by `PRINCIPLES.md` (product direction, secrets/keys,
  money, destructive/irreversible actions, deploy),
- a task would touch files outside the target app dir,
- the working tree is dirty from an unrelated source.

It never marks a task done unless its verify check actually passed, and it records
skipped steps (e.g. "no git → commit skipped") honestly in `STATE.md`.

## Durable / scheduled runs

`/loop` runs only while this session is open. To keep a loop running after you close
the session (cloud cron), use `/schedule` instead.

## Example: the `demo/` app

`demo/` is a zero-dependency Node.js TODO CLI (`add` / `list` / `done` / `rm` with
JSON persistence, 7 passing tests) built end-to-end by this loop. See
`demo/.loop/STATE.md` for the full iteration log.

```
cd demo
node todo.js add "write report"
node todo.js list
node --test
```
