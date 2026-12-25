import { type TheorySection } from "@/labs/lab-content.types";
import { type SchematicSpec } from "@/labs/TheoryScene";
import { step06 as circuitDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/03-zener-diode";

const FWD_BAT_X = -2.8;
const TOP_Y_F = 1.0;
const GND_Y_F = -1.0;
const FWD_AMP_X = -1.7;
const FWD_R1_X = -0.55;
const FWD_NODE = 0.3;
const FWD_ZD_X = 1.0;
const FWD_RIGHT_X = 1.6;
const FWD_VM_Y = 0.0;
const VM_CX_F = FWD_NODE;

const OFF = 4.8;
const REV_BAT_X = FWD_BAT_X + OFF;
const REV_AMP_X = FWD_AMP_X + OFF;
const REV_R1_X = FWD_R1_X + OFF;
const REV_NODE = FWD_NODE + OFF;
const REV_ZD_X = FWD_ZD_X + OFF;
const REV_RIGHT_X = FWD_RIGHT_X + OFF;
const VM_CX_R = REV_NODE;

const THEORY_SCHEMATIC: SchematicSpec = {
  elements: [
    {
      type: "label",
      x: FWD_BAT_X + 1.8,
      y: TOP_Y_F + 0.55,
      text: "FORWARD BIAS",
      size: 0.11,
      color: "#555",
    },

    { type: "battery", cx: FWD_BAT_X, cy: 0, label: "Vₛ" },
    { type: "wire", x1: FWD_BAT_X, y1: 0.9, x2: FWD_BAT_X, y2: TOP_Y_F },
    { type: "wire", x1: FWD_BAT_X, y1: -0.9, x2: FWD_BAT_X, y2: GND_Y_F },

    {
      type: "wire",
      x1: FWD_BAT_X,
      y1: TOP_Y_F,
      x2: FWD_AMP_X - 0.45,
      y2: TOP_Y_F,
      color: "red",
    },
    {
      type: "meter",
      cx: FWD_AMP_X,
      cy: TOP_Y_F,
      symbol: "A",
      orient: "h",
      label: "Iᴢ",
    },
    {
      type: "current",
      x1: FWD_BAT_X + 0.1,
      y1: TOP_Y_F,
      x2: FWD_AMP_X - 0.5,
      y2: TOP_Y_F,
    },
    {
      type: "wire",
      x1: FWD_AMP_X + 0.45,
      y1: TOP_Y_F,
      x2: FWD_R1_X - 0.5,
      y2: TOP_Y_F,
      color: "red",
    },
    { type: "resistor", cx: FWD_R1_X, cy: TOP_Y_F, label: "R₁  470Ω" },
    {
      type: "wire",
      x1: FWD_R1_X + 0.5,
      y1: TOP_Y_F,
      x2: FWD_NODE,
      y2: TOP_Y_F,
      color: "red",
    },
    { type: "node", x: FWD_NODE, y: TOP_Y_F },
    {
      type: "wire",
      x1: FWD_NODE,
      y1: TOP_Y_F,
      x2: FWD_ZD_X - 0.38,
      y2: TOP_Y_F,
    },
    { type: "zener", cx: FWD_ZD_X, cy: TOP_Y_F },
    {
      type: "wire",
      x1: FWD_ZD_X + 0.38,
      y1: TOP_Y_F,
      x2: FWD_RIGHT_X,
      y2: TOP_Y_F,
    },
    {
      type: "wire",
      x1: FWD_RIGHT_X,
      y1: TOP_Y_F,
      x2: FWD_RIGHT_X,
      y2: GND_Y_F,
    },
    { type: "wire", x1: FWD_BAT_X, y1: GND_Y_F, x2: FWD_RIGHT_X, y2: GND_Y_F },
    { type: "gnd", cx: FWD_RIGHT_X, cy: GND_Y_F },

    {
      type: "wire",
      x1: VM_CX_F,
      y1: TOP_Y_F,
      x2: VM_CX_F,
      y2: FWD_VM_Y + 0.45,
    },
    {
      type: "meter",
      cx: VM_CX_F,
      cy: FWD_VM_Y,
      symbol: "V",
      orient: "v",
      label: "Vᴢ",
    },
    {
      type: "wire",
      x1: VM_CX_F,
      y1: FWD_VM_Y - 0.45,
      x2: VM_CX_F,
      y2: GND_Y_F,
    },
    { type: "node", x: VM_CX_F, y: GND_Y_F },

    {
      type: "label",
      x: REV_BAT_X + 1.8,
      y: TOP_Y_F + 0.55,
      text: "REVERSE BIAS",
      size: 0.11,
      color: "#555",
    },

    { type: "battery", cx: REV_BAT_X, cy: 0, label: "Vₛ" },
    { type: "wire", x1: REV_BAT_X, y1: 0.9, x2: REV_BAT_X, y2: TOP_Y_F },
    { type: "wire", x1: REV_BAT_X, y1: -0.9, x2: REV_BAT_X, y2: GND_Y_F },

    {
      type: "wire",
      x1: REV_BAT_X,
      y1: TOP_Y_F,
      x2: REV_AMP_X - 0.45,
      y2: TOP_Y_F,
      color: "red",
    },
    {
      type: "meter",
      cx: REV_AMP_X,
      cy: TOP_Y_F,
      symbol: "A",
      orient: "h",
      label: "Iᴢ",
    },
    {
      type: "current",
      x1: REV_BAT_X + 0.1,
      y1: TOP_Y_F,
      x2: REV_AMP_X - 0.5,
      y2: TOP_Y_F,
    },
    {
      type: "wire",
      x1: REV_AMP_X + 0.45,
      y1: TOP_Y_F,
      x2: REV_R1_X - 0.5,
      y2: TOP_Y_F,
      color: "red",
    },
    { type: "resistor", cx: REV_R1_X, cy: TOP_Y_F, label: "R₁  470Ω" },
    {
      type: "wire",
      x1: REV_R1_X + 0.5,
      y1: TOP_Y_F,
      x2: REV_NODE,
      y2: TOP_Y_F,
      color: "red",
    },
    { type: "node", x: REV_NODE, y: TOP_Y_F },

    {
      type: "wire",
      x1: REV_NODE,
      y1: TOP_Y_F,
      x2: REV_ZD_X - 0.38,
      y2: TOP_Y_F,
    },
    { type: "zener", cx: REV_ZD_X, cy: TOP_Y_F },
    {
      type: "label",
      x: REV_ZD_X,
      y: TOP_Y_F - 0.36,
      text: "(reversed)",
      size: 0.085,
      color: "#888",
    },
    {
      type: "wire",
      x1: REV_ZD_X + 0.38,
      y1: TOP_Y_F,
      x2: REV_RIGHT_X,
      y2: TOP_Y_F,
    },

    {
      type: "wire",
      x1: REV_RIGHT_X,
      y1: TOP_Y_F,
      x2: REV_RIGHT_X,
      y2: GND_Y_F,
    },
    { type: "wire", x1: REV_BAT_X, y1: GND_Y_F, x2: REV_RIGHT_X, y2: GND_Y_F },
    { type: "gnd", cx: REV_RIGHT_X, cy: GND_Y_F },

    {
      type: "wire",
      x1: VM_CX_R,
      y1: TOP_Y_F,
      x2: VM_CX_R,
      y2: FWD_VM_Y + 0.45,
    },
    {
      type: "meter",
      cx: VM_CX_R,
      cy: FWD_VM_Y,
      symbol: "V",
      orient: "v",
      label: "Vᴢ",
    },
    {
      type: "wire",
      x1: VM_CX_R,
      y1: FWD_VM_Y - 0.45,
      x2: VM_CX_R,
      y2: GND_Y_F,
    },
    { type: "node", x: VM_CX_R, y: GND_Y_F },
  ],
};

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  schematic: THEORY_SCHEMATIC,
  circuitDiagram,
  paragraphs: [
    "A Zener diode is a PN junction with heavy doping, made to work in **reverse breakdown**, where an ordinary diode would be destroyed. In breakdown its voltage hardly changes, and this makes it a simple voltage reference.",
    "**Two kinds of breakdown.** Below about 5 V, electrons tunnel straight through the very thin junction (*Zener breakdown*). Above about 7 V, fast electrons knock others loose, and the number grows like an avalanche (*avalanche breakdown*). In the 1N4733A with its 5.1 V, both happen at once.",
    "**Forward bias.** It behaves like any silicon diode. The current rises exponentially above about 0.65 V:",
    "$$I = I_s\\left(e^{V/(nV_T)} - 1\\right)$$",
    "**Reverse bias.** Up to the knee only a leakage current below 1 µA flows. At $-V_Z$ the curve drops almost vertically: the current rises steeply while the voltage stays nearly constant.",
    "**How steep is it?** The slope is called the Zener impedance. An ideal diode would have zero; the 1N4733A has about 7 Ω at 49 mA:",
    "$$\\boxed{Z_Z = \\frac{\\Delta V_Z}{\\Delta I_Z}}$$",
    "**The series resistor.** Nothing in the diode limits the current, so $R_S$ must do it. It takes whatever voltage the diode leaves over:",
    "$$\\boxed{I_Z = \\frac{V_s - V_Z}{R_S}}$$",
    "For $V_s = 9$ V and $R_S = 470\\ \\Omega$:",
    "$$I_Z = \\frac{9 - 5.1}{470} = 8.3\\text{ mA}$$",
    "$$P_Z = 5.1 \\times 8.3 = 42\\text{ mW}$$",
    "The diode can stand 1 W, so it stays cool.",
  ],
};
