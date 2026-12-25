import { type BenchConfig } from "./bench/types";

// ── Rows / columns ────────────────────────────────────────────────────────
export type Row = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j";

// ── Mount point ───────────────────────────────────────────────────────────
export type MountPoint = { board: string; col: number; row: Row };

// ── Colour types ──────────────────────────────────────────────────────────
export type LedColor = "red" | "green" | "yellow" | "blue" | "white";
export type WireColor =
  "red" | "black" | "yellow" | "green" | "blue" | "orange" | "white" | "purple";

// ── Typed pin references — no string parsing ──────────────────────────────
export type TiePin = { board: string; col: number; row: Row };
export type RailPin = {
  board: string;
  rail: "vcc_top" | "gnd_top" | "vcc_bot" | "gnd_bot";
  col: number;
};
export type IcPin = { ic: string; pin: string }; // pin is any named pin on the IC
export type PassivePin = { component: string; end: "p1" | "p2" };
export type LedPin = { led: string; end: "anode" | "cathode" };

/** A lead on the bench transformer. P1/P2 are the primary, S1/CT/S2 the secondary. */
export type XfmrPin = {
  transformer: string;
  pin: "P1" | "P2" | "S1" | "CT" | "S2";
};

/** A named header pin on a development board, e.g. `{ dev: 'uno', pin: 'D13' }`. */
export type DevPin = { dev: string; pin: string };

export type PinRef =
  TiePin | RailPin | IcPin | PassivePin | LedPin | XfmrPin | DevPin;

// ── Component instances ───────────────────────────────────────────────────
// Every physical component placed on the breadboard.
// Each type maps directly to a DigitalJS cell with breadboard coordinates.

export type ComponentInstance =
  // ── Board / structure ──────────────────────────────────────────────────
  | { id: string; type: "breadboard" }
  | { id: string; type: "long-breadboard" }
  | { id: string; type: "wide-breadboard" }
  | { id: string; type: "wire"; from: PinRef; to: PinRef; color: WireColor }

  // ── Development boards ─────────────────────────────────────────────────
  // Placed on the bench beside the breadboard. Wire to their headers with
  // `{ dev: id, pin: '<name>' }`. Pin names are in components/dev-boards.
  | {
      id: string;
      type:
        | "arduino-uno"
        | "esp32-devkit"
        | "mcu-8051"
        | "pic18f4550"
        | "adc0804"
        | "seg7";
      side: "left" | "right";
      /** Moves the part along the bench, to place two parts on one side. */
      zOffset?: number;
    }
  /** USB cable from a board's USB socket to a 5 V adapter on the bench. */
  | { id: string; type: "usb-power"; dev: string }
  /** 9 V battery and barrel plug in an Arduino Uno's DC jack. */
  | { id: string; type: "battery-9v"; dev: string }
  /**
   * A microcontroller or ADC in a DIP package, straddling the centre gap.
   * `mountedAt.col` is the column of pin 1 (bottom left, notch to the left);
   * `mountedAt.row` is ignored. Wire to a pin with `{ ic: id, pin: 'P1.0' }`,
   * or `'P1.0:2'` for the hole two rows away from the leg.
   */
  | {
      id: string;
      type: "dip-mcu";
      chip: "at89s52" | "pic18f4550" | "adc0804";
      mountedAt: MountPoint;
    }
  /** Quartz crystal (HC-49/S), legs in `col` and `col + 1` of `row`. */
  | { id: string; type: "crystal"; mhz: number; mountedAt: MountPoint }

  // ── Passives ───────────────────────────────────────────────────────────
  | { id: string; type: "resistor"; ohms: number; mountedAt: MountPoint }
  | {
      id: string;
      type: "capacitor";
      capacitance: number;
      mountedAt: MountPoint;
    }
  | { id: string; type: "inductor"; henrys: number; mountedAt: MountPoint }
  | { id: string; type: "led"; color: LedColor; mountedAt: MountPoint }
  | {
      id: string;
      type: "diode";
      model?: "1N4148" | "1N4007";
      mountedAt: MountPoint;
      /** Cathode at `mountedAt`, anode three columns to the right. Bench labs only. */
      flip?: boolean;
    } // signal diode (default) or rectifier
  | { id: string; type: "zener"; vz: number; mountedAt: MountPoint } // Zener diode

  // ── Active: BJT ───────────────────────────────────────────────────────
  | { id: string; type: "npn-bjt"; mountedAt: MountPoint } // BC547, pins: B, C, E
  | { id: string; type: "pnp-bjt"; mountedAt: MountPoint } // BC557, pins: B, C, E

  // ── Active: MOSFET ────────────────────────────────────────────────────
  | { id: string; type: "n-mosfet"; mountedAt: MountPoint } // 2N7000, pins: G, D, S
  | { id: string; type: "p-mosfet"; mountedAt: MountPoint }
  // Junction FETs, bench labs only. Pins: D, S, G from left to right.
  | { id: string; type: "n-jfet"; mountedAt: MountPoint } // 2N5457
  | { id: string; type: "p-jfet"; mountedAt: MountPoint } // 2N5460

  // ── Logic gates — combinational (DigitalJS: gates.mjs) ────────────────
  // DIP-14, straddling centre gap at mountedAt.col
  | { id: string; type: "not-gate"; mountedAt: MountPoint } // 74HC04
  | { id: string; type: "and-gate"; mountedAt: MountPoint } // 74HC08
  | { id: string; type: "or-gate"; mountedAt: MountPoint } // 74HC32
  | { id: string; type: "nand-gate"; mountedAt: MountPoint } // 74HC00
  /** All six inverters of a 74HC04. Pins `1A`/`1Y` … `6A`/`6Y`. */
  | { id: string; type: "not-hex"; mountedAt: MountPoint }
  /** All four gates of a 74HC08. Pins `1A`/`1B`/`1Y` … `4A`/`4B`/`4Y`. */
  | { id: string; type: "and-quad"; mountedAt: MountPoint }
  /** All four gates of a 74HC32. Same pin names as `and-quad`. */
  | { id: string; type: "or-quad"; mountedAt: MountPoint }
  /** All four gates of a 74HC00. Same pin names as `and-quad`. */
  | { id: string; type: "nand-quad"; mountedAt: MountPoint }
  /** All four gates of a 74HC86. Same pin names as `and-quad`. */
  | { id: string; type: "xor-quad"; mountedAt: MountPoint }
  | { id: string; type: "nor-gate"; mountedAt: MountPoint } // 74HC02
  | { id: string; type: "xor-gate"; mountedAt: MountPoint } // 74HC86
  | { id: string; type: "xnor-gate"; mountedAt: MountPoint } // 74HC266
  | { id: string; type: "buffer-gate"; mountedAt: MountPoint } // 74HC125: A data, B active-low enable, Y output

  // ── Reducing gates — N-bit input → 1-bit output (DigitalJS: gates.mjs) ─
  | { id: string; type: "and-reduce"; bits: number; mountedAt: MountPoint }
  | { id: string; type: "or-reduce"; bits: number; mountedAt: MountPoint }
  | { id: string; type: "nand-reduce"; bits: number; mountedAt: MountPoint }
  | { id: string; type: "nor-reduce"; bits: number; mountedAt: MountPoint }
  | { id: string; type: "xor-reduce"; bits: number; mountedAt: MountPoint }
  | { id: string; type: "xnor-reduce"; bits: number; mountedAt: MountPoint }

  // ── Arithmetic (DigitalJS: arith.mjs) ────────────────────────────────
  // 74HC283: 4-bit binary adder, DIP-16
  | { id: string; type: "adder-4bit"; mountedAt: MountPoint } // 74HC283
  // Generic multi-bit adder (virtual / ALU module)
  | {
      id: string;
      type: "adder";
      bits: number;
      signed?: boolean;
      mountedAt: MountPoint;
    }
  | {
      id: string;
      type: "subtractor";
      bits: number;
      signed?: boolean;
      mountedAt: MountPoint;
    }
  | {
      id: string;
      type: "multiplier";
      bits: { in1: number; in2: number; out: number };
      mountedAt: MountPoint;
    }
  | { id: string; type: "negator"; bits: number; mountedAt: MountPoint }

  // ── Comparators (DigitalJS: arith.mjs) ──────────────────────────────
  | {
      id: string;
      type: "compare-eq";
      bits: number;
      signed?: boolean;
      mountedAt: MountPoint;
    }
  | {
      id: string;
      type: "compare-ne";
      bits: number;
      signed?: boolean;
      mountedAt: MountPoint;
    }
  | {
      id: string;
      type: "compare-lt";
      bits: number;
      signed?: boolean;
      mountedAt: MountPoint;
    }
  | {
      id: string;
      type: "compare-le";
      bits: number;
      signed?: boolean;
      mountedAt: MountPoint;
    }
  | {
      id: string;
      type: "compare-gt";
      bits: number;
      signed?: boolean;
      mountedAt: MountPoint;
    }
  | {
      id: string;
      type: "compare-ge";
      bits: number;
      signed?: boolean;
      mountedAt: MountPoint;
    }

  // ── Shifters (DigitalJS: arith.mjs) ─────────────────────────────────
  | {
      id: string;
      type: "shift-left";
      bits: { in: number; amount: number; out: number };
      signed?: boolean;
      mountedAt: MountPoint;
    }
  | {
      id: string;
      type: "shift-right";
      bits: { in: number; amount: number; out: number };
      signed?: boolean;
      mountedAt: MountPoint;
    }

  // ── Multiplexers (DigitalJS: mux.mjs) ────────────────────────────────
  // 74HC153: Dual 4:1 MUX, DIP-16
  | { id: string; type: "mux-4to1"; mountedAt: MountPoint } // 74HC153
  // 74HC157: Quad 2:1 MUX, DIP-16
  | { id: string; type: "mux-2to1-ic"; mountedAt: MountPoint } // 74HC157
  // Generic N:1 MUX (virtual)
  | {
      id: string;
      type: "mux";
      bits: { in: number; sel: number };
      mountedAt: MountPoint;
    }
  // 74HC139: Dual 2:4 DEMUX, DIP-16
  | { id: string; type: "demux-1to4"; mountedAt: MountPoint } // 74HC139
  // 74HC138: 3:8 DEMUX, DIP-16
  | { id: string; type: "demux-1to8"; mountedAt: MountPoint } // 74HC138

  // ── Encoders / Decoders ────────────────────────────────────────────────
  // 74HC148: Priority encoder 8:3, DIP-16
  | { id: string; type: "encoder-8to3"; mountedAt: MountPoint } // 74HC148
  // 74HC138 also used as decoder
  | { id: string; type: "decoder-3to8"; mountedAt: MountPoint } // 74HC138

  // ── Sequential: D flip-flop (DigitalJS: dff.mjs) ─────────────────────
  // 74HC74: Dual D flip-flop, DIP-14
  | {
      id: string;
      type: "dff";
      bits?: number;
      initial?: string;
      mountedAt: MountPoint;
    } // 74HC74
  // 74HC76: Dual JK flip-flop, DIP-16
  | { id: string; type: "jk-ff"; mountedAt: MountPoint } // 74HC76
  // 74HC279: SR latch quad, DIP-16
  | { id: string; type: "sr-latch"; mountedAt: MountPoint } // 74HC279

  // ── Counters (sequential) ─────────────────────────────────────────────
  // 74HC93: 4-bit async counter, DIP-14
  | { id: string; type: "counter-4bit-async"; mountedAt: MountPoint } // 74HC93
  // 74HC161: 4-bit sync counter, DIP-16
  | { id: string; type: "counter-4bit-sync"; mountedAt: MountPoint } // 74HC161

  // ── Registers ─────────────────────────────────────────────────────────
  // 74HC173: 4-bit register, DIP-16
  | { id: string; type: "register-4bit"; mountedAt: MountPoint } // 74HC173
  // 74HC273: 8-bit register, DIP-20
  | { id: string; type: "register-8bit"; mountedAt: MountPoint } // 74HC273
  // Bench labs only: 4-bit universal and 8-bit serial-in shift registers
  | { id: string; type: "shift-4bit"; mountedAt: MountPoint } // 74HC194
  | { id: string; type: "shift-8bit"; mountedAt: MountPoint } // 74HC164
  // 74HC85: 4-bit magnitude comparator, DIP-16. Bench labs only.
  | { id: string; type: "comparator-4bit"; mountedAt: MountPoint }
  // 74HC20: two 4-input NAND gates, DIP-14. Bench labs only.
  | { id: string; type: "nand-4in"; mountedAt: MountPoint }
  // 74HC374: 8-bit register (3-state), DIP-20
  | { id: string; type: "register-8bit-tri"; mountedAt: MountPoint } // 74HC374

  // ── Bus / buffer ICs ──────────────────────────────────────────────────
  // 74HC245: 8-bit bus transceiver, DIP-20
  | { id: string; type: "bus-transceiver"; mountedAt: MountPoint } // 74HC245
  // 74HC373: 8-bit latch (address latch), DIP-20
  | { id: string; type: "address-latch"; mountedAt: MountPoint } // 74HC373

  // ── Bus operations (virtual, DigitalJS: bus.mjs) ──────────────────────
  | {
      id: string;
      type: "zero-extend";
      extend: { input: number; output: number };
      mountedAt: MountPoint;
    }
  | {
      id: string;
      type: "sign-extend";
      extend: { input: number; output: number };
      mountedAt: MountPoint;
    }
  | {
      id: string;
      type: "bus-slice";
      slice: { first: number; count: number; total: number };
      mountedAt: MountPoint;
    }
  | { id: string; type: "bus-group"; groups: number[]; mountedAt: MountPoint }
  | { id: string; type: "bus-ungroup"; groups: number[]; mountedAt: MountPoint }

  // ── Op-amp (DigitalJS: io.mjs analog extension) ──────────────────────
  // LM741: DIP-8
  | { id: string; type: "op-amp"; mountedAt: MountPoint } // LM741
  | { id: string; type: "timer-555"; mountedAt: MountPoint } // NE555, DIP-8, bench labs only

  // ── Input / Output nodes (DigitalJS: io.mjs) ─────────────────────────
  | {
      id: string;
      type: "input-node";
      bits?: number;
      net: string;
      mountedAt: MountPoint;
    }
  | {
      id: string;
      type: "output-node";
      bits?: number;
      net: string;
      mountedAt: MountPoint;
    }
  | { id: string; type: "constant"; value: string; mountedAt: MountPoint } // fixed logic level
  | { id: string; type: "clock"; period?: number; mountedAt: MountPoint } // square wave

  // ── Display ───────────────────────────────────────────────────────────
  | { id: string; type: "7seg-display"; mountedAt: MountPoint } // 7-segment display
  /** BCD to 7-segment latch, decoder and driver (CD4511). */
  | { id: string; type: "bcd-7seg"; mountedAt: MountPoint }
  | { id: string; type: "rgb-led"; mountedAt: MountPoint } // RGB LED

  // ── Microprocessor / interfacing ──────────────────────────────────────
  | { id: string; type: "cpu-8085"; mountedAt: MountPoint } // 8085
  | { id: string; type: "ppi-8255"; mountedAt: MountPoint } // 8255 PPI
  /** 16-pin RAM. Address `a0`–`a3`, data `d0`–`d3`, active-low `cs` and `oe`. */
  | { id: string; type: "ram"; mountedAt: MountPoint; words?: number[] }
  /** Same pins as `ram`, without a write. */
  | { id: string; type: "rom"; mountedAt: MountPoint; words?: number[] }
  /** 16-pin fetch unit. A rising `clk` increments the program counter onto `a0`–`a3`. */
  | { id: string; type: "cpu"; mountedAt: MountPoint }
  /** 14-pin port. A rising `stb` latches `d0`–`d3` and raises `flag`. `name` is the silkscreen, used when the port stands in for a register. */
  | { id: string; type: "io-port"; mountedAt: MountPoint; name?: string }
  /** A labeled DIP used as a pipeline stage. It does not compute. */
  | { id: string; type: "block-module"; mountedAt: MountPoint; name: string }

  // ── Power / misc ──────────────────────────────────────────────────────
  | {
      id: string;
      type: "potentiometer";
      mountedAt: MountPoint;
      /** Probe wire target holes — resolved to Vector3 by LabScene */
      probes?: [PinRef, PinRef];
    }
  // Input switches of a digital trainer; `leads` starts with the ground lead.
  | {
      id: string;
      type: "logic-switches";
      labels: string[];
      leads: PinRef[];
      colors: WireColor[];
    }
  | { id: string; type: "push-button"; mountedAt: MountPoint }
  // Three leads two columns apart: end, wiper, end. The multimeter already
  // has the type "potentiometer". Bench labs only.
  | { id: string; type: "knob"; ohms: number; mountedAt: MountPoint }
  | { id: string; type: "switch"; mountedAt: MountPoint }
  | {
      id: string;
      type: "battery";
      mountedAt: MountPoint;
      /** Terminal wire targets [+, −] — resolved to Vector3 by LabScene */
      terminals?: [PinRef, PinRef];
    }
  | {
      id: string;
      type: "dc-jack";
      mountedAt: MountPoint;
      /** Shown on the inspection card when several supplies are on the bench. */
      label?: string;
      /** Terminal wire targets [+, −] — resolved to Vector3 by LabScene */
      terminals?: [PinRef, PinRef];
    }
  | { id: string; type: "dip-switch"; poles: number; mountedAt: MountPoint }

  // ── Bench instruments ─────────────────────────────────────────────────
  // Panel meters and lab instruments placed beside the breadboard.
  // Use `probes` to draw wire leads from instrument to breadboard holes.
  | {
      id: string;
      type: "ammeter";
      mountedAt: MountPoint;
      /** Shown on the inspection card when several ammeters are on the bench. */
      label?: string;
      /** Probe wire targets [+, −] — resolved to Vector3 by LabScene */
      probes?: [PinRef, PinRef];
    }
  | {
      id: string;
      type: "voltmeter";
      mountedAt: MountPoint;
      /** Shown on the inspection card when several voltmeters are on the bench. */
      label?: string;
      /** Probe wire targets [+, −] — resolved to Vector3 by LabScene */
      probes?: [PinRef, PinRef];
    }
  | {
      id: string;
      type: "oscilloscope";
      /**
       * OPTIONAL. The oscilloscope stands on the bench, outside the breadboard,
       * so it needs no breadboard hole. Only `probes` touch the board.
       */
      mountedAt?: MountPoint;
      /** Probe wire targets [CH1, GND] — resolved to Vector3 by LabScene */
      probes?: [PinRef, PinRef];
    }
  | {
      id: string;
      type: "function-generator";
      /** What the learner knows it as, if not a function generator. */
      label?: string;
      mountedAt: MountPoint;
      /** Output wire targets [OUT, GND] — resolved to Vector3 by LabScene */
      probes?: [PinRef, PinRef];
    }
  // Mains-style sine source, set by its RMS voltage. Bench labs only.
  | {
      id: string;
      type: "ac-source";
      label?: string;
      mountedAt: MountPoint;
      /** Output wire targets [L, N] */
      probes?: [PinRef, PinRef];
    }
  // Two coupled coils without a core, across the centre gap: primary P1, P2
  // above, secondary S1, S2 below, three columns apart. Bench labs only.
  | {
      id: string;
      type: "mutual-inductor";
      /** Mutual inductance; the secondary has twice the turns. */
      henrys: number;
      mountedAt: MountPoint;
    }
  // Current coil M to L, pressure coil C to V. Bench labs only.
  | {
      id: string;
      type: "wattmeter";
      label?: string;
      mountedAt: MountPoint;
      leads: [m: PinRef, l: PinRef, c: PinRef, v: PinRef];
    }
  | {
      id: string;
      type: "logic-analyser";
      mountedAt: MountPoint;
      probes?: [PinRef, PinRef];
    }
  | {
      id: string;
      type: "transformer";
      mountedAt: MountPoint;
      /** Shown on the inspection card. */
      label?: string;
      /** Secondary rating printed on the package, e.g. "115 V". */
      secondary?: string;
      /** Power rating printed on the package, e.g. "230 VA". */
      rating?: string;
      terminals?: [PinRef, PinRef];
    }
  | {
      id: string;
      type: "mcu-trainer";
      mountedAt: MountPoint;
    };

// ── Step ─────────────────────────────────────────────────────────────────
export type Step = {
  title: string;
  body: string;
  show: string[];
  highlight?: string;
  activeInputs?: Record<string, 0 | 1>;
  /** Analog: supply voltage in volts for this step */
  supplyVoltage?: number;
  /** Analog: instrument readings to display. Key = component id, value = display string */
  readings?: Record<string, string>;
  /** Analog: LED brightness 0.0–1.0. Key = LED component id */
  ledBrightness?: Record<string, number>;
};

// ── Truth table ───────────────────────────────────────────────────────────
export type TruthTableRow = {
  inputs: Record<string, 0 | 1 | number>;
  outputs: Record<string, 0 | 1 | number>;
};

export type TruthTable = {
  inputs: string[];
  outputs: string[];
  rows: TruthTableRow[];
};

// ── Circuit ───────────────────────────────────────────────────────────────
export type Circuit = {
  id: string;
  title: string;
  description: string;
  components: ComponentInstance[];
  steps: Step[];
  truthTable?: TruthTable;
  /** Set when the circuit engine drives this lab (see labs/bench). */
  bench?: BenchConfig;
};
