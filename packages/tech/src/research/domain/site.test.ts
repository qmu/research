import { describe, expect, it } from "vitest";
import {
  findInternalResearchSource,
  findPublishedResearchTopic,
  historyPathFor,
  internalResearchSources,
  japaneseResearchItems,
  publishedResearchTopics,
  renderJapaneseIndex,
  renderSourceIndex,
  docsRewriteTarget,
  docsRoute,
  reportFrameSources,
  researchSiteTopics,
  sourceResearchItems,
  type ResearchSiteTopic,
} from "./site";
import { findTopic, topicIds } from "./topic";

describe("research site metadata", () => {
  it("derives English and Japanese navigation from the same topic order", () => {
    expect(researchSiteTopics).toBe(publishedResearchTopics);
    // The two locales are mirrored: each topic is `/en/<base>` and
    // `/ja/<base>`, which is what lets the header language switcher — which
    // swaps only the locale segment — land on the same study.
    expect(sourceResearchItems().map((item) => item.link)).toEqual([
      "/en/",
      ...publishedResearchTopics.map((topic) => `/en/${topic.artifactBase}`),
    ]);
    expect(japaneseResearchItems().map((item) => item.link)).toEqual([
      "/ja/",
      ...publishedResearchTopics.map((topic) => `/ja/${topic.artifactBase}`),
    ]);
  });

  it("keeps the combined LLM comparison runnable but internal to publishing", () => {
    const internal = findInternalResearchSource("llm-model-comparison");

    expect(topicIds()).toContain("llm-model-comparison");
    expect(findTopic("llm-model-comparison")?.modes).toEqual([
      "fixture",
      "estimate",
      "real",
    ]);
    expect(internal).toEqual({
      id: "llm-model-comparison",
      artifactBase: "llm-model-comparison",
      npmScript: "npm run compare",
      sourceForTopicIds: ["speed", "accuracy"],
      dataPaths: [
        "docs/research-reports/llm-model-comparison.data.json",
        "docs/research-reports/llm-model-comparison.real.data.json",
        "docs/research-reports/llm-model-comparison.history.json",
      ],
      sideMarkdownPaths: [
        "docs/research-reports/llm-model-comparison.fixture.md",
        "docs/research-reports/llm-model-comparison.real.md",
      ],
    });
    expect(internalResearchSources.map((source) => source.id)).toEqual(
      expect.arrayContaining(["llm-model-comparison"]),
    );
    expect(findPublishedResearchTopic("llm-model-comparison")).toBeUndefined();
    expect(publishedResearchTopics.map((topic) => topic.id)).not.toContain(
      internal?.id,
    );
    expect(renderSourceIndex()).not.toContain("LLM model comparison");
    expect(renderJapaneseIndex()).not.toContain("LLMモデル比較");
  });

  it("derives stable dated history paths for report frames", () => {
    const [topic] = researchSiteTopics;
    if (topic === undefined) throw new Error("missing topic fixture");
    expect(historyPathFor(topic, "2026-07-09T10:05:17.123Z", "source")).toBe(
      "docs/research-reports/history/foundation-models/2026-07-09T10-05-17-123Z/foundation-models.md",
    );
    expect(historyPathFor(topic, "2026-07-09T10:05:17.123Z", "data")).toBe(
      "docs/research-reports/history/foundation-models/2026-07-09T10-05-17-123Z/foundation-models.data.json",
    );
    expect(historyPathFor(topic, "2026-07-09T10:05:17.123Z", "japanese")).toBe(
      "docs/llm-foundation/history/foundation-models/2026-07-09T10-05-17-123Z/foundation-models.md",
    );
  });

  it("maps every docs page onto a mirrored locale route", () => {
    // The site serves one locale per URL prefix so the header switcher can
    // find the current locale in the leading path segment. Both languages are
    // written into `docs/research-reports/` by the pipeline, so the mapping —
    // not the directory layout — is what makes the routes mirror.
    expect(docsRewriteTarget("research-reports/llm-speed-comparison.md")).toBe(
      "en/llm-speed-comparison.md",
    );
    expect(docsRewriteTarget("llm-foundation/llm-speed-comparison.md")).toBe(
      "ja/llm-speed-comparison.md",
    );
    expect(
      docsRewriteTarget(
        "llm-foundation/history/speed/2026-06-01T00-00-00-000Z/llm-speed-comparison.md",
      ),
    ).toBe("ja/history/speed/2026-06-01T00-00-00-000Z/llm-speed-comparison.md");
    expect(docsRewriteTarget("llm-foundation/index.md")).toBe("ja/index.md");
    // Project documents exist in English only and belong to no locale: they
    // keep a root route, and the theme hides the switcher on them rather than
    // offering a Japanese page that does not exist.
    expect(docsRewriteTarget("glossary.md")).toBeUndefined();
    expect(docsRoute("docs/glossary.md")).toBe("/glossary");
    expect(docsRoute("docs/research-reports/index.md")).toBe("/en/");
    expect(docsRoute("docs/llm-foundation/index.md")).toBe("/ja/");

    // Every published topic mirrors, and no two pages claim one route.
    const routes = publishedResearchTopics.flatMap((topic) => [
      docsRoute(topic.source.docsPath),
      docsRoute(topic.japanese.docsPath),
    ]);
    expect(routes).toEqual(
      publishedResearchTopics.flatMap((topic) => [
        `/en/${topic.artifactBase}`,
        `/ja/${topic.artifactBase}`,
      ]),
    );
    expect(new Set(routes).size).toBe(routes.length);
  });

  it("renders both indexes from the shared topic list", () => {
    const source = renderSourceIndex();
    const japanese = renderJapaneseIndex();
    for (const topic of researchSiteTopics) {
      expect(source).toContain(topic.source.text);
      expect(japanese).toContain(topic.japanese.text);
    }
    // Each locale is its own plggpress build: links stay inside the locale and
    // carry no `/en` or `/ja` prefix (the base adds it). The header's
    // language switcher moves between the two.
    // Dated frames are not site pages, so neither index links a History page.
    expect(source).not.toContain("[History]");
    expect(japanese).not.toContain("[History]");
    expect(source).not.toContain("](/ja/");
    expect(japanese).not.toContain("](/en/");
  });

  it("documents a runnable command for every published topic", () => {
    expect(
      researchSiteTopics.every((topic) => topic.npmScript.length > 0),
    ).toBe(true);
  });

  it("carries an agreed research design for every published topic", () => {
    for (const topic of publishedResearchTopics) {
      const { design } = topic;
      expect(design.cadence.length, topic.id).toBeGreaterThan(0);
      expect(design.subjects.length, topic.id).toBeGreaterThan(0);
      expect(design.metrics.length, topic.id).toBeGreaterThan(0);
      expect(design.trialsPerRun.minimum, topic.id).toBeLessThanOrEqual(
        design.trialsPerRun.maximum,
      );
      expect(design.trialsPerRun.premises.length, topic.id).toBeGreaterThan(0);
      expect(design.costPerRun.ceilingUsd, topic.id).toBeGreaterThanOrEqual(0);
      expect(design.costPerRun.premises.length, topic.id).toBeGreaterThan(0);
      expect(design.accumulates.length, topic.id).toBeGreaterThan(0);
    }
  });

  it("archives frames from the report pages, not the snapshot", () => {
    const plain = publishedResearchTopics[0];
    if (plain === undefined) throw new Error("missing topic fixture");
    expect(reportFrameSources(plain)).toEqual({
      source: plain.source.docsPath,
      japanese: plain.japanese.docsPath,
    });

    const snapshotTopic: ResearchSiteTopic = {
      ...plain,
      articleMode: "snapshot",
      report: {
        sourcePath: "docs/research-reports/example.report.md",
        japanesePath: "docs/research-reports/example.report.ja.md",
      },
    };
    expect(reportFrameSources(snapshotTopic)).toEqual({
      source: "docs/research-reports/example.report.md",
      japanese: "docs/research-reports/example.report.ja.md",
    });
  });
});
