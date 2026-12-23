import {
  type SchematicData,
  type SchematicElement,
} from "@/labs/CircuitSchematic";

const W = 470;
const H = 310;

const wire = (id: string, pts: number[][]): SchematicElement => ({
  type: "wire",
  id,
  points: pts.map(([x, y]) => ({ x, y })),
});
const junction = (id: string, x: number, y: number): SchematicElement => ({
  type: "junction",
  id,
  x,
  y,
});

const sheet = (
  title: string,
  elements: SchematicElement[],
  caption: string,
): SchematicData => ({
  width: W,
  height: H,
  elements: [
    { type: "label", id: "title", x: W / 2, y: 16, text: title },
    ...elements,
    { type: "label", id: "caption", x: W / 2, y: 296, text: caption },
  ],
});

const top: SchematicElement = {
  type: "acsource",
  id: "S1",
  x: 70,
  y: 90,
  label: "S1",
  value: "12 V",
};
const bot: SchematicElement = {
  type: "acsource",
  id: "S2",
  x: 70,
  y: 190,
  label: "S2",
  value: "12 V",
};
const d1 = (highlight?: boolean): SchematicElement => ({
  type: "diode",
  id: "D1",
  x: 180,
  y: 60,
  label: "D1",
  highlight,
});
const d2 = (highlight?: boolean): SchematicElement => ({
  type: "diode",
  id: "D2",
  x: 180,
  y: 220,
  label: "D2",
  highlight,
});
const rl = (highlight?: boolean): SchematicElement => ({
  type: "resistor",
  id: "RL",
  x: 282,
  y: 140,
  rotation: 90,
  label: "RL",
  value: "1 kΩ",
  highlight,
});
const gnd: SchematicElement = { type: "ground", id: "GND", x: 150, y: 250 };
const vm = (): SchematicElement => ({
  type: "voltmeter",
  id: "VM",
  x: 420,
  y: 140,
  label: "Vdc",
  highlight: true,
});
const cap = (highlight?: boolean): SchematicElement => ({
  type: "capacitor",
  id: "C",
  x: 345,
  y: 140,
  rotation: 90,
  label: "C",
  value: "100 µF",
  highlight,
});
const scope = (highlight?: boolean): SchematicElement => ({
  type: "probe",
  id: "CRO",
  x: 240,
  y: 40,
  label: "CRO",
  highlight,
});

const secondary: SchematicElement[] = [
  top,
  bot,
  wire("w_join", [
    [70, 120],
    [70, 160],
  ]),
  junction("j_ct", 70, 140),
  wire("w_ct", [
    [70, 140],
    [30, 140],
    [30, 250],
    [150, 250],
  ]),
  gnd,
];

const diodes: SchematicElement[] = [
  wire("w_s1_d1", [
    [70, 60],
    [160, 60],
  ]),
  d1(),
  wire("w_s2_d2", [
    [70, 220],
    [160, 220],
  ]),
  d2(),
];

/** Both cathodes on one node. */
const joined: SchematicElement[] = [
  wire("w_d1_pos", [
    [200, 60],
    [240, 60],
  ]),
  wire("w_d2_pos", [
    [200, 220],
    [240, 220],
    [240, 60],
  ]),
];

const output: SchematicElement[] = [
  junction("j_cathodes", 240, 60),
  wire("w_pos", [
    [240, 60],
    [282, 60],
  ]),
  junction("j_pos", 282, 60),
];

const loaded: SchematicElement[] = [
  ...output,
  wire("w_rl_top", [
    [282, 60],
    [282, 110],
  ]),
  rl(),
  wire("w_rl_gnd", [
    [282, 170],
    [282, 250],
    [150, 250],
  ]),
  junction("j_gnd", 150, 250),
];

const meter: SchematicElement[] = [
  vm(),
  wire("w_vm_top", [
    [282, 60],
    [420, 60],
    [420, 116],
  ]),
  wire("w_vm_bot", [
    [420, 164],
    [420, 250],
    [282, 250],
  ]),
  junction("j_vm", 282, 250),
];

const probe: SchematicElement[] = [
  scope(true),
  wire("w_scope", [
    [240, 60],
    [240, 40],
  ]),
];

const filter: SchematicElement[] = [
  cap(true),
  wire("w_c_top", [
    [345, 60],
    [345, 120],
  ]),
  wire("w_c_bot", [
    [345, 160],
    [345, 250],
  ]),
  junction("j_c_top", 345, 60),
  junction("j_c_bot", 345, 250),
];

export const step01 = sheet(
  "Centre-tapped full-wave rectifier",
  [],
  "Two diodes, one each half",
);
export const step02 = sheet(
  "12-0-12 V secondary",
  [...secondary],
  "CT is the load return",
);
export const step03 = sheet(
  "Diode on S1",
  [...secondary, ...diodes.slice(0, 2)],
  "D1 conducts when S1 is positive",
);
export const step04 = sheet(
  "Diode on S2, cathodes together",
  [...secondary, ...diodes, ...joined],
  "D2 conducts on the other half",
);
export const step05 = sheet(
  "Output node",
  [...secondary, ...diodes, ...joined, ...output],
  "Both diodes feed this node in turn",
);
export const step06 = sheet(
  "Load returned to the centre tap",
  [...secondary, ...diodes, ...joined, ...loaded],
  "RL = 1 kΩ",
);
export const step07 = sheet(
  "DC output without a filter",
  [...secondary, ...diodes, ...joined, ...loaded, ...meter],
  "Vdc ≈ 10.2 V",
);
export const step08 = sheet(
  "Two pulses each cycle",
  [...secondary, ...diodes, ...joined, ...loaded, ...meter, ...probe],
  "Ripple frequency is 100 Hz",
);
export const step09 = sheet(
  "Capacitor across the load",
  [
    ...secondary,
    ...diodes,
    ...joined,
    ...loaded,
    ...meter,
    ...probe,
    ...filter,
  ],
  "Vdc ≈ 15.6 V, ripple 1.3 Vpp",
);

export const theoryDiagram = step09;
