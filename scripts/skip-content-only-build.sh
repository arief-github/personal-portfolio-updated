#!/usr/bin/env bash
# Vercel "Ignored Build Step": 0 skips the build, 1 builds.
#
# The site reads the vault from GitHub Pages, so a commit that only changes the
# vault needs no build. Building anyway is harmful: it starts before GitHub
# Pages has the new content and puts the old content back online.
previous="$VERCEL_GIT_PREVIOUS_SHA" # commit of the last successful deployment
[ -n "$previous" ] || exit 1

# Vercel clones only 10 commits, which may not reach that far back.
if ! git cat-file -e "$previous^{commit}" 2>/dev/null; then
  git fetch --quiet --depth=1 \
    "https://github.com/$VERCEL_GIT_REPO_OWNER/$VERCEL_GIT_REPO_SLUG.git" "$previous" || exit 1
fi
git diff --quiet "$previous" HEAD -- . ':(exclude)portfolio-content' || exit 1
