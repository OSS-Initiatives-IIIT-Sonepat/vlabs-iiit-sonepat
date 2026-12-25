import { describe, expect, it } from "vitest";

import { pointTop } from "@/labs/bench/programs";
import { solve } from "@/labs/bench/solve";
import {
  placementProblems,
  stepLayout,
  wholeBench,
} from "@/labs/bench/to-layout";
import { resolveSchematicRef } from "@/labs/lab-interaction";
import { SEMESTER_CONTENTS } from "@/labs/semesters/catalog";
import { getEntry } from "@/simulator/model/catalog";
import { validateLayout } from "@/simulator/model/validate";

import { CONTROLLER_LABS } from "./helpers/controllers";
import { compare } from "./helpers/netlist";

type Reading = {
  /** The LEDs that are on. */
  lit?: string;
  /** Part → value on its screen, or how bright an LED is. */
  reads?: Record<string, [value: number, tolerance: number]>;
  /** The last line on the Serial Monitor. */
  prints?: string;
  registers?: Record<string, number>;
};

/** Every step with a value to read, by step number, as its text says it. */
const EXPECTED: Record<string, Record<number, Reading>> = {
  "esp32-intro": {
    8: { reads: { vm33: [3.3, 0.01], vm5: [5, 0.01] } },
    10: { prints: "loop: one more round" },
  },
  "esp32-blink": { 6: { lit: "led1" }, 7: { lit: "" } },
  "esp32-button": { 5: { prints: "1" }, 6: { prints: "0" } },
  "esp32-pwm-fade": {
    6: { reads: { led1: [0.08, 0.01] } },
    7: { reads: { led1: [0.16, 0.01] } },
    8: { reads: { led1: [0.326, 0.01] } },
  },
  "esd-8051-intro": { 8: { lit: "led1" }, 9: { lit: "" } },
  "esd-8051-binary-counter": { 4: { lit: "" }, 5: { lit: "led0 led2" } },
  "esd-8051-up-down-counter": {
    5: { lit: "led0 led1" },
    6: { lit: "led1 led2 led3" },
  },
  "esd-8051-pn-sequence": {
    4: { lit: "led0" },
    // P1 holds the register 0x8E inverted
    5: { lit: "led1 led2 led3", registers: { P1: 0xff - 0x8e } },
  },
  "esd-8051-dac-ramp": {
    5: { reads: { vm: [4.63, 0.01] } },
    6: { reads: { vm: [2.43, 0.05] }, registers: { P1: 8 } },
  },
  "esd-8051-adc0804": { 6: { registers: { P2: 128 } } },
  "esd-pic-intro": { 8: { lit: "led1" }, 9: { lit: "" } },
  "esd-pic-io-led-switch": { 5: { lit: "led1" }, 6: { lit: "" } },
  // 0.7 s after the start: off again at 8 MHz, still on at 4 MHz
  "esd-pic-delay-clock": { 4: { lit: "" }, 5: { lit: "led1" } },
  "esd-pic-timer0": { 5: { lit: "led1" }, 6: { lit: "" } },
  "esd-pic-adc": {
    5: { lit: "" },
    6: { lit: "led1", registers: { ADRESH: 2, ADRESL: 682 - 512 } },
  },
  "esd-pic-pwm": {
    4: { lit: "" },
    5: { reads: { led1: [0.19, 0.01] } },
    6: { reads: { led1: [0.38, 0.01] } },
  },
};

/** Parts a drawing leaves out: the supply before it is used, the second capacitor. */
const MAY_BE_UNDRAWN = new Set(["psu", "c_dec2"]);

describe("the controller labs run on the bench", () => {
  it("covers every one of them", () => {
    expect(CONTROLLER_LABS.map((c) => c.id).sort()).toEqual(
      Object.keys(EXPECTED).sort(),
    );
  });

  it.each(CONTROLLER_LABS.map((c) => [c.id, c] as const))("%s", (id, lab) => {
    expect(placementProblems(lab)).toEqual([]);
    const { steps } = lab.bench!;
    expect(steps).toHaveLength(lab.steps.length);
    const sections = Object.values(SEMESTER_CONTENTS).find(
      (x) => x.circuitId === id,
    )!.sections;
    const drawings = sections.flatMap((s) =>
      s.type === "procedure" ? s.steps.map((x) => x.schematic) : [],
    );
    lab.steps.forEach((step, i) => {
      const at = `step ${i + 1}`;
      const layout = stepLayout(lab, i);
      expect(validateLayout(layout).errors, at).toEqual([]);
      const drawn = [...layout.components, ...layout.wires].map((x) => x.id);
      expect(drawn, at).toEqual(
        expect.arrayContaining(step.show.filter((x) => x !== "bb")),
      );
      for (const ref of steps[i].point ?? [])
        expect(() => pointTop(wholeBench(lab), ref), at).not.toThrow();
      for (const [part, set] of Object.entries({
        ...steps[i].set,
        ...steps[i].hand,
      })) {
        const { type } = layout.components.find((c) => c.id === part)!;
        const keys = getEntry(type)!.params!.map((p) => p.key);
        expect(keys, `${at} ${part}`).toEqual(
          expect.arrayContaining(Object.keys(set)),
        );
      }

      const drawing = drawings[i];
      // the tour of the ESP32 has a flow chart, not a circuit
      if (!drawing || id === "esp32-intro") return;
      const visible = new Set(step.show);
      const { wrong, onlyDrawn, notDrawn } = compare(drawing, layout, (el) =>
        resolveSchematicRef(el, lab.components, visible, lab.bench!.symbols),
      );
      expect(wrong, at).toEqual([]);
      expect(onlyDrawn, at).toEqual([]);
      expect(
        notDrawn.filter((x) => !MAY_BE_UNDRAWN.has(x)),
        at,
      ).toEqual([]);
    });
  });

  it.each(
    CONTROLLER_LABS.flatMap((lab) =>
      lab.bench!.steps.flatMap((s, i) =>
        s.read ? [[lab.id, i + 1, lab] as const] : [],
      ),
    ),
  )("%s step %d shows what its text says", (id, step, lab) => {
    const want = EXPECTED[id][step];
    expect(want, "expected values").toBeDefined();
    const { hand, run = 0.4 } = lab.bench!.steps[step - 1];
    const t = solve(stepLayout(lab, step - 1, hand), [], run);
    expect(t.issues.map((i) => i.message)).toEqual([]);
    const parts = Object.entries(t.components);
    if (want.lit !== undefined)
      expect(
        parts
          .filter(([, c]) => !c.board && (c.ledBrightness ?? 0) > 0.05)
          .map(([part]) => part)
          .sort()
          .join(" "),
      ).toBe(want.lit);
    for (const [part, [value, tolerance]] of Object.entries(want.reads ?? {})) {
      const c = t.components[part];
      const got = c.reading?.value ?? c.ledBrightness!;
      expect(Math.abs(got - value), `${part} ${got}`).toBeLessThanOrEqual(
        tolerance,
      );
    }
    const printed = parts.map(([, c]) => c.serial ?? "").join("");
    if (want.prints) expect(printed.trim().split("\n").pop()).toBe(want.prints);
    const registers = parts.find(([, c]) => c.registers)?.[1].registers;
    if (want.registers) expect(registers).toMatchObject(want.registers);
  });
});
