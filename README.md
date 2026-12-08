# Crispwit

[![CI](https://github.com/godmarch33/crispwit/actions/workflows/ci.yml/badge.svg)](https://github.com/godmarch33/crispwit/actions/workflows/ci.yml) [![CodeQL](https://github.com/godmarch33/crispwit/actions/workflows/codeql.yml/badge.svg)](https://github.com/godmarch33/crispwit/actions/workflows/codeql.yml)

Daily 5-minute thinking challenge (money, odds, data, AI literacy) for US adults.
Next.js 16 · TypeScript · Tailwind CSS v4.

Brand identity: crispwit.com · GitHub `crispwit` · npm `@crispwit/*` · @crispwit (YouTube: @crispwitapp).

## Development

```bash
npm install
npm run dev            # http://localhost:3000, token preview at /design
npm run typecheck      # route types (next typegen) + tsc
npm test               # unit tests (npm run test:watch to watch, npm run test:coverage for coverage)
npm run content:check  # validate content/days/*.json (also runs before every build)
npm run docs           # API docs into docs-site/
npm run build          # standalone build; npm start serves it, npm run package packs it into dist/
npm run smoke          # Playwright smoke flow against BASE_URL (default http://localhost:3124)
```

CI, artifacts, releases and docs publishing: [docs/ci-cd.md](docs/ci-cd.md).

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
