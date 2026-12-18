// Peripheral Interfacing — a successive-approximation ADC as a balance.
// The sampled input (2.30 V of a 3.3 V reference) sits in the left pan.
// Binary weights, 128 down to 1, are tried one at a time on the right
// pan, largest first: a weight that tips the beam is taken off again, one
// that doesn't stays. Eight trials give the 8-bit code, 178.

import {
  bench,
  boundsOf,
  k,
  labelPlate,
  orientedBox,
  ramp,
  ruler,
  setD,
  setMove,
  setOn,
  setSolid,
  Sketch,
  spring,
  view,
  type FigureDef,
  type Plan,
  type Point3,
  type Spring,
} from "../figure-kit";

const VREF = 3.3;
const VIN = 2.3;
const CODE = Math.floor((VIN / VREF) * 256); // 178
const TRIAL = 1.25; // s per bit
const HOLD = 2.4;
const ARM = 56;
const HANG = 30;
const PIVOT_Z = 52;

type State = { t: number; on: boolean; beam: Spring };

/** Code held after deciding bits 7..b. */
const kept = (b: number) => {
  let code = 0;
  for (let i = 7; i >= b; i--) if ((code | (1 << i)) <= CODE) code |= 1 << i;
  return code;
};

export default function peripheralInterfacing(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 60, [[0, -6, 60]]));
  const s = new Sketch(P);
  const C: Point3 = [0, -8, PIVOT_Z];
  const homeX = (b: number) => -63 + (7 - b) * 18;
  const rW = (b: number) => 2.6 + b * 0.62;
  const hW = (b: number) => 1.4 + b * 0.3;
  const RACK = 3;

  bench(s, plate);
  labelPlate(s, { x: 78, y: -32, w: 30, d: 11, r: 1 });

  // Pillar.
  s.cyl(C[0], C[1], 15, 0, 3, { tone: "lo" }, 48, 0.5);
  s.cyl(C[0], C[1], 9, 3, 3, { tone: "mid" }, 40, 0.4);
  s.cyl(C[0], C[1], 3.4, 6, PIVOT_Z - 8, { tone: "mid", crease: "none" }, 24);
  for (const z of [20, 36])
    s.line(k.sideArc(C[0], C[1], 3.4, z, P, 14), { tone: "faint" });
  s.slab(
    { x: C[0] - 5, y: C[1] - 5, w: 10, d: 10, r: 1 },
    PIVOT_Z - 2 - 4,
    4,
    { tone: "mid" },
    0.4,
  );

  const ends = (theta: number) => {
    const dx = ARM * Math.cos(theta);
    const dz = ARM * Math.sin(theta);
    return {
      left: [C[0] - dx, C[1], C[2] + dz] as Point3,
      right: [C[0] + dx, C[1], C[2] - dz] as Point3,
    };
  };
  const strings = (end: Point3) => {
    const pz = end[2] - HANG;
    return [0, 2.09, 4.19]
      .map((a) =>
        k.segment(
          end,
          [end[0] + Math.cos(a) * 11, end[1] + Math.sin(a) * 11, pz + 1.6],
          P,
        ),
      )
      .join("");
  };
  const pan = (name: string, x: number, inside: () => void) => {
    s.group(name, () => {
      const z = C[2] - HANG;
      s.cyl(x, C[1], 12, z, 1.6, { tone: "mid" }, 40, 0.4);
      s.line(k.ring(x, C[1], 10, z + 1.6, P, 36), { tone: "faint" });
      inside();
    });
  };

  // Left pan holds the sample; right pan is where trial weights land.
  const rest = ends(0);
  s.liveLine("strings-left", strings(rest.left), "lo", 0.7);
  pan("pan-left", -ARM, () => {
    s.cyl(
      -ARM,
      C[1],
      7,
      C[2] - HANG + 1.6,
      9,
      { tone: "hi", crease: "lo" },
      32,
      0.6,
    );
    s.line(k.ring(-ARM, C[1], 4.4, C[2] - HANG + 10.6, P, 24), {
      tone: "faint",
    });
  });
  pan("pan-right", ARM, () => undefined);
  s.liveLine("strings-right", strings(rest.right), "lo", 0.7);

  const beamAt = (theta: number) =>
    orientedBox(
      P,
      C,
      [ARM * Math.cos(theta), 0, -ARM * Math.sin(theta)],
      [0, 1.8, 0],
      [1.6 * Math.sin(theta), 0, 1.6 * Math.cos(theta)],
    );
  s.liveSolid("beam", beamAt(0), { tone: "mid", crease: "lo" });
  s.cyl(C[0], C[1] + 2.4, 2.4, C[2] - 1.2, 2.4, { tone: "mid" }, 20);
  const pointerAt = (theta: number) =>
    k.segment(
      C,
      [C[0] + Math.sin(theta) * 13, C[1], C[2] + Math.cos(theta) * 13],
      P,
    );
  s.liveLine("pointer", pointerAt(0), "lit", 1.1);

  // Weight rack in front, and the eight weights.
  const rack: Plan = { x: -74, y: 15, w: 146, d: 13, r: 1.6 };
  s.slab(rack, 0, RACK, { tone: "mid" }, 0.4);
  ruler(s, { x: -70, y: 29.4, w: 138, d: 5, r: 1 });
  for (let b = 7; b >= 0; b--)
    s.line(k.ring(homeX(b), 21.5, rW(b) + 1, RACK, P, 28), { tone: "lo" });
  s.open("weights");
  for (let b = 7; b >= 0; b--) {
    s.group(
      `w-${b}`,
      () => {
        s.cyl(0, 0, rW(b), 0, hW(b), { tone: "hi", crease: "lo" }, 28, 0.3);
        s.cyl(0, 0, rW(b) * 0.36, hW(b), 1.2, { tone: "mid" }, 14);
      },
      k.translateAlong(P, [homeX(b), 21.5, RACK]),
    );
  }
  s.close();

  const scene = (st: State) => {
    const u = st.on ? st.t : 0;
    const b = 7 - Math.min(7, Math.floor(u / TRIAL));
    const p = (u - (7 - b) * TRIAL) / TRIAL;
    const done = u >= 8 * TRIAL;
    const before = b === 7 ? 0 : kept(b + 1);
    const tryCode = before | (1 << b);
    const fits = tryCode <= CODE;
    return { b, p, done, before, tryCode, fits };
  };

  return {
    title: "SAR converter",
    hint: "Hover to convert",
    label:
      "A successive-approximation analog-to-digital converter as a balance on a bench. The sampled input, 2.30 volts of a 3.3 volt reference, sits in the left pan. Binary weights from 128 down to 1 wait on a rack and are tried on the right pan one at a time, largest first; a weight that tips the beam is taken off, one that doesn't stays. After eight trials the kept weights read 178.",
    svg: s.html(),
    rest: () => ({ t: 0, on: false, beam: { at: 0, rate: 0 } }),
    step(st, dt, on, calm) {
      st.on = on;
      if (on) st.t = calm ? 8 * TRIAL : Math.min(8 * TRIAL + HOLD, st.t + dt);
      else st.t = 0;
      const sc = scene(st);
      let onPan = 0;
      if (on) {
        if (sc.done) onPan = CODE;
        else
          onPan =
            sc.p < 0.3
              ? sc.before
              : sc.p < 0.78 || sc.fits
                ? sc.tryCode
                : sc.before;
      }
      // Heavier right pan tips the right end down (positive angle).
      const want = on ? 0.13 * Math.tanh((onPan - CODE) / 14) : 0;
      const settled = spring(st.beam, want, dt, 34, 5.5, calm);
      return (on && !calm && st.t < 8 * TRIAL + HOLD) || !settled;
    },
    draw(st, find) {
      const theta = st.beam.at;
      const e = ends(theta);
      setSolid(find("beam"), beamAt(theta));
      setD(find("pointer"), pointerAt(theta));
      setD(find("strings-left"), strings(e.left));
      setD(find("strings-right"), strings(e.right));
      const leftDz = e.left[2] - C[2];
      const rightDz = e.right[2] - C[2];
      setMove(find("pan-left"), P, [e.left[0] + ARM, 0, leftDz]);
      setMove(find("pan-right"), P, [e.right[0] - ARM, 0, rightDz]);
      const sc = scene(st);
      const panTop = C[2] - HANG + 1.6 + rightDz;
      // Stack kept weights, biggest at the bottom; the trial one rides on top.
      let z = panTop;
      const placed = new Map<number, [number, number, number]>();
      const stackCode = !st.on ? 0 : sc.done ? CODE : sc.before;
      for (let b = 7; b >= 0; b--) {
        if ((stackCode >> b) & 1) {
          placed.set(b, [e.right[0], C[1], z]);
          z += hW(b);
        }
      }
      const holder = find("weights");
      const depth: { b: number; d: number }[] = [];
      for (let b = 7; b >= 0; b--) {
        const node = find(`w-${b}`);
        const home: [number, number, number] = [homeX(b), 21.5, RACK];
        let at = placed.get(b) ?? home;
        let moving = false;
        if (st.on && !sc.done && b === sc.b) {
          const onTop: [number, number, number] = [e.right[0], C[1], z];
          const go = ramp(sc.p, 0.05, 0.3);
          const back = sc.fits ? 0 : ramp(sc.p, 0.78, 0.98);
          const f = go * (1 - back);
          at = [
            home[0] + (onTop[0] - home[0]) * f,
            home[1] + (onTop[1] - home[1]) * f,
            home[2] + (onTop[2] - home[2]) * f + Math.sin(Math.PI * f) * 26,
          ];
          moving = f > 0 && f < 1;
          if (sc.fits && sc.p >= 0.3) at = onTop;
        }
        setMove(node, P, at);
        setOn(node, st.on && !sc.done && b === sc.b && (moving || sc.p >= 0.3));
        depth.push({ b, d: k.depthOf(at, P) + (at[2] > RACK + 1 ? 1000 : 0) });
      }
      depth.sort((a, b2) => a.d - b2.d);
      if (
        holder &&
        depth.some(({ b }, i) => holder.children[i] !== find(`w-${b}`))
      )
        depth.forEach(({ b }) => holder.appendChild(find(`w-${b}`)!));
    },
    readout(st) {
      if (!st.on) return `Vin ${VIN.toFixed(2)} V · Vref ${VREF} V`;
      const sc = scene(st);
      const bin = (n: number) =>
        n
          .toString(2)
          .padStart(8, "0")
          .replace(/(\d{4})(\d{4})/, "$1 $2");
      if (sc.done)
        return `${bin(CODE)} = ${CODE} · 0x${CODE.toString(16).toUpperCase()}`;
      const verdict = sc.p < 0.5 ? "try" : sc.fits ? "keep" : "too heavy";
      return `bit ${sc.b} · ${bin(sc.tryCode)} · ${verdict}`;
    },
  };
}
