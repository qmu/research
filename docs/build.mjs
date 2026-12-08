// Build both locales with plggpress, then copy what plggpress does not:
// the article images the pipeline writes beside the pages, the root
// redirect, and robots.txt. The staging site must not be indexed
// (see CLAUDE.md, Staging preview).
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, rmSync, writeFileSync } from "node:fs";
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
writeFileSync(join(out, "robots.txt"), "User-agent: *\nDisallow: /\n");
