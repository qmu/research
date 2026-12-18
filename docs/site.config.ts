// The research site: one plggpress config, built once per locale.
// `SITE_LOCALE=en` builds English from `research-reports/` under `/en/`;
// anything else builds Japanese from `llm-foundation/` under `/ja/`.
// The sidebar comes from the topic registry in `site.ts`, so the topic
// order and labels have one source.
import { defineSite, type SiteConfigInput } from "plggpress";
import {
  EN_RESEARCH_TITLE,
  JA_RESEARCH_TITLE,
  japaneseResearchItems,
  sourceResearchItems,
} from "../packages/tech/src/research/domain/site.ts";

const qmuSites = [
  "https://qmu.co.jp",
  "https://plgg.qmu.co.jp",
  "https://plggpress.qmu.co.jp",
  "https://plggstrap.qmu.co.jp",
  "https://plgg-flow.qmu.co.jp",
  "https://hrns.qmu.co.jp",
  "https://research.qmu.co.jp",
];
const joined = (self: string) => ({
  partners: qmuSites.filter((s) => s !== self),
  embedders: qmuSites.filter((s) => s !== self),
});

const english = process.env.SITE_LOCALE === "en";
const prefix = english ? "/en" : "/ja";
const items = (english ? sourceResearchItems() : japaneseResearchItems()).map(
  (page) => ({
    text: page.text,
    link: page.link.startsWith(prefix) ? page.link.slice(prefix.length) || "/" : page.link,
    items: [],
  }),
);

const config = {
  title: english ? "qmu research" : "qmu リサーチ",
  description: english
    ? "Public, reproducible foundational research for qmu.co.jp."
    : "qmu.co.jp の公開・再現可能な基礎検証。",
  copyright: "qmu co.,Inc.",
  footerLink: { text: "qmu.co.jp", link: "https://qmu.co.jp/" },
  base: english ? "/en/" : "/ja/",
  nav: [],
  sidebar: [
    { text: english ? EN_RESEARCH_TITLE : JA_RESEARCH_TITLE, items },
  ],
  social: [{ icon: "github", link: "https://github.com/qmu/research" }],
  languages: [
    { label: "日本語", base: "/ja/", prompt: "日本語で読む", code: "ja" },
    { label: "English", base: "/en/", prompt: "Read in English", code: "en" },
  ],
  dev: { allowedHosts: [] },
  // Pipeline side files that sit in the content directories but are not pages.
  srcExclude: [
    // Dated survey frames stay in the repository as the data the trend charts
    // read; they are not site pages.
    "/history/**",
    // Routes carry a trailing slash, and `*` stops at `/`.
    "**/README/",
    "/*.insights/",
    "/*.real/",
    "/*.fixture/",
    "/trend-recency-history/**",
  ],
  // The qmu sites joined by columns (mirrors plgg's sites.ts): a link to one
  // of them opens beside this page.
  ...joined("https://research.qmu.co.jp"),
  // The public origin: canonical links are absolute, and each locale build
  // writes its sitemap-pages.xml (build.mjs indexes them in production).
  url: "https://research.qmu.co.jp",
  // AI subscription list prices as master data, published by the
  // Japanese edition only: /ja/api/data/ai-pricing.json
  ...(english
    ? {}
    : {
        data: {
          name: "ai-pricing",
          schema: "Plan",
          openapi: "data/openapi.json",
        },
      }),
} satisfies SiteConfigInput;

export const site = defineSite(config);
export default config;
