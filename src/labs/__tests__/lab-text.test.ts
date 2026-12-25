// Every formula in the lab texts must be valid LaTeX: KaTeX shows the source
// in red instead of failing, so a slip would only be seen by a student.

import katex from "katex";
import { describe, expect, it } from "vitest";

import { type LabContent } from "@/labs/lab-content.types";
import { SEMESTER_CONTENTS } from "@/labs/semesters/catalog";
import { MACROS, paragraphsOf, VERBATIM } from "@/ui/Math";

function textsOf(content: LabContent): string[] {
  return content.sections.flatMap((s) => {
    if (s.type === "procedure")
      return s.steps.flatMap((step) => [
        step.label,
        ...paragraphsOf(step.body),
      ]);
    if (s.type === "apparatus")
      return s.items.flatMap((i) => [i.name, i.specification ?? ""]);
    if (s.type === "observation")
      return [
        ...s.paragraphs,
        ...(s.table ? [...s.table.headers, ...s.table.rows.flat()] : []),
      ].map(String);
    return "paragraphs" in s ? s.paragraphs : [];
  });
}

describe("lab texts", () => {
  for (const [id, content] of Object.entries(SEMESTER_CONTENTS))
    it(id, () => {
      const faults: string[] = [];
      for (const text of textsOf(content))
        for (const piece of text.split(VERBATIM)) {
          if (piece.startsWith("`")) continue;
          const math = /^(\$\$?)([\s\S]+)\1$/.exec(piece);
          if (!math) {
            if (piece.includes("$")) faults.push(`stray $: ${piece}`);
            continue;
          }
          try {
            katex.renderToString(math[2], {
              displayMode: math[1] === "$$",
              throwOnError: true,
              macros: { ...MACROS },
              strict: (code: string) =>
                code === "unicodeTextInMathMode" ? "ignore" : "error",
            });
          } catch (e) {
            faults.push(`${math[2]}: ${(e as Error).message}`);
          }
        }
      expect(faults).toEqual([]);
    });
});
