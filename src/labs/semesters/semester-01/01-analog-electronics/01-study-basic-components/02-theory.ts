import { type TheorySection } from "@/labs/lab-content.types";
import { basicComponentsTheoryDiagram as circuitDiagram } from "@/labs/schematics/semester-01/01-analog-electronics/01-study-basic-components";

export const theory: TheorySection = {
  id: "theory",
  type: "text",
  title: "Theory",
  circuitDiagram,
  paragraphs: [
    "Every experiment in this lab uses the same few instruments and parts. This one introduces them, so take your time: once you can set a supply, read a meter and hold a trace still on the oscilloscope, the later experiments become much easier.",
    "**Regulated power supply.** It turns the mains into a steady DC voltage that does not change when your circuit draws more current. A bench supply has a voltage knob (0 to 30 V), a current-limit knob, a red + terminal and a black − terminal. Set the voltage *before* you connect the circuit. The current limit protects your parts if something is wired wrongly.",
    "**Breadboard.** You build circuits on it without soldering. The five holes a–e of a column are joined by a metal strip underneath, and so are f–j. The gap in the middle separates the two halves, so that an IC can sit across it. The long rails along the edges carry the supply (+) and ground (−).",
    "**Multimeter.** It measures voltage, current and resistance, and each needs a different connection. For a voltage, put the meter *across* the part (in parallel). For a current, open the circuit and let the current flow *through* the meter (in series). For a resistance, switch the power off first and take one end of the part out of the circuit.",
    "**Function generator.** It produces sine, square and triangular waves whose frequency and amplitude you choose. Its output has an internal resistance of 50 Ω, so the voltage drops a little when a circuit is connected.",
    "**Oscilloscope (CRO).** It draws voltage against time. Count the divisions on the screen and multiply by the scale:",
    "$$V_{pp} = \\text{divisions} \\times \\text{VOLTS/DIV}$$",
    "$$T = \\text{divisions} \\times \\text{TIME/DIV}, \\quad f = \\frac{1}{T}$$",
    "**Passive parts** cannot amplify. A resistor opposes current, a capacitor stores charge, and an inductor stores energy in its magnetic field:",
    "$$V = IR, \\quad Q = CV$$",
    "$$X_C = \\frac{1}{2\\pi f C}, \\quad X_L = 2\\pi f L$$",
    "Read a resistor by its colour bands: 330 Ω is orange, orange, brown, and 1 kΩ is brown, black, red.",
    "**Active parts** control a current. A diode conducts in one direction only, and its band marks the cathode. An LED is a diode that gives light; it always needs a series resistor. A transistor has three legs (base, collector, emitter) and works as a switch or an amplifier.",
    "**The filter in this experiment.** R = 1 kΩ and C = 0.1 µF pass low frequencies and weaken high ones. The change happens around the cut-off frequency:",
    "$$\\boxed{f_c = \\frac{1}{2\\pi RC}}$$",
    "$$f_c = \\frac{1}{2\\pi \\times 1000 \\times 0.1 \\times 10^{-6}} = 1.59\\text{ kHz}$$",
    "At 1 kHz, a little below the cut-off, about 85% of the input reaches the output.",
  ],
};
