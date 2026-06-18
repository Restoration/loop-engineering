#!/usr/bin/env bash
# Link the repo's loop-dev skill into the user-wide skills dir so Claude Code can
# discover it from any project. The REPO copy is canonical; the user-wide entry is
# just a symlink. Re-run after cloning the repo to a new machine.
set -euo pipefail

REPO_SKILL="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/.claude/skills/loop-dev"
USER_SKILL="${HOME}/.claude/skills/loop-dev"

if [ ! -d "$REPO_SKILL" ]; then
  echo "error: canonical skill not found at $REPO_SKILL" >&2
  exit 1
fi

mkdir -p "${HOME}/.claude/skills"

# Replace any existing entry (dir or stale link) with a fresh symlink.
if [ -e "$USER_SKILL" ] || [ -L "$USER_SKILL" ]; then
  rm -rf "$USER_SKILL"
fi
ln -s "$REPO_SKILL" "$USER_SKILL"

echo "linked: $USER_SKILL -> $(readlink "$USER_SKILL")"
