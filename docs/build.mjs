// Build both locales with plggpress, then copy what plggpress does not:
// the article images the pipeline writes beside the pages, the root
// redirect, and robots.txt. The staging site must not be indexed
// (see CLAUDE.md, Staging preview).
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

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

// Every `images/` directory under research-reports serves at the same
// relative path in both locales, since both articles link `images/...`.
const copyImages = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (!statSync(path).isDirectory()) continue;
    if (name === "images") {
      const rel = relative("research-reports", path);
      for (const locale of ["en", "ja"]) cpSync(path, join(out, locale, rel), { recursive: true });
    } else copyImages(path);
  }
};
if (existsSync("research-reports")) copyImages("research-reports");

cpSync("public", out, { recursive: true });
writeFileSync(join(out, "robots.txt"), "User-agent: *\nDisallow: /\n");
