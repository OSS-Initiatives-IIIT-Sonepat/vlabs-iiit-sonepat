import { type TheorySection } from "@/labs/lab-content.types";
import { ceAmplifierTheoryDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/07-ce-amplifier";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  paragraphs: [
    "A microphone or a sensor gives only a few millivolts. The **common-emitter amplifier** makes such a signal many times larger with a single transistor. The signal enters at the base, the output is taken at the collector, and the emitter is common to both.",
    "**How it amplifies.** A small change of the base voltage causes a large change of the collector current. This current flows through $R_C$ and becomes a large change of voltage. When the base goes up, the current goes up, more voltage is lost on $R_C$, and the collector goes *down*. So the output is upside down: it is shifted by 180°.",
    "**First the DC.** The transistor must already carry a steady current before any signal arrives, so that it can follow the signal both up and down. $R_1$ and $R_2$ divide the supply and set the base voltage. The rest follows step by step:",
    "$$V_B = V_{CC}\\,\\frac{R_2}{R_1 + R_2} = 12 \\times \\frac{10}{110} = 1.09\\text{ V}$$",
    "$$V_E = V_B - 0.7 = 0.39\\text{ V}$$",
    "$$I_C \\approx I_E = \\frac{V_E}{R_E} = \\frac{0.39}{1000} = 0.39\\text{ mA}$$",
    "$$V_{CE} = V_{CC} - I_C(R_C + R_E) = 9.78\\text{ V}$$",
    "**Then the signal.** How strongly the collector current follows the base voltage is the transconductance $g_m$, with $V_T = 26$ mV:",
    "$$g_m = \\frac{I_C}{V_T} = \\frac{0.39}{26} = 15\\text{ mS}$$",
    "For the signal, $R_C$ and $R_L$ are in parallel, because the supply rail does not move:",
    "$$\\boxed{A_v = -g_m\\,(R_C \\parallel R_L)}$$",
    "$$A_v = -0.015 \\times (4700 \\parallel 10\\,000) \\approx -48$$",
    "The minus sign stands for the 180° shift.",
    "**What the capacitors do.** $C_1$ and $C_2$ pass the signal but keep the DC of the transistor away from the source and the load. $C_E$ joins the emitter to ground for the signal. Without it, $R_E$ would work against the signal, and the gain would fall to about $-(R_C \\parallel R_L)/R_E \\approx -3$.",
    "**Frequency response.** In the middle of the range the gain is flat. At low frequencies the capacitors have a high reactance and the gain falls. At high frequencies the small capacitances inside a real transistor do the same. The two points where the gain is 3 dB lower mark the bandwidth.",
  ],
  circuitDiagram: ceAmplifierTheoryDiagram,
};
