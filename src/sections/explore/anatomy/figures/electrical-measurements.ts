// Electrical Measurements — a Wheatstone bridge. Four resistors join four
// terminals in a diamond and a detector sits across the middle. Turning the
// dial changes one arm, and the needle comes to rest at zero when
// P/Q = R/X.

import {
  bench,
  boundsOf,
  follow,
  k,
  knob,
  labelPlate,
  ruler,
  setD,
  Sketch,
  terminal,
  view,
  type FigureDef,
  type Plan,
  type Plane,
} from "../figure-kit";

const X = 120; // ohms, the unknown; P = Q, so R = X at balance

type State = { t: number; r: number };

export default function electricalMeasurements(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -44, w: 236, d: 88, r: 7 };
  const P = view(boundsOf(plate, 22));
  const s = new Sketch(P);
  const C: Plane = [-26, 0];
  const corner: Plane[] = [
    [C[0] - 58, 0],
    [C[0], -31],
    [C[0] + 58, 0],
    [C[0], 31],
  ];

  bench(s, plate);
  labelPlate(s, { x: 72, y: -34, w: 34, d: 11, r: 1 });
  ruler(s, { x: 58, y: 32, w: 52, d: 6, r: 1 });

  // Arms: a wire between two terminals with a resistor in the middle.
  corner.forEach((a, i) => {
    const b = corner[(i + 1) % 4];
    s.line(k.lineOnTop(a, b, 0.4, P), { tone: "mid" });
    const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    s.slab(
      { x: mx - 9, y: my - 3.4, w: 18, d: 6.8, r: 2.4 },
      0.6,
      5,
      { tone: "hi", crease: "lo" },
      0.8,
    );
    for (const dx of [-4, 0, 4])
      s.line(k.lineOnTop([mx + dx, my - 3], [mx + dx, my + 3], 5.6, P), {
        tone: "lo",
      });
  });
  s.line(k.lineOnTop(corner[1], corner[3], 0.4, P), { tone: "mid" });
  for (const [x, y] of s.byDepth(corner)) terminal(s, x, y, 0);

  // Detector.
  s.cyl(C[0], C[1], 17, 0, 6, { tone: "mid" }, 48, 0.8);
  s.line(k.ring(C[0], C[1], 14, 6, P, 48), { tone: "lo" });
  const ray = (angle: number, r0: number, r1: number) =>
    k.lineOnTop(
      [C[0] + Math.sin(angle) * r0, C[1] + 5 - Math.cos(angle) * r0],
      [C[0] + Math.sin(angle) * r1, C[1] + 5 - Math.cos(angle) * r1],
      6.1,
      P,
    );
  s.line([-0.8, -0.4, 0, 0.4, 0.8].map((a) => ray(a, 13, 16)).join(""), {
    tone: "lo",
  });
  const needle = (r: number) =>
    ray(Math.max(-0.85, Math.min(0.85, (r - X) / 60)), 0, 14);
  s.liveLine("needle", needle(60), "lit", 1.2);
  s.cyl(C[0], C[1] + 5, 1.8, 6, 1.4, { tone: "hi" }, 16);

  // The dial of the known arm.
  const D: Plane = [84, 4];
  s.cyl(D[0], D[1], 17, 0, 3, { tone: "lo" }, 48, 0.5);
  s.line(
    k.radialTicks(D[0], D[1], 15.5, 20, 5, 3, [2, 3.5], P, 0).major,
    { tone: "mid" },
  );
  knob(s, D[0], D[1], 3, 9, 6);
  const pointer = (r: number) => {
    const a = ((r - 60) / 120) * 4 - 2;
    return k.lineOnTop(
      [D[0] + Math.sin(a) * 2, D[1] - Math.cos(a) * 2],
      [D[0] + Math.sin(a) * 8, D[1] - Math.cos(a) * 8],
      10,
      P,
    );
  };
  s.liveLine("pointer", pointer(60), "lit", 1.2);

  return {
    title: "Wheatstone bridge",
    hint: "Hover to balance",
    label:
      "A Wheatstone bridge on a bench: four resistors in a diamond, a detector across the middle and a dial. As the dial turns, the needle of the detector swings to zero.",
    svg: s.html(),
    rest: () => ({ t: 0, r: 60 }),
    step(st, dt, on, calm) {
      st.t = on ? st.t + dt : 0;
      const want = on ? X : 60;
      st.r = follow(st.r, want, dt, on ? 0.7 : 0.25, calm);
      return st.r !== want;
    },
    draw(st, find) {
      setD(find("needle"), needle(st.r));
      setD(find("pointer"), pointer(st.r));
    },
    readout(st) {
      if (st.t === 0) return "P/Q = R/X";
      return Math.abs(st.r - X) < 0.5
        ? `balanced · X ${X} Ω`
        : `R ${st.r.toFixed(0)} Ω`;
    },
  };
}
