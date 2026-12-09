# Serves the CI build artifact (docs/ci-cd.md, «Артефакт сборки») as a container; the test environment on Render
# runs it (docs/environments.md). The build context is a folder holding the unpacked artifact, crispwit/.
# Pinned by digest like docker/dev; scripts/toolchain.test.ts checks the Node major.
FROM node:24.23.0-bookworm-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f

LABEL org.opencontainers.image.source="https://github.com/godmarch33/crispwit" \
      org.opencontainers.image.description="Crispwit: the CI build artifact served by node server.js"

# The host may override PORT (Render sets 10000).
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000

WORKDIR /app
# The server writes its cache under .next, so the files belong to the user it runs as.
COPY --chown=node:node crispwit/ ./
USER node
EXPOSE 3000
# Next's server listens on HOSTNAME. Render, like any Kubernetes host, sets it to the pod's name and overrides an
# ENV value, so the server would listen on that name only and the proxy would answer 502. The command sets it.
CMD ["env", "HOSTNAME=0.0.0.0", "node", "server.js"]
