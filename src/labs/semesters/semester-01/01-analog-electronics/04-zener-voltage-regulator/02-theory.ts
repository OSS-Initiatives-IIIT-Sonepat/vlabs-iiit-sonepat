import { type LabSection } from "@/labs/lab-content.types";
import { type SchematicSpec } from "@/labs/TheoryScene";
import { step05 as circuitDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/04-zener-voltage-regulator";

// ── Shunt-regulator schematic ──────────────────────────────────────────────
//   Vin ── Rs ──┬── Vout ──┬── RL ──┐
//               │          │        │
//               Dz         DMM      │
//               │          │        │
//   GND ────────┴──────────┴────────┘
//
// The Zener symbol is drawn anode-left / cathode-right, so the right-hand
// (top) terminal is the cathode sitting on the output node — reverse biased.

const VIN_X = -3.0;
const RS_X = -1.9;
const NODE_X = -0.6;
const DZ_X = 0.1;
const RL_X = 1.5;
const VOUT_X = 2.9;
const TOP_Y = 1.0;
const GND_Y = -1.3;
const DMM_Y = -0.2;

const THEORY_SCHEMATIC: SchematicSpec = {
  elements: [
    // ── Supply ────────────────────────────────────────────────────────────
    { type: "battery", cx: VIN_X, cy: 0, label: "Vᵢₙ" },
    { type: "wire", x1: VIN_X, y1: 0.9, x2: VIN_X, y2: TOP_Y },
    { type: "wire", x1: VIN_X, y1: -0.9, x2: VIN_X, y2: GND_Y },
    {
      type: "wire",
      x1: VIN_X,
      y1: TOP_Y,
      x2: RS_X - 0.5,
      y2: TOP_Y,
      color: "red",
    },

    // ── Series resistor Rs ────────────────────────────────────────────────
    { type: "resistor", cx: RS_X, cy: TOP_Y, label: "Rs  330 Ω" },
    {
      type: "wire",
      x1: RS_X + 0.5,
      y1: TOP_Y,
      x2: NODE_X,
      y2: TOP_Y,
      color: "red",
    },

    // ── Output / regulator node ───────────────────────────────────────────
    { type: "node", x: NODE_X, y: TOP_Y },
    { type: "wire", x1: NODE_X, y1: TOP_Y, x2: DZ_X - 0.38, y2: TOP_Y },
    { type: "zener", cx: DZ_X, cy: TOP_Y },
    {
      type: "label",
      x: DZ_X,
      y: TOP_Y + 0.42,
      text: "Dz  5.1 V",
      size: 0.1,
      color: "#555",
    },
    { type: "wire", x1: DZ_X + 0.38, y1: TOP_Y, x2: RL_X - 0.5, y2: TOP_Y },
    { type: "wire", x1: RL_X - 0.5, y1: TOP_Y, x2: VOUT_X, y2: TOP_Y },

    // ── Load ──────────────────────────────────────────────────────────────
    { type: "resistor", cx: RL_X, cy: TOP_Y, label: "RL" },
    { type: "wire", x1: VOUT_X, y1: TOP_Y, x2: VOUT_X, y2: GND_Y },
    { type: "wire", x1: VIN_X, y1: GND_Y, x2: VOUT_X, y2: GND_Y },
    { type: "gnd", cx: VOUT_X, cy: GND_Y },

    // ── Voltmeter across the load (Vout) ──────────────────────────────────
    { type: "wire", x1: NODE_X, y1: TOP_Y, x2: NODE_X, y2: DMM_Y + 0.45 },
    {
      type: "meter",
      cx: NODE_X,
      cy: DMM_Y,
      symbol: "V",
      orient: "v",
      label: "Vₒᵤₜ",
    },
    { type: "wire", x1: NODE_X, y1: DMM_Y - 0.45, x2: NODE_X, y2: GND_Y },
    { type: "node", x: NODE_X, y: GND_Y },
  ],
};

export const theory: LabSection = {
  id: "theory",
  type: "text",
  title: "Theory",
  schematic: THEORY_SCHEMATIC,
  circuitDiagram,
  paragraphs: [
    "An ordinary diode is destroyed if it breaks down in reverse. A **Zener diode** is made to work there. When its reverse voltage reaches the Zener voltage $V_Z$, it starts to conduct, and from then on the voltage across it hardly changes, whatever the current. That is exactly what a voltage regulator needs.",
    "**The circuit.** A series resistor $R_S$ connects the input to the output, and the Zener diode sits across the load with its cathode towards +. The output is simply the Zener voltage:",
    "$$V_{out} = V_Z = 5.1\\text{ V}$$",
    "**Where the current goes.** $R_S$ carries the current $I_R$. At the output it splits between the Zener diode and the load:",
    "$$I_R = \\frac{V_{in} - V_Z}{R_S}, \\quad I_L = \\frac{V_Z}{R_L}$$",
    "$$\\boxed{I_Z = I_R - I_L}$$",
    "**Why the output stays constant.** If $V_{in}$ rises, $I_R$ rises, and the Zener diode takes the extra current. If the load draws more, the Zener diode takes less. In both cases the load does not notice.",
    "**Worked example.** $V_{in} = 10$ V, $R_S = 330\\ \\Omega$, $R_L = 1$ kΩ:",
    "$$I_R = \\frac{10 - 5.1}{330} = 14.85\\text{ mA}$$",
    "$$I_L = \\frac{5.1}{1000} = 5.10\\text{ mA}$$",
    "$$I_Z = 14.85 - 5.10 = 9.75\\text{ mA}$$",
    "**The smallest input.** The diode regulates only while it is in breakdown. Without it, $R_S$ and $R_L$ form a voltage divider, and this divider alone must be able to give more than $V_Z$:",
    "$$V_{in(min)} = V_Z\\,\\frac{R_S + R_L}{R_L} = 5.1 \\times \\frac{1330}{1000} = 6.78\\text{ V}$$",
    "**Choosing $R_S$.** It must be small enough to keep at least $I_{Z(min)} = 1$ mA in the diode when the load is heaviest (500 Ω, 10.2 mA):",
    "$$R_{S(max)} = \\frac{V_{in} - V_Z}{I_{Z(min)} + I_L} = \\frac{10 - 5.1}{1 + 10.2\\text{ mA}} = 437\\ \\Omega$$",
    "330 Ω is below this, so the regulator works. It must not be too small either, or the diode gets too hot. At 12 V the Zener current is 15.81 mA:",
    "$$P_Z = V_Z I_Z = 5.1 \\times 15.81\\text{ mA} = 81\\text{ mW}$$",
    "This is far below the 500 mW the diode can stand.",
    "**How good is it?** Two numbers describe a regulator. The smaller they are, the better:",
    "$$\\text{Line regulation} = \\frac{\\Delta V_{out}}{\\Delta V_{in}} \\times 100\\%$$",
    "$$\\text{Load regulation} = \\frac{V_{light} - V_{heavy}}{V_{heavy}} \\times 100\\%$$",
  ],
};
