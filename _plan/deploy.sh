#!/bin/sh
# Puts the last commit on main live at 100x-curriculum.vercel.app, and refuses when something is broken.
#   sh _plan/deploy.sh           check, push, check the live site
#   sh _plan/deploy.sh --check   check only, nothing goes live
# Vercel puts every push to main live by itself, so use this instead of git push: a plain push skips the checks.
# Only committed work is checked and pushed, so another session's half-finished files never ship.
# The checks are in _plan/verify/checks.md; pictures of what broke land in _plan/verify/proof/.
set -e
cd "$(dirname "$0")/.."
root=$(pwd)
sha=$(git rev-parse HEAD)
git fetch -q origin main
if ! git merge-base --is-ancestor origin/main "$sha"; then echo "Someone pushed newer work. Pull it first." >&2; exit 1; fi
tree=$(mktemp -d)/site
git worktree add -q --detach "$tree" "$sha"
trap 'cd "$root"; git worktree remove --force "$tree"' EXIT INT TERM
check="$tree/c8/verify-my-app/check.mjs"
if ! node "$check" _plan/verify/checks.md --folder "$tree"; then echo "Something broke: nothing went live." >&2; exit 1; fi
[ "$1" = "--check" ] && exit 0
[ "$(git branch --show-current)" = main ] || { echo "This is not the main branch: nothing went live." >&2; exit 1; }
git log --format='Going live: %h %s' "origin/main..$sha" | cut -c1-110
git push -q origin "$sha:refs/heads/main"
state=pending; n=0
while [ "$state" = pending ] && [ $n -lt 60 ]; do sleep 5; n=$((n+1)); state=$(gh api "repos/{owner}/{repo}/commits/$sha/status" --jq .state || echo pending); done
[ "$state" = success ] || { echo "Pushed, but Vercel did not finish ($state). Look at: vercel ls" >&2; exit 1; }
echo "Live. Now the live site:"
node "$check" _plan/verify/checks.md --no-pages
