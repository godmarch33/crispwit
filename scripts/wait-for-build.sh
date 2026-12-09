#!/usr/bin/env bash
# Waits until a deployed site serves the given Next build: every build answers
# /_next/static/<BUILD_ID>/_buildManifest.js for its own BUILD_ID only (the artifact keeps it in .next/BUILD_ID).
# Usage: bash scripts/wait-for-build.sh <base-url> <build-id> <timeout-seconds>
# WAIT_INTERVAL sets the seconds between checks (default 10).
set -euo pipefail

base_url=${1%/}
build_id=$2
timeout_seconds=$3
interval=${WAIT_INTERVAL:-10}
probe="${base_url}/_next/static/${build_id}/_buildManifest.js"
deadline=$((SECONDS + timeout_seconds))

until curl --silent --fail --output /dev/null --max-time 30 "$probe"; do
  if ((SECONDS >= deadline)); then
    echo "wait-for-build: build ${build_id} did not appear at ${base_url} within ${timeout_seconds}s" >&2
    exit 1
  fi
  sleep "$interval"
done

echo "wait-for-build: build ${build_id} is live at ${base_url}"
