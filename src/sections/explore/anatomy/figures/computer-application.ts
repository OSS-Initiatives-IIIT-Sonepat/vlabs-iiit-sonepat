// Computer Application — a logic trainer: two slide switches drive pins 1
// and 2 of a 74HC08 on a breadboard, and pin 3 lights an LED through its
// resistor. Hovering steps the inputs through the truth table.

import {
  bench,
  boundsOf,
  breadboard,
  dip,
  drum,
  follow,
  k,
  labelPlate,
  ruler,
  setMove,
  setOn,
  Sketch,
  terminal,
  view,
  wire,
  type FigureDef,
  type Plan,
} from "../figure-kit";

const DWELL = 1.1; // s per row of the truth table
const THROW = 6; // slider travel

type State = { t: number; row: number; a: number; b: number };

export default function computerApplication(): FigureDef<State> {
  const plate: Plan = { x: -118, y: -40, w: 236, d: 80, r: 7 };
  const P = view(boundsOf(plate, 24));
  const s = new Sketch(P);

  bench(s, plate);
  ruler(s, { x: -56, y: 27, w: 104, d: 6, r: 1 });
  labelPlate(s, { x: 66, y: 17, w: 30, d: 11, r: 1 });

  // Supply posts at the back, jumpered to the rails.
  terminal(s, 74, -27, 0);
  terminal(s, 90, -27, 0, "lo");

  const bb: Plan = { x: -62, y: -21, w: 118, d: 42, r: 1.5 };
  breadboard(s, bb);
  const TOP = 3;
  wire(s, [71, -27, 1], [50, -18, TOP], [[60, -24, 1]], "mid");
  wire(
    s,
    [87, -27, 1],
    [52, 18, TOP],
    [
      [84, 14, 1],
      [60, 18, 1],
    ],
    "lo",
  );
  wire(s, [-20, -8, TOP], [-20, -17, TOP], [], "mid");

  // Switches A and B on the plate, sliders built at 0 and slid to 1.
  const sw = (y: number, name: string) => {
    const box: Plan = { x: -106, y, w: 20, d: 9, r: 1.2 };
    s.slab(box, 0, 6, { tone: "mid" }, 0.5);
    s.line(
      k.planOutline({ x: -102, y: y + 3.2, w: 12, d: 2.6, r: 1.2 }, 6, P, 3),
      { tone: "lo" },
    );
    s.dots(
      [
        [-104.4, y + 4.5, 6],
        [-87.6, y + 4.5, 6],
      ],
      0.42,
      "mid",
    );
    s.group(name, () => {
      s.slab(
        { x: -101.4, y: y + 2.4, w: 4, d: 4.2, r: 0.6 },
        6,
        3,
        { tone: "hi", crease: "lo" },
        0.3,
        2,
      );
      s.line(k.lineOnTop([-100.4, y + 4.5], [-98.4, y + 4.5], 9, P), {
        tone: "lo",
      });
    });
  };
  sw(-15, "sw-a");
  sw(5, "sw-b");
  wire(
    s,
    [-86, -10.5, 3],
    [-20, 9.2, TOP],
    [
      [-70, -10.5, 3.6],
      [-30, 9.2, 3.6],
    ],
    "mid",
  );
  wire(
    s,
    [-86, 9.5, 3],
    [-16, 13.2, TOP],
    [
      [-70, 9.5, 3.6],
      [-24, 13.2, 3.6],
    ],
    "mid",
  );

  // The chip: pin 1 at the notch end, near row.
  dip(s, { x: -22, y: -5.5, z: TOP, pins: 7, label: "74HC08" });
  wire(s, [4, 9.2, TOP], [4, 18, TOP], [], "lo");

  // Pin 3 → resistor → LED.
  wire(s, [-12, 9.2, TOP], [6, 12.2, TOP + 1.5], [[-12, 12.2, 3.6]], "mid");
  s.solid(drum(P, "x", 6, 16, 12.2, TOP + 1.8, 1.8, 18), {
    tone: "hi",
    crease: "none",
  });
  for (const x of [8.4, 10, 11.6])
    s.seg([x, 12.2 + 1.8, TOP + 1.8], [x, 12.2, TOP + 3.6], { tone: "mid" });
  wire(
    s,
    [16, 12.2, TOP + 1.5],
    [28, 12.2, TOP],
    [[20, 12.2, TOP + 1.5]],
    "mid",
  );
  s.cyl(31, 12.2, 3, TOP, 0.8, { tone: "lo" }, 24);
  s.group("led", () => {
    s.cyl(31, 12.2, 2.5, TOP + 0.8, 4, { tone: "hi", crease: "lo" }, 24, 0.3);
    s.cyl(31, 12.2, 1.9, TOP + 4.8, 1.2, { tone: "hi", crease: "lo" }, 20);
  });
  wire(s, [34, 12.2, TOP], [40, 18, TOP], [[37, 12.2, TOP]], "lo");

  const bits = (row: number) => [(row >> 1) & 1, row & 1];

  return {
    title: "AND gate trainer",
    hint: "Hover to switch",
    label:
      "A logic trainer on a bench: two slide switches, A and B, wired to pins 1 and 2 of a 74HC08 quad AND chip on a breadboard; pin 3 drives an LED through a resistor. The LED lights only when both switches are on.",
    svg: s.html(),
    rest: () => ({ t: 0, row: -1, a: 0, b: 0 }),
    step(st, dt, on, calm) {
      if (on) {
        st.t += dt;
        st.row = calm ? 3 : Math.floor(st.t / DWELL) % 4;
      } else {
        st.t = 0;
        st.row = -1;
      }
      const [wa, wb] = st.row < 0 ? [0, 0] : bits(st.row);
      st.a = follow(st.a, wa, dt, 0.07, calm);
      st.b = follow(st.b, wb, dt, 0.07, calm);
      return (on && !calm) || st.a !== wa || st.b !== wb;
    },
    draw(st, find) {
      setMove(find("sw-a"), P, [st.a * THROW, 0, 0]);
      setMove(find("sw-b"), P, [st.b * THROW, 0, 0]);
      setOn(find("led"), st.a > 0.9 && st.b > 0.9);
    },
    readout(st) {
      if (st.row < 0) return "74HC08 · quad AND";
      const [a, b] = bits(st.row);
      return `A ${a} · B ${b} → Y ${a & b}`;
    },
  };
}
