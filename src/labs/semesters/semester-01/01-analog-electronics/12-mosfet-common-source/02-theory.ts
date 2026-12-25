import { type TheorySection } from "@/labs/lab-content.types";
import { mosfetCommonSourceTheoryDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/12-mosfet-common-source";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "In the **common-source amplifier** a small signal at the gate of a MOSFET appears larger, and inverted, at the drain. It is the MOSFET counterpart of the common-emitter amplifier. Its great advantage is that the gate draws no current, so it does not load the source of the signal.",
    "**The current.** Nothing flows until $V_{GS}$ passes the threshold, about 2.1 V for the 2N7000. Above it, in saturation, the current follows a square law:",
    "$$I_D = K\\,(V_{GS} - V_{th})^2$$",
    "**The load line.** The drain current flows through $R_D$, and the drain gets what is left of the supply:",
    "$$V_{DS} = V_{DD} - I_D R_D$$",
    "**Choosing the operating point.** For $V_{GS} = 3$ V, $K \\approx 5$ mA/V², $V_{DD} = 10$ V and $R_D = 1$ kΩ:",
    "$$I_D \\approx 5 \\times (3 - 2.1)^2 \\approx 4\\text{ mA}$$",
    "$$V_{DS} \\approx 10 - 4 \\times 1 = 6\\text{ V}$$",
    "The drain sits near the middle of its range, so the output can swing both up and down. $V_{DS}$ is also larger than $V_{GS} - V_{th} = 0.9$ V, so the MOSFET is in saturation, as an amplifier needs.",
    "**The gain.** The slope of the square law at the operating point is the transconductance:",
    "$$g_m = 2K(V_{GS} - V_{th}) \\approx 9\\text{ mS}$$",
    "The signal current flows through $R_D$ and $R_L$ in parallel:",
    "$$\\boxed{A_v = -g_m\\,(R_D \\parallel R_L)}$$",
    "$$A_v \\approx -0.009 \\times (1000 \\parallel 10\\,000) \\approx -8$$",
    "The minus sign means a shift of 180°: when the gate goes up, the current grows, $R_D$ takes more voltage, and the drain goes down.",
    "**The other parts.** $R_G$ brings the bias to the gate; as no current flows, it loses no voltage. $C_{in}$ and $C_{out}$ let the signal pass but keep the DC voltages apart. $V_{th}$ and $K$ differ from one 2N7000 to the next, so your readings may differ a little.",
  ],
  circuitDiagram: mosfetCommonSourceTheoryDiagram,
};
