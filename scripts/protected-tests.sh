#!/usr/bin/env bash
# Guards the protected tests: component tests (src/**/*.test.tsx and their setup), e2e and pixel tests
# (e2e/, its baselines and playwright.config.ts). They define correct behavior and design, so a branch may
# add them freely but changes or deletes them only with the founder's approval (CLAUDE.md, docs/testing.md).
# Usage: bash scripts/protected-tests.sh <base>   e.g. origin/main locally, HEAD^1 on a PR merge commit in CI.
# APPROVED=true (the PR's "tests-approved" label) turns the failure into a notice.
set -euo pipefail
cd "$(dirname "$0")/.."

base="${1:?usage: protected-tests.sh <base ref>}"
changed=$(git diff --name-status --diff-filter=MDR "$base" HEAD -- \
  e2e/ playwright.config.ts src/test/setup-dom.ts ':(glob)src/**/*.test.tsx')

if [[ -z "$changed" ]]; then
  echo "Protected tests: nothing changed or deleted."
  exit 0
fi

echo "Protected tests changed or deleted (M modified, D deleted, R renamed):"
echo "$changed"
if [[ "${APPROVED:-false}" == "true" ]]; then
  echo "::notice title=Protected tests changed::Approved with the tests-approved label."
  exit 0
fi
echo "::error title=Protected tests changed::Change them only when the behavior they check is wrong; explain why in the PR, and the founder adds the tests-approved label."
exit 1
