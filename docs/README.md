# docs

Documentation for the research monorepo.

- `research-reports/` — the English site content and the pipeline's artifacts
  (data, history, images). Built by plggpress at `/en/`.
- `llm-foundation/` — the Japanese site content, built by plggpress at `/ja/`
  and published to the corporate site.
- `site.config.ts`, `build.mjs` — the plggpress site config and build.
- `adr/` — architecture decision records.
- `research-development-guideline.md` — the proposal-first protocol and the
  snapshot/history article structure.
- `glossary.md` — the project glossary (one concept, one word).
- `dependency-decisions.md` — the dependency-decision log.

The site is built by plggpress (`npm run build` here, or `make build`).
