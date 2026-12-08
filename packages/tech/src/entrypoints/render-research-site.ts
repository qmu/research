import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
  renderJapaneseIndex,
  renderSourceIndex,
} from "../research/domain/site";
import { composeAllCurrentArticles } from "../research/current-article-runner";
import { isDirectRun } from "./direct-run";

const repoRoot = (): string => resolve(process.cwd(), "../..");

const usage = (): string =>
  [
    "Usage: research-site <command>",
    "",
    "Commands:",
    "  write-indexes Regenerate docs/research-reports and docs/llm-foundation indexes",
    "  compose-current-articles  Inject the trend block into each topic's current page (before translation)",
    "",
  ].join("\n");

const writeText = async (path: string, text: string): Promise<void> => {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text, "utf8");
};

export const main = async (): Promise<void> => {
  const [command] = process.argv.slice(2);
  // Compose each topic's CURRENT English page into the dated survey-article
  // series view: inject the 推移 (trend) block into §4 and the 過去の調査
  // (past surveys) links into §7, over the freshly-rendered measurement
  // article. The composition itself lives in `current-article-runner` so the
  // real-run pipeline composes through the same code. `write-snapshots` is a
  // deprecated alias.
  if (command === "compose-current-articles" || command === "write-snapshots") {
    const written = await composeAllCurrentArticles();
    process.stdout.write(`composed ${written} current article(s)\n`);
    return;
  }
  if (command === "write-indexes") {
    await writeText(
      resolve(repoRoot(), "docs/research-reports/index.md"),
      renderSourceIndex(),
    );
    await writeText(
      resolve(repoRoot(), "docs/llm-foundation/index.md"),
      renderJapaneseIndex(),
    );
    process.stdout.write("wrote research site indexes\n");
    return;
  }

  process.stderr.write(usage());
  process.exitCode = 1;
};

if (isDirectRun(import.meta.url)) {
  main().catch((error: unknown) => {
    process.stderr.write(`research-site failed: ${String(error)}\n`);
    process.exitCode = 1;
  });
}
