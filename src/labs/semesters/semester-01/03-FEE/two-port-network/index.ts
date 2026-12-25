import { benchLab } from "@/labs/experiments/bench-lab";
import {
  ammeter,
  resistor,
  supply,
  voltmeter,
  wire,
} from "@/labs/experiments/bench-parts";
import { gnd, line, mark, sym } from "@/labs/schematics/draw";

/*
 * T network 1k, 2.2k (shunt), 1.5k: Z11 = 3.2k, Z22 = 3.7k, Z12 = Z21 = 2.2k, ΔZ = 7 MΩ²
 */
export const twoPortNetworkLab = benchLab({
  id: "two-port-network",
  title: "Parameters of a Two-Port Network",
  description:
    "Four measurements on a T network, with each port open and shorted, give its Z, Y, ABCD and h parameters and the relations between them.",
  tags: ["two-port", "z parameters", "y parameters", "abcd", "h parameters"],
  aim: "To measure the open-circuit (Z), short-circuit (Y), transmission (ABCD) and hybrid (h) parameters of a two-port network, and to verify the relations between them.",
  theory: [
    "A two-port network has an input port with $V_1, I_1$ and an output port with $V_2, I_2$; both currents are counted as positive INTO the network. Two linear equations describe it completely, and the different sets of parameters are different ways of writing them.",
    "Open-circuit parameters: $V_1 = Z_{11}I_1 + Z_{12}I_2$ and $V_2 = Z_{21}I_1 + Z_{22}I_2$. They are found by leaving a port open: $Z_{11} = V_1/I_1$ and $Z_{21} = V_2/I_1$ with $I_2 = 0$; $Z_{22} = V_2/I_2$ and $Z_{12} = V_1/I_2$ with $I_1 = 0$.",
    "Short-circuit parameters: $I_1 = Y_{11}V_1 + Y_{12}V_2$ and $I_2 = Y_{21}V_1 + Y_{22}V_2$, found by shorting a port. The Y matrix is the inverse of the Z matrix: $Y_{11} = Z_{22}/\\Delta Z$, $Y_{12} = -Z_{12}/\\Delta Z$, with $\\Delta Z = Z_{11}Z_{22} - Z_{12}Z_{21}$.",
    "Transmission parameters: $V_1 = AV_2 - BI_2$ and $I_1 = CV_2 - DI_2$, with $A = Z_{11}/Z_{21}$, $B = \\Delta Z/Z_{21}$, $C = 1/Z_{21}$, $D = Z_{22}/Z_{21}$. Hybrid parameters: $V_1 = h_{11}I_1 + h_{12}V_2$ and $I_2 = h_{21}I_1 + h_{22}V_2$, with $h_{11} = 1/Y_{11}$, $h_{12} = Z_{12}/Z_{22}$, $h_{21} = -Z_{21}/Z_{22}$ and $h_{22} = 1/Z_{22}$.",
    "For a T network with 1 kΩ, 2.2 kΩ across and 1.5 kΩ: $Z_{11}$ = 3.2 kΩ, $Z_{22}$ = 3.7 kΩ and $Z_{12} = Z_{21}$ = 2.2 kΩ. A network of resistors is reciprocal, so $Z_{12} = Z_{21}$, $Y_{12} = Y_{21}$, $AD - BC = 1$ and $h_{12} = -h_{21}$. It would be symmetrical only with $Z_{11} = Z_{22}$.",
  ],
  apparatus: [
    ["DC power supply", "0–30 V, set to 10 V. Quantity: 1"],
    ["Resistors", "1 kΩ, 1.5 kΩ and 2.2 kΩ, 1/4 W, ±5%"],
    ["Digital ammeters", "0–20 mA DC. Quantity: 2"],
    ["Digital voltmeter", "0–20 V DC. Quantity: 1"],
    ["Breadboard", "830 tie points. Quantity: 1"],
    ["Connecting wires", "Single-strand jumper wires. As required"],
  ],
  drawing: {
    width: 480,
    height: 270,
    caption: "Port 1 on the left, port 2 on the right",
    elements: [
      sym("vsource", "e1", 60, 150, 0, "V1", "10 V"),
      line(60, 120, 60, 70, 81, 70),
      mark("ammeter", "am1", 105, 70, "I1", -90),
      line(129, 70, 160, 70),
      sym("resistor", "ra", 190, 70, 0, "Ra", "1 kΩ"),
      line(220, 70, 260, 70),
      sym("resistor", "rb", 240, 150, 90, "Rb", "2.2 kΩ"),
      line(240, 70, 240, 120),
      line(240, 180, 240, 220),
      sym("resistor", "rc", 290, 70, 0, "Rc", "1.5 kΩ"),
      line(320, 70, 345, 70, 345, 126),
      mark("voltmeter", "vm2", 345, 150, "V2"),
      line(345, 174, 345, 220),
      line(60, 180, 60, 220, 430, 220),
      gnd(200, 220),
    ],
    swaps: [
      // port 2 shorted through an ammeter
      mark("ammeter", "am2", 345, 150, "I2", 180),
      // port 2 driven
      sym("vsource", "e2", 430, 150, 0, "V2", "10 V"),
      mark("ammeter", "am2d", 380, 70, "I2", 90),
      line(320, 70, 356, 70),
      line(404, 70, 430, 70, 430, 120),
      line(430, 180, 430, 220),
      mark("voltmeter", "vm1", 145, 150, "V1"),
      line(145, 126, 145, 70),
      line(145, 174, 145, 220),
      mark("ammeter", "am1s", 145, 150, "I1", 180),
    ],
  },
  steps: [
    {
      label: "Build the T network.",
      body: "Insert Ra (1 kΩ) in row b from column 8 to column 11, Rb (2.2 kΩ) in row c from column 11 to column 14 with column 14 to ground. Join column 11 to column 17 and insert Rc (1.5 kΩ) in row b from column 17 to column 20. Port 1 is column 8 and port 2 is column 20, each against ground.",
      add: [
        resistor("ra", 1000, "b8"),
        resistor("rb", 2200, "c11"),
        wire("w_rb", "rb.p2", "-12", "black"),
        wire("w_n", "ra.p2", "rc.p1"),
        resistor("rc", 1500, "b17"),
      ],
      highlight: "rb",
      title: "The T Network",
      caption: "Ra, Rb and Rc between two ports",
    },
    {
      label: "Drive port 1 with port 2 open.",
      body: "Connect the supply through ammeter I1 to port 1 and the voltmeter to port 2. Set 10 V. I1 = 3.125 mA and V2 = 6.875 V, with I2 = 0. So $Z_{11} = 10/3.125 = 3.2$ kΩ, $Z_{21} = 6.875/3.125 = 2.2$ kΩ, $A = 10/6.875 = 1.455$ and $C = 3.125/6.875 = 0.455$ mS.",
      add: [
        supply("e1", "V1", "a5", "-3"),
        ammeter("am1", "I1", "b5", "a8"),
        voltmeter("vm2", "V2", "a20", "-20"),
      ],
      set: { e1: { voltage: 10 } },
      highlight: "vm2",
      title: "Port 2 Open",
      caption: "I1 = 3.125 mA, V2 = 6.875 V",
      expect: { am1: [3.125e-3, 0.003e-3], vm2: [6.875, 0.005] },
    },
    {
      label: "Drive port 1 with port 2 shorted.",
      body: "Take the voltmeter away and short port 2 through ammeter I2, + on the ground side so that it reads the current INTO the port. I1 = 5.286 mA and I2 = −3.143 mA. So $Y_{11} = 0.529$ mS, $Y_{21} = -0.314$ mS, $B = 10/3.143 = 3.18$ kΩ and $D = 5.286/3.143 = 1.682$.",
      drop: ["vm2"],
      add: [ammeter("am2", "I2", "-20", "a20")],
      highlight: "am2",
      title: "Port 2 Shorted",
      caption: "I1 = 5.286 mA, I2 = −3.143 mA",
      expect: { am1: [5.286e-3, 0.005e-3], am2: [-3.143e-3, 0.004e-3] },
    },
    {
      label: "Drive port 2 with port 1 open.",
      body: "Move the supply and its ammeter to port 2 and the voltmeter to port 1. With 10 V, I2 = 2.703 mA and V1 = 5.946 V. So $Z_{22} = 3.7$ kΩ, $Z_{12} = 5.946/2.703 = 2.2$ kΩ, $h_{12} = 0.595$ and $h_{22} = 0.270$ mS.",
      drop: ["e1", "am1", "am2"],
      add: [
        supply("e2", "V2", "a23", "-23"),
        ammeter("am2d", "I2", "b23", "a20"),
        voltmeter("vm1", "V1", "a8", "-6"),
      ],
      set: { e2: { voltage: 10 } },
      highlight: "vm1",
      title: "Port 1 Open",
      caption: "I2 = 2.703 mA, V1 = 5.946 V",
      expect: { am2d: [2.703e-3, 0.003e-3], vm1: [5.946, 0.005] },
    },
    {
      label: "Drive port 2 with port 1 shorted.",
      body: "Short port 1 through ammeter I1, + on the ground side. I2 = 4.571 mA and I1 = −3.143 mA. So $Y_{22} = 0.457$ mS and $Y_{12} = -0.314$ mS, equal to $Y_{21}$: the network is reciprocal.",
      drop: ["vm1"],
      add: [ammeter("am1s", "I1", "-6", "a8")],
      highlight: "am1s",
      title: "Port 1 Shorted",
      caption: "I2 = 4.571 mA, I1 = −3.143 mA",
      expect: { am2d: [4.571e-3, 0.005e-3], am1s: [-3.143e-3, 0.004e-3] },
    },
  ],
  observations: {
    paragraphs: [
      "The driven port has 10 V in every case. Check the relations: $\\Delta Z = 3.2 \\times 3.7 - 2.2^2 = 7.0$ (kΩ)², $Z_{22}/\\Delta Z = 0.529$ mS $= Y_{11}$, $AD - BC = 1.455 \\times 1.682 - 3.182 \\times 0.4545 = 1$, and $1/Y_{11} = 1.892$ kΩ $= h_{11}$.",
    ],
    table: {
      headers: ["Set", "11 or A", "12 or B", "21 or C", "22 or D"],
      rows: [
        ["Z (kΩ)", "3.200", "2.200", "2.200", "3.700"],
        ["Y (mS)", "0.529", "−0.314", "−0.314", "0.457"],
        ["ABCD", "1.455", "3.182 kΩ", "0.455 mS", "1.682"],
        ["h", "1.892 kΩ", "0.595", "−0.595", "0.270 mS"],
      ],
    },
  },
  conclusion: [
    "All four parameter sets of the T network were found from two open-circuit and two short-circuit measurements. The Y parameters calculated from the Z parameters agree with the ones measured directly, so the relations between the sets hold.",
    "$Z_{12} = Z_{21}$ and $AD - BC = 1$ show that the network is reciprocal. $Z_{11} \\ne Z_{22}$ shows that it is not symmetrical.",
  ],
});
