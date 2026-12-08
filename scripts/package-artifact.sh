#!/usr/bin/env bash
# Packs the standalone build into dist/crispwit-<version>-<commit>.tar.gz with a SHA-256 checksum.
# Run after `npm run build` (its postbuild step copies .next/static and public/ into .next/standalone).
# The archive runs anywhere with Node (see .nvmrc):
#   tar -xzf crispwit-*.tar.gz && PORT=3000 node crispwit/server.js
# Secrets are never packed: .env files are removed, the host provides environment variables.
# Uses GNU tar flags for a reproducible archive (same commit -> same bytes); run it on Linux or in CI.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ ! -f .next/standalone/server.js || ! -d .next/standalone/.next/static ]]; then
  echo "package-artifact: .next/standalone is missing or has no static files; run npm run build first" >&2
  exit 1
fi

version=$(node -p 'require("./package.json").version')
commit=$(git rev-parse HEAD)
committed_at=$(git log -1 --format=%ct)
name="crispwit-${version}-${commit:0:12}"
stage="dist/stage/crispwit"

rm -rf dist
mkdir -p "$stage"
cp -R .next/standalone/. "$stage/"
rm -f "$stage/.env" "$stage/.env.production"

cat > "$stage/build-info.json" <<JSON
{
  "name": "crispwit",
  "version": "${version}",
  "commit": "${commit}",
  "ref": "${GITHUB_REF_NAME:-$(git rev-parse --abbrev-ref HEAD)}",
  "committedAt": "$(date -u -d "@${committed_at}" +%Y-%m-%dT%H:%M:%SZ)",
  "node": "$(node --version)"
}
JSON

tar --sort=name --mtime="@${committed_at}" --owner=0 --group=0 --numeric-owner \
  -czf "dist/${name}.tar.gz" -C dist/stage crispwit
rm -rf dist/stage
(cd dist && sha256sum "${name}.tar.gz" > "${name}.tar.gz.sha256")

if [[ -n "${GITHUB_OUTPUT:-}" ]]; then echo "name=${name}" >> "$GITHUB_OUTPUT"; fi
echo "package-artifact: dist/${name}.tar.gz ($(du -h "dist/${name}.tar.gz" | cut -f1))"
