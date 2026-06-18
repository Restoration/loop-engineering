# Backlog

> Fuel for the `loop-dev` autonomous loop. Each iteration takes the first task under
> **Pending**. Keep tasks small (≈ <1 hr) and give each a verifiable done-check.
>
> States: `- [ ]` pending · `- [x]` done · `- [!]` blocked (needs human input)

## Goal

A tiny zero-dependency Node.js command-line TODO manager. Add, list, complete, and
remove tasks; data persists to a local JSON file. For solo CLI use.

## Pending

(empty — milestone complete)

## Done

- [x] Scaffold project — `node todo.js` prints usage & exits 0; `node --test` green.
- [x] Storage layer — `load()`/`save()` round-trip `.todos.json`; missing file → `[]`.
- [x] `add <text>` command — appends `{text,done:false}` and persists.
- [x] `list` command — numbered output with `[ ]`/`[x]` markers (`format`).
- [x] `done <n>` command — flips status; errors on bad index.
- [x] `rm <n>` command — removes item, indices stay valid; errors on bad index.

## Blocked
