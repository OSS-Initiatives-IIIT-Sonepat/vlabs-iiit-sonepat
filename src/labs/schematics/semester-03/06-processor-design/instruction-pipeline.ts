import { block, frames } from "../diagram";

export const instructionPipelineFigures = frames([
  {
    title: "An arithmetic pipeline adds two normalised floats",
    elements: [
      block("x", 160, 80, 220, 40, "X = 0.9504 × 10²"),
      block("y", 480, 80, 220, 40, "Y = 0.8200 × 10²"),
      block("sum", 320, 170, 280, 48, "1.7704 → 0.1770 × 10³", true),
    ],
    notes: [
      "Add the mantissas, then shift until the leading digit is not zero.",
    ],
  },
  {
    title: "Flynn's four classes",
    height: 300,
    elements: [
      block("sisd", 160, 80, 200, 40, "SISD"),
      block("simd", 460, 80, 200, 40, "SIMD"),
      block("misd", 160, 150, 200, 40, "MISD"),
      block("mimd", 460, 150, 200, 40, "MIMD"),
    ],
    notes: ["One or many instruction streams, over one or many data streams."],
  },
  {
    title: "Two CPUs, one memory",
    elements: [
      block("c0", 140, 120, 100, 44, "CPU 0", true),
      block("ram", 320, 120, 100, 44, "RAM"),
      block("c1", 500, 120, 100, 44, "CPU 1"),
    ],
    notes: [
      "Only one CPU's address wires are shown. The other waits for the bus.",
    ],
  },
  {
    title: "A crossbar",
    elements: [
      block("c0", 140, 70, 90, 36, "CPU 0"),
      block("c1", 140, 130, 90, 36, "CPU 1"),
      block("m0", 460, 70, 90, 36, "M0"),
      block("m1", 460, 130, 90, 36, "M1"),
    ],
    notes: [
      "Each CPU can be connected to each memory. This frame is the switch, not another board.",
    ],
  },
]);
