import { describe, expect, it } from "vitest";

import { problemsOf } from "@/labs/experiments/check-bench-lab";

import { BENCH_LABS } from "./bench-labs";

/** Checks every `of`-th lab, so that test files can share the work. */
export function checkShare(first: number, of: number) {
  describe("a bench lab shows what its text says", () => {
    it.each(
      BENCH_LABS.filter((_, i) => i % of === first).map(
        (l) => [l.experiment.id, l] as const,
      ),
    )("%s", (_id, lab) => expect(problemsOf(lab)).toEqual([]), 60_000);
  });
}
