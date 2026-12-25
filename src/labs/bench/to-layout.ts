// Turns one procedure step of a lab into the simulator's circuit JSON.
//
// Every id is kept, so the 2D schematic, the procedure and the simulator all
// talk about the same part. Holes are given out once for the whole
// experiment: a wire never jumps to another hole when the step changes.

import {
  componentPinHoles,
  formatHole,
  holePosition,
  offboardTerminalPosition,
  parseHole,
} from "@/simulator/model/breadboard";
import { getEntry, terminalCount } from "@/simulator/model/catalog";
import {
  BOARD_SIZES,
  type BoardSizeId,
  type CircuitLayout,
  type ComponentInstance as BenchPart,
  type HoleRef,
  type Wire,
} from "@/simulator/model/types";
import {
  type Circuit,
  type ComponentInstance,
  type PinRef,
} from "@/labs/types";

import { CHIPS } from "./chips";
import { BOARD_AT, RUNNERS } from "./programs";
import { type BenchParams } from "./types";

const RAILS = {
  vcc_top: "top+",
  gnd_top: "top-",
  vcc_bot: "bot+",
  gnd_bot: "bot-",
} as const;

/** Package pin number of each LM741 pin name a lab may use. */
const OPAMP_PINS: Record<string, number> = {
  OFFSET1: 1,
  "IN-": 2,
  "-IN": 2,
  "IN+": 3,
  "+IN": 3,
  "V-": 4,
  VEE: 4,
  GND: 4,
  OFFSET2: 5,
  OUT: 6,
  "V+": 7,
  VCC: 7,
  NC: 8,
};

type Placed = {
  board: BoardSizeId;
  parts: Map<string, BenchPart>;
  /** Wires and instrument leads, each with the id whose visibility it follows. */
  wires: { owner: string; wire: Wire }[];
  problems: string[];
};

const strip = (col: number, row: string): HoleRef =>
  `${row.toLowerCase()}${col}`;

/** All five holes joined to `ref`, nearest first. */
function stripMates(ref: HoleRef, towards?: "top" | "bot"): HoleRef[] {
  const hole = parseHole(ref);
  if (!hole || hole.kind !== "strip") return [];
  const half = "abcde".includes(hole.row) ? "abcde" : "fghij";
  const at = half.indexOf(hole.row);
  const order = [...half].sort((x, y) => {
    if (towards === "top") return half.indexOf(x) - half.indexOf(y);
    if (towards === "bot") return half.indexOf(y) - half.indexOf(x);
    return Math.abs(half.indexOf(x) - at) - Math.abs(half.indexOf(y) - at);
  });
  return order.map((row) => strip(hole.col, row));
}

/** Rail holes, nearest to a column first. Rails have gaps, so not every column has one. */
function railHoles(
  rail: keyof typeof RAILS,
  col: number,
  board: BoardSizeId,
): HoleRef[] {
  return Array.from(
    { length: BOARD_SIZES[board].railHoles },
    (_, i) => `${RAILS[rail]}${i}`,
  ).sort(
    (a, b) =>
      Math.abs(holePosition(parseHole(a)!).x - col) -
      Math.abs(holePosition(parseHole(b)!).x - col),
  );
}

/** The simulator part for a VLabs part, before the lab's own settings. */
function toPart(inst: ComponentInstance): Omit<BenchPart, "id"> | null {
  const m = "mountedAt" in inst ? inst.mountedAt : undefined;
  const span = (cols: number) => [
    strip(m!.col, m!.row),
    strip(m!.col + cols, m!.row),
  ];
  /** Three leads on neighbouring columns, listed in the simulator's pin order. */
  const to92 = (...cols: number[]) =>
    cols.map((d) => strip(m!.col + d, m!.row));
  if (inst.type in CHIPS)
    return {
      type: CHIPS[inst.type].type,
      at: strip(m!.col, "f"),
      rotation: 180,
      params:
        inst.type === "rom" && inst.words
          ? { data: inst.words.map((w) => w.toString(16)).join(" ") }
          : {},
    };
  switch (inst.type) {
    case "logic-switches":
      return {
        type: "logic_switches",
        params: { labels: inst.labels.join(" "), on: "" },
      };
    case "resistor":
      return {
        type: "resistor",
        holes: span(3),
        params: { resistance: inst.ohms },
      };
    case "capacitor":
      return {
        type: "capacitor",
        holes: span(1),
        params: {
          capacitance: inst.capacitance * 1e-6,
          polarized: inst.capacitance >= 1,
        },
      };
    case "inductor":
      return {
        type: "inductor",
        holes: span(3),
        params: { inductance: inst.henrys },
      };
    case "diode":
      return {
        type: "diode",
        holes: inst.flip ? span(3).reverse() : span(3),
        params: { model: inst.model ?? "1N4148" },
      };
    case "zener":
      return { type: "zener", holes: span(3), params: { vz: inst.vz } };
    case "arduino-uno":
      // out of the box: no cable, no sketch
      return {
        type: "arduino_uno",
        params: { usb: false, sketch: RUNNERS.arduino_uno.empty },
      };
    case "esp32-devkit":
      return {
        type: "esp32_devkitc",
        params: { usb: false, sketch: RUNNERS.esp32_devkitc.empty },
      };
    case "dip-mcu": {
      // the 40-pin packages are wider: their legs reach rows g and d
      const program = RUNNERS[inst.chip]?.empty;
      return {
        type: inst.chip,
        at: strip(m!.col, program ? "g" : "f"),
        params: program ? { program } : {},
      };
    }
    case "crystal":
      return {
        type: "crystal",
        holes: span(1),
        params: { frequency: inst.mhz },
      };
    case "7seg-display":
      return { type: "seven_segment", at: strip(m!.col, "f") };
    case "push-button":
      return { type: "pushbutton", at: strip(m!.col, "f") };
    case "knob":
      return {
        type: "potentiometer",
        holes: [0, 2, 4].map((d) => strip(m!.col + d, m!.row)),
        params: { resistance: inst.ohms, position: 0 },
      };
    case "led":
      return {
        type: "led",
        holes: span(1),
        params: { color: inst.color ?? "red" },
      };
    case "npn-bjt":
      return { type: "npn", holes: to92(1, 0, -1), params: { model: "BC547" } };
    case "pnp-bjt":
      return { type: "pnp", holes: to92(1, 0, -1), params: { model: "BC557" } };
    case "n-mosfet":
      return {
        type: "nmos",
        holes: to92(-1, 0, 1),
        params: { model: "2N7000" },
      };
    case "p-mosfet":
      return {
        type: "pmos",
        holes: to92(-1, 0, 1),
        params: { model: "BS250" },
      };
    // middle lead on the mounting hole, drain on its left
    case "n-jfet":
      return { type: "njfet", holes: to92(-1, 0, 1) };
    case "p-jfet":
      return { type: "pjfet", holes: to92(-1, 0, 1) };
    case "timer-555":
      return { type: "ne555", at: strip(m!.col, "f"), rotation: 180 };
    case "op-amp":
      // turned half a turn: pins 1-4 sit on the upper half, as in the procedures
      return { type: "lm741", at: strip(m!.col, "f"), rotation: 180 };
    case "dc-jack":
    case "battery":
      return { type: "power_supply", params: { voltage: 0 } };
    case "transformer":
      return { type: "mains_transformer" };
    case "function-generator":
      return {
        type: "function_generator",
        params: { waveform: "sine", amplitude: 0, offset: 0, frequency: 1000 },
      };
    case "ac-source":
      return { type: "ac_source", params: { voltage: 0 } };
    case "mutual-inductor":
      return {
        type: "transformer",
        params: {
          primary: 1,
          secondary: 2,
          magnetising: inst.henrys / 2,
          primaryResistance: 0.1,
          secondaryResistance: 0.1,
        },
        holes: [
          strip(m!.col, "e"),
          strip(m!.col + 3, "e"),
          strip(m!.col, "f"),
          strip(m!.col + 3, "f"),
        ],
      };
    case "wattmeter":
      return { type: "wattmeter" };
    case "oscilloscope":
      return { type: "oscilloscope" };
    case "voltmeter":
      return { type: "voltmeter" };
    case "ammeter":
      return { type: "ammeter" };
    case "potentiometer":
      // the labs use this type for the bench multimeter
      return { type: "multimeter" };
    default:
      return null;
  }
}

function leadsOf(inst: ComponentInstance): PinRef[] | undefined {
  if (inst.type === "logic-switches" || inst.type === "wattmeter")
    return inst.leads;
  if ("probes" in inst && inst.probes) return inst.probes;
  if ("terminals" in inst && inst.terminals) return inst.terminals;
  return undefined;
}

const LEAD_COLOURS: Record<string, string[]> = {
  oscilloscope: ["yellow", "black"],
  function_generator: ["orange", "black"],
  wattmeter: ["red", "yellow", "yellow", "blue"],
};

function place(circuit: Circuit): Placed {
  const problems: string[] = [];
  const all = circuit.components;
  // the 830-point board, as on the simulator site, unless the lab needs more
  const lastCol = Math.max(
    ...all.map((c) => ("mountedAt" in c && c.mountedAt?.col) || 0),
  );
  // an Arduino or ESP32 takes the room of half a board
  const withBoard = all.some((c) => "side" in c);
  const withController = all.some((c) => c.type === "dip-mcu");
  const board: BoardSizeId =
    withBoard && lastCol + 6 <= BOARD_SIZES.half.cols
      ? "half"
      : !withController && lastCol + 8 > BOARD_SIZES.standard.cols
        ? "labxl"
        : "standard";
  const config = circuit.bench!;

  // Two things may use one hole as long as no step shows both.
  const shownIn = new Map<string, Set<number>>();
  circuit.steps.forEach((step, i) => {
    for (const id of step.show)
      shownIn.set(id, (shownIn.get(id) ?? new Set()).add(i));
  });
  const together = (a: string, b: string) =>
    [...(shownIn.get(a) ?? [])].some((i) => shownIn.get(b)?.has(i));
  const users = new Map<HoleRef, string[]>();
  const free = (hole: HoleRef, id: string) =>
    !(users.get(hole) ?? []).some(
      (other) => other === id || together(other, id),
    );
  const claim = (holes: HoleRef[], id: string, what: string): HoleRef => {
    const hole = holes.find((h) => free(h, id));
    if (!hole) problems.push(`no free hole for ${what}`);
    const used = hole ?? holes[0] ?? "a1";
    users.set(used, [...(users.get(used) ?? []), id]);
    return used;
  };

  // 1. parts
  const parts = new Map<string, BenchPart>();
  /** pin name used by the labs → hole */
  const pins = new Map<string, HoleRef>();
  for (const inst of all) {
    if (inst.type === "wire" || inst.type.endsWith("breadboard")) continue;
    const base = toPart(inst);
    if (!base) {
      problems.push(`${inst.id}: the bench has no "${inst.type}"`);
      continue;
    }
    const own = config.parts?.[inst.id];
    const type = own?.type ?? base.type;
    const params = {
      // settings of the default part mean nothing on a different one
      ...(type === base.type ? base.params : {}),
      ...own?.params,
    };
    const part: BenchPart = { ...base, id: inst.id, type, params };
    parts.set(inst.id, part);
    const entry = getEntry(type)!;
    const holes = componentPinHoles(part, entry, board);
    if (!holes) {
      problems.push(`${inst.id} does not fit on the board`);
      continue;
    }
    holes.forEach((hole, i) => {
      if (!hole) return;
      const ref = formatHole(hole);
      claim([ref], inst.id, `${inst.id} pin ${entry.pins[i]}`);
      for (const name of [
        entry.pins[i],
        String(i + 1),
        `p${i + 1}`,
        ...(inst.type in CHIPS ? [] : [entry.pins[i][0].toUpperCase()]),
      ]) {
        if (!pins.has(`${inst.id}.${name}`))
          pins.set(`${inst.id}.${name}`, ref);
      }
    });
    // nothing can be plugged in under the body of a wide chip
    if (inst.type === "dip-mcu" && entry.placement === "footprint")
      for (let i = 0; i < entry.pins.length / 2; i++)
        for (const row of "ef") {
          const under = strip(inst.mountedAt.col + i, row);
          users.set(under, [...(users.get(under) ?? []), inst.id]);
        }
    for (const [name, pin] of Object.entries(CHIPS[inst.type]?.pins ?? {}))
      pins.set(`${inst.id}.${name}`, pins.get(`${inst.id}.${pin}`)!);
    if (inst.type === "op-amp") {
      for (const [name, n] of Object.entries(OPAMP_PINS))
        pins.set(`${inst.id}.${name}`, pins.get(`${inst.id}.${n}`)!);
    }
  }

  // 2. wires and instrument leads: named holes first, "somewhere on this
  // strip" afterwards, so a hole the procedure mentions is never taken
  type End = {
    owner: string;
    what: string;
    pin: PinRef;
    peer?: PinRef;
    ref?: string;
  };
  const ends: End[] = [];
  const wires: {
    owner: string;
    id: string;
    color: string;
    from: End;
    to: End;
  }[] = [];
  for (const inst of all) {
    if (inst.type === "wire") {
      const from: End = {
        owner: inst.id,
        what: `wire ${inst.id}`,
        pin: inst.from,
        peer: inst.to,
      };
      const to: End = {
        owner: inst.id,
        what: `wire ${inst.id}`,
        pin: inst.to,
        peer: inst.from,
      };
      ends.push(from, to);
      wires.push({ owner: inst.id, id: inst.id, color: inst.color, from, to });
      continue;
    }
    const part = parts.get(inst.id);
    const entry = part && getEntry(part.type);
    const leads = leadsOf(inst);
    if (!part || entry?.placement !== "offboard" || !leads) continue;
    const colours =
      inst.type === "logic-switches"
        ? inst.colors
        : (LEAD_COLOURS[part.type] ?? ["red", "black"]);
    leads.forEach((pin, i) => {
      const to: End = { owner: inst.id, what: `${inst.id} lead ${i + 1}`, pin };
      ends.push(to);
      wires.push({
        owner: inst.id,
        id: `${inst.id}_lead${i + 1}`,
        color: colours[i],
        from: {
          owner: inst.id,
          what: "",
          pin,
          ref: `${inst.id}:${entry.pins[i]}`,
        },
        to,
      });
    });
  }

  const resolve = (end: End, exact: boolean) => {
    const { pin, owner, what } = end;
    if ("transformer" in pin) {
      end.ref = `${pin.transformer}:${pin.pin}`;
    } else if ("dev" in pin) {
      end.ref = `${pin.dev}:${pin.pin}`;
    } else if ("rail" in pin) {
      if (!exact)
        end.ref = claim(railHoles(pin.rail, pin.col, board), owner, what);
    } else if ("row" in pin) {
      if (exact)
        end.ref = claim(stripMates(strip(pin.col, pin.row)), owner, what);
    } else if (!exact) {
      const name =
        "ic" in pin
          ? `${pin.ic}.${pin.pin.split(":")[0].toUpperCase()}`
          : "component" in pin
            ? `${pin.component}.${pin.end}`
            : "led" in pin
              ? `${pin.led}.${pin.end}`
              : "";
      const lead = pins.get(name);
      if (!lead) {
        problems.push(`${what}: unknown pin ${JSON.stringify(pin)}`);
        return;
      }
      const rail = end.peer && "rail" in end.peer ? end.peer.rail : undefined;
      const towards = rail ? (rail.endsWith("top") ? "top" : "bot") : undefined;
      end.ref = claim(stripMates(lead, towards), owner, what);
    }
  };
  // The wires on the board choose first, so each takes the straightest way.
  const isLead = (end: End) => parts.has(end.owner);
  const wireEnds = ends.filter((end) => !isLead(end));
  const leadEnds = ends.filter(isLead);
  for (const end of wireEnds) resolve(end, true);
  for (const end of wireEnds) if (!end.ref) resolve(end, false);
  // An instrument lead comes from behind the board: it takes the hole of its
  // strip nearest to that edge, so that it does not hang over the parts.
  for (const end of leadEnds) {
    if ("row" in end.pin) {
      const ref = strip(end.pin.col, end.pin.row);
      const upper = "abcde".includes(end.pin.row.toLowerCase());
      end.ref = claim(
        stripMates(ref, upper ? "top" : "bot"),
        end.owner,
        end.what,
      );
    } else if (!("rail" in end.pin)) resolve(end, false);
  }
  placeInstruments(parts, ends, circuit.steps);
  // Rails are the same everywhere: plug in right below the instrument.
  for (const end of leadEnds) {
    if (end.ref || !("rail" in end.pin)) continue;
    const i = leadEnds.filter((e) => e.owner === end.owner).indexOf(end);
    const { x } = offboardTerminalPosition(0, i, parts.get(end.owner)!.pos);
    end.ref = claim(
      railHoles(end.pin.rail, Math.max(x, 1), board),
      end.owner,
      end.what,
    );
  }
  return {
    board,
    parts: groundFirst(all, parts),
    problems,
    wires: wires
      .filter((w) => w.from.ref && w.to.ref)
      .map((w) => ({
        owner: w.owner,
        wire: { id: w.id, from: w.from.ref!, to: w.to.ref!, color: w.color },
      })),
  };
}

/**
 * The simulator measures from the minus terminal of the first supply it finds,
 * so a supply standing on the ground rail has to come before one that is not.
 */
function groundFirst(all: ComponentInstance[], parts: Map<string, BenchPart>) {
  const grounded = all.filter((inst) => {
    const minus = leadsOf(inst)?.[1];
    return minus && "rail" in minus && minus.rail.startsWith("gnd");
  });
  const first = grounded.flatMap((inst) =>
    parts.has(inst.id) ? [inst.id] : [],
  );
  const ids = new Set([...first, ...parts.keys()]);
  return new Map([...ids].map((id) => [id, parts.get(id)!]));
}

/** Plan position of the instruments: one row behind the board, facing the student. */
const BENCH_ROW_Z = -7;

/**
 * Stands the instruments side by side in the order they plug in, each as near
 * to its own columns as its neighbours allow, so the leads run straight. Two
 * of a kind that no step shows together take turns on one spot.
 */
function placeInstruments(
  parts: Map<string, BenchPart>,
  ends: { owner: string; pin: PinRef; ref?: string }[],
  steps: Circuit["steps"],
) {
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const units = [...parts.values()]
    .filter((p) => {
      const entry = getEntry(p.type);
      if (entry?.offboard) p.pos = BOARD_AT[p.type];
      return entry?.placement === "offboard" && !entry.offboard;
    })
    .map((part) => {
      const own = ends.filter(
        (e) =>
          e.owner === part.id ||
          ("transformer" in e.pin && e.pin.transformer === part.id),
      );
      // rails can be reached from anywhere, so only the other leads count
      const strips = own.flatMap((e) =>
        e.ref && parseHole(e.ref)?.kind === "strip"
          ? [holePosition(parseHole(e.ref)!).x]
          : [],
      );
      const rails = own.flatMap((e) => ("rail" in e.pin ? [e.pin.col] : []));
      const pins = terminalCount(part);
      const middle = mean(
        Array.from(
          { length: pins },
          (_, i) => offboardTerminalPosition(0, i, { x: 0, z: 0 }).x,
        ),
      );
      const col = mean(strips.length ? strips : rails.length ? rails : [0]);
      const width = pins > 3 ? 2.5 * pins + 2 : pins > 2 ? 9 : 7;
      return { part, want: col - middle, col, width };
    })
    .sort((a, b) => a.col - b.col);
  const together = (a: BenchPart, b: BenchPart) =>
    steps.some((s) => s.show.includes(a.id) && s.show.includes(b.id));
  const row: {
    parts: BenchPart[];
    want: number;
    width: number;
  }[] = [];
  for (const { part, want, width } of units) {
    const spot = row.find(({ parts: [first, ...rest] }) =>
      [first, ...rest].every((p) => p.type === part.type && !together(p, part)),
    );
    if (spot) spot.parts.push(part);
    else row.push({ parts: [part], want, width });
  }

  // Neighbours that would overlap move as one group, centred on what they want.
  type Group = { units: typeof row; start: number; width: number };
  const groups: Group[] = [];
  const centre = (units: typeof row): Group => {
    let before = 0;
    const starts = units.map((u) => {
      const start = u.want - before;
      before += u.width;
      return start;
    });
    return { units, start: Math.max(mean(starts), 0), width: before };
  };
  for (const unit of row) {
    let group = centre([unit]);
    let last = groups[groups.length - 1];
    while (last && last.start + last.width > group.start) {
      groups.pop();
      group = centre([...last.units, ...group.units]);
      last = groups[groups.length - 1];
    }
    groups.push(group);
  }
  for (const { units, start } of groups) {
    let x = Math.round(start);
    for (const u of units) {
      for (const part of u.parts) part.pos = { x, z: BENCH_ROW_Z };
      x += u.width;
    }
  }
}

const placedCache = new WeakMap<Circuit, Placed>();

function placed(circuit: Circuit): Placed {
  let p = placedCache.get(circuit);
  if (!p) placedCache.set(circuit, (p = place(circuit)));
  return p;
}

/** What stops this lab from being placed; empty for a correct one. */
export function placementProblems(circuit: Circuit): string[] {
  return placed(circuit).problems;
}

/** Everything set on each part by the end of a step. */
function settingsAt(
  circuit: Circuit,
  stepIndex: number,
): Record<string, BenchParams> {
  const out: Record<string, BenchParams> = {};
  for (const step of circuit.bench!.steps.slice(0, stepIndex + 1)) {
    for (const [id, params] of Object.entries(step.set ?? {}))
      out[id] = { ...out[id], ...params };
  }
  return out;
}

/**
 * The complete circuit of one step, ready for the engine, the 3D bench, or
 * the simulator site. `knobs` are settings the student changed by hand.
 */
export function stepLayout(
  circuit: Circuit,
  stepIndex: number,
  knobs: Record<string, BenchParams> = {},
): CircuitLayout {
  const { board, parts, wires } = placed(circuit);
  const step = circuit.steps[stepIndex];
  const show = new Set(step?.show ?? []);
  const set = settingsAt(circuit, stepIndex);
  return {
    version: 1,
    name: `${circuit.title}, step ${stepIndex + 1}`,
    description: step?.title,
    board,
    components: [...parts.values()]
      .filter((p) => show.has(p.id))
      .map((p) => ({
        ...p,
        params: { ...p.params, ...set[p.id], ...knobs[p.id] },
      })),
    wires: wires
      .filter((w) => show.has(w.owner) && partsShown(w.wire, show))
      .map((w) => w.wire),
  };
}

/** Everything the experiment ever uses, for framing the bench once. */
export function wholeBench(circuit: Circuit): CircuitLayout {
  const { board, parts } = placed(circuit);
  return { version: 1, board, components: [...parts.values()], wires: [] };
}

/** A wire to an instrument that is not on the bench yet has nowhere to go. */
function partsShown(wire: Wire, show: ReadonlySet<string>): boolean {
  return [wire.from, wire.to].every((ref) => {
    const terminal = /^([A-Za-z]\w*):/.exec(ref);
    return !terminal || show.has(terminal[1]);
  });
}

/** The lab component a 3D object belongs to: a lead belongs to its instrument. */
export function ownerOf(circuit: Circuit, objectId: string): string {
  return (
    placed(circuit).wires.find((w) => w.wire.id === objectId)?.owner ?? objectId
  );
}
