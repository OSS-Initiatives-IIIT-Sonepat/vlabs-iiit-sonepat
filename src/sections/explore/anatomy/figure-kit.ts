// Shared pieces for the explore-card figures, built on the Anatomy kit.
//
// Every figure is a small machine on a bench. Its static art is written once
// as an SVG string (`Sketch`); the parts that move are `<g data-part>` or
// `<path data-part>` nodes that a figure's `draw()` updates by attribute, so
// React never re-renders per frame.

import * as k from "./kit/iso-kit";
import type {
  Flat,
  LineStyle,
  LineTone,
  Plan,
  Plane,
  Point3,
  Projection,
  SolidPaths,
  SolidStyle,
  Tone,
} from "./kit/iso-kit";

export { k };
export type { Flat, Plan, Plane, Point3, Projection, SolidPaths, Tone };

// ── Canvas and camera ─────────────────────────────────────────────────────

export const W = 600;
export const H = 310;
/** One scale for the whole set, so a bench is the same size on every card. */
const SCALE = 1.62;

export function view(
  bounds: Point3[],
  { azimuth = 52, elevation = 30, pad = 18 } = {},
): Projection {
  const fit = k.fitProjection(bounds, W, H, { pad, azimuth, elevation });
  if (fit.scale <= SCALE) return fit;
  const unit: Projection = { origin: [0, 0], scale: 1, azimuth, elevation };
  const flat = bounds.map((point) => k.iso(point, unit));
  const xs = flat.map(([x]) => x);
  const ys = flat.map(([, y]) => y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return {
    origin: [W / 2 - cx * SCALE, H / 2 - cy * SCALE],
    scale: SCALE,
    azimuth,
    elevation,
  };
}

/** Unit vector toward the viewer, in world space. */
export function viewer(P: Projection): Point3 {
  const a = ((P.azimuth ?? 45) * Math.PI) / 180;
  const e = ((P.elevation ?? 30) * Math.PI) / 180;
  return [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)];
}

// ── Plates ────────────────────────────────────────────────────────────────

export const PLATE_H = 9;
export const FOOT_H = 5;
export const FLOOR = -PLATE_H - FOOT_H;

/** Corners of a plate and a column above its middle, for `view()`. */
export function boundsOf(plate: Plan, top: number, extra: Point3[] = []) {
  return [
    ...k.boxCorners(plate, FLOOR, 0),
    ...k.boxCorners(k.insetPlan(plate, Math.min(plate.w, plate.d) / 3), 0, top),
    ...extra,
  ];
}

// ── Sketch: an SVG string builder bound to one projection ─────────────────

const fixed = (value: number) => Math.round(value * 10) / 10;

export class Sketch {
  private out: string[] = [];
  constructor(readonly P: Projection) {}

  at = (point: Point3): Flat => k.iso(point, this.P);

  add(svg: string) {
    this.out.push(svg);
    return this;
  }

  solid(paths: SolidPaths, style: SolidStyle = {}) {
    return this.add(k.solidSvg(paths, style));
  }

  slab(
    plan: Plan,
    z: number,
    h: number,
    style: SolidStyle = {},
    bevel = 0.4,
    steps = 4,
  ) {
    return this.solid(k.slabOf(plan, z, h, this.P, steps, bevel), style);
  }

  cyl(
    cx: number,
    cy: number,
    r: number,
    z: number,
    h: number,
    style: SolidStyle = {},
    steps = 28,
    bevel = 0,
  ) {
    return this.solid(k.cylinder(cx, cy, r, z, h, this.P, steps, bevel), style);
  }

  prism(ring: Plane[], z: number, h: number, style: SolidStyle = {}) {
    return this.solid(k.extrude(ring, z, h, this.P), style);
  }

  line(d: string, style: LineStyle = {}) {
    return this.add(k.lineSvg(d, style));
  }

  seg(a: Point3, b: Point3, style: LineStyle = {}) {
    return this.line(k.segment(a, b, this.P), style);
  }

  dots(points: Point3[], size = 0.5, tone: Tone = "mid") {
    return this.add(k.dotsSvg(points.map(this.at), { size, tone }));
  }

  halo(plan: Plan, z: number, blur?: number) {
    const style = blur === undefined ? "" : ` style="filter:blur(${blur}px)"`;
    return this.add(
      `<path class="iso-halo" d="${k.haloOf(plan, z, 0.1, this.P)}"${style}/>`,
    );
  }

  text(
    transform: string,
    text: string,
    size = 3,
    tone: Tone = "lo",
    anchor: "start" | "middle" | "end" = "middle",
  ) {
    return this.add(k.faceTextSvg(transform, text, { size, tone, anchor }));
  }

  /** A text node a figure rewrites at run time (a counter's window). */
  liveText(
    name: string,
    transform: string,
    text: string,
    size = 3,
    tone: Tone = "hi",
  ) {
    return this.add(
      `<text data-part="${name}" class="iso-face-text" data-tone="${tone}" transform="${transform}" font-size="${size}" text-anchor="middle">${text}</text>`,
    );
  }

  open(name: string, transform?: string) {
    return this.add(
      `<g data-part="${name}"${transform ? ` transform="${transform}"` : ""}>`,
    );
  }

  close() {
    return this.add("</g>");
  }

  group(name: string, draw: () => void, transform?: string) {
    this.open(name, transform);
    draw();
    return this.close();
  }

  /** A line whose `d` changes per frame. */
  liveLine(name: string, d: string, tone: LineTone = "lit", width?: number) {
    const style = width ? ` style="stroke-width:${width}px"` : "";
    return this.add(
      `<path data-part="${name}" class="iso-line" data-tone="${tone}" d="${d}"${style}/>`,
    );
  }

  /** A solid whose shape changes per frame; update it with `setSolid`. */
  liveSolid(
    name: string,
    paths: SolidPaths,
    { tone = "hi", crease = "faint", lit = false }: SolidStyle = {},
  ) {
    const shades = [0, 1, 2, 3]
      .map(
        (shade) =>
          `<path class="iso-shade" data-shade="${shade}" d="${paths.shades[shade] ?? ""}"/>`,
      )
      .join("");
    return this.add(
      `<g class="iso-solid" data-part="${name}"${lit ? ' data-lit=""' : ""}>` +
        `<path class="iso-fill" d="${paths.fill}"/>${shades}<path class="iso-top" d="${paths.top}"/>` +
        `<path class="iso-line iso-crease" data-tone="${crease === "none" ? "faint" : crease}" d="${crease === "none" ? "" : paths.crease}"/>` +
        `<path class="iso-line iso-edge" data-tone="${tone}" d="${paths.outline}"/></g>`,
    );
  }

  /** Points sorted far to near, so repeated parts paint in order. */
  byDepth<T extends Plane>(points: T[], z = 0): T[] {
    return [...points].sort(
      (a, b) =>
        k.depthOf([a[0], a[1], z], this.P) - k.depthOf([b[0], b[1], z], this.P),
    );
  }

  html() {
    return this.out.join("");
  }
}

// ── Part recipes (craft.md, section 3) ────────────────────────────────────

/** Base plate on four turned feet, with a groove and corner screws. */
export function bench(s: Sketch, plate: Plan, { feet = 18, screws = 9 } = {}) {
  s.add(`<path class="iso-halo" d="${k.haloOf(plate, FLOOR, PLATE_H, s.P)}"/>`);
  for (const [x, y] of s.byDepth(k.corners(plate, feet))) {
    s.cyl(x, y, 6, FLOOR, 1.4, { tone: "lo" });
    s.cyl(x, y, 4.6, FLOOR + 1.4, FOOT_H - 1.4, { tone: "mid" });
  }
  s.slab(plate, -PLATE_H, PLATE_H, { tone: "mid" }, 1.4, 8);
  s.line(k.planOutline(k.insetPlan(plate, 5), 0, s.P), { tone: "lo" });
  const corners = k.corners(plate, screws);
  s.line(corners.map(([x, y]) => k.ring(x, y, 1.9, 0, s.P, 16)).join(""), {
    tone: "lo",
  });
  s.dots(
    corners.map(([x, y]) => [x, y, 0]),
    0.5,
    "mid",
  );
}

/** Ruler strip with ticks hanging from its edge, along x or y. */
export function ruler(s: Sketch, strip: Plan, axis: "x" | "y" = "x", z = 0) {
  s.slab(strip, z, 0.6, { tone: "lo", crease: "none" }, 0, 3);
  const top = z + 0.6;
  const ticks =
    axis === "x"
      ? k.topTicks(
          strip.x + 3,
          strip.x + strip.w - 3,
          4,
          5,
          strip.y + 0.6,
          top,
          [1.8, 3.4],
          s.P,
          "x",
        )
      : k.topTicks(
          strip.y + 3,
          strip.y + strip.d - 3,
          4,
          5,
          strip.x + 0.6,
          top,
          [1.8, 3.4],
          s.P,
          "y",
        );
  s.line(ticks.minor, { tone: "lo" }).line(ticks.major, { tone: "mid" });
}

/** Label plate: a thin plate, an inset rule and three lines of "text". */
export function labelPlate(s: Sketch, plan: Plan, z = 0) {
  const top = z + 0.8;
  s.slab(plan, z, 0.8, { tone: "lo" }, 0, 4);
  s.line(k.planOutline(k.insetPlan(plan, 1.4), top, s.P, 4), { tone: "faint" });
  const x0 = plan.x + 3.2;
  const lengths = [0.62, 0.8, 0.46];
  lengths.forEach((share, row) => {
    const y = plan.y + 3.4 + row * ((plan.d - 6.8) / 2);
    s.line(k.lineOnTop([x0, y], [x0 + (plan.w - 6.4) * share, y], top, s.P), {
      tone: "lo",
      free: true,
    });
  });
  s.dots(
    [
      [plan.x + plan.w - 2.4, plan.y + 2.4, top],
      [plan.x + plan.w - 2.4, plan.y + plan.d - 2.4, top],
    ],
    0.42,
    "mid",
  );
}

export function screw(s: Sketch, x: number, y: number, z: number, r = 1.5) {
  s.line(k.ring(x, y, r, z, s.P, 14), { tone: "lo" });
  s.dots([[x, y, z]], 0.45, "mid");
}

/** Knurled knob, with an optional pointer at `angle` (radians, 0 = +x). */
export function knob(
  s: Sketch,
  cx: number,
  cy: number,
  z: number,
  r = 5,
  h = 4,
  angle?: number,
) {
  s.cyl(cx, cy, r + 0.8, z, 1, { tone: "lo" });
  s.cyl(cx, cy, r, z + 1, h, { tone: "mid" }, 32, 0.5);
  s.line(k.knurl(cx, cy, r, z + 1, z + 1 + h, Math.round(r * 6), s.P), {
    tone: "lo",
  });
  if (angle !== undefined) {
    const top = z + 1 + h;
    s.line(
      k.lineOnTop(
        [cx - Math.cos(angle) * r * 0.3, cy - Math.sin(angle) * r * 0.3],
        [cx + Math.cos(angle) * r * 0.8, cy + Math.sin(angle) * r * 0.8],
        top,
        s.P,
      ),
      { tone: "hi" },
    );
  }
}

/** Binding post: hex nut, insulator, knurled cap with a hole. */
export function terminal(
  s: Sketch,
  cx: number,
  cy: number,
  z: number,
  tone: Tone = "mid",
) {
  s.cyl(cx, cy, 3.2, z, 1.2, { tone: "lo" }, 6);
  s.cyl(cx, cy, 2.6, z + 1.2, 3.6, { tone });
  s.line(k.sideArc(cx, cy, 2.6, z + 3, s.P, 14), { tone: "faint" });
  s.cyl(cx, cy, 2.2, z + 4.8, 2.2, { tone: "mid" });
  s.line(k.knurl(cx, cy, 2.2, z + 4.8, z + 7, 14, s.P, 0.3), { tone: "lo" });
  s.line(k.ring(cx, cy, 0.7, z + 7, s.P, 10), { tone: "mid" });
}

/** Post with a collar and two faint seam rings. */
export function post(
  s: Sketch,
  cx: number,
  cy: number,
  z0: number,
  z1: number,
  r = 2.6,
) {
  s.cyl(cx, cy, r + 1.6, z0, 2, { tone: "mid" });
  s.cyl(cx, cy, r, z0 + 2, z1 - z0 - 2, { tone: "mid", crease: "none" }, 24);
  const span = z1 - z0 - 2;
  for (const share of [0.35, 0.7])
    s.line(k.sideArc(cx, cy, r, z0 + 2 + span * share, s.P, 12), {
      tone: "faint",
    });
}

export interface ChipOptions {
  x: number;
  y: number;
  z: number;
  pins: number;
  pitch?: number;
  wide?: number;
  label?: string;
  tone?: Tone;
  lit?: boolean;
}

/** A DIP chip lying along x, legs on both long sides, notch at the -x end. */
export function dip(
  s: Sketch,
  {
    x,
    y,
    z,
    pins,
    pitch = 4,
    wide = 11,
    label,
    tone = "mid",
    lit = false,
  }: ChipOptions,
) {
  const body: Plan = { x, y, w: pins * pitch, d: wide, r: 0.6 };
  const leg = (px: number, py: number) =>
    s.slab(
      { x: px - 0.7, y: py, w: 1.4, d: 1.8, r: 0.2 },
      z,
      2.2,
      { tone: "lo", crease: "none" },
      0,
      1,
    );
  for (let i = 0; i < pins; i++) leg(x + pitch / 2 + i * pitch, y - 1.8);
  s.slab(body, z + 0.8, 3.2, { tone, lit }, 0.4, 2);
  const top = z + 4;
  const notch: Plane[] = Array.from({ length: 9 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 8) * Math.PI;
    return [x + Math.cos(a) * 1.8, y + wide / 2 + Math.sin(a) * 1.8];
  });
  s.line(k.onTop(notch, top, s.P), { tone: "lo" });
  s.line(k.ring(x + 2.6, y + wide - 2.4, 0.7, top, s.P, 10), { tone: "lo" });
  if (label)
    s.text(
      k.topMatrix([x + body.w / 2, y + wide / 2 + 1], top, s.P, "x"),
      label,
      3,
      "lo",
    );
  for (let i = 0; i < pins; i++) leg(x + pitch / 2 + i * pitch, y + wide);
  return body;
}

/** Breadboard strip with rows of holes, lying along x. */
export function breadboard(s: Sketch, plan: Plan, z = 0) {
  s.slab(plan, z, 3, { tone: "mid" }, 0.6, 4);
  const top = z + 3;
  const mid = plan.y + plan.d / 2;
  s.line(k.lineOnTop([plan.x, mid], [plan.x + plan.w, mid], top, s.P), {
    tone: "faint",
  });
  const columns = Math.floor((plan.w - 6) / 4);
  for (const row of [0, 1]) {
    const y0 = row ? mid + 3 : plan.y + 3;
    const rows = Math.max(1, Math.floor((plan.d / 2 - 5) / 3.2));
    s.dots(
      Array.from({ length: columns * rows }, (_, i): Point3 => [
        plan.x + 5 + (i % columns) * 4,
        y0 + Math.floor(i / columns) * 3.2,
        top,
      ]),
      0.38,
      "lo",
    );
  }
}

export function wire(
  s: Sketch,
  from: Point3,
  to: Point3,
  via: Point3[] = [],
  tone: LineTone = "mid",
) {
  s.add(
    k.wireSvg(s.at(from), s.at(to), { via: via.map(s.at), tone, size: 0.9 }),
  );
}

// ── Shapes for parts that turn ────────────────────────────────────────────

/** A rounded plan's ring, turned by `angle` about (cx, cy). */
export function turned(
  plan: Plan,
  angle: number,
  cx: number,
  cy: number,
  steps = 4,
): Plane[] {
  const c = Math.cos(angle);
  const sn = Math.sin(angle);
  return k.roundedPlan(plan, steps).map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    return [cx + dx * c - dy * sn, cy + dx * sn + dy * c] as Plane;
  });
}

export function hull(points: Flat[]): Flat[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (sorted.length < 3) return sorted;
  const cross = (o: Flat, a: Flat, b: Flat) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Flat[] = [];
  for (const p of sorted) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0
    )
      lower.pop();
    lower.push(p);
  }
  const upper: Flat[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0
    )
      upper.pop();
    upper.push(p);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

const add3 = (a: Point3, b: Point3): Point3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];
const mul3 = (a: Point3, by: number): Point3 => [
  a[0] * by,
  a[1] * by,
  a[2] * by,
];
const dot3 = (a: Point3, b: Point3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * A box on any axes (a tilting beam, a lever): `u`, `v`, `w` are its
 * half-extent vectors. Shaded by facing like `extrude`: faces looking up are
 * the top, the rest fall into the four side tones.
 */
export function orientedBox(
  P: Projection,
  center: Point3,
  u: Point3,
  v: Point3,
  w: Point3,
): SolidPaths {
  const corners: Point3[] = [];
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      for (const c of [-1, 1])
        corners.push(
          add3(add3(add3(center, mul3(u, a)), mul3(v, b)), mul3(w, c)),
        );
  const index = (a: number, b: number, c: number) =>
    (a > 0 ? 4 : 0) + (b > 0 ? 2 : 0) + (c > 0 ? 1 : 0);
  const faces: { n: Point3; ids: number[] }[] = [];
  const norm = (p: Point3) => mul3(p, 1 / (Math.hypot(...p) || 1));
  for (const sign of [-1, 1]) {
    faces.push({
      n: norm(mul3(u, sign)),
      ids: [
        index(sign, -1, -1),
        index(sign, 1, -1),
        index(sign, 1, 1),
        index(sign, -1, 1),
      ],
    });
    faces.push({
      n: norm(mul3(v, sign)),
      ids: [
        index(-1, sign, -1),
        index(1, sign, -1),
        index(1, sign, 1),
        index(-1, sign, 1),
      ],
    });
    faces.push({
      n: norm(mul3(w, sign)),
      ids: [
        index(-1, -1, sign),
        index(1, -1, sign),
        index(1, 1, sign),
        index(-1, 1, sign),
      ],
    });
  }
  const eye = viewer(P);
  const flat = corners.map((p) => k.iso(p, P));
  const a = ((P.azimuth ?? 45) * Math.PI) / 180;
  const light: Point3 = [-Math.sin(a), Math.cos(a), 0];
  const shades: string[][] = [[], [], [], []];
  const tops: string[] = [];
  const seen = faces.filter((face) => dot3(face.n, eye) > 1e-6);
  for (const face of seen) {
    const d = k.pathOf(
      face.ids.map((i) => flat[i]),
      true,
    );
    if (face.n[2] > 0.6) tops.push(d);
    else
      shades[
        Math.min(
          3,
          Math.max(0, Math.floor(((dot3(face.n, light) + 1) / 2) * 4)),
        )
      ].push(d);
  }
  const edges: string[] = [];
  for (let i = 0; i < seen.length; i++) {
    for (let j = i + 1; j < seen.length; j++) {
      const shared = seen[i].ids.filter((id) => seen[j].ids.includes(id));
      if (shared.length === 2)
        edges.push(k.pathOf([flat[shared[0]], flat[shared[1]]]));
    }
  }
  return {
    fill: k.pathOf(hull(flat), true),
    outline: k.pathOf(hull(flat), true),
    crease: edges.join(""),
    top: tops.join(""),
    shades: shades.map((list) => list.join("")),
  };
}

/**
 * A cylinder lying along x or y (a drum, a roller, a resistor body), shaded
 * facet by facet like `extrude`. `from`/`to` run along the axis; (`a`, `z`)
 * is the axis position across it.
 */
export function drum(
  P: Projection,
  axis: "x" | "y",
  from: number,
  to: number,
  a: number,
  z: number,
  r: number,
  steps = 28,
): SolidPaths {
  const at = (along: number, angle: number): Point3 => {
    const u = r * Math.cos(angle);
    const w = r * Math.sin(angle);
    return axis === "x" ? [along, a + u, z + w] : [a + u, along, z + w];
  };
  const eye = viewer(P);
  const az = ((P.azimuth ?? 45) * Math.PI) / 180;
  const light: Point3 = [-Math.sin(az), Math.cos(az), 0];
  const all: Flat[] = [];
  const shades: string[][] = [[], [], [], []];
  const tops: string[] = [];
  for (let i = 0; i < steps; i++) {
    const a0 = (i / steps) * Math.PI * 2;
    const a1 = ((i + 1) / steps) * Math.PI * 2;
    const mid = (a0 + a1) / 2;
    const n: Point3 =
      axis === "x"
        ? [0, Math.cos(mid), Math.sin(mid)]
        : [Math.cos(mid), 0, Math.sin(mid)];
    const quad = [at(from, a0), at(from, a1), at(to, a1), at(to, a0)].map((p) =>
      k.iso(p, P),
    );
    all.push(...quad);
    if (dot3(n, eye) <= 0) continue;
    const d = k.pathOf(quad, true);
    if (n[2] > 0.82) tops.push(d);
    else
      shades[
        Math.min(3, Math.max(0, Math.floor(((dot3(n, light) + 1) / 2) * 4)))
      ].push(d);
  }
  const capN: Point3 = axis === "x" ? [1, 0, 0] : [0, 1, 0];
  const capAt = dot3(capN, eye) > 0 ? to : from;
  const cap = Array.from({ length: steps }, (_, i) =>
    k.iso(at(capAt, (i / steps) * Math.PI * 2), P),
  );
  const capShade = Math.min(
    3,
    Math.max(
      0,
      Math.floor(
        ((dot3(capAt === to ? capN : mul3(capN, -1), light) + 1) / 2) * 4,
      ),
    ),
  );
  shades[capShade].push(k.pathOf(cap, true));
  const outline = k.pathOf(hull(all), true);
  return {
    fill: outline,
    outline,
    crease: k.pathOf(cap, true),
    top: tops.join(""),
    shades: shades.map((list) => list.join("")),
  };
}

/** A helix around a vertical axis, split into back and front halves. */
export function helixZ(
  P: Projection,
  cx: number,
  cy: number,
  r: number,
  z0: number,
  z1: number,
  turns: number,
) {
  const eye = viewer(P);
  const count = Math.max(8, Math.round(turns * 20));
  const back: string[] = [];
  const front: string[] = [];
  let run: Flat[] = [];
  let near: boolean | null = null;
  for (let i = 0; i <= count; i++) {
    const share = i / count;
    const angle = share * turns * Math.PI * 2;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    const flat = k.iso([cx + r * nx, cy + r * ny, z0 + (z1 - z0) * share], P);
    const facing = nx * eye[0] + ny * eye[1] > 0;
    if (near === null) near = facing;
    run.push(flat);
    if (facing !== near) {
      (near ? front : back).push(k.pathOf(run));
      run = [flat];
      near = facing;
    }
  }
  if (run.length > 1) (near ? front : back).push(k.pathOf(run));
  return { back: back.join(""), front: front.join("") };
}

// ── Run time ──────────────────────────────────────────────────────────────

export type Find = (name: string) => Element | null;

export interface FigureDef<S = unknown> {
  /** Name of the machine, top right of the plate. */
  title: string;
  /** What hovering does, bottom left. */
  hint: string;
  /** What the drawing shows, for screen readers. */
  label: string;
  svg: string;
  rest(): S;
  /** Advance the model. Returns true while anything still moves. */
  step(state: S, dt: number, on: boolean, calm: boolean): boolean;
  draw(state: S, find: Find): void;
  readout(state: S): string;
  /** Pointer position across the figure, 0 at the left edge to 1 at the right. */
  steer?(state: S, share: number): void;
}

export function follow(
  current: number,
  target: number,
  dt: number,
  seconds: number,
  calm = false,
) {
  if (calm) return target;
  const next = current + (target - current) * (1 - Math.exp(-dt / seconds));
  return Math.abs(target - next) < 1e-3 ? target : next;
}

export interface Spring {
  at: number;
  rate: number;
}

/** Sub-stepped spring; returns true once it has settled on the target. */
export function spring(
  state: Spring,
  target: number,
  dt: number,
  stiffness: number,
  damping: number,
  calm = false,
) {
  if (calm) {
    state.at = target;
    state.rate = 0;
    return true;
  }
  const steps = Math.max(Math.ceil(dt * 240), 1);
  const slice = dt / steps;
  for (let i = 0; i < steps; i++) {
    state.rate +=
      (target - state.at) * stiffness * slice - state.rate * damping * slice;
    state.at += state.rate * slice;
  }
  if (Math.abs(target - state.at) < 5e-4 && Math.abs(state.rate) < 5e-4) {
    state.at = target;
    state.rate = 0;
  }
  return state.at === target && state.rate === 0;
}

/** Smooth 0→1 ramp of `t` between `a` and `b`. */
export function ramp(t: number, a: number, b: number) {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}

export function setSolid(node: Element | null, paths: SolidPaths) {
  if (!node) return;
  const kids = node.children;
  const ds = [
    paths.fill,
    ...[0, 1, 2, 3].map((i) => paths.shades[i] ?? ""),
    paths.top,
    paths.crease,
    paths.outline,
  ];
  for (let i = 0; i < ds.length && i < kids.length; i++) {
    if (i === 6 && kids[i].getAttribute("d") === "") continue;
    kids[i].setAttribute("d", ds[i]);
  }
}

export function setD(node: Element | null, d: string) {
  if (node && node.getAttribute("d") !== d) node.setAttribute("d", d);
}

export function setMove(node: Element | null, P: Projection, by: Point3) {
  if (node) node.setAttribute("transform", k.translateAlong(P, by));
}

/** Mark a part as the one the reader should watch (the kit's `lit` tone). */
export function setOn(node: Element | null, on: boolean) {
  if (!node) return;
  if (on) node.setAttribute("data-on", "");
  else node.removeAttribute("data-on");
}

export function setText(node: Element | null, text: string) {
  if (node && node.textContent !== text) node.textContent = text;
}

export const round1 = fixed;
