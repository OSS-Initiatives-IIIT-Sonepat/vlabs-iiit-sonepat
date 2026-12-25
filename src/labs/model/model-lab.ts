// One model lab in one place, the counterpart of experiments/bench-lab.ts:
// its text, its controls, its model, and the readings its text promises.

import { buildCircuit, buildLabContent } from "@/labs/experiments/build";
import { type ExperimentDefinition } from "@/labs/experiments/types";
import {
  type LabContent,
  type ObservationTable,
} from "@/labs/lab-content.types";
import { type Circuit } from "@/labs/types";

import { type Control, type Model, type Value, type Values } from "./types";

export type ModelLabStep = {
  label: string;
  body: string;
  /** Controls moved in this step; the others stay as they are. */
  set?: Record<string, Value>;
  /** Reading id → what the text says; 1 % either way unless a tolerance is given. */
  expect?: Record<string, number | string | [value: number, tolerance: number]>;
};

export type ModelLabSource = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  aim: string;
  theory: string[];
  /** What the student works with, in place of the apparatus. */
  tools: [name: string, use: string][];
  controls: Control[];
  compute: Model["compute"];
  steps: ModelLabStep[];
  observations: { paragraphs: string[]; table?: ObservationTable };
  conclusion: string[];
};

export type ModelLab = {
  experiment: ExperimentDefinition;
  circuit: Circuit;
  content: LabContent;
  tags: string[];
  model: Model;
  expect: NonNullable<ModelLabStep["expect"]>[];
};

export const startValues = (controls: readonly Control[]): Values =>
  Object.fromEntries(controls.map((c) => [c.id, c.value]));

export function modelLab(source: ModelLabSource): ModelLab {
  let now = startValues(source.controls);
  const steps = source.steps.map((s) => (now = { ...now, ...s.set }));
  const experiment: ExperimentDefinition = {
    id: source.id,
    title: source.title,
    description: source.description,
    labType: "text",
    components: [],
    sections: [
      { id: "aim", type: "text", title: "Aim", paragraphs: [source.aim] },
      {
        id: "theory",
        type: "text",
        title: "Theory",
        paragraphs: source.theory,
      },
      {
        id: "apparatus",
        type: "apparatus",
        title: "Tools",
        items: source.tools.map(([name, specification]) => ({
          name,
          specification,
        })),
      },
      {
        id: "observations",
        type: "observation",
        title: "Observations",
        ...source.observations,
      },
      {
        id: "conclusion",
        type: "conclusion",
        title: "Conclusion",
        paragraphs: source.conclusion,
      },
    ],
    procedureSteps: source.steps.map(({ label, body }) => ({
      label,
      body,
      show: [],
    })),
  };
  return {
    experiment,
    circuit: buildCircuit(experiment),
    content: { ...buildLabContent(experiment), scene: "model" },
    tags: source.tags,
    model: {
      id: source.id,
      controls: source.controls,
      compute: source.compute,
      steps,
    },
    expect: source.steps.map((s) => s.expect ?? {}),
  };
}
