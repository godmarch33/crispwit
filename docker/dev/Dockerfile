# Dev environment image (compose.yaml, docs/environments.md): Node from .nvmrc and Python for tokens:check.
# The code and node_modules stay on the host and are mounted in, so the image holds the tools only.
# Pinned by digest and updated by hand (docs/environments.md); scripts/toolchain.test.ts checks the Node major.
FROM node:24.23.0-bookworm-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f

RUN apt-get update \
  && apt-get install --yes --no-install-recommends python3 \
  && rm -rf /var/lib/apt/lists/*

ENV NEXT_TELEMETRY_DISABLED=1 \
    npm_config_cache=/tmp/npm-cache \
    npm_config_update_notifier=false

WORKDIR /app
USER node
