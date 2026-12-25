import { modelLab } from "@/labs/model/model-lab";
import { bin8, box, h2, wire } from "@/labs/model/mpu";

const CHARS: Record<string, number> = { A: 0x41, U: 0x55, "5": 0x35, z: 0x7a };
/** Clock of an 8085 with a 6.144 MHz crystal. */
const CLOCK = 3_072_000;

/** Start bit, eight data bits from D0, stop bit. */
export const frameOf = (byte: number) => [
  0,
  ...Array.from({ length: 8 }, (_, i) => (byte >> i) & 1),
  1,
];
/** A receiver whose clock is `error` (0.05 = 5 %) too fast. */
export function receive(byte: number, error: number) {
  const frame = frameOf(byte);
  // it samples in the middle of each of its own bit times
  const at = frame.map((_, k) => (k + 0.5) / (1 + error));
  const bits = at.map((t) => frame[Math.floor(t)] ?? 1);
  return {
    at,
    byte: bits.slice(1, 9).reduce((sum, b, i) => sum + (b << i), 0),
    framed: bits[0] === 0 && bits[9] === 1,
  };
}

export const serialIo8085Lab = modelLab({
  id: "8085-serial-io",
  title: "Serial Communication with SOD and SID",
  description:
    "Send a character bit by bit through the SOD pin, work out the bit time, and see what happens if the receiver has a wrong clock.",
  tags: ["8085", "serial", "sod", "sid", "sim", "rim", "baud rate", "ascii"],
  aim: "To send a character in asynchronous form with SIM, to calculate the bit time, and to find how accurate the receiver clock must be.",
  theory: [
    "Eight parallel wires are fast, but expensive over a long distance. **Serial** communication sends the bits one after another over a single wire. The 8085 has two pins for it: **SOD** sends and **SID** receives.",
    "**The frame.** The line rests at 1. A character is sent as",
    "$$\\boxed{\\text{start }(0) + 8 \\text{ data bits} + \\text{stop }(1)}$$",
    "The data bits begin with **D0**, the lowest one. The falling edge of the start bit tells the receiver when to begin.",
    "**The baud rate** is the number of bits per second. Both sides must agree on it. The time of one bit is",
    "$$\\boxed{t_{bit} = \\frac{1}{\\text{baud rate}}}$$",
    "$$\\frac{1}{1200} = 833\\ \\mu\\text{s}$$",
    "**The delay loop.** With a 6.144 MHz crystal the clock is 3.072 MHz. For 1200 baud, one bit must last",
    "$$\\frac{3\\,072\\,000}{1200} = 2560 \\text{ T-states}$$",
    "The program outputs a bit, waits for this time, and outputs the next one.",
    "**Sending with SIM.** Bit 7 of A goes to SOD if bit 6 is 1. So load A with C0H to send a 1, and with 40H to send a 0, then execute SIM.",
    "**Receiving with RIM.** After RIM, bit 7 of A shows the level at SID. The program waits half a bit after the falling edge and then samples once per bit, in the *middle* of each one.",
    "**How accurate must the clock be?** The last sample comes 9.5 bits after the start. It may be wrong by half a bit at most:",
    "$$\\frac{0.5}{9.5} \\approx 5\\,\\%$$",
    "Voltages: SOD gives TTL levels. For an RS-232 line, a chip such as the MAX232 inverts them and raises the voltage.",
  ],
  tools: [
    ["8085", "SOD output, crystal 6.144 MHz"],
    ["Receiver", "8 data bits, no parity, 1 stop bit"],
    ["Receiver clock", "Can be made up to 10 % too fast or too slow"],
  ],
  controls: [
    {
      kind: "choice",
      id: "char",
      label: "Character",
      options: Object.entries(CHARS).map(
        ([c, n]) => [c, `${c}  (${h2(n)})`] as const,
      ),
      value: "A",
    },
    {
      kind: "choice",
      id: "baud",
      label: "Baud rate",
      options: ["300", "1200", "2400", "9600"].map((b) => [b, b] as const),
      value: "1200",
    },
    {
      kind: "range",
      id: "error",
      label: "Error of the receiver clock",
      min: -10,
      max: 10,
      step: 1,
      unit: "%",
      value: 0,
    },
  ],
  compute: (v) => {
    const byte = CHARS[String(v.char)];
    const baud = Number(v.baud);
    const frame = frameOf(byte);
    const got = receive(byte, Number(v.error) / 100);
    const ok = got.byte === byte && got.framed;
    // one bit of rest on each side
    const line = [1, ...frame, 1];
    const end = line.length;
    const pulses = got.at.flatMap((t): [number, 0 | 1][] => [
      [t + 0.94, 1],
      [t + 1.06, 0],
    ]);
    return {
      views: [
        {
          kind: "diagram",
          title: ok
            ? `The receiver understands ${h2(byte)}`
            : `The receiver reads ${h2(got.byte)}${got.framed ? "" : " and finds no stop bit"}`,
          width: 660,
          height: 90,
          nodes: [
            box(
              "tx",
              110,
              45,
              180,
              56,
              `8085\nsends ${h2(byte)} = ${bin8(byte)}`,
            ),
            box(
              "rx",
              550,
              45,
              180,
              56,
              `Receiver\nreads ${h2(got.byte)} = ${bin8(got.byte)}`,
              ok ? "done" : "wrong",
            ),
          ],
          edges: [
            wire(
              "tx",
              "rx",
              [
                [200, 45],
                [460, 45],
              ],
              {
                label: `SOD, ${baud} baud`,
                tone: "active",
              },
            ),
          ],
        },
        {
          kind: "timing",
          title: "The line, one column per bit",
          columns: [
            "rest",
            "start",
            ...Array.from({ length: 8 }, (_, i) => `D${i}`),
            "stop",
            "rest",
          ],
          signals: [
            {
              name: "A for SIM",
              bus: frame.map((b, i) => ({
                from: i + 1,
                to: i + 2,
                label: b ? "C0H" : "40H",
              })),
            },
            {
              name: "SOD",
              tone: "active",
              levels: line
                .map((b, i): [number, 0 | 1] => [i, b ? 1 : 0])
                .filter(([i, b]) => i === 0 || line[i - 1] !== b),
            },
            {
              name: "samples",
              tone: ok ? "done" : "wrong",
              levels: [[0, 0], ...pulses.filter(([t]) => t < end)],
            },
          ],
        },
      ],
      readings: [
        {
          id: "bit",
          label: "One bit",
          value: 1e6 / baud,
          unit: "µs",
          digits: 0,
        },
        { id: "t", label: "T-states per bit", value: CLOCK / baud },
        {
          id: "frame",
          label: "Whole frame",
          value: 1e4 / baud,
          unit: "ms",
          digits: 2,
        },
        { id: "got", label: "Received", value: h2(got.byte) },
        { id: "ok", label: "Result", value: ok ? "correct" : "error" },
      ],
    };
  },
  steps: [
    {
      label: "Send the letter A",
      body: "The code of *A* is 41H, or 0100 0001. Read the SOD line from the left: a LOW start bit, then D0 = 1, five zeros, D6 = 1, D7 = 0, and the HIGH stop bit.\nThe bits appear in the opposite order to the written number, because D0 goes first.",
      expect: { got: "41H", ok: "correct" },
    },
    {
      label: "Work out the bit time",
      body: "At 1200 baud one bit lasts\n$$\\frac{1}{1200} = 833\\ \\mu\\text{s}$$\nThe delay loop needs 2560 T-states. Ten bits take 8.33 ms, so about 120 characters can be sent in one second.",
      expect: { bit: 833.3, t: 2560, frame: 8.333 },
    },
    {
      label: "Send faster",
      body: "Choose 9600 baud. Only 320 T-states are left for each bit, and all the instructions of the loop have to fit into them.",
      set: { baud: "9600" },
      expect: { t: 320, bit: 104.2 },
    },
    {
      label: "Send the letter U",
      body: "*U* is 55H, or 0101 0101. The line changes at every bit. This character is useful for measuring the baud rate with an oscilloscope.",
      set: { char: "U" },
      expect: { got: "55H" },
    },
    {
      label: "A receiver 4 % too fast",
      body: "Set the error to 4 %. The samples move to the left, more and more with each bit. The last ones are near the edge, but still inside the right bit.",
      set: { error: 4 },
      expect: { ok: "correct" },
    },
    {
      label: "Too much error",
      body: "Set the error to 8 %. The samples of the last bits now fall into the bit before. The receiver reads a wrong byte.",
      set: { error: 8 },
      expect: { ok: "error" },
    },
  ],
  observations: {
    paragraphs: ["Clock 3.072 MHz, ten bits per character."],
    table: {
      headers: ["Baud rate", "One bit", "T-states", "Frame"],
      rows: [
        [300, "3333 µs", 10240, "33.33 ms"],
        [1200, "833 µs", 2560, "8.33 ms"],
        [2400, "417 µs", 1280, "4.17 ms"],
        [9600, "104 µs", 320, "1.04 ms"],
      ],
    },
  },
  conclusion: [
    "A character is sent as a start bit, eight data bits from D0 to D7, and a stop bit. SIM puts each bit on SOD, and a delay loop gives it the right length.",
    "The start bit synchronises the receiver again for every character. That is why a small difference between the two clocks, up to about 5 %, does no harm.",
  ],
});
