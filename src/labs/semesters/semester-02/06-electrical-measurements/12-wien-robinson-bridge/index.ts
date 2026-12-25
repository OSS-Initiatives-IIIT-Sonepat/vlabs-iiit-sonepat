import { bridgeLab, C, R } from "../_bridge";

/* f = 1 / (2πRC): 15.92 kΩ and 10 nF 1000 Hz, 7.958 kΩ 2000 Hz */
const arms = (kiloohms: number) => ({
  ab: [R("R1", kiloohms * 1000), C("C1", 0.01)],
  bc: [
    [R("R2", kiloohms * 1000), C("C2", 0.01)] as [
      ReturnType<typeof R>,
      ReturnType<typeof C>,
    ],
  ],
});

export const wienRobinsonBridgeLab = bridgeLab({
  id: "wien-robinson-bridge",
  title: "Wien-Robinson Frequency Bridge",
  description:
    "Measure a frequency with resistors and capacitors alone. The bridge nulls only at f = 1/(2πRC): 15.92 kΩ and 10 nF mean 1 kHz.",
  tags: [
    "wien bridge",
    "robinson bridge",
    "frequency measurement",
    "ac bridge",
    "null method",
  ],
  aim: "To measure the frequency of an oscillator with the Wien-Robinson bridge, and to show that the bridge balances at one frequency only.",
  theory: [
    "Most AC bridges are designed so that the frequency drops out of the balance conditions. In the Wien-Robinson bridge it is the unknown. One arm has $R_1$ and $C_1$ in series and the next one $R_2$ and $C_2$ in parallel. The other two arms are the resistors $R_3$ and $R_4$.",
    "The real part of the balance condition gives $\\frac{R_3}{R_4} = \\frac{R_1}{R_2} + \\frac{C_2}{C_1}$ and the imaginary part gives $\\omega^2R_1R_2C_1C_2 = 1$.",
    "With $R_1 = R_2 = R$ and $C_1 = C_2 = C$ the first condition becomes $R_3 = 2R_4$, which is built in once and for all, and the second one $$\\boxed{f = \\frac{1}{2\\pi RC}}$$ The two resistors R are turned together on one shaft, whose dial is marked in hertz. C is switched to change the range.",
    "At any other frequency the series-parallel branch passes less than one third of the source voltage, and with a phase shift, so the detector never reads zero. The same network sets the frequency of the Wien-bridge oscillator. Harmonics of the source are not balanced, so a source with distortion does not give a perfect null.",
  ],
  apparatus: [
    ["Audio oscillator", "The unknown frequency, 5 V peak. Quantity: 1"],
    ["Detector", "AC millivoltmeter. Quantity: 1"],
    ["Ganged decade resistors", "Two equal boxes to 100 kΩ"],
    ["Capacitors", "10 nF, matched. Quantity: 2"],
    ["Resistors", "2 kΩ and 1 kΩ, ±1%"],
    ["Breadboard and wires", "830 tie points. Quantity: 1"],
  ],
  caption: "Balance: R3 = 2·R4 and f = 1 / (2πRC)",
  steps: [
    {
      label: "Build the bridge.",
      body: "On the upper half, put R1 = 10 kΩ and C1 = 10 nF in series, followed by R2 = 10 kΩ and C2 = 10 nF in parallel to ground. On the lower half, put R3 = 2 kΩ followed by R4 = 1 kΩ to ground.",
      arms: {
        ...arms(10),
        ad: [R("R3", 2000)],
        dc: [R("R4", 1000)],
      },
      highlight: "R1",
      title: "Series Arm and Parallel Arm",
      caption: "R3 = 2·R4 is fixed",
    },
    {
      label: "Connect the oscillator and the detector.",
      body: "Connect the oscillator, whose frequency is to be measured, and the detector. It shows 360 mV. For R = 10 kΩ the bridge would balance at 1592 Hz.",
      connect: true,
      set: { fg: { frequency: 1000, amplitude: 5 } },
      highlight: "det",
      title: "R = 10 kΩ",
      caption: "Detector 360 mV",
      expect: { det: [0.36, 0.006] },
    },
    {
      label: "Raise both resistors together.",
      body: "Set R1 and R2 to 15 kΩ. The detector falls to 47 mV.",
      arms: arms(15),
      highlight: "R2",
      title: "R = 15 kΩ",
      caption: "Detector 47 mV",
      expect: { det: [0.0465, 0.003] },
    },
    {
      label: "Go past the null.",
      body: "Set 18 kΩ. The detector rises to 97 mV, so the null lies between 15 kΩ and 18 kΩ.",
      arms: arms(18),
      highlight: "R2",
      title: "R = 18 kΩ",
      caption: "Detector 97 mV",
      expect: { det: [0.0965, 0.003] },
    },
    {
      label: "Find the null.",
      body: "At 15.92 kΩ the detector reads zero. The frequency is $f = 1/(2\\pi \\times 15920 \\times 10\\,\\text{nF}) = 1000$ Hz.",
      arms: arms(15.92),
      highlight: "R1",
      title: "Balance: R = 15.92 kΩ",
      caption: "f = 1 / (2πRC) = 1000 Hz",
      expect: { det: [0, 0.004] },
    },
    {
      label: "Change the frequency.",
      body: "Set the oscillator to 2 kHz. The detector jumps to 527 mV: the bridge is selective.",
      set: { fg: { frequency: 2000 } },
      highlight: "fg",
      title: "Another Frequency: No Balance",
      caption: "Detector 527 mV",
      expect: { det: [0.527, 0.01] },
    },
    {
      label: "Balance it again.",
      body: "Lower both resistors to 7.958 kΩ. The null is back, and $f = 1/(2\\pi \\times 7958 \\times 10\\,\\text{nF}) = 2000$ Hz. Half the resistance means twice the frequency.",
      arms: arms(7.958),
      highlight: "R1",
      title: "Balance: R = 7.958 kΩ",
      caption: "f = 2000 Hz",
      expect: { det: [0, 0.004] },
    },
  ],
  observations: {
    paragraphs: ["C1 = C2 = 10 nF, R3 = 2 kΩ, R4 = 1 kΩ, R1 = R2 = R."],
    table: {
      headers: ["R", "Oscillator", "Detector (mV)", "f = 1/(2πRC)"],
      rows: [
        ["10 kΩ", "1 kHz", "360", "–"],
        ["15 kΩ", "1 kHz", "47", "–"],
        ["15.92 kΩ", "1 kHz", "0", "1000 Hz"],
        ["18 kΩ", "1 kHz", "97", "–"],
        ["15.92 kΩ", "2 kHz", "527", "–"],
        ["7.958 kΩ", "2 kHz", "0", "2000 Hz"],
      ],
    },
  },
  conclusion: [
    "The bridge balanced at 15.92 kΩ for one frequency and at 7.958 kΩ for the other, which gives 1000 Hz and 2000 Hz.",
    "The balance is sharp and holds at a single frequency. The accuracy is that of the resistors and capacitors.",
  ],
});
