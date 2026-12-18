// Build both locales with plggpress, then copy what plggpress does not:
// the article images the pipeline writes beside the pages, the root
// redirect, and robots.txt. The staging build must not be indexed; the
// production build (SITE_TARGET=production, research.qmu.co.jp) may be
// (see CLAUDE.md, Deploy).
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const out = "dist";
rmSync(out, { recursive: true, force: true });
const press = (locale, contentDir) =>
  execFileSync(
    "npx",
    ["plggpress", "build", "--config", "site.config.ts", "--contentDir", contentDir, "--outDir", join(out, locale)],
    { stdio: "inherit", env: { ...process.env, SITE_LOCALE: locale } },
  );
press("ja", "llm-foundation");
press("en", "research-reports");

// The article images the pipeline writes beside the English pages serve at
// the same relative path in both locales, since both articles link
// `images/...`.
for (const locale of ["en", "ja"]) {
  if (existsSync("research-reports/images"))
    cpSync("research-reports/images", join(out, locale, "images"), { recursive: true });
}

cpSync("public", out, { recursive: true });
const production = process.env.SITE_TARGET === "production";
const origin = "https://research.qmu.co.jp";
writeFileSync(
  join(out, "robots.txt"),
  production
    ? `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`
    : "User-agent: *\nDisallow: /\n",
);
// Each locale build lists its own pages in <locale>/sitemap-pages.xml; the
// root has no plggpress build of its own, so the index over both is written
// here, in production only.
if (production)
  writeFileSync(
    join(out, "sitemap.xml"),
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      ["ja", "en"]
        .map((locale) => `<sitemap><loc>${origin}/${locale}/sitemap-pages.xml</loc></sitemap>\n`)
        .join("") +
      "</sitemapindex>\n",
  );
// plggpress writes its _headers inside each locale, where the assets runtime
// does not read them; serve them from the root. Staging also sends
// X-Robots-Tag on every response: Cloudflare may answer /robots.txt with its
// managed file instead of the one written above, so the header is what keeps
// staging out of search results.
const localeHeaders = join(out, "ja", "_headers");
const headers = existsSync(localeHeaders) ? readFileSync(localeHeaders, "utf8").trimEnd() : "/*";
writeFileSync(join(out, "_headers"), production ? `${headers}\n` : `${headers}\n  X-Robots-Tag: noindex, nofollow\n`);
// The root page is only a redirect, so it stays out of the index either way;
// in production crawlers may still follow it into the locales.
if (production) {
  const root = join(out, "index.html");
  writeFileSync(root, readFileSync(root, "utf8").replace('content="noindex, nofollow"', 'content="noindex, follow"'));
}

// The public MCP server's rows (worker/mcp.ts bundles them; /mcp alone runs
// the Worker). Both locales: ja from llm-foundation, en from research-reports.
execFileSync(
  "npx",
  ["plgg-cms", "mcp-rows", "worker/mcp-rows.json", "ja=llm-foundation,en=research-reports", out, "https://research.qmu.co.jp", "0"],
  { stdio: "inherit" },
);
