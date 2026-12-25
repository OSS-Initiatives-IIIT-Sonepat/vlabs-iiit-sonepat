import { describe, expect, it } from "vitest";

import { problemsOf } from "@/labs/model/check-model-lab";
import { MODEL_LABS, MODELS } from "@/labs/model/registry";
import { SEMESTER_CONTENTS } from "@/labs/semesters/catalog";

describe("a model lab shows what its text says", () => {
  it.each(MODEL_LABS.map((l) => [l.experiment.id, l] as const))(
    "%s",
    (_id, lab) => expect(problemsOf(lab)).toEqual([]),
  );

  it("has a model for every lab with a model scene", () => {
    const ids = Object.values(SEMESTER_CONTENTS)
      .filter((c) => c.scene === "model")
      .map((c) => c.id);
    expect(ids.sort()).toEqual(Object.keys(MODELS).sort());
  });
});
