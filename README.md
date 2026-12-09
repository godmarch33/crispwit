# Crispwit

[![CI](https://github.com/godmarch33/crispwit/actions/workflows/ci.yml/badge.svg)](https://github.com/godmarch33/crispwit/actions/workflows/ci.yml) [![CodeQL](https://github.com/godmarch33/crispwit/actions/workflows/codeql.yml/badge.svg)](https://github.com/godmarch33/crispwit/actions/workflows/codeql.yml)

Daily 5-minute thinking challenge (money, odds, data, AI literacy) for US adults.
Next.js 16 · TypeScript 7 · Tailwind CSS v4 · Node 24.

Brand identity: crispwit.com · GitHub `crispwit` · npm `@crispwit/*` · @crispwit (YouTube: @crispwitapp).

## Development

The dev environment runs in Docker Compose (`compose.yaml`); `make` lists the shortcuts.

```bash
make up                # dev server at http://localhost:3000 (installs dependencies on first start)
make check             # all checks and the production build in the container (npm run check)
make start             # production build served at http://localhost:3001
make down              # stop
```

Without Docker: Node 24 (`.nvmrc`: `nvm use`). TypeScript 7 runs side by side with the TypeScript 6.0 API that ESLint and TypeDoc need; editor setup is in [docs/ci-cd.md](docs/ci-cd.md#node-и-typescript).

```bash
npm ci
npm run dev            # http://localhost:3000, token preview at /design
npm run check          # lint, types, tests with coverage, tokens, content, docs, build
npm run typecheck      # route types (next typegen) + tsc (TypeScript 7)
npm test               # unit and component tests (npm run test:watch to watch, npm run test:coverage for coverage)
npm run content:check  # validate content/days/*.json (also runs before every build)
npm run docs           # API docs into docs-site/
npm run build          # standalone build; npm start serves it, npm run package packs it into dist/
npm run e2e            # Playwright e2e against the build (starts npm start itself)
npm run visual         # pixel tests in the pinned Playwright container (visual:update redraws baselines)
npm run scan:code      # Semgrep OWASP Top 10; npm run scan:web runs ZAP against a running build
```

Environments: dev runs in Docker Compose (above), preview is a Netlify Deploy Preview of every pull request, test runs the CI artifact of every merge to main on Render, production comes with L2. Shortcuts, adding dependencies and services, phone access over Wi-Fi and the test environment: [docs/environments.md](docs/environments.md).

CI, artifacts, releases and docs publishing: [docs/ci-cd.md](docs/ci-cd.md). Tests and the protected-tests rule: [docs/testing.md](docs/testing.md). Security checks and OWASP Top 10: [docs/security.md](docs/security.md).

## Design tokens: palette D "Petrol & Amber"

`src/styles/tokens.json` is the single source of truth (light + dark).

```bash
npm run tokens        # regenerate src/styles/tokens.css (CSS vars --cw-* + Tailwind utilities)
npm run tokens:check  # WCAG contrast + CIEDE2000 separation under protan/deutan/tritan simulation
```

Rules:
- `primary` (petrol) is the brand and the main action colour.
- `win` (amber) is reserved for tasks the user solved **without help**. Never use it for generic CTAs.
- Game states `win` / `hint` / `missed` / `star` are for fills, icons and charts. Text stays `ink` / `ink-muted`.
- Share card emoji: 🟧 solved · 🟦 hint · ⬛ missed · ⭐ perfect · ⬜ not played.
- Every pair of game states stays ≥ 15 ΔE00 apart under all three colour-blindness simulations; `tokens:check` fails otherwise.
