---
name: release
description: Release dev to production by opening a PR from dev into main. Use when the user asks to release, ship to prod, deploy, or promote dev to main.
---

# Release dev → main

1. `git fetch origin` and confirm `dev` is ahead of `main`: `git log --oneline origin/main..origin/dev`. If empty, say there is nothing to release and stop.
2. Make sure CI on `dev` is green: `gh run list --branch dev --limit 1`.
3. Group the commits from step 1 by Conventional Commit type (Features, Fixes, Other) for the PR body.
4. Open the PR: `gh pr create --base main --head dev --title "chore(release): <YYYY-MM-DD>" --body "<grouped changelog>"`.
   Start the body with: `> **Merge with "Create a merge commit"**, not squash.`
5. Report the PR URL. Do not merge; the user merges releases. Remind them to use **Create a merge commit**: a squashed release makes `main` and `dev` drift apart.

## Hotfixes

For an urgent production fix: branch `hotfix/<description>` from `main`, PR it into `main`, and after it merges open a PR from `main` into `dev` so `dev` doesn't lose the fix.
