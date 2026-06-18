# Decision principles

> The `loop-dev` loop reads this before each iteration to make autonomous calls.
> Edit these to steer the loop without babysitting it. When a decision is NOT
> covered here, the loop must stop and ask.

## Defaults the loop may assume

1. **Smallest reversible step wins.** Prefer the change that's easy to undo.
2. **Tests/typecheck must pass** before a task is marked done. No green, no done.
3. **Match existing code** — naming, structure, libraries already in the repo.
   Don't introduce a new framework or dependency without a Pending task for it.
4. **No scope creep.** Discovered work becomes new `- [ ]` items, not bigger tasks.
5. **Keep commits atomic** — one task, one commit, concise message.

## Always stop and ask (never decide alone)

- Product direction / what feature to build next.
- Adding paid services, secrets, API keys, or anything touching money.
- Destructive or irreversible actions (data deletion, force-push, schema drops).
- Deploying or pushing to a remote.
- Anything outside the target app directory.

## Project-specific rules

- Zero runtime dependencies. Node.js stdlib only.
- Tests use the built-in `node --test` runner. Verify command: `node --test`.
- Persist data to `.todos.json` in the app dir (gitignore-able, not committed).
