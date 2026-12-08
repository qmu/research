import { describe, expect, it } from "vitest";
import {
  buildTrendBlock,
  composeCurrentArticle,
  latestCompleteFrame,
  stripSurveyBlocks,
} from "./current-article";
import type { ResearchHistoryFrame, ResearchSiteTopic } from "./site";
import type { SnapshotPoint } from "./snapshot";

const article = [
  "---",
  "title: X",
  "---",
  "",
  "# X",
  "",
  "## 4. Verification Results",
  "",
  "results body",
  "",
  "## 5. Analysis",
  "",
  "analysis body",
  "",
  "## 7. Verification Data",
  "",
  "data body",
  "",
].join("\n");

const frames: ReadonlyArray<ResearchHistoryFrame> = [
  {
    topicId: "speed",
    generatedAt: "2026-06-01T00:00:00.000Z",
    sourcePath:
      "docs/research-reports/history/speed/2026-06-01T00-00-00-000Z/llm-speed-comparison.md",
    japanesePath:
      "docs/llm-foundation/history/speed/2026-06-01T00-00-00-000Z/llm-speed-comparison.md",
    dataPath:
      "docs/research-reports/history/speed/2026-06-01T00-00-00-000Z/llm-speed-comparison.data.json",
  },
  {
    topicId: "speed",
    generatedAt: "2026-07-01T00:00:00.000Z",
    sourcePath:
      "docs/research-reports/history/speed/2026-07-01T00-00-00-000Z/llm-speed-comparison.md",
  },
];

const topic = {
  id: "speed",
  design: {
    metrics: [{ name: "ttftMs", unit: "ms", direction: "lower-is-better" }],
  },
} as unknown as ResearchSiteTopic;

describe("composeCurrentArticle (trend into §4)", () => {
  it("injects the trend before section 5, leaving §7 for the appended block", () => {
    const out = composeCurrentArticle(article, "**推移 / Trend**\n\nchart");
    const trendAt = out.indexOf("**推移 / Trend**");
    const sec5At = out.indexOf("## 5. Analysis");
    expect(trendAt).toBeGreaterThan(-1);
    expect(trendAt).toBeLessThan(sec5At); // trend ends §4, before §5
    expect(out).toContain("## 4. Verification Results");
    expect(out).toContain("## 7. Verification Data");
  });

  it("is a no-op when the trend block is empty (first run)", () => {
    expect(composeCurrentArticle(article, "")).toBe(
      article.replace(/\n+$/, "\n"),
    );
  });

  it("is idempotent: an already-composed article is returned unchanged", () => {
    const trendBlock =
      "**推移 / Trend across surveys**\n\nfirst-survey placeholder";
    const once = composeCurrentArticle(article, trendBlock);
    expect(composeCurrentArticle(once, trendBlock)).toBe(once);
    // Even a DIFFERENT trend block never stacks onto a composed article.
    expect(
      composeCurrentArticle(
        once,
        "**推移 / Trend across surveys**\n\nnewer chart",
      ),
    ).toBe(once);
  });
});

describe("stripSurveyBlocks (frame snapshots are pure articles)", () => {
  // A composed CURRENT page carries both cross-run blocks and a top-level
  // `](./history/...)` past-survey link. An archived FRAME snapshot must carry
  // NEITHER: that link doubles the /history/ segment (and self-references) from
  // inside a frame dir, so it is dead in the VitePress build.
  // Pages committed before the past-survey block was retired still carry it,
  // so the strip keeps removing it.
  const composed = `${composeCurrentArticle(
    article,
    "**推移 / Trend across surveys**\n\nfirst-survey placeholder",
  )}\n**過去の調査 / Past surveys in this series**\n\n- [2026-06-01](./history/speed/2026-06-01T00-00-00-000Z/llm-speed-comparison)\n`;

  it("removes both survey-series blocks and the ./history/ link", () => {
    expect(composed).toContain("**推移 / Trend across surveys**");
    expect(composed).toContain("**過去の調査 / Past surveys in this series**");
    expect(composed).toContain("](./history/");
    const pure = stripSurveyBlocks(composed);
    expect(pure).not.toContain("**推移 / Trend across surveys**");
    expect(pure).not.toContain("**過去の調査 / Past surveys in this series**");
    expect(pure).not.toContain("](./history/");
    // The 7-section article survives intact.
    expect(pure).toContain("## 4. Verification Results");
    expect(pure).toContain("## 5. Analysis");
    expect(pure).toContain("## 7. Verification Data");
  });

  it("round-trips to the pure article and is idempotent", () => {
    const pure = stripSurveyBlocks(composed);
    expect(pure).toBe(article.replace(/\n+$/, "\n"));
    expect(stripSurveyBlocks(pure)).toBe(pure);
  });
});

describe("latestCompleteFrame", () => {
  it("picks the newest frame that has both the article and the artifact", () => {
    // The 2026-07-01 fixture frame has no dataPath, so the older complete
    // frame wins — a half-written archive never becomes the restore source.
    expect(latestCompleteFrame(frames)?.generatedAt).toBe(
      "2026-06-01T00:00:00.000Z",
    );
  });

  it("returns undefined when no frame is complete", () => {
    expect(latestCompleteFrame([])).toBeUndefined();
    expect(
      latestCompleteFrame([
        { topicId: "speed", generatedAt: "2026-07-01T00:00:00.000Z" },
      ]),
    ).toBeUndefined();
  });

  it("prefers the newest of several complete frames", () => {
    const complete = (generatedAt: string) => ({
      topicId: "speed",
      generatedAt,
      sourcePath: `docs/research-reports/history/speed/x/llm-speed-comparison.md`,
      dataPath: `docs/research-reports/history/speed/x/llm-speed-comparison.data.json`,
    });
    expect(
      latestCompleteFrame([
        complete("2026-06-01T00:00:00.000Z"),
        complete("2026-07-12T00:00:00.000Z"),
        complete("2026-07-01T00:00:00.000Z"),
      ])?.generatedAt,
    ).toBe("2026-07-12T00:00:00.000Z");
  });
});

describe("buildTrendBlock", () => {
  it("charts a metric measured on two or more distinct dates", () => {
    const points: ReadonlyArray<SnapshotPoint> = [
      {
        seriesId: "m",
        seriesLabel: "M",
        metric: "ttftMs",
        measuredAt: "2026-06-01T00:00:00.000Z",
        value: 100,
      },
      {
        seriesId: "m",
        seriesLabel: "M",
        metric: "ttftMs",
        measuredAt: "2026-07-01T00:00:00.000Z",
        value: 90,
      },
    ];
    const block = buildTrendBlock(topic, points);
    expect(block).toContain("推移 / Trend");
    expect(block).toContain("<svg");
  });

  it("shows a first-survey note (no degenerate chart) when only one date exists", () => {
    const points: ReadonlyArray<SnapshotPoint> = [
      {
        seriesId: "a",
        seriesLabel: "A",
        metric: "ttftMs",
        measuredAt: "2026-07-01T00:00:00.000Z",
        value: 90,
      },
      {
        seriesId: "b",
        seriesLabel: "B",
        metric: "ttftMs",
        measuredAt: "2026-07-01T12:00:00.000Z",
        value: 80,
      },
    ];
    const block = buildTrendBlock(topic, points);
    expect(block).toContain("推移 / Trend"); // section always present
    expect(block).toContain("first comparable survey");
    expect(block).not.toContain("<svg"); // but no degenerate single-date chart
  });

  it("emits no block for a topic whose metrics are all reference facts", () => {
    // A reference catalog measures nothing, so it can never gain a trend — it
    // gets no block rather than a placeholder promising one. An empty block is
    // already a no-op for composeCurrentArticle (tested above), so the
    // catalog page keeps the shape its own outline gives it.
    const catalogTopic = {
      id: "foundation-models",
      design: {
        metrics: [
          {
            name: "inputCostPerMTok",
            unit: "USD/MTok",
            direction: "reference",
          },
          {
            name: "outputCostPerMTok",
            unit: "USD/MTok",
            direction: "reference",
          },
        ],
      },
    } as unknown as ResearchSiteTopic;
    const points: ReadonlyArray<SnapshotPoint> = [
      {
        seriesId: "m",
        seriesLabel: "M",
        metric: "inputCostPerMTok",
        measuredAt: "2026-06-01T00:00:00.000Z",
        value: 1,
      },
      {
        seriesId: "m",
        seriesLabel: "M",
        metric: "inputCostPerMTok",
        measuredAt: "2026-07-01T00:00:00.000Z",
        value: 2,
      },
    ];
    expect(buildTrendBlock(catalogTopic, points)).toBe("");
  });
});
