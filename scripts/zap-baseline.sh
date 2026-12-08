#!/usr/bin/env bash
# OWASP ZAP baseline scan (passive DAST) of a running app: crawls it and checks every response for the
# misconfigurations, leaks and weak headers behind the OWASP Top 10. Rules and accepted alerts: .zap/rules.tsv.
# Usage: start the app (PORT=3124 npm start), then npm run scan:web. TARGET overrides the address.
# Fails on any alert marked FAIL in the rules file; WARN alerts are listed in the report only.
# Reports (HTML, JSON, Markdown) go to reports/zap/.
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE="ghcr.io/zaproxy/zaproxy:stable@sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c" # 2.17.1
TARGET="${TARGET:-http://127.0.0.1:3124/}"

mkdir -p reports/zap
cp .zap/rules.tsv reports/zap/rules.tsv
chmod -R a+rwX reports/zap # the scanner runs as its own user inside the container

docker run --rm --network host -v "$PWD/reports/zap":/zap/wrk:rw "$IMAGE" \
  zap-baseline.py -t "$TARGET" -c rules.tsv -I \
  -r zap-report.html -J zap-report.json -w zap-report.md
