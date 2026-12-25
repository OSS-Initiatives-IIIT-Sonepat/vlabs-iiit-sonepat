import { modelLab } from "@/labs/model/model-lab";
import { bin8, box, h2, on, wire } from "@/labs/model/mpu";
import { type Point } from "@/labs/model/types";

const DRIVES = {
  wave: { name: "Wave: one coil", bytes: [1, 2, 4, 8], angle: 1.8 },
  full: { name: "Full step: two coils", bytes: [3, 6, 12, 9], angle: 1.8 },
  half: {
    name: "Half step",
    bytes: [1, 3, 2, 6, 4, 12, 8, 9],
    angle: 0.9,
  },
} as const;
const COILS = ["A", "B", "C", "D"] as const;

/** The byte after `n` steps; a negative number runs the table backwards. */
export function stepByte(drive: keyof typeof DRIVES, n: number) {
  const { bytes } = DRIVES[drive];
  return bytes[((n % bytes.length) + bytes.length) % bytes.length];
}
/** Direction of the field in degrees; A is up, B right, C down, D left. */
export function fieldOf(byte: number) {
  const [x, y] = [0, 1, 2, 3].reduce(
    ([a, b], i) =>
      (byte >> i) & 1
        ? [a + Math.sin((i * Math.PI) / 2), b + Math.cos((i * Math.PI) / 2)]
        : [a, b],
    [0, 0],
  );
  return (Math.round((Math.atan2(x, y) * 180) / Math.PI) + 360) % 360;
}

export const stepperMotor8255Lab = modelLab({
  id: "8255-stepper-motor",
  title: "Driving a Stepper Motor with the 8255",
  description:
    "Send step patterns to a stepper motor, watch the magnetic field turn, and calculate the angle and the speed.",
  tags: ["8255", "stepper motor", "uln2003", "half step", "full step"],
  aim: "To turn a stepper motor by an exact angle in both directions, and to compare wave, full-step and half-step drive.",
  theory: [
    "An ordinary motor simply runs when it gets a voltage. A **stepper motor** turns by one small, exact angle for each pattern that it receives. Printers and machine tools use it because the program always knows where the shaft is, without any sensor.",
    "**How it moves.** The motor has four coils, A, B, C and D. A coil with current pulls the nearest teeth of the rotor towards it. If the coils are switched on one after another, the magnetic field turns, and the rotor follows.",
    "**The driver.** A port pin gives only a few milliamperes, but a coil needs some hundreds. Between them there is a ULN2003 with Darlington transistors and protection diodes. PA0 controls coil A, and PA3 controls coil D.",
    "**Three ways to drive it:**",
    "$$\\begin{array}{l|l} \\text{wave} & 01, 02, 04, 08 \\\\ \\text{full step} & 03, 06, 0C, 09 \\\\ \\text{half step} & 01, 03, 02, 06, \\\\ & 04, 0C, 08, 09 \\end{array}$$",
    "In full-step drive two coils work together, so the torque is higher. Half-step drive mixes the two and gives steps of half the size. To run backwards, send the same table in the opposite order.",
    "**Angle.** This motor makes 200 full steps per turn:",
    "$$\\frac{360^\\circ}{200} = 1.8^\\circ$$",
    "**Speed.** If the program waits $t$ seconds after each step, and a turn has $S$ steps:",
    "$$\\boxed{n = \\frac{60}{S \\cdot t}\\ \\text{rpm}}$$",
    "For $S = 200$ and $t = 10$ ms this gives $60 / 2 = 30$ rpm.",
    "**Not too fast.** The rotor needs time to follow. If the delay is too short, it loses steps or only hums.",
  ],
  tools: [
    ["8255", "Port A output, control word 80H"],
    ["ULN2003", "Driver with diodes"],
    ["Stepper motor", "Unipolar, 200 full steps per turn"],
  ],
  controls: [
    {
      kind: "choice",
      id: "drive",
      label: "Drive",
      options: Object.entries(DRIVES).map(([k, d]) => [k, d.name] as const),
      value: "wave",
    },
    {
      kind: "range",
      id: "steps",
      label: "Steps made (negative = backwards)",
      min: -16,
      max: 16,
      step: 1,
      value: 0,
    },
    {
      kind: "range",
      id: "delay",
      label: "Delay after each step",
      min: 5,
      max: 50,
      step: 5,
      unit: "ms",
      value: 10,
    },
  ],
  compute: (v) => {
    const drive = String(v.drive) as keyof typeof DRIVES;
    const d = DRIVES[drive];
    const n = Number(v.steps);
    const byte = stepByte(drive, n);
    const field = fieldOf(byte);
    const [cx, cy] = [530, 160];
    const rad = (field * Math.PI) / 180;
    const at = (r: number): Point => [
      cx + r * Math.sin(rad),
      cy - r * Math.cos(rad),
    ];
    const pole = (id: string, r: number, tone: "active" | "wrong") => ({
      id,
      x: at(r)[0],
      y: at(r)[1],
      w: 30,
      h: 30,
      shape: "circle" as const,
      label: id,
      tone,
    });
    const coil = (i: number) => !!((byte >> i) & 1);
    const place: Point[] = [
      [cx, 40],
      [cx + 120, cy],
      [cx, 280],
      [cx - 120, cy],
    ];
    const now = ((n % d.bytes.length) + d.bytes.length) % d.bytes.length;
    const names = (b: number) =>
      COILS.filter((_, i) => (b >> i) & 1).join(" and ");
    return {
      views: [
        {
          kind: "diagram",
          title: `Port A = ${h2(byte)}: current in ${names(byte)}. The magnet shows the direction of the field`,
          width: 700,
          height: 320,
          nodes: [
            box("pa", 65, 160, 90, 220, `8255\nPort A\n\n${h2(byte)}`),
            box("uln", 255, 160, 100, 220, "ULN2003\ndriver"),
            ...COILS.map((c, i) =>
              box(
                `coil${c}`,
                place[i][0],
                place[i][1],
                76,
                40,
                `coil ${c}\n${coil(i) ? "ON" : "off"}`,
                on(coil(i)),
              ),
            ),
            pole("N", 45, "wrong"),
            pole("S", -45, "active"),
          ],
          edges: [
            ...COILS.flatMap((c, i) => [
              wire(
                "pa",
                "uln",
                [
                  [110, 85 + i * 50],
                  [205, 85 + i * 50],
                ],
                { label: `PA${i} = ${coil(i) ? 1 : 0}`, tone: on(coil(i)) },
              ),
              wire(
                "uln",
                "uln",
                [
                  [305, 85 + i * 50],
                  [355, 85 + i * 50],
                ],
                { label: `to ${c}`, tone: on(coil(i)) },
              ),
            ]),
            wire("S", "N", [at(-30), at(30)], { head: "none", bus: true }),
          ],
        },
        {
          kind: "table",
          title: "The step table (blue = now)",
          headers: ["Entry", "Port A", "PA3–PA0", "Coils with current"],
          rows: d.bytes.map((b, i) => [
            i + 1,
            h2(b),
            bin8(b).slice(4),
            names(b),
          ]),
          marked: [now],
        },
      ],
      readings: [
        { id: "byte", label: "Byte to port A", value: h2(byte) },
        {
          id: "angle",
          label: "Shaft has turned",
          value: n * d.angle,
          unit: "°",
          digits: 1,
        },
        { id: "step", label: "One step", value: d.angle, unit: "°" },
        {
          id: "speed",
          label: "Speed with this delay",
          value: 60 / ((360 / d.angle) * (Number(v.delay) / 1000)),
          unit: "rpm",
        },
      ],
    };
  },
  steps: [
    {
      label: "The first pattern",
      body: "Port A holds 01H. PA0 is 1, the driver switches coil A on, and the field points to A.",
      expect: { byte: "01H", angle: 0 },
    },
    {
      label: "One step",
      body: "Move the slider to 1. The byte is 02H: coil A is off and coil B is on. The field has turned by a quarter, from A to B.\nThe rotor has 50 teeth, so the shaft moves only one fiftieth of this:\n$$\\frac{90^\\circ}{50} = 1.8^\\circ$$",
      set: { steps: 1 },
      expect: { byte: "02H", angle: 1.8 },
    },
    {
      label: "Once through the table",
      body: "Move to 4. The table has four entries, so the byte is 01H again. The field has made a whole turn, and the shaft has moved $4 \\times 1.8^\\circ = 7.2^\\circ$.",
      set: { steps: 4 },
      expect: { byte: "01H", angle: 7.2 },
    },
    {
      label: "Backwards",
      body: "Move to −1. The program reads the table in the opposite order, and the field turns from A to D. The byte is 08H.",
      set: { steps: -1 },
      expect: { byte: "08H", angle: -1.8 },
    },
    {
      label: "Two coils at once",
      body: "Choose *Full step* and go to 1. The byte is 06H: B and C pull together, and the field points between them. The step is still 1.8°, but the torque is about 1.4 times as high.",
      set: { drive: "full", steps: 1 },
      expect: { byte: "06H", angle: 1.8 },
    },
    {
      label: "Half steps",
      body: "Choose *Half step*. At 1 the byte is 03H: A is still on, and B joins it. The field has turned by only 45°, and the shaft by 0.9°. A whole turn now needs 400 steps.",
      set: { drive: "half" },
      expect: { byte: "03H", angle: 0.9, step: 0.9 },
    },
    {
      label: "Find the speed",
      body: "Go back to *Full step*. With a delay of 10 ms, one turn takes $200 \\times 10\\text{ ms} = 2\\text{ s}$, which is 30 rpm. Set the delay to 5 ms, and the speed doubles to 60 rpm.",
      set: { drive: "full", delay: 5 },
      expect: { speed: 60 },
    },
  ],
  observations: {
    paragraphs: ["Delay 10 ms after each step."],
    table: {
      headers: ["Drive", "Entries", "One step", "Steps per turn", "Speed"],
      rows: [
        ["Wave", 4, "1.8°", 200, "30 rpm"],
        ["Full step", 4, "1.8°", 200, "30 rpm"],
        ["Half step", 8, "0.9°", 400, "15 rpm"],
      ],
    },
  },
  conclusion: [
    "Each byte sent to port A moves the shaft by one exact step. The order of the bytes decides the direction, and the delay between them decides the speed.",
    "Full-step drive gives more torque than wave drive. Half-step drive doubles the resolution, but at the same delay the motor turns at half the speed.",
  ],
});
