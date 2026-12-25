// The schematic of each procedure step, cut out of one drawing of the whole
// circuit: symbols whose part is not on the board are left out, and so is
// every line that would then lead nowhere. Dots are added where lines join.

import {
  type Pt,
  type SchematicData,
  type SchematicElement,
} from "@/labs/CircuitSchematic";

import { pinsOf } from "./geometry";

export type Drawing = {
  width: number;
  height: number;
  /** Footnote under the drawing of the whole circuit. */
  caption?: string;
  /** Symbols and lines; a symbol has the id of its part. No dots needed. */
  elements: SchematicElement[];
  /** Parts that take another's place later on: left out of the whole circuit. */
  swaps?: SchematicElement[];
  /** Parts with no symbol: an op-amp is drawn without its supplies. */
  undrawn?: string[];
};

type Of<T extends SchematicElement["type"]> = Extract<
  SchematicElement,
  { type: T }
>;
type TwoLead =
  "resistor" | "capacitor" | "inductor" | "acsource" | "vsource" | "knob";

/** A two-lead symbol with a name and a value. Turned by 90 it stands upright. */
export const sym = (
  type: TwoLead,
  id: string,
  x: number,
  y: number,
  rotation: number,
  label: string,
  value?: string,
): SchematicElement => ({ type, id, x, y, rotation, label, value });
/** Any symbol that only has a name. */
export const mark = (
  type:
    | "diode"
    | "led"
    | "ammeter"
    | "voltmeter"
    | "npn-bjt"
    | "pnp-bjt"
    | "n-mosfet"
    | "p-mosfet"
    | "n-jfet"
    | "p-jfet"
    | "op-amp"
    | "pushbutton",
  id: string,
  x: number,
  y: number,
  label: string,
  rotation = 0,
): SchematicElement => ({ type, id, x, y, rotation, label });
export const probe = (
  id: string,
  x: number,
  y: number,
  label: string,
): SchematicElement => ({ type: "probe", id, x, y, label });
export const gnd = (x: number, y: number): SchematicElement => ({
  type: "ground",
  id: `gnd_${x}_${y}`,
  x,
  y,
});
/** A supply flag: the + of supply `ref`, whose − is the ground symbol. */
export const flag = (
  ref: string,
  x: number,
  y: number,
  label: string,
): SchematicElement => ({
  type: "supply",
  id: `${ref}_${x}_${y}`,
  ref,
  x,
  y,
  label,
});
export const text = (
  x: number,
  y: number,
  words: string,
): SchematicElement => ({
  type: "label",
  id: `text_${x}_${y}`,
  x,
  y,
  text: words,
});
/** An IC as a box: pin names from top to bottom, "" leaves a gap. */
export const box = (
  id: string,
  x: number,
  y: number,
  w: number,
  label: string,
  left: string[],
  right: string[],
): Of<"chip"> => {
  const side = (names: string[]) => names.map((n) => (n ? { name: n } : null));
  return {
    type: "chip",
    id,
    x,
    y,
    w,
    label,
    left: side(left),
    right: side(right),
  };
};
/** One gate or section of the IC `ref`, as a box of its own. */
export const part = (
  ref: string,
  n: string,
  ...rest: [
    x: number,
    y: number,
    w: number,
    label: string,
    left: string[],
    right: string[],
  ]
): SchematicElement => ({ ...box(`${ref}_${n}`, ...rest), ref });
/** Input switch `name`, its line leaving at x, y; it comes with the first jumper of that input. */
export const input = (
  name: string,
  x: number,
  y: number,
  label = name.toUpperCase(),
): SchematicElement => {
  const w = Math.max(26, 10 + label.length * 8);
  return {
    type: "terminal",
    id: `in_${name}`,
    ref: `w_${name}_1`,
    x: x - w / 2,
    y,
    w,
    h: 18,
    label,
  };
};
/** Lamp `name`, 330 Ω and LED to ground, starting at x, y; 132 wide. */
export const lampAt = (
  name: string,
  x: number,
  y: number,
  label: string,
): SchematicElement[] => [
  sym("resistor", `r_${name}`, x + 30, y, 0, ""),
  mark("led", `led_${name}`, x + 80, y, label),
  line(x + 100, y, x + 118, y),
  gnd(x + 118, y),
];
/** A line through the points x1, y1, x2, y2, … */
export const line = (...xy: number[]): SchematicElement => ({
  type: "wire",
  id: `line_${xy.join("_")}`,
  points: xy.flatMap((x, i) => (i % 2 ? [] : [{ x, y: xy[i + 1] }])),
});

/** A line that is one jumper of the bench, and comes and goes with it. */
export const link = (ref: string, ...xy: number[]): SchematicElement => ({
  ...line(...xy),
  id: `link_${ref}`,
  ref,
});

const key = (p: Pt) => `${Math.round(p.x)},${Math.round(p.y)}`;
const FURNITURE = new Set(["wire", "ground", "label", "junction"]);

function strictlyBetween(p: Pt, a: Pt, b: Pt): boolean {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const length = Math.hypot(dx, dy);
  const off = Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / length;
  const along = ((p.x - a.x) * dx + (p.y - a.y) * dy) / length;
  return off < 0.5 && along > 0.5 && along < length - 0.5;
}

type Edge = [Pt, Pt];

/** Every line cut wherever another line ends on it or a pin sits on it. */
function cut(lines: Of<"wire">[], pins: Pt[]): Edge[] {
  const stops = [
    ...pins,
    ...lines.flatMap((l) => [l.points[0], l.points[l.points.length - 1]]),
  ];
  const seen = new Set<string>();
  const once = ([a, b]: Edge) => {
    const id = [key(a), key(b)].sort().join(" ");
    return !seen.has(id) && !!seen.add(id);
  };
  return lines
    .flatMap((l) =>
      l.points.slice(1).flatMap((b, i) => {
        const a = l.points[i];
        const inside = stops
          .filter((p) => strictlyBetween(p, a, b))
          .sort(
            (p, q) =>
              Math.hypot(p.x - a.x, p.y - a.y) -
              Math.hypot(q.x - a.x, q.y - a.y),
          );
        const path = [a, ...inside, b].filter(
          (p, k, all) => k === 0 || key(p) !== key(all[k - 1]),
        );
        return path.slice(1).map((p, k): Edge => [path[k], p]);
      }),
    )
    .filter(once);
}

/** Drops lines that lead nowhere, end by end. */
function prune(edges: Edge[], held: ReadonlySet<string>): Edge[] {
  for (;;) {
    const ends = new Map<string, number>();
    for (const e of edges)
      for (const p of e) ends.set(key(p), (ends.get(key(p)) ?? 0) + 1);
    const kept = edges.filter((e) =>
      e.every((p) => held.has(key(p)) || ends.get(key(p))! > 1),
    );
    if (kept.length === edges.length) return kept;
    edges = kept;
  }
}

/** Joins edges back into lines that turn corners. */
function chain(edges: Edge[], breaks: ReadonlySet<string>): Pt[][] {
  const left = new Set(edges);
  const next = (p: Pt) =>
    breaks.has(key(p))
      ? undefined
      : [...left].find((e) => e.some((q) => key(q) === key(p)));
  const out: Pt[][] = [];
  for (const edge of edges) {
    if (!left.delete(edge)) continue;
    const path: Pt[] = [...edge];
    for (const front of [false, true]) {
      for (;;) {
        const tip = front ? path[0] : path[path.length - 1];
        const e = next(tip);
        if (!e) break;
        left.delete(e);
        const far = key(e[0]) === key(tip) ? e[1] : e[0];
        if (front) path.unshift(far);
        else path.push(far);
      }
    }
    out.push(path);
  }
  return out;
}

/** A probe's tip is a disc, and lines stop at its edge. */
const PROBE_RADIUS = 6;
function stopAt(probes: ReadonlySet<string>, points: Pt[]): Pt[] {
  const short = (tip: Pt, next: Pt): Pt => {
    if (!probes.has(key(tip))) return tip;
    const f = PROBE_RADIUS / Math.hypot(next.x - tip.x, next.y - tip.y);
    return { x: tip.x + (next.x - tip.x) * f, y: tip.y + (next.y - tip.y) * f };
  };
  const n = points.length - 1;
  return points.map((p, i) =>
    i === 0 ? short(p, points[1]) : i === n ? short(p, points[n - 1]) : p,
  );
}

export function drawStep(
  drawing: Drawing,
  view: {
    /** Parts on the board; all of them when left out. */
    shown?: ReadonlySet<string>;
    title: string;
    caption: string;
    highlight?: string;
  },
): SchematicData {
  const partOf = (el: SchematicElement) => el.ref ?? el.id;
  const all = [
    ...drawing.elements,
    ...(view.shown ? (drawing.swaps ?? []) : []),
  ];
  const symbols = all.filter(
    (el) =>
      !FURNITURE.has(el.type) && (!view.shown || view.shown.has(partOf(el))),
  );
  const lines = all.filter(
    (el) =>
      el.type === "wire" && (!el.ref || !view.shown || view.shown.has(el.ref)),
  ) as Of<"wire">[];
  const grounds = all.filter((el) => el.type === "ground");
  const pins = symbols.flatMap(pinsOf);
  const groundPins = grounds.flatMap(pinsOf);
  const held = new Set([...pins, ...groundPins].map(key));
  const allPins = all.flatMap((el) =>
    el.type === "wire" || el.type === "label" ? [] : pinsOf(el),
  );
  const edges = prune(cut(lines, allPins), held);

  const probes = new Set(
    symbols
      .filter((el) => el.type === "probe")
      .flatMap(pinsOf)
      .map(key),
  );
  const count = new Map<string, number>();
  const at = new Map<string, Pt>();
  const touched = new Set(edges.flat().map(key));
  const earth = groundPins.filter((p) => touched.has(key(p)));
  for (const p of [...edges.flat(), ...pins, ...earth]) {
    count.set(key(p), (count.get(key(p)) ?? 0) + 1);
    at.set(key(p), p);
  }
  const dots = [...count].filter(([, n]) => n > 2).map(([k]) => k);
  const used = new Set([...edges.flat(), ...pins].map(key));
  const label = (id: string, y: number, words: string): SchematicElement => ({
    type: "label",
    id,
    x: drawing.width / 2,
    y,
    text: words,
  });
  return {
    width: drawing.width,
    height: drawing.height,
    elements: [
      label("title", 22, view.title),
      ...symbols.map((el) => ({
        ...el,
        ref: partOf(el),
        ...(partOf(el) === view.highlight ? { highlight: true } : {}),
      })),
      ...grounds.filter((g) => pinsOf(g).some((p) => used.has(key(p)))),
      ...chain(edges, new Set([...held, ...dots])).map(
        (points, i): SchematicElement => ({
          type: "wire",
          id: `line${i}`,
          points: stopAt(probes, points),
        }),
      ),
      ...dots.map((k): SchematicElement => ({
        type: "junction",
        id: `dot_${k}`,
        ...at.get(k)!,
      })),
      ...(view.shown
        ? []
        : drawing.elements.filter((el) => el.type === "label")),
      label("caption", drawing.height - 12, view.caption),
    ],
  };
}
