/*
 * Checks bench labs written with `benchLab`: placement, drawing against bench,
 * drawing layout, and every promised reading against the circuit engine.
 *
 *   npx tsx scripts/check-bench-lab.ts millman        # labs whose path matches
 *   npx tsx scripts/check-bench-lab.ts millman --all  # print every meter
 */
import { globSync } from "node:fs";
import { pathToFileURL } from "node:url";

import {
  problemsOf,
  readingsAt,
} from "../src/labs/experiments/check-bench-lab";
import { type BenchLab } from "../src/labs/experiments/bench-lab";

const args = process.argv.slice(2);
const all = args.includes("--all");
const wanted = args.filter((a) => !a.startsWith("--"));

const isLab = (x: unknown): x is BenchLab =>
  typeof x === "object" && x !== null && "drawings" in x && "circuit" in x;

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
        lab.circuit.bench!.steps.forEach((s, i) => {
          if (s.read)
            console.log(`    step ${i + 1}`, readingsAt(lab, i).readings);
        });
    }
  }
  process.exitCode = failed ? 1 : 0;
}
void main();
