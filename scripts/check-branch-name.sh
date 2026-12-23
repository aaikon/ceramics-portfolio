#!/bin/sh
# Validates the current branch name against the project's branch convention:
#   <type>/<short-kebab-description>
# where <type> is a Conventional Commits type. main and dev are allowed as-is.

branch=$(git symbolic-ref --short HEAD 2>/dev/null) || exit 0 # detached HEAD

case "$branch" in
  main|dev) exit 0 ;;
esac

pattern='^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert|release|hotfix)/[a-z0-9]+(-[a-z0-9]+)*$'

if ! printf '%s' "$branch" | grep -Eq "$pattern"; then
  echo "✖ Branch name '$branch' does not follow the convention <type>/<kebab-case-description>." >&2
  echo "  Types: feat fix docs style refactor perf test build ci chore revert release hotfix" >&2
  echo "  Example: feat/gallery-grid, fix/lightbox-focus-trap" >&2
  exit 1
fi
