#!/usr/bin/env bash
# Runs Playwright tests in the pinned official Playwright image, so pixel baselines are drawn
# by the same Chromium, fonts and libraries on every machine and in CI.
# Usage: bash scripts/playwright-docker.sh [playwright test args], e.g. --project visual --update-snapshots
# Without BASE_URL, Playwright starts the standalone server inside the container (run npm run build first).
# The image tag must match @playwright/test in package.json; upgrade both together (docs/testing.md).
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE_VERSION="1.65.2"
IMAGE="mcr.microsoft.com/playwright:v${IMAGE_VERSION}-noble@sha256:d25b33f3d4d72b7cdc149823ebe8ced8df5d9cd2ceb543cfc92e1bfac071d2e5"

installed=$(node -p 'require("@playwright/test/package.json").version')
if [[ "$installed" != "$IMAGE_VERSION" ]]; then
  echo "playwright-docker: @playwright/test is $installed but the image is $IMAGE_VERSION; update IMAGE in $0" >&2
  exit 1
fi

# Host network: the tests reach a server started on the host (CI) or inside the container (local).
docker run --rm --ipc=host --network host \
  --user "$(id -u):$(id -g)" -e HOME=/tmp -e CI -e BASE_URL \
  -v "$PWD":/work -w /work \
  "$IMAGE" npx playwright test "$@"
