import {
  type SchematicData,
  type SchematicElement,
} from "@/labs/CircuitSchematic";

const W = 400;
const H = 280;

const v1 = (value = "9 V", highlight?: boolean): SchematicElement => ({
  type: "vsource",
  id: "V1",
  x: 50,
  y: 150,
  label: "V₁",
  value,
  highlight,
});
const v2 = (highlight?: boolean): SchematicElement => ({
  type: "vsource",
  id: "V2",
  x: 350,
  y: 150,
  label: "V₂",
  value: "6 V",
  highlight,
});
const r1 = (highlight?: boolean): SchematicElement => ({
  type: "resistor",
  id: "R1",
  x: 140,
  y: 70,
  label: "R₁",
  value: "1 kΩ",
  highlight,
});
const r2 = (highlight?: boolean): SchematicElement => ({
  type: "resistor",
  id: "R2",
  x: 260,
  y: 70,
  label: "R₂",
  value: "2.2 kΩ",
  highlight,
});
const r3 = (highlight?: boolean): SchematicElement => ({
  type: "resistor",
  id: "R3",
  x: 200,
  y: 160,
  rotation: 90,
  label: "R₃",
  value: "3.3 kΩ",
  highlight,
});
const gnd: SchematicElement = { type: "ground", id: "GND", x: 200, y: 240 };
const jNode: SchematicElement = {
  type: "junction",
  id: "j_node",
  x: 200,
  y: 70,
};
const jGnd: SchematicElement = {
  type: "junction",
  id: "j_gnd",
  x: 200,
  y: 240,
};

const wV1g: SchematicElement = {
  type: "wire",
  id: "w_v1_gnd",
  points: [
    { x: 50, y: 180 },
    { x: 50, y: 240 },
    { x: 200, y: 240 },
  ],
};
const wV2g: SchematicElement = {
  type: "wire",
  id: "w_v2_gnd",
  points: [
    { x: 350, y: 180 },
    { x: 350, y: 240 },
    { x: 200, y: 240 },
  ],
};
const wV1r1: SchematicElement = {
  type: "wire",
  id: "w_v1_r1",
  points: [
    { x: 50, y: 120 },
    { x: 50, y: 70 },
    { x: 110, y: 70 },
  ],
};
const wR1r2: SchematicElement = {
  type: "wire",
  id: "w_r1_r2",
  points: [
    { x: 170, y: 70 },
    { x: 230, y: 70 },
  ],
};
const wR2v2: SchematicElement = {
  type: "wire",
  id: "w_r2_v2",
  points: [
    { x: 290, y: 70 },
    { x: 350, y: 70 },
    { x: 350, y: 120 },
  ],
};
const wNode: SchematicElement = {
  type: "wire",
  id: "w_node",
  points: [
    { x: 200, y: 70 },
    { x: 200, y: 130 },
  ],
};
const wR3g: SchematicElement = {
  type: "wire",
  id: "w_r3_gnd",
  points: [
    { x: 200, y: 190 },
    { x: 200, y: 240 },
  ],
};

/** A line through these points, as [x, y] pairs. */
const line = (id: string, ...points: [number, number][]): SchematicElement => ({
  type: "wire",
  id,
  points: points.map(([x, y]) => ({ x, y })),
});

const note = (text: string): SchematicElement => ({
  type: "label",
  id: "lbl",
  x: 200,
  y: 268,
  text,
});

const blank = (text: string): SchematicData => ({
  width: W,
  height: H,
  elements: [{ type: "label", id: "lbl", x: 200, y: 140, text }],
});

export const step01: SchematicData = blank("Place the breadboard");

export const step02: SchematicData = {
  width: W,
  height: H,
  elements: [v1("9 V", true), wV1g, gnd],
};

export const step03: SchematicData = {
  width: W,
  height: H,
  elements: [v1(), wV1g, v2(true), wV2g, gnd, jGnd],
};

export const step04: SchematicData = {
  width: W,
  height: H,
  elements: [v1(), wV1g, v2(), wV2g, gnd, jGnd, wV1r1, r1(true)],
};

export const step05: SchematicData = {
  width: W,
  height: H,
  elements: [
    v1(),
    wV1g,
    v2(),
    wV2g,
    gnd,
    jGnd,
    wV1r1,
    r1(),
    wR1r2,
    r2(true),
    wR2v2,
  ],
};

export const step06: SchematicData = {
  width: W,
  height: H,
  elements: [
    v1(),
    wV1g,
    v2(),
    wV2g,
    gnd,
    jGnd,
    wV1r1,
    r1(),
    wR1r2,
    jNode,
    r2(),
    wR2v2,
    wNode,
    r3(true),
    wR3g,
  ],
};

type Meter = "am1" | "am2" | "am3" | "vm1" | "vm2" | "vm3";

/** The network with the meters of a step in it; the newest one is marked. */
function measured(
  meters: Meter[],
  caption: string,
  newest: Meter | "v1",
  v1Value = "9 V",
): SchematicData {
  const has = (m: Meter) => meters.includes(m);
  const meter = (
    id: Meter,
    x: number,
    y: number,
    label: string,
    rotation?: number,
  ): SchematicElement => ({
    type: id.startsWith("am") ? "ammeter" : "voltmeter",
    id,
    x,
    y,
    label,
    rotation,
    highlight: id === newest,
  });
  const elements: SchematicElement[] = [
    v1(v1Value, newest === "v1"),
    wV1g,
    v2(),
    wV2g,
    gnd,
    jGnd,
    r1(),
    wR1r2,
    jNode,
    r2(),
    { ...r3(), x: 200, y: 172 } as SchematicElement,
    line("w_r3_gnd", [200, 202], [200, 240]),
  ];
  if (has("am1"))
    elements.push(
      line("w_v1_am1", [50, 120], [50, 70], [56, 70]),
      meter("am1", 80, 70, "I₁", 90),
      line("w_am1_r1", [104, 70], [110, 70]),
    );
  else elements.push(wV1r1);
  if (has("am2"))
    elements.push(
      line("w_r2_am2", [290, 70], [296, 70]),
      meter("am2", 320, 70, "I₂", 90),
      line("w_am2_v2", [344, 70], [350, 70], [350, 120]),
    );
  else elements.push(wR2v2);
  if (has("am3"))
    elements.push(
      line("w_node_am3", [200, 70], [200, 88]),
      meter("am3", 200, 112, "I₃"),
      line("w_am3_r3", [200, 136], [200, 142]),
    );
  else elements.push(line("w_node", [200, 70], [200, 142]));
  if (has("vm1"))
    elements.push(
      line("w_vm1_l", [110, 70], [110, 28], [116, 28]),
      meter("vm1", 140, 28, "", 90),
      line("w_vm1_r", [164, 28], [170, 28], [170, 70]),
    );
  if (has("vm2"))
    elements.push(
      line("w_vm2_l", [230, 70], [230, 28], [236, 28]),
      meter("vm2", 260, 28, "", 90),
      line("w_vm2_r", [284, 28], [290, 28], [290, 70]),
    );
  if (has("vm3"))
    elements.push(
      line("w_vm3_top", [200, 82], [290, 82], [290, 131]),
      meter("vm3", 290, 155, ""),
      line("w_vm3_bot", [290, 179], [290, 240]),
    );
  return { width: W, height: H, elements: [...elements, note(caption)] };
}

export const step07 = measured(["am1"], "I₁ = 2.33 mA", "am1");
export const step08 = measured(["am1", "am2"], "I₂ = −0.31 mA", "am2");
export const step09 = measured(
  ["am1", "am2", "am3"],
  "I₃ = 2.02 mA    2.33 + (−0.31) − 2.02 = 0",
  "am3",
);
export const step10 = measured(
  ["am1", "am2", "am3", "vm1", "vm3"],
  "Loop 1: 9.00 − 2.33 − 6.67 = 0",
  "vm1",
);
export const step11 = measured(
  ["am1", "am2", "am3", "vm1", "vm2", "vm3"],
  "Loop 2: 6.00 − (−0.67) − 6.67 = 0",
  "vm2",
);
export const step12 = measured(
  ["am1", "am2", "am3", "vm1", "vm2", "vm3"],
  "12 V: I₁ = 3.62 mA, I₂ = −1.08 mA, I₃ = 2.54 mA",
  "v1",
  "12 V",
);

export const theoryDiagram: SchematicData = step09;
