import { benchLab } from "@/labs/experiments/bench-lab";
import { multimeter, resistor, wire } from "@/labs/experiments/bench-parts";
import { box, line, link, sym } from "@/labs/schematics/draw";

export const familiarisationResistorLab = benchLab({
  id: "familiarisation-resistor",
  title: "Familiarisation with Resistors",
  description:
    "Read the colour code, check it with an ohmmeter, and measure two resistors in series and in parallel.",
  tags: ["resistor", "colour code", "ohmmeter", "series", "parallel"],
  aim: "To read the value of a resistor from its colour bands, to measure it with an ohmmeter, and to verify the rules for series and parallel connection.",
  theory: [
    "A resistor opposes the current: $V = IR$. Its power rating (often 1/4 W) says how much heat $P = I^2R$ it can give off without damage.",
    "The value is printed as coloured bands. The digits are black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, grey 8, white 9. On a resistor with four bands the first two are digits, the third is the number of zeros, and the fourth is the tolerance: gold ±5%, silver ±10%.",
    "Brown, black, red, gold is 1, 0 and two zeros: 1000 Ω ±5%. Red, red, red, gold is 2200 Ω ±5%. A real 1 kΩ resistor of this kind may have anything from 950 Ω to 1050 Ω.",
    "In series the same current flows through both resistors, and the resistances add: $$\\boxed{R_s = R_1 + R_2}$$ In parallel both have the same voltage, and the currents add: $$\\boxed{R_p = \\frac{R_1R_2}{R_1 + R_2}}$$ The result is always smaller than the smaller of the two.",
    "An ohmmeter sends a small current of its own through the resistor. The circuit must therefore be switched off, and the resistor must not be held with both hands, because the body would be in parallel with it.",
  ],
  apparatus: [
    ["Resistors", "1 kΩ and 2.2 kΩ, 1/4 W, ±5%"],
    ["Digital multimeter", "Set to resistance. Quantity: 1"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  parts: { dmm: { params: { mode: "Ohm" } } },
  drawing: {
    width: 440,
    height: 260,
    caption: "Two resistors in parallel, measured with an ohmmeter",
    elements: [
      box("dmm", 80, 150, 60, "Ohmmeter", [], ["+", "COM"]),
      line(130, 140, 170, 140, 170, 80, 200, 80),
      sym("resistor", "r1", 230, 80, 0, "R1", "1 kΩ"),
      link("w_a", 260, 80, 400, 80, 400, 220, 150, 220, 150, 160, 130, 160),
      line(170, 140, 200, 140),
      sym("resistor", "r2", 230, 140, 0, "R2", "2.2 kΩ"),
      link("r2", 260, 140, 290, 140, 290, 80),
    ],
    swaps: [
      sym("resistor", "r2s", 330, 80, 0, "R2", "2.2 kΩ"),
      link("r2s", 260, 80, 300, 80),
      link("w_b", 360, 80, 400, 80, 400, 220, 150, 220, 150, 160, 130, 160),
    ],
  },
  steps: [
    {
      label: "Read the first resistor.",
      body: "Find the resistor with the bands brown, black, red, gold: 1 kΩ ±5%. Put it from column 5 to column 8. Resistors have no polarity, so either way round is right.",
      add: [resistor("r1", 1000, "b5")],
      highlight: "r1",
      title: "Brown, Black, Red, Gold",
      caption: "R1 = 10 × 10² Ω = 1 kΩ ± 5%",
    },
    {
      label: "Measure it.",
      body: "Set the multimeter to resistance. Connect its + lead to column 5 and COM to column 20, and join columns 8 and 20. It reads 1000 Ω.",
      add: [multimeter("dmm", "a5", "a20"), wire("w_a", "e8", "e20", "black")],
      highlight: "dmm",
      title: "R1 Alone",
      caption: "1000 Ω",
      expect: { dmm: 1000 },
    },
    {
      label: "Measure the second resistor.",
      body: "Take R1 out. The bands red, red, red, gold mean 2.2 kΩ ±5%. Put this resistor from column 5 to column 8. The meter reads 2200 Ω.",
      drop: ["r1"],
      add: [resistor("r2", 2200, "c5")],
      highlight: "r2",
      title: "R2 Alone",
      caption: "2200 Ω",
      expect: { dmm: 2200 },
    },
    {
      label: "Connect both in parallel.",
      body: "Put R1 back in columns 5 and 8, next to R2. The meter reads 688 Ω, less than either of them: $1000 \\times 2200/3200 = 687.5$ Ω.",
      add: [resistor("r1", 1000, "b5")],
      highlight: "r1",
      title: "Parallel Connection",
      caption: "R1 R2 / (R1 + R2) = 687.5 Ω",
      expect: { dmm: 687.5 },
    },
    {
      label: "Connect both in series.",
      body: "Move R2 to columns 8 and 11, and take the COM side to column 11. The meter reads 3200 Ω, the sum.",
      drop: ["r2", "w_a"],
      add: [resistor("r2s", 2200, "c8"), wire("w_b", "e11", "b20", "black")],
      highlight: "r2s",
      title: "Series Connection",
      caption: "R1 + R2 = 3200 Ω",
      expect: { dmm: 3200 },
    },
  ],
  observations: {
    paragraphs: [
      "The resistors of this bench have exactly their marked value. Real ones differ within the tolerance.",
    ],
    table: {
      headers: ["Connection", "Calculated (Ω)", "Measured (Ω)"],
      rows: [
        ["R1", "1000", "1000"],
        ["R2", "2200", "2200"],
        ["R1 and R2 in parallel", "687.5", "687.5"],
        ["R1 and R2 in series", "3200", "3200"],
      ],
    },
  },
  conclusion: [
    "The colour code gave the values 1 kΩ and 2.2 kΩ, and the ohmmeter confirmed them.",
    "In series the resistances added to 3.2 kΩ. In parallel they gave 687.5 Ω, less than the smaller one.",
  ],
});
