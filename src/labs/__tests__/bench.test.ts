import { describe, expect, it } from "vitest";

import { placementProblems, stepLayout } from "@/labs/bench/to-layout";
import { CHIPS } from "@/labs/bench/chips";
import { INPUTS, inputHistory } from "@/labs/bench/complete";
import { BenchRun, solve } from "@/labs/bench/solve";
import { knobsOf, nudge, travelOf } from "@/labs/bench/inspect";
import { resolveSchematicRef } from "@/labs/lab-interaction";
import { SEMESTER_CIRCUITS, SEMESTER_CONTENTS } from "@/labs/semesters/catalog";
import { getEntry } from "@/simulator/model/catalog";
import { validateLayout } from "@/simulator/model/validate";

import lamps from "./bench-lamps.json";
import { BENCH_LABS } from "./helpers/bench-labs";
import { CONTROLLER_LABS } from "./helpers/controllers";
import { compare } from "./helpers/netlist";

/** Checked elsewhere; see bench-labs-*.test.ts and controller-labs.test.ts. */
const OWN_CHECKS = new Set([
  ...BENCH_LABS.map((l) => l.circuit.id),
  ...CONTROLLER_LABS.map((c) => c.id),
]);
const LABS = SEMESTER_CIRCUITS.filter((c) => c.bench && !OWN_CHECKS.has(c.id));
/** Labs built from logic ICs; the others are drawn part by part. */
const isDigital = (c: (typeof LABS)[number]) =>
  c.components.some((x) => x.type in CHIPS);
const DIGITAL = LABS.filter(isDigital);
const DRAWN = LABS.filter((c) => !isDigital(c));
const lab = (id: string) => LABS.find((c) => c.id === id)!;

describe("every bench lab becomes a simulator circuit", () => {
  it("covers the analog and the digital subjects", () => {
    expect(DRAWN.length).toBe(26);
    expect(DIGITAL.length).toBe(57);
    const shown = new Set(SEMESTER_CIRCUITS.map((c) => c.id));
    expect([...OWN_CHECKS].filter((id) => !shown.has(id))).toEqual([]);
  });

  it.each(LABS.map((c) => [c.id, c] as const))("%s", (_id, circuit) => {
    expect(placementProblems(circuit)).toEqual([]);
    expect(circuit.bench!.steps).toHaveLength(circuit.steps.length);

    const known = new Set(circuit.components.map((c) => c.id));
    const settings = [
      circuit.bench!.parts ?? {},
      ...circuit.bench!.steps.map((s) => s.set ?? {}),
    ];
    for (const s of settings)
      for (const id of Object.keys(s)) expect(known, id).toContain(id);

    circuit.steps.forEach((step, i) => {
      const layout = stepLayout(circuit, i);
      expect(validateLayout(layout).errors, `step ${i + 1}`).toEqual([]);
      // nothing the procedure shows may go missing on the bench
      const drawn = new Set(
        [...layout.components, ...layout.wires].map((x) => x.id),
      );
      for (const id of step.show) {
        if (
          !circuit.components
            .find((c) => c.id === id)
            ?.type.endsWith("breadboard")
        )
          expect(drawn, `step ${i + 1}`).toContain(id);
      }
      for (const [id, set] of Object.entries(
        circuit.bench!.steps[i].set ?? {},
      )) {
        const part = layout.components.find((c) => c.id === id);
        const keys =
          getEntry(part?.type ?? "")?.params?.map((p) => p.key) ?? [];
        // the levers of the switch panel are not a parameter of it
        if (id === INPUTS) keys.push("on");
        for (const key of Object.keys(set))
          expect(keys, `${id}.${key}`).toContain(key);
      }
    });
  });

  it("never moves a wire or part once it is placed", () => {
    for (const circuit of LABS) {
      const seen = new Map<string, string>();
      circuit.steps.forEach((_, i) => {
        const { components, wires } = stepLayout(circuit, i);
        for (const w of wires) {
          const at = `${w.from}>${w.to}`;
          expect(seen.get(w.id) ?? at).toBe(at);
          seen.set(w.id, at);
        }
        for (const c of components) {
          const at = JSON.stringify([c.holes, c.at, c.pos]);
          expect(seen.get(c.id) ?? at).toBe(at);
          seen.set(c.id, at);
        }
      });
    }
  });
});

/** Parts a drawing may leave out, and why. */
const MAY_BE_UNDRAWN: Record<string, string[] | "any"> = {
  // a tour of the parts: each drawing shows only the one being introduced
  "study-basic-components": "any",
  // an op-amp symbol has no supply pins
  "inverting-non-inverting-opamp": ["psu", "psu_neg"],
  // the low-pass half stays on the board while the high-pass half is measured
  "rc-filters": ["fg_lp", "scope_lp", "r_lp", "c_lp"],
};
/** Drawings that show a part before it is on the board: a calculation on paper. */
const DRAWN_AHEAD = new Set(["ce-amplifier/1"]);

describe("the 2D drawing and the 3D bench are the same circuit", () => {
  it.each(DRAWN.map((c) => [c.id, c] as const))("%s", (id, circuit) => {
    const content = Object.values(SEMESTER_CONTENTS).find(
      (x) => x.circuitId === id,
    )!;
    const steps = content.sections.flatMap((s) =>
      s.type === "procedure" ? s.steps : [],
    );
    expect(steps).toHaveLength(circuit.steps.length);
    steps.forEach((step, i) => {
      const visible = new Set(circuit.steps[i].show);
      const { wrong, onlyDrawn, notDrawn } = compare(
        step.schematic!,
        stepLayout(circuit, i),
        (el) =>
          resolveSchematicRef(
            el,
            circuit.components,
            visible,
            circuit.bench!.symbols,
          ),
      );
      const at = `step ${i + 1}`;
      expect(wrong, at).toEqual([]);
      if (!DRAWN_AHEAD.has(`${id}/${i + 1}`)) expect(onlyDrawn, at).toEqual([]);
      const allowed = MAY_BE_UNDRAWN[id] ?? [];
      if (allowed !== "any")
        expect(
          notDrawn.filter((part) => !allowed.includes(part)),
          at,
        ).toEqual([]);
    });
  });
});

/** [lab, step, meter, expected value in V or A, tolerance] */
const EXPECTED: [string, number, string, number, number][] = [
  ["study-basic-components", 6, "dmm", 2.8, 0.05],
  ["study-basic-components", 8, "cro", 4.14, 0.05],
  ["02-pn-junction-diode", 7, "am1", 0.387e-3, 0.01e-3],
  ["zener-voltage-regulator", 5, "dmm", 0, 0.001],
  ["zener-voltage-regulator", 6, "dmm", 4.51, 0.01],
  ["zener-voltage-regulator", 9, "dmm", 5.1, 0.06],
  ["zener-voltage-regulator", 10, "dmm", 5.1, 0.06],
  ["half-wave-rectifier", 8, "dmm", 3.5, 0.1],
  ["half-wave-rectifier", 9, "dmm", 10.4, 0.1],
  ["full-wave-rectifier", 7, "dmm", 14.9, 0.1],
  ["center-tapped-full-wave", 7, "vm", 10.2, 0.1],
  ["center-tapped-full-wave", 9, "vm", 15.6, 0.1],
  ["center-tapped-full-wave", 9, "scope", 1.3, 0.05],
  ["ce-amplifier", 3, "vm", 9.5, 0.05],
  ["ce-amplifier", 4, "cro", 0.53, 0.02],
  ["ce-transistor-characteristics", 6, "am_ic", 4.04e-3, 0.02e-3],
  ["ce-transistor-characteristics", 8, "am_ic", 4.1e-3, 0.02e-3],
  ["ce-transistor-characteristics", 9, "am_ic", 2.05e-3, 0.02e-3],
  ["ce-transistor-characteristics", 10, "am_ic", 6.15e-3, 0.02e-3],
  ["ce-transistor-characteristics", 11, "vm_be", 0.6, 0.005],
  ["cb-amplifier", 7, "am_e", 1.045e-3, 0.01e-3],
  ["cb-amplifier", 9, "cro", 1.18, 0.05],
  ["cb-transistor-characteristics", 8, "am_ie", 2e-3, 0.01e-3],
  ["cb-transistor-characteristics", 10, "am_ie", 4e-3, 0.01e-3],
  ["bjt-bias", 4, "dmm", 2.53e-3, 0.02e-3],
  ["bjt-bias", 6, "vm_b", 9.5, 0.05],
  ["mosfet-characteristics", 9, "dmm_id", 2, 0.01],
  ["mosfet-characteristics", 10, "dmm_vds", 5, 0.01],
  ["mosfet-common-source", 7, "am_d", 4.05e-3, 0.02e-3],
  ["mosfet-common-source", 10, "cro", 0.82, 0.02],
  ["inverting-non-inverting-opamp", 6, "scope_inv", 10, 0.1],
  ["inverting-non-inverting-opamp", 7, "scope_inv", 21, 0.2],
  ["inverting-non-inverting-opamp", 11, "scope_non", 11, 0.1],
  ["rc-filters", 2, "scope_lp", 2, 0.02],
  ["rc-filters", 4, "scope_lp", 1.41, 0.02],
  ["rc-filters", 5, "scope_lp", 0.31, 0.01],
  ["rc-filters", 7, "scope_hp", 0.13, 0.01],
  ["rc-filters", 9, "scope_hp", 1.98, 0.03],
  ["rc-transient", 3, "scope", 4.93, 0.03],
  ["transistor-switch", 3, "vm_ce", 3.73, 0.05],
  ["transistor-switch", 4, "vm_ce", 0.06, 0.05],
  ["transistor-switch", 5, "vm_ce", 3.0, 0.1],
  ["zener-diode", 7, "vm_fwd", 0.675, 0.03],
  ["zener-diode", 7, "dmm", 2.82e-3, 0.05e-3],
  ["zener-diode", 10, "vm_rev", -5.1, 0.06],
  ["series-rlc-resonance", 2, "scope", 0.13, 0.005],
  ["series-rlc-resonance", 3, "scope", 0.56, 0.01],
  ["series-rlc-resonance", 4, "scope", 2, 0.03],
  ["series-rlc-resonance", 5, "vm_c", 2.24, 0.04],
  ["series-rlc-resonance", 6, "scope", 1.41, 0.02],
  ["series-rlc-resonance", 7, "scope", 1.41, 0.02],
  ["series-rlc-resonance", 8, "scope", 0.42, 0.01],
  ["kirchhoff-laws", 7, "am1", 2.33e-3, 0.01e-3],
  ["kirchhoff-laws", 8, "am2", -0.31e-3, 0.01e-3],
  ["kirchhoff-laws", 9, "am3", 2.02e-3, 0.01e-3],
  ["kirchhoff-laws", 10, "vm1", 2.33, 0.01],
  ["kirchhoff-laws", 11, "vm2", -0.67, 0.01],
  ["kirchhoff-laws", 12, "am2", -1.08e-3, 0.01e-3],
  ["kirchhoff-laws", 12, "vm3", 8.38, 0.01],
  ["superposition-theorem", 7, "vm3", 6.67, 0.01],
  ["superposition-theorem", 8, "am3", 1.55e-3, 0.01e-3],
  ["superposition-theorem", 9, "am3", 0.47e-3, 0.01e-3],
  ["thevenin-theorem", 5, "vm", 6.19, 0.01],
  ["thevenin-theorem", 6, "vm", 688, 1],
  ["thevenin-theorem", 7, "am_l", 1.55e-3, 0.01e-3],
  ["thevenin-theorem", 8, "vm", 5.4, 0.01],
  ["thevenin-theorem", 9, "vm_eq", 5.12, 0.01],
  ["thevenin-theorem", 10, "am_eq4", 1.15e-3, 0.01e-3],
  ["norton-theorem", 6, "am_sc", 9e-3, 0.01e-3],
  ["norton-theorem", 7, "vm", 688, 1],
  ["norton-theorem", 9, "vm", 5.12, 0.01],
  ["maximum-power-transfer", 5, "am", 45e-3, 0.1e-3],
  ["maximum-power-transfer", 6, "vm", 2.88, 0.01],
  ["maximum-power-transfer", 7, "am", 28.1e-3, 0.1e-3],
  ["parallel-rlc-resonance", 6, "am", 7.13e-3, 0.03e-3],
  ["parallel-rlc-resonance", 7, "am", 2e-3, 0.01e-3],
  ["parallel-rlc-resonance", 8, "am", 2.83e-3, 0.02e-3],
  ["parallel-rlc-resonance", 9, "am_c", 6.32e-3, 0.03e-3],
  ["parallel-rlc-resonance", 10, "am", 4.26e-3, 0.03e-3],
  ["parallel-rlc-resonance", 11, "am", 2e-3, 0.01e-3],
  ["transformer-oc-sc", 4, "am_oc", 0.2, 0.003],
  ["transformer-oc-sc", 6, "am_sc", 1, 0.01],
  ["transformer-oc-sc", 6, "vm_sc", 10, 0.1],
];

/** The LEDs that are lit in a step, by the engine. */
function litLamps(circuit: (typeof LABS)[number], stepIndex: number) {
  const layout = stepLayout(circuit, stepIndex);
  const t = solve(layout, inputHistory(circuit, stepIndex));
  const problems = t.issues.map((i) => i.message);
  const lit = layout.components
    .filter((c) => c.type === "led")
    .filter((c) => (t.components[c.id].ledBrightness ?? 0) > 0.05)
    .map((c) => c.id.replace(/^led_/, ""));
  return { problems, lit: lit.join(" ") };
}

describe("a digital bench lights the lamps its text names", () => {
  it("has a line for every lab", () => {
    expect(Object.keys(lamps).sort()).toEqual(DIGITAL.map((c) => c.id).sort());
  });

  // every line was checked against the text of its step
  it.each(Object.entries(lamps as Record<string, Record<string, string>>))(
    "%s",
    (id, steps) => {
      const circuit = lab(id);
      const reading = circuit.bench!.steps.flatMap((s, i) =>
        s.read ? [String(i + 1)] : [],
      );
      expect(Object.keys(steps)).toEqual(reading);
      for (const [step, expected] of Object.entries(steps)) {
        const { problems, lit } = litLamps(circuit, Number(step) - 1);
        expect(problems, `step ${step}`).toEqual([]);
        expect(lit, `step ${step}`).toBe(expected);
      }
    },
  );

  it("gives every input a column of its own", () => {
    for (const circuit of DIGITAL) {
      const panel = circuit.components.find((c) => c.type === "logic-switches");
      if (panel?.type !== "logic-switches") continue;
      const columns = panel.leads
        .slice(1)
        .map((p) =>
          "row" in p ? `${p.col}${p.row < "f" ? "top" : "bot"}` : "rail",
        );
      expect(new Set(columns).size, circuit.id).toBe(columns.length);
    }
  });
});

describe("the engine reads what the lab text says", () => {
  it.each(EXPECTED)("%s step %d, %s", (id, step, meter, value, tolerance) => {
    const t = solve(stepLayout(lab(id), step - 1));
    // an ohmmeter is its own source: without a supply that is only a warning
    const errors = t.issues.filter((i) => i.level === "error");
    expect(errors.map((i) => i.message)).toEqual([]);
    expect(
      Math.abs(t.components[meter].reading!.value - value),
    ).toBeLessThanOrEqual(tolerance);
  });

  it("keeps its readings while it runs live", () => {
    for (const [id, step, meter] of [
      ["center-tapped-full-wave", 9, "vm"],
      ["zener-voltage-regulator", 6, "dmm"],
    ] as const) {
      const run = new BenchRun(stepLayout(lab(id), step - 1));
      run.work();
      const value = () => run.telemetry().components[meter].reading!.value;
      const settled = value();
      const from = run.time;
      run.live(0.5, Infinity);
      expect(run.time - from).toBeCloseTo(0.5, 2);
      expect(value()).toBeCloseTo(settled, 1);
    }
  });

  it("asks for Play in every step that has a value to read", () => {
    for (const [id, step] of EXPECTED)
      expect(lab(id).bench!.steps[step - 1].read, `${id}/${step}`).toBe(true);
    for (const circuit of LABS) {
      const reading = circuit.bench!.steps.flatMap((s, i) =>
        s.read ? [i] : [],
      );
      expect(reading.length, circuit.id).toBeGreaterThan(0);
      for (const i of reading)
        expect(
          stepLayout(circuit, i).components.some((c) =>
            /meter|scope|^led$/.test(c.type),
          ),
          `${circuit.id}/${i + 1}`,
        ).toBe(true);
    }
  });

  it("moves a knob by small and large steps", () => {
    const knob = (type: string, key: string) =>
      travelOf(
        type,
        getEntry(type)!.params!.find((p) => p.key === key)!,
      );
    const volts = knob("power_supply", "voltage");
    expect(nudge(volts, 0.6, 1, 0)).toBe(0.61);
    expect(nudge(volts, 0.6, 1, 1)).toBe(0.7);
    expect(nudge(volts, 0.6, -1, 2)).toBe(0);
    const hertz = knob("function_generator", "frequency");
    expect(nudge(hertz, 1590, 1, 0)).toBe(1600);
    expect(nudge(hertz, 1000, 1, 1)).toBe(1100);
    expect(nudge(hertz, 1000, -1, 2)).toBe(900);
    expect(nudge(hertz, 1e5, 1, 2)).toBe(1e5);
  });

  it("follows a knob the student turns", () => {
    const layout = stepLayout(lab("zener-voltage-regulator"), 5, {
      psu: { voltage: 3 },
    });
    expect(solve(layout).components.dmm.reading!.value).toBeCloseTo(
      (3 * 1000) / 1330,
      2,
    );
    const psu = layout.components.find((c) => c.id === "psu")!;
    expect(knobsOf(psu).map((k) => k.key)).toContain("voltage");
  });
});
