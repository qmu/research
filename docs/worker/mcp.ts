/**
 * The **production** Worker entry: it runs only for `/mcp`
 * and the pane JSON (`assets.run_worker_first`), so every
 * page is still served straight from `dist/` by the asset
 * layer.
 *
 * `/mcp` is the site's public MCP server — anonymous and
 * read-only — answered from the bundle the build wrote
 * (`mcp-rows.json`, by `plgg-cms mcp-rows`): the articles
 * and the `ai-pricing` data collection. The pane JSON is
 * answered with CORS for the joined qmu sites.
 */
import { docsWorker } from "plgg-cms/edge";
import rows from "./mcp-rows.json";

export default docsWorker({
  name: "research",
  origin: "https://research.qmu.co.jp",
  embedders: ["https://qmu.co.jp", "https://handbook.qmu.co.jp", "https://plgg.qmu.co.jp", "https://plggpress.qmu.co.jp", "https://plggstrap.qmu.co.jp", "https://plgg-flow.qmu.co.jp", "https://hrns.qmu.co.jp", "https://workaholic.qmu.co.jp", "https://research.qmu.co.jp"],
  rows,
});
