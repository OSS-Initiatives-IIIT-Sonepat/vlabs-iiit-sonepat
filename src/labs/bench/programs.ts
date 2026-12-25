// The parts that run a program the student can read, change and load again.

import { esp32PartTop, type Esp32Part } from "@/simulator/model/controllers";
import { unoPartTop, type UnoPart } from "@/simulator/model/arduino-uno";
import { componentPinHoles, holePosition } from "@/simulator/model/breadboard";
import { getEntry } from "@/simulator/model/catalog";
import { type CircuitLayout } from "@/simulator/model/types";
import { TARGET_ESP32 } from "@/simulator/sim/chips/arduino-uno";
import { TARGET_8051, TARGET_PIC } from "@/simulator/sim/chips/controllers";
import { type Target } from "@/simulator/sim/arduino/target";

export type Runner = {
  /** The parameter that holds the program. */
  param: "sketch" | "program";
  /** What is on a part that nobody has programmed yet. */
  empty: string;
  target?: Target;
  /** Boards print to the Serial Monitor; bare chips show their registers. */
  serial: boolean;
};

const EMPTY_SKETCH = "void setup() {\n}\n\nvoid loop() {\n}\n";
const EMPTY_MAIN = "void main(void) {\n}\n";

export const RUNNERS: Record<string, Runner> = {
  arduino_uno: { param: "sketch", empty: EMPTY_SKETCH, serial: true },
  esp32_devkitc: {
    param: "sketch",
    empty: EMPTY_SKETCH,
    target: TARGET_ESP32,
    serial: true,
  },
  at89s52: {
    param: "program",
    empty: EMPTY_MAIN,
    target: TARGET_8051,
    serial: false,
  },
  pic18f4550: {
    param: "program",
    empty: EMPTY_MAIN,
    target: TARGET_PIC,
    serial: false,
  },
};

/** Where a board stands: left of the breadboard, its pins level with the rows. */
export const BOARD_AT: Record<string, { x: number; z: number }> = {
  arduino_uno: { x: -34, z: -2 },
  esp32_devkitc: { x: -28, z: 0 },
};

/** A part or header pin of the board on the bench, or "u1:VCC", a leg of a chip. */
export type Pointed =
  | UnoPart
  | Esp32Part
  | `GPIO${number}`
  | "3V3"
  | "5V"
  | "GND"
  | `${string}:${string}`;

/** Just above a leg of a chip on the breadboard. */
const LEG_TOP = 0.75;

export function pointTop(layout: CircuitLayout, ref: Pointed) {
  const [id, pin] = ref.split(":");
  if (pin) {
    const part = layout.components.find((c) => c.id === id);
    const entry = part && getEntry(part.type);
    const hole =
      entry &&
      componentPinHoles(part, entry, layout.board)?.[entry.pins.indexOf(pin)];
    if (!hole) throw new Error(`there is no ${ref} to point at`);
    return { ...holePosition(hole), y: LEG_TOP };
  }
  return layout.components.some((c) => c.type === "esp32_devkitc")
    ? esp32PartTop(ref, BOARD_AT.esp32_devkitc)
    : unoPartTop(ref as UnoPart, BOARD_AT.arduino_uno);
}
