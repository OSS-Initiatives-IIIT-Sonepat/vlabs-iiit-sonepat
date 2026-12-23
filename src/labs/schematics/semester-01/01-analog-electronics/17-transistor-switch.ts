import {
  type SchematicData,
  type SchematicElement,
} from "@/labs/CircuitSchematic";

/*
 * Transistor as a Switch — BC547 with an LED load in the collector.
 *
 *              ● +5 V
 *              Rc 330 Ω
 *              LED
 *              ├──────(V) VCE
 *   Vin ─[Rb]─B  Q1
 *              E
 *             GND
 */

const W = 380;
const H = 350;

const wire = (
  id: string,
  ...pts: [number, number][]
): Extract<SchematicElement, { type: "wire" }> => ({
  type: "wire",
  id,
  points: pts.map(([x, y]) => ({ x, y })),
});
const label = (
  id: string,
  x: number,
  y: number,
  text: string,
): SchematicElement => ({ type: "label", id, x, y, text });
const junction = (id: string, x: number, y: number): SchematicElement => ({
  type: "junction",
  id,
  x,
  y,
});
const hl = <T extends SchematicElement>(el: T, highlight?: boolean): T =>
  highlight ? { ...el, highlight } : el;

type Opts = {
  /** Which part of the circuit this step adds. */
  hl?: "q" | "load" | "base";
  load?: boolean;
  /** Where the free end of Rb is plugged in. */
  input?: "low" | "high";
  rb?: string;
};

const sw = ({
  hl: on,
  load = true,
  input,
  rb = "10 kΩ",
}: Opts = {}): SchematicElement[] => {
  const q = on === "q";
  const l = on === "load";
  const b = on === "base";
  const els: SchematicElement[] = [
    {
      type: "npn-bjt",
      id: "Q1",
      x: 220,
      y: 230,
      label: "BC547",
      highlight: q,
    },
    hl(wire("w_e_gnd", [240, 260], [240, 308]), q),
    { type: "ground", id: "gnd_e", x: 240, y: 308 },
  ];
  if (load) {
    els.push(
      { type: "supply", id: "VCC", x: 240, y: 50, label: "+5 V" },
      {
        type: "resistor",
        id: "RC",
        x: 240,
        y: 80,
        rotation: 90,
        label: "Rc",
        value: "330 Ω",
        highlight: l,
      },
      hl(wire("w_rc_led", [240, 110], [240, 130]), l),
      {
        type: "led",
        id: "LED",
        x: 240,
        y: 150,
        rotation: 90,
        label: "LED",
        highlight: l,
      },
      hl(wire("w_led_c", [240, 170], [240, 200]), l),
    );
  }
  if (input) {
    els.push(
      input === "low"
        ? { type: "ground", id: "gnd_in", x: 80, y: 230 }
        : { type: "supply", id: "VIN", x: 80, y: 230, label: "+5 V" },
      hl(wire("w_in_rb", [80, 230], [100, 230]), b),
      {
        type: "resistor",
        id: "RB",
        x: 130,
        y: 230,
        label: "Rb",
        value: rb,
        highlight: b,
      },
      hl(wire("w_rb_b", [160, 230], [200, 230]), b),
      junction("j_c", 240, 185),
      wire("w_c_vm", [240, 185], [320, 185], [320, 206]),
      { type: "voltmeter", id: "VM", x: 320, y: 230, label: "VCE" },
      wire("w_vm_gnd", [320, 254], [320, 276], [240, 276]),
      junction("j_e", 240, 276),
      junction("j_b", 180, 230),
      wire("w_b_vm", [180, 230], [180, 246]),
      { type: "voltmeter", id: "VBE", x: 180, y: 270, label: "VBE" },
      wire("w_vbe_gnd", [180, 294], [180, 300], [240, 300]),
      junction("j_e2", 240, 300),
    );
  }
  return els;
};

const sheet = (
  t: string,
  els: SchematicElement[],
  c: string,
): SchematicData => ({
  width: W,
  height: H,
  elements: [
    label("title", W / 2, 18, t),
    ...els,
    label("caption", W / 2, 342, c),
  ],
});

export const step01 = sheet(
  "BC547: Collector, Base, Emitter",
  sw({ hl: "q", load: false }),
  "Flat face towards you: C, B, E from left to right",
);
export const step02 = sheet(
  "Collector Load: Rc and LED",
  sw({ hl: "load" }),
  "Ic(sat) ≈ (5 − 1.9 − 0.1) V / 330 Ω ≈ 9 mA",
);
export const step03 = sheet(
  "Input LOW: Cut-off (switch OFF)",
  sw({ hl: "base", input: "low" }),
  "Ib = 0, Ic = 0: LED off, the meter reads VCE ≈ 3.7 V",
);
export const step04 = sheet(
  "Input HIGH: Saturation (switch ON)",
  sw({ hl: "base", input: "high" }),
  "Ib ≈ 0.43 mA: VCE ≈ 0.1 V, LED on",
);
export const step05 = sheet(
  "Weak Base Drive: Active Region",
  sw({ hl: "base", input: "high", rb: "1 MΩ" }),
  "Ib ≈ 4.3 µA: Ic ≈ hFE·Ib ≈ 0.9 mA, LED dim",
);
export const step06 = sheet(
  "Switching Summary",
  sw({ input: "high" }),
  "Rb ≤ (Vin − 0.7) · hFE / Ic(sat) for saturation",
);

export const transistorSwitchStepSchematics: SchematicData[] = [
  step01,
  step02,
  step03,
  step04,
  step05,
  step06,
];

export const transistorSwitchTheoryDiagram: SchematicData = sheet(
  "NPN Transistor Switch",
  sw({ input: "high" }),
  "OFF: cut-off (VCE ≈ VCC);  ON: saturation (VCE ≈ 0.1 V)",
);
