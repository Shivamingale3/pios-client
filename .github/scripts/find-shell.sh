#!/usr/bin/env bash
# Finds a finished iPhone app with the same native parts, and prints its artifact's id (or nothing).
# Usage: find-shell.sh <artifact name>. Needs GH_TOKEN, GITHUB_REPOSITORY and GITHUB_REPOSITORY_ID.
set -euo pipefail

name=$1

# This repo is public: anyone can open a pull request from a fork, and its build leaves artifacts here
# too. Only ones built from this repo's own branches may ever end up inside the app.
gh api "repos/${GITHUB_REPOSITORY}/actions/artifacts?name=${name}&per_page=100" |
  jq -r --arg name "$name" --argjson repo "$GITHUB_REPOSITORY_ID" '
    [.artifacts[]
      | select(.name == $name and .expired == false)
      | select(.workflow_run.repository_id == $repo and .workflow_run.head_repository_id == $repo)]
    | sort_by(.created_at) | last | .id // empty'
