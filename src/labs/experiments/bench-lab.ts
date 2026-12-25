// One bench lab in one place: its text, its parts, its drawing and the
// readings its text promises.
//
// Parts are added step by step. The 2D schematic of a step is the lab's one
// drawing with the parts that are not on the board yet left out, so the
// drawing, the bench and the procedure cannot drift apart. `expect` holds the
// values worked out by hand; bench-labs.test.ts compares them with the engine.

import { CHIPS } from "@/labs/bench/chips";
import { type Pointed } from "@/labs/bench/programs";
import { type BenchConfig, type BenchParams } from "@/labs/bench/types";
import { type SchematicData } from "@/labs/CircuitSchematic";
import {
  type LabContent,
  type ObservationSection,
} from "@/labs/lab-content.types";
import { drawStep, type Drawing } from "@/labs/schematics/draw";
import { type Circuit, type ComponentInstance } from "@/labs/types";

import { buildCircuit, buildLabContent } from "./build";
import { type ExperimentDefinition } from "./types";

export type BenchLabStep = {
  label: string;
  body: string;
  /** Parts and wires that go on the board in this step, and stay. */
  add?: ComponentInstance[];
  /** Parts and wires taken off again, by id. */
  drop?: string[];
  highlight?: string;
  /** Knobs turned in this step; they stay until a later step. */
  set?: Record<string, BenchParams>;
  /** Input switches set in this step; the others stay as they are. */
  inputs?: Record<string, 0 | 1>;
  /** Clock pulses given after that. */
  pulses?: number;
  /** The lamps that are on, without their `led_`, and the segments; "" for none. */
  lit?: string;
  /** A drawing of the idea in place of the circuit, for a step that builds nothing. */
  figure?: SchematicData;
  /** Heading and footnote of the schematic. */
  title: string;
  caption: string;
  /**
   * Meter id → value the text gives, with its tolerance (2 % if left out).
   * A scope gives peak-to-peak volts; `id.frequency`, `id.mean`, `id.min` and
   * `id.max` are the other numbers on its screen.
   */
  expect?: Record<string, number | [value: number, tolerance: number]>;
  /** Parts of the board the arrows point at. */
  point?: Pointed[];
  /** What the student turns or presses by hand in this step. */
  hand?: Record<string, BenchParams>;
  /** Time after the reset at which `expect` and `prints` hold (s). */
  run?: number;
  /** Last lines on the Serial Monitor by then. */
  prints?: string;
};

export type BenchLabSource = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  aim: string;
  theory: string[];
  apparatus: [name: string, specification: string][];
  parts?: BenchConfig["parts"];
  drawing: Drawing;
  steps: BenchLabStep[];
  observations: Pick<ObservationSection, "paragraphs" | "table" | "figure">;
  conclusion: string[];
};

export type BenchLab = {
  experiment: ExperimentDefinition;
  circuit: Circuit;
  content: LabContent;
  tags: string[];
  drawings: SchematicData[];
  undrawn: string[];
  expect: Record<string, [value: number, tolerance: number]>[];
  lit: (string | undefined)[];
  prints: (string | undefined)[];
};

export function benchLab(source: BenchLabSource): BenchLab {
  const components: ComponentInstance[] = [{ id: "bb", type: "breadboard" }];
  const shown = new Set(["bb"]);
  const { drawing } = source;
  const drawings: SchematicData[] = [];
  const procedureSteps = source.steps.map((step) => {
    for (const id of step.drop ?? []) shown.delete(id);
    for (const part of step.add ?? []) {
      const before = components.find((c) => c.id === part.id);
      if (!before) components.push(part);
      else if (JSON.stringify(before) !== JSON.stringify(part))
        throw new Error(`${source.id}: ${part.id} was somewhere else before`);
      shown.add(part.id);
    }
    // ICs get their supply by themselves (see completeBench)
    const powered = components.some((c) => shown.has(c.id) && c.type in CHIPS);
    const schematic = drawStep(drawing, {
      shown: powered ? new Set([...shown, "psu"]) : shown,
      title: step.title,
      caption: step.caption,
      highlight: step.highlight,
    });
    drawings.push(schematic);
    return {
      label: step.label,
      body: step.body,
      show: [...shown],
      highlight: step.highlight,
      activeInputs: step.inputs,
      schematic: step.figure ?? schematic,
    };
  });
  const whole = drawStep(drawing, {
    title: source.title,
    caption: drawing.caption ?? "",
  });
  const experiment: ExperimentDefinition = {
    id: source.id,
    title: source.title,
    description: source.description,
    components,
    bench: {
      parts: source.parts,
      steps: source.steps.map((s) => ({
        set: s.set,
        read: !!s.expect || s.lit !== undefined || s.prints !== undefined,
        pulse: s.pulses,
        run: s.run,
        hand: s.hand,
        point: s.point,
      })),
    },
    sections: [
      { id: "aim", type: "text", title: "Aim", paragraphs: [source.aim] },
      {
        id: "theory",
        type: "text",
        title: "Theory",
        paragraphs: source.theory,
        circuitDiagram: whole,
      },
      {
        id: "apparatus",
        type: "apparatus",
        title: "Apparatus Required",
        items: source.apparatus.map(([name, specification]) => ({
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
    procedureSteps,
  };
  return {
    experiment,
    circuit: buildCircuit(experiment),
    content: buildLabContent(experiment),
    tags: source.tags,
    drawings: [whole, ...drawings],
    undrawn: drawing.undrawn ?? [],
    lit: source.steps.map((s) => s.lit),
    prints: source.steps.map((s) => s.prints),
    expect: source.steps.map((s) =>
      Object.fromEntries(
        Object.entries(s.expect ?? {}).map(([id, e]) => [
          id,
          Array.isArray(e) ? e : [e, Math.abs(e) * 0.02],
        ]),
      ),
    ),
  };
}
