#!/usr/bin/env bash
# OWASP Top 10 code scan (SAST): Semgrep with its OWASP Top 10 ruleset over the files tracked by git
# (app code, scripts, workflows, Dependabot config). Any finding fails the scan.
# Usage: npm run scan:code. Results: terminal and reports/semgrep/owasp.sarif (CI uploads it to code scanning).
# The image is pinned; the ruleset comes from the Semgrep registry, so new rules apply without a code change.
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE="semgrep/semgrep:1.187.0@sha256:0c8dfa7aa1ca8c50233ec9110e8cd88d139dedd603d56507493f74c6f4b3e062"

mkdir -p reports/semgrep
docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD":/src -w /src "$IMAGE" \
  semgrep scan --config p/owasp-top-ten --metrics=off --error --sarif-output=reports/semgrep/owasp.sarif "$@"
