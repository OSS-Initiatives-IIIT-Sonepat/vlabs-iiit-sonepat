import { type ExperimentDefinition } from "@/labs/experiments/types";
import { transistorSwitchTheoryDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/17-transistor-switch";

type Section = ExperimentDefinition["sections"][number];

export const theory: Section = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A microcontroller pin can give a few milliamperes, but a lamp, a relay or a motor needs far more. A transistor solves this: a small base current switches a large collector current on and off.",
    "**OFF: cut-off.** With the input at 0 V the base-emitter junction gets no forward voltage. No base current flows, so no collector current flows either. Between collector and emitter the transistor is an open switch, and the LED is dark.",
    "**ON: saturation.** With 5 V at the input, the base gets a current through $R_b$:",
    "$$I_B = \\frac{V_{in} - V_{BE}}{R_b}$$",
    "If it is large enough, the transistor opens fully and only 0.1 to 0.2 V remain across it. Now the load decides the current, not the transistor:",
    "$$I_{C(sat)} = \\frac{V_{CC} - V_{LED} - V_{CE(sat)}}{R_c}$$",
    "**The condition for a good switch.** The transistor must be able to carry more than the load asks for:",
    "$$\\boxed{h_{FE}\\, I_B > I_{C(sat)}}$$",
    "**Working it out.** $V_{CC} = 5$ V, $R_c = 330\\ \\Omega$, a red LED with 1.9 V and $h_{FE} \\approx 200$:",
    "$$I_{C(sat)} = \\frac{5 - 1.9 - 0.1}{330} = 9.1\\text{ mA}$$",
    "$$I_{B(min)} = \\frac{9.1\\text{ mA}}{200} = 45\\ \\mu\\text{A}$$",
    "With $R_b = 10$ kΩ we get",
    "$$I_B = \\frac{5 - 0.7}{10\\text{ k}\\Omega} = 0.43\\text{ mA}$$",
    "This is nine times what is needed. Designers call it *overdrive*. It makes sure that even a weak transistor saturates.",
    "**When the base current is too small.** With $R_b = 1$ MΩ only 4.3 µA flow, and the collector current is $200 \\times 4.3\\ \\mu\\text{A} = 0.86$ mA. The transistor is stuck half open, in the active region, and the LED is dim.",
    '**Why "half open" is bad.** The transistor turns power into heat:',
    "$$P = V_{CE} \\times I_C$$",
    "Fully off, the current is zero. Fully on, the voltage is nearly zero. In both cases P is tiny, and the transistor stays cool. In between, both are large.",
  ],
  circuitDiagram: transistorSwitchTheoryDiagram,
};
