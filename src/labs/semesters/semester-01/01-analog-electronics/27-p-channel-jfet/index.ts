import { benchLab } from "@/labs/experiments/bench-lab";
import {
  ammeter,
  supply,
  transistor,
  voltmeter,
  wire,
} from "@/labs/experiments/bench-parts";
import { gnd, line, mark, sym } from "@/labs/schematics/draw";

/*
 * IDSS = 2.5 mA, VP = 3 V, λ = 0.01 /V
 *   |VDS| = 10 V: ID = IDSS (1 − |VGS|/3)² · 1.1;  ohmic: IDSS (6 − |VDS|) |VDS| / 9
 */
export const pChannelJfetLab = benchLab({
  id: "p-channel-jfet",
  title: "P-Channel JFET Characteristics",
  description:
    "Measure the output and transfer characteristics of a 2N5460: IDSS = 2.5 mA, pinch-off at 3 V, and the transconductance from the slope.",
  tags: [
    "jfet",
    "p-channel",
    "output characteristics",
    "transfer characteristics",
    "pinch-off",
  ],
  aim: "To measure the output (drain) and transfer characteristics of a P-channel junction field-effect transistor, and to find its $I_{DSS}$, pinch-off voltage $V_P$ and transconductance $g_m$.",
  theory: [
    "A JFET is a bar of P-type silicon, the channel, between two contacts called drain and source. The gate is an N-type region along the channel. The gate junction is kept reverse biased, so almost no gate current flows; its depletion layer grows into the channel and makes it narrower. The gate VOLTAGE controls the drain current.",
    "All polarities are the reverse of the N-channel type: the drain is negative with respect to the source, the gate is positive, and the current flows from source to drain. With $V_{GS} = 0$ the channel is widest. The current first rises with $V_{DS}$ as in a resistor (ohmic region), and levels off when $|V_{DS}|$ reaches the pinch-off voltage $V_P$. This current is called $I_{DSS}$.",
    "In the saturation region the current follows Shockley's equation $$\\boxed{|I_D| = I_{DSS}\\left(1 - \\frac{|V_{GS}|}{V_P}\\right)^2}$$ and it is zero for $|V_{GS}| \\ge V_P$. The current still rises slightly with $V_{DS}$, by about 1% per volt here, because the channel gets a little shorter.",
    "The transconductance $g_m = \\Delta I_D/\\Delta V_{GS}$ tells how strongly the gate controls the current. It is largest at $V_{GS} = 0$, where $g_{m0} = 2I_{DSS}/V_P$.",
  ],
  apparatus: [
    ["P-channel JFET", "2N5460, TO-92. Quantity: 1"],
    ["DC power supplies", "0–30 V. Quantity: 2"],
    ["Digital ammeter", "0–20 mA DC. Quantity: 1"],
    ["Digital voltmeters", "0–20 V DC. Quantity: 2"],
    ["Breadboard", "830 tie points. Quantity: 1"],
    ["Connecting wires", "Single-strand jumper wires. As required"],
  ],
  drawing: {
    width: 480,
    height: 290,
    caption: "Drain negative, gate positive, both measured from the source",
    elements: [
      mark("p-jfet", "q1", 240, 160, "2N5460"),
      line(250, 130, 250, 70, 286, 70),
      mark("ammeter", "am", 310, 70, "ID", -90),
      line(334, 70, 420, 70, 420, 130),
      sym("vsource", "vdd", 420, 160, 180, "", ""),
      line(420, 190, 420, 235),
      mark("voltmeter", "vds", 330, 165, "VDS"),
      line(330, 141, 330, 110, 250, 110),
      line(330, 189, 330, 235),
      line(250, 190, 250, 235),
      line(216, 160, 100, 160),
      sym("vsource", "vgg", 100, 190, 0, "", ""),
      line(100, 220, 100, 235, 420, 235),
      mark("voltmeter", "vgs", 160, 195, "VGS"),
      line(160, 171, 160, 160),
      line(160, 219, 160, 235),
      gnd(210, 235),
    ],
  },
  steps: [
    {
      label: "Place the transistor.",
      body: "Insert the 2N5460 in row c with the drain in column 14, the source in column 15 and the gate in column 16. Take the source (column 15) to the ground rail.",
      add: [
        transistor("q1", "p-jfet", "c15"),
        wire("w_s", "a15", "-15", "black"),
      ],
      highlight: "q1",
      title: "2N5460: Drain, Source, Gate",
      caption: "The source is the common point",
    },
    {
      label: "Connect the supplies and the meters.",
      body: "Connect supply VDD through the ammeter to the drain with its − terminal, and supply VGG to the gate with its + terminal. The other terminals go to ground. Connect the voltmeters from drain to source and from gate to source. Keep both supplies at 0 V.",
      add: [
        supply("vdd", "VDD", "-6", "a8"),
        ammeter("am", "ID", "a14", "b8"),
        supply("vgg", "VGG", "a16", "-20"),
        voltmeter("vds", "VDS", "b14", "-12"),
        voltmeter("vgs", "VGS", "b16", "-23"),
      ],
      highlight: "am",
      title: "Two Supplies, Three Meters",
      caption: "VGG reverse-biases the gate junction",
    },
    {
      label: "Ohmic region.",
      body: "Leave VGG at 0 V and set VDD to 1 V. The drain current is 1.40 mA. Between 0 and 1 V the current grows almost in step with the voltage: the channel is a resistor of about 600 Ω.",
      set: { vdd: { voltage: 1 } },
      highlight: "am",
      title: "Ohmic Region: VDS = −1 V",
      caption: "VGS = 0, ID = 1.40 mA",
      expect: { am: [1.403e-3, 0.02e-3], vds: [-1, 0.01] },
    },
    {
      label: "Pinch-off.",
      body: "Raise VDD to 3 V. The current reaches 2.58 mA, close to its final value. This voltage is the pinch-off voltage $V_P$ for $V_{GS} = 0$.",
      set: { vdd: { voltage: 3 } },
      highlight: "vds",
      title: "Knee of the Curve: VDS = −3 V",
      caption: "The channel is pinched off at the drain end",
      expect: { am: [2.575e-3, 0.02e-3] },
    },
    {
      label: "Saturation region.",
      body: "Raise VDD to 10 V. The current rises only to 2.75 mA, although the voltage is more than three times higher. Going back to the knee gives $I_{DSS}$ = 2.5 mA without the slight slope.",
      set: { vdd: { voltage: 10 } },
      highlight: "am",
      title: "Saturation: VDS = −10 V",
      caption: "ID = 2.75 mA at VGS = 0",
      expect: { am: [2.75e-3, 0.02e-3], vds: [-10, 0.02] },
    },
    {
      label: "Transfer characteristic: VGS = +1 V.",
      body: "Keep VDD at 10 V and set VGG to 1 V. The current falls to 1.22 mA, which is $(1 - 1/3)^2 = 0.444$ of its value at $V_{GS} = 0$. The mean transconductance in this range is 1.53 mA/V.",
      set: { vgg: { voltage: 1 } },
      highlight: "vgs",
      title: "VGS = +1 V",
      caption: "ID = 1.22 mA",
      expect: { am: [1.222e-3, 0.02e-3], vgs: [1, 0.01] },
    },
    {
      label: "Transfer characteristic: VGS = +2 V.",
      body: "Set VGG to 2 V. The current is 0.31 mA, one ninth of the first value. The steps become smaller: the curve is a parabola.",
      set: { vgg: { voltage: 2 } },
      highlight: "vgs",
      title: "VGS = +2 V",
      caption: "ID = 0.31 mA",
      expect: { am: [0.3056e-3, 0.01e-3] },
    },
    {
      label: "Cut-off.",
      body: "Set VGG to 3 V. The depletion layer closes the whole channel and the current is zero. Hence $V_{GS(off)}$ = +3 V.",
      set: { vgg: { voltage: 3 } },
      highlight: "vgg",
      title: "Cut-Off: VGS = +3 V",
      caption: "ID = 0",
      expect: { am: [0, 0.002e-3] },
    },
  ],
  observations: {
    paragraphs: [
      "Repeat the sweep of VDD for each gate voltage and plot $I_D$ against $V_{DS}$ (output characteristics) and against $V_{GS}$ at $V_{DS}$ = −10 V (transfer characteristic).",
    ],
    table: {
      headers: [
        "VGS (V)",
        "VDS (V)",
        "Region",
        "ID expected (mA)",
        "ID measured (mA)",
      ],
      rows: [
        ["0", "−1", "Ohmic", "1.40", ""],
        ["0", "−3", "Pinch-off", "2.58", ""],
        ["0", "−10", "Saturation", "2.75", ""],
        ["+1", "−10", "Saturation", "1.22", ""],
        ["+2", "−10", "Saturation", "0.31", ""],
        ["+3", "−10", "Cut-off", "0", ""],
      ],
    },
  },
  conclusion: [
    "The 2N5460 behaved as a resistor at small $V_{DS}$ and as a current source above pinch-off. From the readings, $I_{DSS}$ = 2.5 mA and $V_P$ = 3 V.",
    "The drain current followed Shockley's square law, and the gate took no measurable current. The curves are those of the N-channel type with every voltage and current reversed.",
  ],
});
