# Serves the CI build artifact (docs/ci-cd.md, «Артефакт сборки») as a container; the test environment on Render
# runs it (docs/environments.md). The build context is a folder holding the unpacked artifact, crispwit/.
# Pinned by digest like docker/dev; scripts/toolchain.test.ts checks the Node major.
FROM node:24.23.0-bookworm-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f

LABEL org.opencontainers.image.source="https://github.com/godmarch33/crispwit" \
      org.opencontainers.image.description="Crispwit: the CI build artifact served by node server.js"

# HOSTNAME: listen on every interface, not on the container's name. The host may override PORT.
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

WORKDIR /app
# The server writes its cache under .next, so the files belong to the user it runs as.
COPY --chown=node:node crispwit/ ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]
