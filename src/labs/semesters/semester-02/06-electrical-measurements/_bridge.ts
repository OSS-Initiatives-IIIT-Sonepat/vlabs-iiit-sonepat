// Four-arm AC bridges, written as a list of arms.
//
//        A ──────────┬──────────        source between A and C (ground),
//        ab          ad                 detector between B and D
//        B ── det ── D
//        bc          dc                 balance: Zab · Zdc = Zad · Zbc
//        C ──────────┴──────────
//
// The left side (ab, bc) is built on the upper half of the board and the right
// side (ad, dc) on the lower half, each from left to right. From one step to
// the next only the arms that change are named.

import {
  benchLab,
  type BenchLab,
  type BenchLabSource,
  type BenchLabStep,
} from "@/labs/experiments/bench-lab";
import {
  capacitor,
  generator,
  inductor,
  resistor,
  voltmeter,
  wire,
} from "@/labs/experiments/bench-parts";
import {
  type Drawing,
  gnd,
  line,
  link,
  mark,
  sym,
} from "@/labs/schematics/draw";
import { type SchematicElement } from "@/labs/CircuitSchematic";
import { type ComponentInstance } from "@/labs/types";

type Kind = "resistor" | "inductor" | "capacitor" | "short";
/** One part: its name, its value in Ω, H or µF, and the value as written. */
type Element = { kind: Kind; name: string; value: number; text: string };
/** Parts in series; a pair stands for a resistor and a capacitor in parallel. */
type Arm = (Element | [Element, Element])[];
type ArmName = "ab" | "bc" | "ad" | "dc";

const unit = (v: number, u: string) => `${+v.toPrecision(4)} ${u}`;
export const R = (name: string, ohms: number): Element => ({
  kind: "resistor",
  name,
  value: ohms,
  text: ohms >= 1000 ? unit(ohms / 1000, "kΩ") : unit(ohms, "Ω"),
});
export const L = (name: string, henrys: number): Element => ({
  kind: "inductor",
  name,
  value: henrys,
  text: unit(henrys * 1000, "mH"),
});
export const C = (name: string, uf: number): Element => ({
  kind: "capacitor",
  name,
  value: uf,
  text: uf < 0.1 ? unit(uf * 1000, "nF") : unit(uf, "µF"),
});

/** A jumper in the place where a resistor goes in a later step. */
export const SHORT = (name: string): Element => ({
  kind: "short",
  name,
  value: 0,
  text: "",
});

export type BridgeStep = Omit<BenchLabStep, "add" | "drop" | "highlight"> & {
  arms?: Partial<Record<ArmName, Arm>>;
  /** Connect the generator and the detector in this step. */
  connect?: boolean;
  /** Name of an arm part, or "fg" or "det". */
  highlight?: string;
};

const idOf = (e: Element) =>
  `${e.name}_${e.text}`
    .replace(/[^\w]+/g, "_")
    .replace("Ω", "")
    .toLowerCase();
const COLUMNS: Record<Kind, number> = {
  resistor: 3,
  inductor: 3,
  capacitor: 1,
  short: 3,
};
const LENGTH: Record<Kind, number> = {
  resistor: 60,
  inductor: 60,
  capacitor: 40,
  short: 60,
};
const columnsOf = (item: Arm[number]) =>
  Array.isArray(item) ? 3 : COLUMNS[item.kind];
const lengthOf = (item: Arm[number]) =>
  Array.isArray(item) ? 60 : LENGTH[item.kind];
const total = (arm: Arm, of: (item: Arm[number]) => number) =>
  arm.reduce((n, item) => n + of(item), 0);

const FIRST = 5;
const GAP = 85;

function place(e: Element, hole: string): ComponentInstance {
  if (e.kind === "short") {
    const { row, col } = /^(?<row>.)(?<col>\d+)$/.exec(hole)!.groups!;
    return wire(idOf(e), hole, `${row}${+col + 3}`, "green");
  }
  const make = { resistor, inductor, capacitor }[e.kind];
  return make(idOf(e), e.value, hole);
}

/** The parts of one arm on the board, from column `from` on. */
function mountArm(
  name: ArmName,
  arm: Arm,
  from: number,
  /** How many parts come before it on this half of the board. */
  before: number,
): ComponentInstance[] {
  // row pairs used in turn, so that neighbours never want the same hole
  const upper = name === "ab" || name === "bc";
  const [rowA, rowB, rowC, rowD] = upper ? "bcde" : "ihgf";
  const parts: ComponentInstance[] = [];
  let col = from;
  let turn = before;
  for (const item of arm) {
    const row = turn++ % 2 ? rowB : rowA;
    if (Array.isArray(item)) {
      const [across, cap] = item;
      parts.push(
        place(across, `${row}${col}`),
        place(cap, `${rowC}${col}`),
        wire(`w_${name}_par`, `${rowD}${col + 1}`, `${rowD}${col + 3}`, "blue"),
      );
    } else parts.push(place(item, `${row}${col}`));
    col += columnsOf(item);
  }
  return parts;
}

/** The symbols of one arm, from `top` to `top + height` at `x`. */
function drawArm(
  arm: Arm,
  x: number,
  out: -1 | 1,
  top: number,
  height: number,
): SchematicElement[] {
  const els: SchematicElement[] = [];
  const upright = (e: Element, cx: number, cy: number) =>
    e.kind === "short"
      ? link(idOf(e), cx, cy - 30, cx, cy + 30)
      : sym(e.kind, idOf(e), cx, cy, 90, e.name, e.text);
  let y = top + (height - total(arm, lengthOf)) / 2;
  if (y > top) els.push(line(x, top, x, y));
  for (const item of arm) {
    const h = lengthOf(item);
    if (Array.isArray(item)) {
      const side = x + out * GAP;
      els.push(
        upright(item[0], x, y + 30),
        upright(item[1], side, y + 30),
        line(x, y, side, y, side, y + 10),
        line(x, y + 60, side, y + 60, side, y + 50),
      );
    } else els.push(upright(item, x, y + h / 2));
    y += h;
  }
  if (y < top + height) els.push(line(x, y, x, top + height));
  return els;
}

export function bridgeLab(
  source: Omit<BenchLabSource, "drawing" | "steps" | "parts"> & {
    caption: string;
    steps: BridgeStep[];
  },
): BenchLab {
  // the arms of every step, each taking over what is not named again
  const states: Record<ArmName, Arm>[] = [];
  for (const step of source.steps)
    states.push({
      ...(states[states.length - 1] ?? { ab: [], bc: [], ad: [], dc: [] }),
      ...step.arms,
    });
  // an arm changes its values, never its shape, so everything stays in place
  const names: ArmName[] = ["ab", "bc", "ad", "dc"];
  const [first] = states;
  for (const s of states)
    for (const n of names)
      for (const measure of [columnsOf, lengthOf])
        if (total(s[n], measure) !== total(first[n], measure))
          throw new Error(`${source.id}: arm ${n} changes its shape`);
  const b = FIRST + total(first.ab, columnsOf);
  const c = b + total(first.bc, columnsOf);
  const d = FIRST + total(first.ad, columnsOf);
  const e = d + total(first.dc, columnsOf);
  const start: Record<ArmName, number> = { ab: FIRST, bc: b, ad: FIRST, dc: d };

  const frame = [
    wire("w_a", `e${FIRST}`, `f${FIRST}`, "red"),
    wire("w_c", `a${c}`, `-${c}`, "black"),
    wire("w_d", `j${e}`, `b-${e}`, "black"),
    wire("w_gnd", "-1", "b-1", "black"),
  ];
  const instruments = [
    generator("fg", `a${FIRST}`, "-3"),
    voltmeter("det", "Detector", `a${b}`, `j${d}`),
  ];

  let before: ComponentInstance[] = [];
  let connected = false;
  const steps = source.steps.map((step, i): BenchLabStep => {
    const now = names.flatMap((n) =>
      mountArm(
        n,
        states[i][n],
        start[n],
        n === "bc" ? first.ab.length : n === "dc" ? first.ad.length : 0,
      ),
    );
    const isIn = (list: ComponentInstance[], x: ComponentInstance) =>
      list.some((y) => y.id === x.id);
    const add = now.filter((x) => !isIn(before, x));
    const drop = before.filter((x) => !isIn(now, x)).map((x) => x.id);
    before = now;
    if (i === 0) add.push(...frame);
    if (step.connect && !connected) add.push(...instruments);
    connected ||= !!step.connect;
    const { arms: _, connect: __, highlight, ...rest } = step;
    const part = names
      .flatMap((n) => states[i][n].flat())
      .find((x) => x.name === highlight);
    return { ...rest, add, drop, highlight: part ? idOf(part) : highlight };
  });

  const half = Math.max(80, ...names.map((n) => total(first[n], lengthOf)));
  const top = 60;
  const mid = top + half;
  const bottom = mid + half;
  const [xl, xr] = [200, 400];
  const where: Record<ArmName, [number, -1 | 1, number]> = {
    ab: [xl, -1, top],
    bc: [xl, -1, mid],
    ad: [xr, 1, top],
    dc: [xr, 1, mid],
  };
  const drawArms = (s: Record<ArmName, Arm>) =>
    names.flatMap((n) => {
      const [x, out, y] = where[n];
      return drawArm(s[n], x, out, y, half);
    });
  const last = states[states.length - 1];
  const whole = [
    sym("acsource", "fg", 50, mid, 0, "", ""),
    line(50, mid - 30, 50, top, xr, top),
    line(50, mid + 30, 50, bottom, xr, bottom),
    gnd(300, bottom),
    mark("voltmeter", "det", 300, mid, "Detector", -90),
    line(xl, mid, 276, mid),
    line(324, mid, xr, mid),
    ...drawArms(last),
  ];
  const drawn = new Set(whole.map((el) => el.id));
  // the values of the earlier steps, in the same places
  const swaps = states.flatMap(drawArms).filter((el) => {
    const isNew = !drawn.has(el.id);
    drawn.add(el.id);
    return isNew;
  });
  const drawing: Drawing = {
    width: 520,
    height: bottom + 50,
    caption: source.caption,
    elements: whole,
    swaps,
  };
  return benchLab({
    ...source,
    parts: {
      fg: { params: { resistance: 1 } },
      det: { params: { mode: "AC V" } },
    },
    drawing,
    steps,
  });
}
