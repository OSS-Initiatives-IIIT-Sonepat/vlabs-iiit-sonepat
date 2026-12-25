// Short names for the parts of a bench lab.
//
// A place on the board is written the way the procedure says it:
//   "c8"     hole c8                 "r1.p2"   the second lead of r1
//   "+5"     top + rail, column 5    "u1:OUT"  a pin of an IC or transistor
//   "-5"     top − rail, column 5    "b+5"     the same on the bottom rails
//   "uno:D13"  a header pin of the Arduino, "esp:GPIO2" one of the ESP32

import {
  type ComponentInstance,
  type LedColor,
  type MountPoint,
  type PinRef,
  type WireColor,
} from "@/labs/types";

const board = "bb";

export function at(ref: string): PinRef {
  const hole = /^([a-j])(\d+)$/.exec(ref);
  if (hole) return { board, col: +hole[2], row: hole[1] } as PinRef;
  const rail = /^(b?)([+-])(\d+)$/.exec(ref);
  if (rail)
    return {
      board,
      rail: `${rail[2] === "+" ? "vcc" : "gnd"}_${rail[1] ? "bot" : "top"}`,
      col: +rail[3],
    } as PinRef;
  const lead = /^(\w+)\.(\w+)$/.exec(ref);
  if (lead)
    return /^p[12]$/.test(lead[2])
      ? { component: lead[1], end: lead[2] as "p1" | "p2" }
      : { led: lead[1], end: lead[2] as "anode" | "cathode" };
  const pin = /^(\w+):(.+)$/.exec(ref);
  if (pin?.[1] === "uno" || pin?.[1] === "esp")
    return { dev: pin[1], pin: pin[2] };
  if (pin) return { ic: pin[1], pin: pin[2] };
  throw new Error(`"${ref}" is not a place on the board`);
}

const mount = (ref: string): MountPoint => {
  const pin = at(ref);
  if (!("row" in pin)) throw new Error(`"${ref}" is not a hole`);
  return pin;
};
/** Instruments stand behind the board; this only satisfies the type. */
const beside: MountPoint = { board, col: 1, row: "a" };

export const wire = (
  id: string,
  from: string,
  to: string,
  color: WireColor = "yellow",
): ComponentInstance => ({
  id,
  type: "wire",
  from: at(from),
  to: at(to),
  color,
});

/** Covers four columns: the second lead is three to the right. */
export const resistor = (
  id: string,
  ohms: number,
  hole: string,
): ComponentInstance => ({
  id,
  type: "resistor",
  ohms,
  mountedAt: mount(hole),
});
/** In µF; the second lead is in the next column. */
export const capacitor = (
  id: string,
  capacitance: number,
  hole: string,
): ComponentInstance => ({
  id,
  type: "capacitor",
  capacitance,
  mountedAt: mount(hole),
});
/** In henries; covers four columns. */
export const inductor = (
  id: string,
  henrys: number,
  hole: string,
): ComponentInstance => ({
  id,
  type: "inductor",
  henrys,
  mountedAt: mount(hole),
});
/** Two coupled coils over the centre gap, ends in `col` and three further. */
export const mutualInductor = (
  id: string,
  henrys: number,
  col: number,
): ComponentInstance => ({
  id,
  type: "mutual-inductor",
  henrys,
  mountedAt: { board, col, row: "e" },
});
/** Anode in `hole`, cathode three columns to the right. */
export const diode = (
  id: string,
  hole: string,
  model: "1N4148" | "1N4007" = "1N4148",
): ComponentInstance => ({ id, type: "diode", model, mountedAt: mount(hole) });
/** Anode in `hole`, cathode in the next column. */
export const led = (
  id: string,
  color: LedColor,
  hole: string,
): ComponentInstance => ({ id, type: "led", color, mountedAt: mount(hole) });
/** The Arduino Uno; it stands left of the board and starts unplugged and empty. */
export const uno: ComponentInstance = {
  id: "uno",
  type: "arduino-uno",
  side: "left",
};
/** The ESP32-DevKitC, in the same place as the Uno. */
export const esp: ComponentInstance = {
  id: "esp",
  type: "esp32-devkit",
  side: "left",
};
/** Across the centre gap: contacts in column `col` and in `col` + 2. */
export const button = (id: string, col: number): ComponentInstance => ({
  id,
  type: "push-button",
  mountedAt: { board, col, row: "e" },
});
/** One end in `hole`, the wiper two columns on, the other end after two more. */
export const knob = (
  id: string,
  ohms: number,
  hole: string,
): ComponentInstance => ({ id, type: "knob", ohms, mountedAt: mount(hole) });
/** Middle lead in `hole`, the others in the columns beside it. */
export const transistor = (
  id: string,
  type: "npn-bjt" | "pnp-bjt" | "n-mosfet" | "p-mosfet" | "n-jfet" | "p-jfet",
  hole: string,
): ComponentInstance => ({ id, type, mountedAt: mount(hole) });
/**
 * An 8-pin IC across the centre gap, its left end in column `col`. It is
 * turned so that pins 1 to 4 sit on the upper half, from right to left.
 */
export const dip8 = (
  id: string,
  type: "op-amp" | "timer-555",
  col: number,
): ComponentInstance => ({
  id,
  type,
  mountedAt: { board, col, row: "e" },
});

/**
 * A logic IC across the centre gap from column `col`, turned like `dip8`.
 * It gets its supply jumpers by itself.
 */
export const chip = (
  id: string,
  type:
    | "not-hex"
    | "and-quad"
    | "or-quad"
    | "nand-quad"
    | "xor-quad"
    | "nand-4in"
    | "decoder-3to8"
    | "demux-1to4"
    | "comparator-4bit"
    | "adder-4bit"
    | "shift-4bit"
    | "counter-4bit-sync"
    | "io-port"
    | "bcd-7seg"
    | "dff",
  col: number,
): ComponentInstance => ({ id, type, mountedAt: { board, col, row: "e" } });

/** A 32-word ROM (74288) from column `col`; `words[0]` is at address 0. */
export const rom = (
  id: string,
  col: number,
  words: number[],
): ComponentInstance => ({
  id,
  type: "rom",
  words,
  mountedAt: { board, col, row: "e" },
});

/** Across the centre gap from column `col`: G F COM2 A B above, E D COM1 C DP below. */
export const sevenSegment = (id: string, col: number): ComponentInstance => ({
  id,
  type: "7seg-display",
  mountedAt: { board, col, row: "e" },
});
/** An ADC0804 from column `col`, pin 1 at the lower left. */
export const adc0804 = (id: string, col: number): ComponentInstance => ({
  id,
  type: "dip-mcu",
  chip: "adc0804",
  mountedAt: { board, col, row: "e" },
});

/**
 * Input `name` on tie column `col` with a jumper to each pin. The switch panel
 * finds the column by the wire ids, `w_<name>_<n>`.
 */
export const inputTo = (
  name: string,
  col: number,
  pins: string[],
  color: WireColor = "blue",
): ComponentInstance[] =>
  pins.map((pin, i) =>
    wire(`w_${name}_${i + 1}`, `${"abcd"[i]}${col}`, pin, color),
  );

/** 330 Ω and an LED from `from` to ground, in columns `col` to `col` + 4. */
export const lampOn = (
  name: string,
  from: string,
  col: number,
  color: LedColor,
  half: "upper" | "lower" = "upper",
): ComponentInstance[] => {
  const up = half === "upper";
  return [
    resistor(`r_${name}`, 330, `${up ? "b" : "i"}${col}`),
    led(`led_${name}`, color, `${up ? "c" : "h"}${col + 3}`),
    wire(`w_${name}_r`, from, `r_${name}.p1`, "green"),
    wire(
      `w_${name}_gnd`,
      `led_${name}.cathode`,
      `${up ? "" : "b"}-${col + 4}`,
      "black",
    ),
  ];
};
/** The same for a pin that pulls low: + rail, 330 Ω, LED, pin. */
export const lampTo = (
  name: string,
  to: string,
  col: number,
  color: LedColor,
  half: "upper" | "lower" = "upper",
): ComponentInstance[] => {
  const up = half === "upper";
  return [
    resistor(`r_${name}`, 330, `${up ? "b" : "i"}${col}`),
    led(`led_${name}`, color, `${up ? "c" : "h"}${col + 3}`),
    wire(`w_${name}_vcc`, `${up ? "" : "b"}+${col}`, `r_${name}.p1`, "red"),
    wire(`w_${name}_pin`, `led_${name}.cathode`, to, "green"),
  ];
};

export const supply = (
  id: string,
  label: string,
  plus: string,
  minus: string,
): ComponentInstance => ({
  id,
  type: "dc-jack",
  label,
  mountedAt: beside,
  terminals: [at(plus), at(minus)],
});
const probed =
  (type: "ammeter" | "voltmeter") =>
  (id: string, label: string, plus: string, minus: string) =>
    ({
      id,
      type,
      label,
      mountedAt: beside,
      probes: [at(plus), at(minus)],
    }) satisfies ComponentInstance;
export const ammeter = probed("ammeter");
export const voltmeter = probed("voltmeter");
/** The bench multimeter; its mode is a setting of the lab ("Ohm", "AC A", …). */
export const multimeter = (
  id: string,
  plus: string,
  minus: string,
): ComponentInstance => ({
  id,
  type: "potentiometer",
  mountedAt: beside,
  probes: [at(plus), at(minus)],
});
export const generator = (
  id: string,
  out: string,
  gnd: string,
  label?: string,
): ComponentInstance => ({
  id,
  type: "function-generator",
  label,
  mountedAt: beside,
  probes: [at(out), at(gnd)],
});
export const acSource = (
  id: string,
  label: string,
  line: string,
  neutral: string,
): ComponentInstance => ({
  id,
  type: "ac-source",
  label,
  mountedAt: beside,
  probes: [at(line), at(neutral)],
});
export const scope = (
  id: string,
  ch1: string,
  gnd: string,
): ComponentInstance => ({
  id,
  type: "oscilloscope",
  probes: [at(ch1), at(gnd)],
});
/** Current coil from `m` to `l`, pressure coil from `c` to `v`. */
export const wattmeter = (
  id: string,
  label: string,
  m: string,
  l: string,
  c: string,
  v: string,
): ComponentInstance => ({
  id,
  type: "wattmeter",
  label,
  mountedAt: beside,
  leads: [at(m), at(l), at(c), at(v)],
});

/** ±12 V for op-amps: + on the bottom + rail, − on the top + rail, common ground. */
export const dualSupply = (): ComponentInstance[] => [
  supply("vcc", "+12 V", "b+2", "b-2"),
  supply("vee", "−12 V", "-2", "+2"),
  wire("w_gnd", "-1", "b-1", "black"),
];
/** An LM741 with its supply pins wired to the rails of `dualSupply`. */
export const opAmp = (id: string, col: number): ComponentInstance[] => [
  dip8(id, "op-amp", col),
  wire(`w_${id}_vcc`, `${id}:V+`, `b+${col + 2}`, "red"),
  wire(`w_${id}_vee`, `${id}:V-`, `+${col}`, "white"),
];
export const DUAL_12V = { vcc: { voltage: 12 }, vee: { voltage: 12 } };
