#!/usr/bin/env bash
# Entry point of the dev container (compose.yaml, docs/environments.md). Installs dependencies when
# package-lock.json differs from the one installed last, then runs the container's command, so new or
# pulled dependencies need a restart, not an image rebuild.
set -euo pipefail

installed=node_modules/.installed-package-lock.json

if ! cmp -s package-lock.json "$installed"; then
  npm ci
  cp package-lock.json "$installed"
fi

exec "$@"
