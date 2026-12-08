# CLAUDE.md

Guidance for AI agents and developers working in this repository.

## What this is

Public, reproducible foundational research for qmu.co.jp. Research topics ship as
runnable code under `packages/`; result pages are Markdown under
`docs/research-reports/` (English) and `docs/llm-foundation/` (Japanese), built
into the research site with plggpress. Nothing is copied to the corporate site
(`qmu-co-jp`) any more: the export was retired on 2026-12-08.

## Conventions

- **No workspaces.** `packages/tech/` and `packages/industry/` are each a single,
  independent npm project with its own `package-lock.json` and `tsconfig.json`.
  There is no root `package.json`. See `docs/adr/`.
- **One npm project per group, topics as subfolders.** A new research topic is a
  subfolder under a package's `src/`, not a new package. See the package
  `TEMPLATE.md` files.
- **Layered `src/`.** Per the coding-standards policy, keep pure logic in
  `domain/`, thin CLI runners in `entrypoints/`, and external SDK access behind
  anti-corruption layers in `vendors/`.
- **One runner.** All common operations run through `make`; CI invokes the same
  targets. Do not put build logic inline in workflow YAML.
- **Objective docs.** Write reports and docs in factual, verifiable language.
- **Proposal-first research.** A new or changed research topic starts from
  `docs/research-development-guideline.md`: the agent proposes cadence,
  subjects, metrics, cost/trial-count range, and accumulated history for
  developer approval before building; articles ship as a compact snapshot
  over dated uniform trial reports.

## Commands

Run `make help`. Common: `make install`, `make build`, `make test`, `make lint`,
`make docs`.

## Orchestration (control-master operation)

Since 2026-07-18, this repository orchestrates its own missions the way the
strategy HQ does. The session on the primary checkout
(`~/projects/research`, branch `main`) is the **control master**; it does not
edit files itself.

- **All writes happen on topic desks.** A desk is a worktree of this repository
  at `.worktrees/<topic>/` (already gitignored). One desk per session — never
  send two agents to the same desk. Branches are always cut with the **literal**
  name `work-YYYYMMDD-HHMMSS`; a guard rejects variable expansion in branch
  names. Desk conventions live in
  [.workaholic/desk-rules.md](.workaholic/desk-rules.md).
- **Parallel-first.** When independent work is visible (multiple desks to
  drive, drafting, investigation), fan it out to background agents at once
  instead of serializing. The control master keeps only the gates:
  AskUserQuestion for dispositions, PR merge approval, and integration of
  results.
- **Desk liveness is judged only by the launch ledger.** A subagent's Edit
  writes have no process, so `ps` shows nothing and md5 looks static between
  edits; neither proves a desk is unattended. A desk is free only when the
  ledger shows zero agents sent to it. To recover a stalled agent, either
  resume it or launch a replacement — never both.
- **`make` targets report failures — fixed, and guarded.** `make test`, `build`,
  `lint`, `install` and `format` used to run `@for p in $(PACKAGES); do (cd $$p
  && npm test); done`, whose exit status is the **last** iteration's, so a
  failure in `packages/tech` (first in `PACKAGES`) was structurally masked —
  `main` was genuinely red at `0b09ddc` while CI reported green. They now share
  one status-accumulating `for_each_package` shape that runs every package,
  names each one that failed, and returns non-zero. `make gate`
  (`scripts/check-make-gate.sh`, run first in `ci.yml`) proves this against a
  scratch fixture with the failure in first, middle and last position, so the
  masking cannot return unnoticed.
  Still prefer bare, unmasked exit codes when verifying — no `| tail`, no
  `|| true` — and note `packages/industry` has zero test files with
  `--passWithNoTests`, so its green is weak evidence on its own.
- **Agents merge their own PRs; they never deploy.** A unit reaches its pull
  request through /report, and a `review` unit is then merged by the run itself
  once the branch-safety scan verdict is `pass` — no human confirmation, and the
  claim is torn down with it. Quality is gated downstream at the `release/*` QA
  window, not at merge time (mission
  `auto-merge-propose-and-implement-prs-under-a-dev-release-branch-split`,
  2026-08-11, which superseded the earlier stop-at-the-PR rule this bullet used
  to state). A scan finding is the one thing that holds a PR open: a `secret`
  finding hard-stops the unit, and a `size`/`leak` finding demotes it to the PR
  path, because overriding either is a human ruling an unattended run does not
  have. **Deploying is a separate, developer-instructed act**: an `auto` unit
  ships through /ship, which drafts the unit's deployment plan and merges but
  deploys nothing. Do not close work with a raw `gh pr create` plus an ad-hoc
  merge request — /report opens the PR, and the merge goes through the REST API
  (`gh-rest.sh api repos/<slug>/pulls/<n>/merge --method PUT`), never the
  GraphQL-backed `gh pr merge`.
- **Ledger indexes merge by union — never hand-resolve them.** Every desk appends
  its line at the top of `.workaholic/**/index.md`, so two branches recording their
  own work always collided there; one week cost seven identical hand-resolutions,
  none a real disagreement. `.gitattributes` now marks those indexes `merge=union`
  (git's built-in driver, no per-clone config), so the local catch-up merge keeps
  both sides' lines and reports nothing. Because union is silent, `make ledger`
  (`scripts/check-workaholic-indexes.sh`, in `ci.yml`) is the guard: every index
  entry must point at a file that exists and every file must be listed exactly
  once, so an entry dropped or duplicated by a merge fails CI by name. It found 12
  stories and one feedback record already missing from their indexes when it was
  written. Note github.com ignores `.gitattributes` when IT merges a pull request —
  this works because the desk merges `main` locally before pushing.

- **The npm that installs is pinned, and `make install` must change nothing.**
  Each `package.json` declares `engines` (`node >=22 <23`, `npm >=10.9 <11`) — the
  toolchain its lockfile was written by — because npm versions disagree about the
  lockfile *format*, not only about resolution: npm 11 writes `libc` arrays that
  npm 10 strips out again, so a checkout installed with the wrong npm hands every
  contributor three modified lockfiles and 75 lines of diff that move no dependency
  version. `make lockfiles` (`scripts/check-lockfile-stability.sh`, in `ci.yml`
  right after Install) runs the install and fails by name if any manifest was
  rewritten, and prints the `node -v` / `npm -v` the runner resolved. If it fails
  for you, install with the declared npm — do not commit the churn, and do not
  revert `engines` without regenerating all three lockfiles in the same change.

- **Shell traps in this environment.** `noclobber` is set (use `>|` to
  overwrite); `cp` and `rm` are aliased (`cp -i`, trash-move) — use `/bin/cp`
  and `/bin/rm` deliberately; `diff` is aliased to nvim — use `/usr/bin/diff`;
  the shared scratchpad needs unique filenames; and `commit.sh` both drops
  unlisted new files and disables `add -u` when files are listed — stage
  everything first, run it with `--skip-staging`, then verify the commit stat.

## Deploy

This repository has four delivery surfaces:

1. **Preview site** — the site is built by **plggpress**, the same generator as
   the other qmu documentation sites (plgg, qmu.co.jp). `docs/site.config.ts`
   is the one config; `docs/build.mjs` runs `plggpress build` once per locale:
   Japanese from `docs/llm-foundation/` at `/ja/`, English from
   `docs/research-reports/` at `/en/`. A page's route is its path inside its
   content directory — there is no rewrite layer — so the two locales mirror
   (`/en/<base>` ↔ `/ja/<base>`) and the language
   switcher lands on the same study. The sidebar order and labels come from
   `packages/tech/src/research/domain/site.ts`. Each locale is its own build, so
   pages link only within their own language (`pageLink`); plggpress's dead-link
   check fails `make build` on any broken one. Images are written once beside
   the English pages and `build.mjs` copies `research-reports/images/` into
   both locales. The dated frames under `history/` are data the trend charts
   read, not site pages (`srcExclude`), and articles no longer link them. `make docs` runs `plggpress dev` (Japanese; `SITE_LOCALE=en` for
   English). The project documents (ADRs, glossary, guideline) are repository
   documents, not site pages.
2. **Foundational research** — each topic is runnable through `npm run research
   -- <topic> --real` or its topic-specific npm script. After a run, use
   `npm run research:archive -- <topic> --generated-at <iso>` to keep the
   current English Markdown, data artifact when present, and Japanese Markdown as
   a dated frame under `docs/research-reports/history/<topic>/<timestamp>/`.
   `npm run research:translate-report -- <topic> --estimate` prices the
   full-report Japanese translation; running it without `--estimate` writes the
   Japanese page configured in the shared metadata. That write needs
   `ANTHROPIC_API_KEY` — without it the command **refuses and writes nothing**,
   rather than overwriting the page with the deterministic stub as it did until
   2026-08-18; pass `--fixture` to write the stub deliberately. `npm run research:site --
   write-indexes` regenerates the English and Japanese indexes from the same
   metadata.
3. **Hosted staging preview** — the same plggpress build, served from a
   Cloudflare Worker so a report is reviewable by URL without a checkout. See
   *Staging preview* below.

4. **Production site** — the same build with `SITE_TARGET=production`, served
   at `https://research.qmu.co.jp`. See *Production site* below.

Surfaces 1, 3 and 4 are the same site: `docs/` previewed locally and the same
build hosted.

### Production site (Cloudflare Worker)

- **URL** — `https://research.qmu.co.jp`, served by the `qmu-research-site`
  Worker (`docs/wrangler.production.jsonc`). That Worker and hostname used to be
  deployed from `qmu-co-jp`; this repository owns them since 2026-12, and
  qmu.co.jp no longer carries research pages.
- **Indexable** — the production build writes `robots.txt` with `Allow: /`;
  the root redirect page stays `noindex` but lets crawlers follow into `/ja/`
  and `/en/`.
- **Deploy** — not on merge. A developer releases with
  `CLOUDFLARE_ACCOUNT_ID=<qmu account> make deploy-production` from an up-to-date
  `main`, using a local `wrangler login` or `CLOUDFLARE_API_TOKEN`. Confirm with
  `curl -s https://research.qmu.co.jp/ja/` (200) and `/robots.txt`.

### Staging preview (Cloudflare Worker)

- **URL** — `https://staging-research.qmu.co.jp`, serving the site built from
  `main`'s latest merge. It is the Worker's only hostname; `workers_dev` is off,
  so there is no second address serving the same content.
- **Access** — open to anyone with the URL, deliberately. This repository is
  public, so the staging site renders nothing that is not already readable at
  `github.com/qmu/research` at the same commit; an access gate would add no
  confidentiality. **If this repository is ever made private, that reasoning
  expires and the access rule must be decided again before the next deploy.**
- **Not indexable** — every response carries `X-Robots-Tag: noindex, nofollow`
  (the root `_headers` that `docs/build.mjs` writes for non-production builds).
  `robots.txt` says `Disallow: /` too, but Cloudflare may serve its managed
  robots.txt instead, so the header is the guard. Search visibility, not
  access, is the real risk here: drafts on `main` must not be indexed as
  finished articles.
- **Deploy** — `make deploy-docs` builds the site and deploys it to the
  `research-docs-staging` Worker. The whole path lives in the Makefile and
  `docs/wrangler.jsonc`; nothing invokes wrangler flags from a workflow file
  ("one runner"). `npm --prefix docs run deploy:dry` packages the built `dist`
  without contacting Cloudflare.
- **Automatic deploy** — the `deploy` job in `.github/workflows/ci.yml` runs
  `make deploy-docs` on every push to `main` in `qmu/research`, after the
  `check` job's gates pass. Pull requests — including from forks — run no deploy
  and need no secret. A failed deploy fails the workflow run.
- **Credentials** — repository secrets `CLOUDFLARE_API_TOKEN` (a Cloudflare API
  token with Workers Scripts: Edit on the qmu account) and
  `CLOUDFLARE_ACCOUNT_ID`. They are provisioned by whoever holds the qmu
  Cloudflare account — the same account that hosts `qmu-co-jp` — and are passed
  only into the deploy step's environment, never into the tree and never into a
  `run:` string. `make deploy-docs` fails immediately and names the missing
  variable rather than exiting zero.
- **Recovery** — every merge deploys, so a merge that lands broken content is
  live until the next one. To roll back, re-run the `deploy` job on the last good
  `main` commit, or run `make deploy-docs` from that commit locally.

CI must be green before merge to `main` (type-check, tests, lint, dependency
audit).
