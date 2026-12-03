#!/bin/sh
# Deploys the last commit on this branch to 100x-curriculum.vercel.app, and refuses when something is broken.
#   sh _plan/deploy.sh           check, deploy, check the live site
#   sh _plan/deploy.sh --check   check only, nothing goes live
# Only committed work is checked and deployed, so another session's half-finished files never ship.
# The checks are in _plan/verify/checks.md; pictures of what broke land in _plan/verify/proof/.
set -e
cd "$(dirname "$0")/.."
root=$(pwd)
git fetch -q origin main
if ! git merge-base --is-ancestor origin/main HEAD; then echo "Someone pushed newer work. Pull it first, or this deploy would remove it from the live site." >&2; exit 1; fi
tree=$(mktemp -d)/site
git worktree add -q --detach "$tree" HEAD
trap 'cd "$root"; git worktree remove --force "$tree"' EXIT INT TERM
check="$tree/c8/verify-my-app/check.mjs"
if ! node "$check" _plan/verify/checks.md --folder "$tree"; then echo "Something broke: nothing was deployed." >&2; exit 1; fi
[ "$1" = "--check" ] && exit 0
mkdir -p "$tree/.vercel" && cp .vercel/project.json "$tree/.vercel/"
(cd "$tree" && vercel deploy --prod --yes >/dev/null)
echo "Deployed $(git log -1 --format='%h %s' | cut -c1-90). Now the live site:"
node "$check" _plan/verify/checks.md --no-pages
