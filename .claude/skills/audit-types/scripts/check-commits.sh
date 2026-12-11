#!/usr/bin/env bash
# Run tsc, tsd, lint, and the version check on every first-parent commit in
# <BASE>..HEAD, each in isolation, so a commit that only passes together with a
# later one shows up. A merge counts as one commit: the commits it brings in
# were checked on their own branch.
# Each commit is judged by the check-versions.mjs it ships, else by this script's,
# so a rule tightened later fails no commit that ships its own. Borrows the
# checkout's own node_modules – install the branch's dependencies first.
#
# Usage: check-commits.sh <KIRBY_TYPES_ROOT> <BASE>
set -euo pipefail
scripts=$(cd "$(dirname "$0")" && pwd)

root=$(cd "${1:?Usage: check-commits.sh <KIRBY_TYPES_ROOT> <BASE>}" && pwd)
base=${2:?Usage: check-commits.sh <KIRBY_TYPES_ROOT> <BASE>}
commits=$(git -C "$root" rev-list --reverse --first-parent "$base..HEAD")
[ -n "$commits" ] || { echo "No commits in $base..HEAD."; exit 1; }
tmp=$(mktemp -d)
worktree=$tmp/kt-check-commits

git -C "$root" worktree add --quiet --detach "$worktree" "$base"
trap 'git -C "$root" worktree remove --force "$worktree"; rm -rf "$tmp"' EXIT
ln -s "$root/node_modules" "$worktree/node_modules"

# Without the flag, pnpm reinstalls into the borrowed node_modules and links
# it to the worktree, which the exit trap deletes.
pnpm_opts=--config.verify-deps-before-run=false
status=0
for commit in $commits; do
  git -C "$worktree" checkout --quiet "$commit"
  check_versions=$scripts/check-versions.mjs
  # Older commits ship the skill under its former name, audit-panel-types.
  for skill in audit-types audit-panel-types; do
    shipped=$worktree/.claude/skills/$skill/scripts/check-versions.mjs
    if [ -f "$shipped" ]; then check_versions=$shipped; break; fi
  done
  if output=$( (cd "$worktree" && pnpm $pnpm_opts exec tsc --noEmit -p . && pnpm $pnpm_opts -s test && pnpm $pnpm_opts -s lint && node "$check_versions" .) 2>&1); then
    echo "OK   $(git -C "$root" log --oneline -1 "$commit")"
  else
    echo "FAIL $(git -C "$root" log --oneline -1 "$commit")"
    echo "$output" | tail -n 20
    status=1
  fi
done
exit $status
