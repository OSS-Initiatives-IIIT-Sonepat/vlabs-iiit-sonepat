// Questions in the controls of a model lab: a choice with a right answer.

import { type Control, type Reading, type Value, type Values } from "./types";

type Options = readonly (readonly [value: string, label: string])[];

/** A choice that starts empty. */
export const question = (
  id: string,
  label: string,
  options: Options,
  answer: string,
  why: string,
): Control => ({
  kind: "choice",
  id,
  label,
  options: [["", "— choose —"], ...options],
  value: "",
  answer,
  why,
});

/** The right answers to the questions named, or to all; for a step's `set`. */
export const answers = (
  controls: readonly Control[],
  ...ids: string[]
): Record<string, Value> =>
  Object.fromEntries(
    controls.flatMap((c) =>
      "answer" in c &&
      c.answer !== undefined &&
      (!ids.length || ids.includes(c.id))
        ? [[c.id, c.answer]]
        : [],
    ),
  );

export function score(
  controls: readonly Control[],
  values: Values,
): [answered: Reading, right: Reading] {
  const asked = controls.filter((c) => "answer" in c && c.answer !== undefined);
  return [
    {
      id: "answered",
      label: "Answered",
      value: `${asked.filter((c) => values[c.id] !== "").length} of ${asked.length}`,
    },
    {
      id: "right",
      label: "Right",
      value: `${asked.filter((c) => "answer" in c && values[c.id] === c.answer).length} of ${asked.length}`,
    },
  ];
}
