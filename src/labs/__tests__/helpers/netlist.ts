// Which pins are joined, read from the 2D drawing and from the 3D bench, so
// the two can be compared step by step.

import { pinsOf } from "@/labs/schematics/geometry";
import { componentPinHoles } from "@/simulator/model/breadboard";
import { getEntry } from "@/simulator/model/catalog";
import { type CircuitLayout } from "@/simulator/model/types";
import {
  type SchematicData,
  type SchematicElement,
} from "@/labs/CircuitSchematic";

/** pin name → id of the net it is on */
export type Netlist = Map<string, string>;

class Joined {
  private parent = new Map<string, string>();
  find(a: string): string {
    const p = this.parent.get(a);
    if (p === undefined || p === a) return a;
    const root = this.find(p);
    this.parent.set(a, root);
    return root;
  }
  join(a: string, b: string) {
    this.parent.set(this.find(a), this.find(b));
  }
}

// ── 3D ─────────────────────────────────────────────────────────────────────

/** Holes joined by the board's own metal share a name. */
function metal(ref: string): string {
  const hole = /^([a-j])(\d+)$/.exec(ref);
  if (hole) return `${"abcde".includes(hole[1]) ? "upper" : "lower"}${hole[2]}`;
  return /^(top|bot)[+-]/.test(ref) ? ref.slice(0, 4) : ref;
}

export function benchNets(layout: CircuitLayout): Netlist {
  const nets = new Joined();
  for (const w of layout.wires) nets.join(metal(w.from), metal(w.to));
  const refs = new Map<string, string>();
  for (const part of layout.components) {
    const entry = getEntry(part.type)!;
    const holes = componentPinHoles(part, entry, layout.board);
    entry.pins.forEach((pin, i) => {
      const h = holes?.[i];
      const ref = !h
        ? `${part.id}:${pin}`
        : h.kind === "strip"
          ? metal(`${h.row}${h.col}`)
          : h.rail;
      refs.set(`${part.id}.${pin}`, ref);
    });
    // the two legs on each side of a button are one piece of metal
    for (const [a, b] of (part.type === "pushbutton" &&
      entry.internalBridges) ||
      [])
      nets.join(refs.get(`${part.id}.${a}`)!, refs.get(`${part.id}.${b}`)!);
  }
  return new Map([...refs].map(([pin, ref]) => [pin, nets.find(ref)]));
}

// ── 2D ─────────────────────────────────────────────────────────────────────

type Point = { x: number; y: number };

/** A probe's tip is a disc, and lines stop at its edge. */
const REACH: Partial<Record<SchematicElement["type"], number>> = { probe: 6.5 };

/** Where each symbol's pins are drawn, by simulator pin position. */
const SYMBOL_PINS: Partial<
  Record<SchematicElement["type"], [number, number][]>
> = {
  resistor: [
    [-30, 0],
    [30, 0],
  ],
  inductor: [
    [-30, 0],
    [30, 0],
  ],
  capacitor: [
    [-20, 0],
    [20, 0],
  ],
  diode: [
    [-20, 0],
    [20, 0],
  ],
  zener: [
    [-20, 0],
    [20, 0],
  ],
  led: [
    [-20, 0],
    [20, 0],
  ],
  vsource: [
    [0, -30],
    [0, 30],
  ],
  acsource: [
    [0, -30],
    [0, 30],
  ],
  ammeter: [
    [0, -24],
    [0, 24],
  ],
  voltmeter: [
    [0, -24],
    [0, 24],
  ],
  // base, collector, emitter / gate, drain, source
  "npn-bjt": [
    [-20, 0],
    [20, -30],
    [20, 30],
  ],
  "n-mosfet": [
    [-24, 0],
    [10, -30],
    [10, 30],
  ],
  "pnp-bjt": [
    [-20, 0],
    [20, -30],
    [20, 30],
  ],
  "p-mosfet": [
    [-24, 0],
    [10, -30],
    [10, 30],
  ],
  "n-jfet": [
    [-24, 0],
    [10, -30],
    [10, 30],
  ],
  "p-jfet": [
    [-24, 0],
    [10, -30],
    [10, 30],
  ],
  // inverting, non-inverting, output
  "op-amp": [
    [-30, -12],
    [-30, 12],
    [40, 0],
  ],
  pushbutton: [
    [-30, 0],
    [30, 0],
  ],
  // end, wiper, end
  knob: [
    [-30, 0],
    [0, -30],
    [30, 0],
  ],
  crystal: [
    [-24, 0],
    [24, 0],
  ],
  probe: [[0, 0]],
  // a rail mark: this point is the supply's +, and its return is the ground symbol
  supply: [[0, 0]],
};

function pinPoints(el: SchematicElement): Point[] {
  // an IC drawn as a box has its pins by name
  if (el.type === "chip") return pinsOf(el);
  // an input switch: its line leaves on any side
  if (el.type === "terminal") return pinsOf(el).slice(1, 2);
  const pins = SYMBOL_PINS[el.type];
  if (!pins || !("x" in el)) return [];
  const turn =
    (((("rotation" in el && el.rotation) || 0) as number) * Math.PI) / 180;
  return pins.map(([x, y]) => ({
    x: el.x + x * Math.cos(turn) - y * Math.sin(turn),
    y: el.y + x * Math.sin(turn) + y * Math.cos(turn),
  }));
}

function onSegment(p: Point, a: Point, b: Point, reach = 1): boolean {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len === 0) return Math.hypot(p.x - a.x, p.y - a.y) < reach;
  const t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / len ** 2;
  const off =
    Math.abs((p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x)) / len;
  return t > -reach / len && t < 1 + reach / len && off < reach;
}

/** Nets as a reader sees them: lines that meet are joined, lines that merely cross are not. */
export function drawnNets(drawing: SchematicData): {
  pins: Map<SchematicElement, string[]>;
} {
  const nets = new Joined();
  const lines = drawing.elements.flatMap((el, i) =>
    el.type === "wire" ? [{ net: `wire${i}`, points: el.points }] : [],
  );
  const touching = (p: Point, reach?: number) =>
    lines.filter((l) =>
      l.points.some((q, i) => i > 0 && onSegment(p, l.points[i - 1], q, reach)),
    );
  for (const l of lines) {
    for (const end of [l.points[0], l.points[l.points.length - 1]])
      for (const other of touching(end)) nets.join(l.net, other.net);
  }
  const attach = (name: string, p: Point, reach?: number) => {
    nets.join(name, `at ${Math.round(p.x)},${Math.round(p.y)}`);
    for (const l of touching(p, reach)) nets.join(name, l.net);
  };
  const pins = new Map<SchematicElement, string[]>();
  drawing.elements.forEach((el, i) => {
    if (el.type === "junction") attach(`junction${i}`, el);
    if (el.type === "ground") attach("ground", el);
    const names = pinPoints(el).map((p, k) => {
      attach(`pin${i}.${k}`, p, REACH[el.type]);
      return `pin${i}.${k}`;
    });
    if (el.type === "supply") names.push("ground");
    if (names.length) pins.set(el, names);
  });
  for (const [el, names] of pins)
    pins.set(
      el,
      names.map((n) => nets.find(n)),
    );
  return { pins };
}

// ── both ───────────────────────────────────────────────────────────────────

/** Pin names of an IC box, in the order `pinsOf` lists them; "RA0/AN0" is one pin. */
const boxPins = (el: SchematicElement) =>
  el.type === "chip"
    ? [...el.left, ...el.right].flatMap((p) =>
        p ? [p.name.split("/")[0]] : [],
      )
    : undefined;

/** Simulator pins in the order SYMBOL_PINS lists them, where that is not the part's own order. */
const PIN_ORDER: Partial<Record<SchematicElement["type"], string[]>> = {
  "npn-bjt": ["base", "collector", "emitter"],
  "pnp-bjt": ["base", "collector", "emitter"],
  "n-mosfet": ["gate", "drain", "source"],
  "p-mosfet": ["gate", "drain", "source"],
  "n-jfet": ["gate", "drain", "source"],
  "p-jfet": ["gate", "drain", "source"],
  "op-amp": ["IN-", "IN+", "OUT"],
  probe: ["CH1"],
  // the upper leg of each contact
  pushbutton: ["A2", "B2"],
};
/** Symbols that look the same either way round. */
const EITHER_WAY = new Set([
  "resistor",
  "capacitor",
  "ammeter",
  "voltmeter",
  "acsource",
  "pushbutton",
  "crystal",
]);

export type Comparison = {
  /** pairs of pins joined in one picture and not in the other */
  wrong: string[];
  /** symbols whose part is not on the bench in this step */
  onlyDrawn: string[];
  /** parts on the bench that the drawing leaves out */
  notDrawn: string[];
};

/** Is the drawing of a step the same circuit as the bench of that step? */
export function compare(
  drawing: SchematicData,
  layout: CircuitLayout,
  partOf: (el: SchematicElement) => string | null,
): Comparison {
  const bench = benchNets(layout);
  const drawn = drawnNets(drawing).pins;
  const seen = new Set<string>();
  const onlyDrawn: string[] = [];
  const symbols: { flip: boolean; pins: { name: string; net: string }[] }[] =
    [];
  for (const [el, nets] of drawn) {
    if (el.type === "terminal") {
      const panel = layout.components.find((c) => c.type === "logic_switches");
      const n = String(panel?.params?.labels)
        .toLowerCase()
        .split(" ")
        .indexOf(el.id.replace("in_", ""));
      if (!panel || n < 0) onlyDrawn.push(el.id);
      else
        symbols.push({
          flip: false,
          pins: [{ name: `${panel.id}.${n + 1}`, net: nets[0] }],
        });
      continue;
    }
    const part = layout.components.find((c) => c.id === partOf(el));
    if (!part) {
      if (partOf(el)) onlyDrawn.push(el.id);
      continue;
    }
    seen.add(part.id);
    let order = boxPins(el) ?? PIN_ORDER[el.type] ?? getEntry(part.type)!.pins;
    // each half of a centre-tapped secondary is drawn as its own source
    if (part.type === "mains_transformer")
      order = el.id === "S1" ? ["S1", "CT"] : ["CT", "S2"];
    // and each winding of a two-winding transformer as its own coil
    if (part.type === "power_transformer")
      order = el.id === "P" ? ["P1", "P2"] : ["S1", "S2"];
    symbols.push({
      flip: EITHER_WAY.has(el.type) && part.type !== "mains_transformer",
      pins: nets.map((net, i) => ({ name: `${part.id}.${order[i]}`, net })),
    });
  }
  // two symbols of one part share its pins, so nets are merged by pin name
  const differences = () => {
    const pins = symbols.flatMap((s) => s.pins);
    const nets = new Joined();
    for (const p of pins) nets.join(p.net, p.name);
    const names = [...new Set(pins.map((p) => p.name))];
    return names.flatMap((a, i) =>
      names.slice(0, i).flatMap((b) => {
        const in2d = nets.find(a) === nets.find(b);
        const in3d = bench.get(a) === bench.get(b);
        return in2d === in3d
          ? []
          : [`${b} ${in2d ? "joined to" : "apart from"} ${a} in 2D only`];
      }),
    );
  };
  let wrong = differences();
  const turns = symbols
    .filter((s) => s.flip)
    .map((s) => () => {
      [s.pins[0].net, s.pins[1].net] = [s.pins[1].net, s.pins[0].net];
    });
  for (let round = 0; round < 5 && wrong.length; round++) {
    // two resistors in a row may only fit once both are turned
    const ways =
      round < 3
        ? turns
        : turns.flatMap((a, i) =>
            turns.slice(0, i).map((b) => () => {
              a();
              b();
            }),
          );
    for (const turn of ways) {
      if (!wrong.length) break;
      turn();
      const other = differences();
      if (other.length < wrong.length) wrong = other;
      else turn();
    }
  }
  return {
    wrong,
    onlyDrawn,
    notDrawn: layout.components.filter((c) => !seen.has(c.id)).map((c) => c.id),
  };
}
