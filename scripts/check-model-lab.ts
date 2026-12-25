/*
 * Checks model labs: every control position computes, every diagram is sound,
 * and every reading a step promises comes out of the model.
 *
 *   npx tsx scripts/check-model-lab.ts fir        # labs whose path matches
 *   npx tsx scripts/check-model-lab.ts fir --all  # print every reading
 */
import { globSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { problemsOf, readingsAt } from "../src/labs/model/check-model-lab";
import { type ModelLab } from "../src/labs/model/model-lab";

const args = process.argv.slice(2);
const all = args.includes("--all");
const wanted = args.filter((a) => !a.startsWith("--"));
const isLab = (x: unknown): x is ModelLab =>
  typeof x === "object" && x !== null && "model" in x && "expect" in x;

async function main() {
  let failed = 0;
  for (const file of globSync("src/labs/semesters/*/*/*/index.ts")) {
    const path = file.replaceAll("\\", "/");
    if (wanted.length && !wanted.some((w) => path.includes(w))) continue;
    const exports = await import(pathToFileURL(file).href);
    for (const lab of Object.values(exports).filter(isLab)) {
      const problems = problemsOf(lab);
      console.log(`${problems.length ? "✗" : "✓"} ${lab.experiment.id}`);
      for (const p of problems) console.log(`    ${p}`);
      failed += problems.length;
      if (all)
        lab.model.steps.forEach((_, i) =>
          console.log(`    step ${i + 1}`, JSON.stringify(readingsAt(lab, i))),
        );
    }
  }
  process.exitCode = failed ? 1 : 0;
}
void main();
