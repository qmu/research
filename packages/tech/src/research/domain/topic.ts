/**
 * The per-topic research pipeline's shared vocabulary: every runnable research
 * job (public topics such as speed/accuracy/RAG/OCR/availability, plus internal
 * measurement sources such as the combined LLM sweep) is registered as a
 * `TopicSpec`. Public site publishing is intentionally separate in
 * `site.ts`, so a runnable source job does not automatically become a public
 * article. This module is pure: it defines the specs, the registry, and the
 * pipeline plan; the effectful runner bindings (which legacy entrypoint
 * implements a topic's benchmark) live in `entrypoints/run-research.ts`.
 *
 * This is the skeleton stage of the migration: each existing topic is
 * registered with its current benchmark behavior unchanged, and the insights /
 * translation stages are declared but not yet implemented (later tickets plug
 * generators into the declared slots).
 */

/** How a topic run is invoked. Keyless `fixture` stays byte-stable and on CI;
 * `estimate` prints cost without provider calls; `real` is owner-triggered. */
export type TopicMode = "fixture" | "estimate" | "real";

/** Pipeline stages in canonical order. `benchmark` produces the deterministic
 * data artifact; `insights` and `translation` are LLM-generated, real-run-only
 * layers added by later tickets. */
export type TopicStage = "benchmark" | "insights" | "translation";

const STAGE_ORDER: ReadonlyArray<TopicStage> = [
  "benchmark",
  "insights",
  "translation",
];

export type TopicSpec = Readonly<{
  /** CLI id: `research <id>`. */
  id: string;
  /** Short English description of what the topic compares. */
  title: string;
  /** Report/artifact base name under `docs/research-reports/` (no extension). */
  artifactBase: string;
  /** Run modes the topic's benchmark runner supports. */
  modes: ReadonlyArray<TopicMode>;
  /**
   * argv prefix that reproduces each mode on the topic's legacy entrypoint
   * (they predate the unified CLI and disagree on flags: OCR defaults to
   * fixture and takes `--real`, the others default to real and take
   * `--fixture`). Kept as data so the dispatcher stays a thin, testable map.
   */
  modeArgv: Readonly<Partial<Record<TopicMode, ReadonlyArray<string>>>>;
  /** Stages this topic's pipeline runs, in `STAGE_ORDER` order. */
  stages: ReadonlyArray<TopicStage>;
  /**
   * True when the benchmark stage's keyless run rewrites the topic's committed
   * CURRENT page (`docs/research-reports/<artifactBase>.md`) in place. Such a
   * rewrite erases the composed survey-series blocks (推移 / 過去の調査), so
   * the dispatcher must re-compose them right after the benchmark stage on the
   * keyless paths to keep regeneration byte-stable against the committed page.
   * Topics that write their fixture output to a separate `*.fixture.md` side
   * file (speed, accuracy, llm-model-comparison) and the hand-authored article
   * kind never clobber the current page, so they leave this unset.
   */
  fixtureRewritesCurrentPage?: boolean;
  /**
   * What the "benchmark" stage does. `benchmark` (default) runs a live probe
   * sweep; `catalog` generates a reference table from a source of truth (no
   * measurement); `article` points at a hand-written reference article. The
   * last two are non-measured REFERENCE topics whose provenance says so.
   */
  kind?: "benchmark" | "catalog" | "article";
  /** For `article` topics: repo-relative path to the hand-written article. */
  articlePath?: string;
}>;

/**
 * Registry of runnable research jobs. Adding a job means adding a spec here and
 * a runner binding in `entrypoints/run-research.ts`; ids are the CLI surface and
 * must stay unique. Add public site placement separately in `site.ts`.
 */
export const TOPICS: ReadonlyArray<TopicSpec> = [
  {
    id: "llm-model-comparison",
    title:
      "LLM model comparison: throughput, latency, structured-output and accuracy probes over a model × effort matrix",
    artifactBase: "llm-model-comparison",
    modes: ["fixture", "estimate", "real"],
    modeArgv: { fixture: ["--fixture"], estimate: ["--estimate"], real: [] },
    stages: ["benchmark"],
  },
  {
    id: "speed",
    title:
      "LLM response speed: output throughput, time-to-first-token, and total latency (projection of the compare sweep)",
    artifactBase: "llm-speed-comparison",
    modes: ["fixture", "estimate", "real"],
    modeArgv: { fixture: ["--fixture"], estimate: ["--estimate"], real: [] },
    stages: ["benchmark", "insights", "translation"],
  },
  {
    id: "accuracy",
    title:
      "LLM output accuracy: JSON-schema limits, length-instruction following, and information accuracy (projection of the compare sweep)",
    artifactBase: "llm-accuracy-comparison",
    modes: ["fixture", "estimate", "real"],
    modeArgv: { fixture: ["--fixture"], estimate: ["--estimate"], real: [] },
    stages: ["benchmark", "insights", "translation"],
  },
  {
    id: "rag",
    title: "RAG / vector store benchmark: retrieval quality and operations",
    artifactBase: "rag-benchmark",
    modes: ["fixture", "estimate", "real"],
    modeArgv: { fixture: ["--fixture"], estimate: ["--estimate"], real: [] },
    stages: ["benchmark", "insights", "translation"],
    fixtureRewritesCurrentPage: true,
  },
  {
    id: "ocr",
    title: "OCR capability comparison: CER/WER over synthetic documents",
    artifactBase: "ocr-comparison",
    modes: ["fixture", "estimate", "real"],
    // The OCR entrypoint defaults to its keyless fixture and switches to a
    // real run with --real (the reverse of the other topics).
    modeArgv: { fixture: [], estimate: ["--estimate"], real: ["--real"] },
    stages: ["benchmark", "insights", "translation"],
    fixtureRewritesCurrentPage: true,
  },
  {
    id: "image-generation",
    title:
      "Image generation comparison: prompt adherence, exact-text rendering, latency, and per-image cost",
    artifactBase: "image-generation-comparison",
    modes: ["fixture", "estimate", "real"],
    // Like OCR, the entrypoint defaults to its keyless fixture and switches to
    // a real run with --real.
    modeArgv: { fixture: [], estimate: ["--estimate"], real: ["--real"] },
    stages: ["benchmark", "insights", "translation"],
    fixtureRewritesCurrentPage: true,
  },
  {
    id: "deep-research",
    title:
      "Deep research API comparison: rubric answer quality, citation validity, source diversity, latency, and per-query cost",
    artifactBase: "deep-research-comparison",
    modes: ["fixture", "estimate", "real"],
    // Like OCR / image-generation, the entrypoint defaults to its keyless
    // fixture and switches to a real run with --real. The skeleton runs only the
    // benchmark stage; insights/translation are added when the topic publishes.
    modeArgv: { fixture: [], estimate: ["--estimate"], real: ["--real"] },
    stages: ["benchmark"],
    fixtureRewritesCurrentPage: true,
  },
  {
    id: "speech",
    title:
      "Speech comparison: TTS intelligibility & latency, STT word accuracy & latency, per-unit cost, and STS realtime capability",
    artifactBase: "speech-comparison",
    modes: ["fixture", "estimate", "real"],
    // Like OCR and image-generation, the entrypoint defaults to its keyless
    // fixture and switches to a real run with --real.
    modeArgv: { fixture: [], estimate: ["--estimate"], real: ["--real"] },
    // Published: a real run composes the current article and its Japanese
    // translation, like the other published benchmark topics. The keyless
    // fixture path still runs only the benchmark stage (CI-exercised).
    stages: ["benchmark", "insights", "translation"],
    fixtureRewritesCurrentPage: true,
  },
  {
    id: "computer-use",
    title:
      "Computer use via Playwright: task success, steps, latency, wall-clock, and per-task cost over a pinned browser-task suite",
    artifactBase: "computer-use-comparison",
    modes: ["fixture", "estimate", "real"],
    // Like OCR and image-generation, the entrypoint defaults to its keyless
    // fixture and switches to a real run with --real.
    modeArgv: { fixture: [], estimate: ["--estimate"], real: ["--real"] },
    stages: ["benchmark", "insights", "translation"],
    fixtureRewritesCurrentPage: true,
  },
  {
    id: "svg-generation",
    title:
      "SVG generation comparison: render validity, path complexity, animation presence, latency, and token cost",
    artifactBase: "svg-generation-comparison",
    modes: ["fixture", "estimate", "real"],
    // Like OCR and image-generation, the entrypoint defaults to its keyless
    // fixture and switches to a real run with --real.
    modeArgv: { fixture: [], estimate: ["--estimate"], real: ["--real"] },
    stages: ["benchmark", "insights", "translation"],
    fixtureRewritesCurrentPage: true,
  },
  {
    id: "availability",
    title:
      "LLM provider availability: status-page incident history with 30/90-day derived-uptime trends",
    artifactBase: "llm-availability",
    modes: ["fixture", "estimate", "real"],
    // The real path fetches each provider's PUBLIC status page (no model API
    // call) and uses an LLM to extract incidents into an accumulating history;
    // fixture renders 30/90-day trends from the committed history (keyless).
    modeArgv: { fixture: ["--fixture"], estimate: ["--estimate"], real: [] },
    stages: ["benchmark", "insights", "translation"],
    fixtureRewritesCurrentPage: true,
  },
  {
    id: "foundation-models",
    title:
      "Foundation model catalog: provider, tier, price, effort, API surface (reference catalog, not measured)",
    artifactBase: "foundation-models",
    // A catalog is generated deterministically from models.ts; every mode
    // produces the same keyless reference table (no provider calls). Insights
    // and translation still run (real path) to give the catalog an
    // interpretation layer and a Japanese version, marked catalog-provenance.
    modes: ["fixture", "estimate", "real"],
    modeArgv: { fixture: [], estimate: [], real: [] },
    stages: ["benchmark", "insights", "translation"],
    fixtureRewritesCurrentPage: true,
    kind: "catalog",
  },
  {
    id: "agent-vm",
    title:
      "Agent VM / sandbox comparison: isolation model, published price, capability, and probed cold-start latency and fixed-task cost",
    artifactBase: "agent-vm-comparison",
    modes: ["fixture", "estimate", "real"],
    // The entrypoint defaults to its keyless fixture and switches to a real
    // (credential-gated) probe with --real, like OCR and image-generation.
    modeArgv: { fixture: [], estimate: ["--estimate"], real: ["--real"] },
    // Published: a real run composes the current article and its Japanese
    // translation, like the other published benchmark topics. The keyless
    // fixture path still runs only the benchmark stage (CI-exercised).
    stages: ["benchmark", "insights", "translation"],
    // The keyless run rewrites docs/research-reports/agent-vm-comparison.md in
    // place (like OCR / image-generation), so the fixture path must re-compose
    // the survey-series blocks to stay byte-stable against the committed page.
    fixtureRewritesCurrentPage: true,
  },
  {
    id: "token-metering",
    title:
      "Token counting and metering: library-independent input-token counting (exact self-BPE / calibrated estimation) validated against API-reported counts",
    artifactBase: "token-metering-comparison",
    modes: ["fixture", "estimate", "real"],
    // The entrypoint defaults to its keyless fixture and switches to a real
    // (key-gated) run with --real, like OCR and image-generation.
    modeArgv: { fixture: [], estimate: ["--estimate"], real: ["--real"] },
    // Published: a real run composes the current article and its Japanese
    // translation, like the other published benchmark topics. The keyless
    // fixture path still runs only the benchmark stage (CI-exercised).
    stages: ["benchmark", "insights", "translation"],
    // The keyless run rewrites docs/research-reports/token-metering-comparison.md
    // in place, so the fixture path re-composes the survey-series blocks to
    // stay byte-stable against the committed page.
    fixtureRewritesCurrentPage: true,
  },
  {
    id: "trend-recency",
    title:
      "Trend recency: web-grounded knowledge recency of search-augmented systems vs. ungrounded controls — recency accuracy, citation validity/freshness, latency, search cost",
    artifactBase: "trend-recency-comparison",
    modes: ["fixture", "estimate", "real"],
    // The entrypoint defaults to its keyless fixture and switches to a real
    // (key-gated, search-billed) run with --real, like OCR and image-generation.
    modeArgv: { fixture: [], estimate: ["--estimate"], real: ["--real"] },
    // Published: a real run composes the current article and its Japanese
    // translation, like the other published benchmark topics. The keyless
    // fixture path still runs only the benchmark stage (CI-exercised), and
    // re-composes the current pages from the latest measured dated frame.
    stages: ["benchmark", "insights", "translation"],
    fixtureRewritesCurrentPage: true,
  },
  {
    id: "agent-sdk",
    title:
      "Agent SDK comparison: agent framework/runtime design comparison (design-comparison, not measured)",
    artifactBase: "agent-sdk-comparison",
    modes: ["fixture", "estimate", "real"],
    modeArgv: { fixture: [], estimate: [], real: [] },
    stages: ["benchmark"],
    kind: "article",
    articlePath: "docs/llm-foundation/agent-sdk-comparison.md",
  },
  {
    id: "agent-cli-terms",
    title:
      "Agent CLI cross-invocation and terms: how vendor terms treat headless invocation of Antigravity / Codex / Claude Code CLIs from other agents (reference, not measured)",
    artifactBase: "agent-cli-headless-terms",
    modes: ["fixture", "estimate", "real"],
    modeArgv: { fixture: [], estimate: [], real: [] },
    stages: ["benchmark"],
    kind: "article",
    articlePath: "docs/llm-foundation/agent-cli-headless-terms.md",
  },
];

export const findTopic = (id: string): TopicSpec | undefined =>
  TOPICS.find((topic) => topic.id === id);

export const topicIds = (): ReadonlyArray<string> =>
  TOPICS.map((topic) => topic.id);

/**
 * The argv to hand the topic's legacy entrypoint for a given mode, with any
 * extra user args passed through untouched (behavior-preserving wiring).
 * Throws on a mode the topic does not support.
 */
export const buildLegacyArgv = (
  spec: TopicSpec,
  mode: TopicMode,
  rest: ReadonlyArray<string>,
): ReadonlyArray<string> => {
  const prefix = spec.modeArgv[mode];
  if (!spec.modes.includes(mode) || prefix === undefined) {
    throw new Error(
      `topic '${spec.id}' does not support --${mode} (supported: ${spec.modes.join(", ")})`,
    );
  }
  return [...prefix, ...rest];
};

/**
 * The stages a run plans, in canonical order. The LLM stages (insights,
 * translation) are non-deterministic and key-gated, so they never run on the
 * keyless `fixture` path (that would break byte-stability). They ARE included
 * for `estimate` — which is `real`'s dry run and must price them — and for
 * `real`, where they execute. The caller distinguishes execute-vs-price by mode.
 */
export const planPipeline = (
  spec: TopicSpec,
  mode: TopicMode,
): ReadonlyArray<TopicStage> =>
  STAGE_ORDER.filter(
    (stage) =>
      spec.stages.includes(stage) &&
      (stage === "benchmark" || mode === "real" || mode === "estimate"),
  );
