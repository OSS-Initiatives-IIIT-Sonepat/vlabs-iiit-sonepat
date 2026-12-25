// What a digital lab takes for granted, made real for the engine: the supply
// jumpers of its ICs and the switches that set its inputs.

import {
  type Circuit,
  type ComponentInstance,
  type PinRef,
  type Step,
  type TiePin,
  type WireColor,
} from "@/labs/types";

import { CHIPS, chipColumns, pinPlace } from "./chips";
import { type BenchParams } from "./types";

/** `s0` → S0, `clk` → CLK, `and` → AND, `cout` → Cout. */
export const signalName = (id: string) =>
  /^([a-z]{1,2}\d*|clk|clr|stb|ack|load|new|and|not|xor|nand|nor|xnor)$/.test(
    id,
  )
    ? id.toUpperCase()
    : id.charAt(0).toUpperCase() + id.slice(1);

/** Id of the switch panel in every lab that has inputs. */
export const INPUTS = "inputs";

type WireInstance = Extract<ComponentInstance, { type: "wire" }>;
type Rail = Extract<PinRef, { rail: string }>["rail"];

type LabChip = ComponentInstance & { mountedAt: TiePin };
const isChip = (c: ComponentInstance): c is LabChip => c.type in CHIPS;

const isTie = (pin: PinRef): pin is TiePin => "row" in pin;
const usesRail = (inst: ComponentInstance, rail: Rail) =>
  inst.type === "wire"
    ? [inst.from, inst.to].some((p) => "rail" in p && p.rail === rail)
    : "terminals" in inst &&
      !!inst.terminals?.some((p) => "rail" in p && p.rail === rail);

/** Adds the parts to the circuit; each is shown together with `along`. */
type Extra = { part: ComponentInstance; along: string[] };

/** The rail of this polarity next to a chip's pin, at the pin's own column. */
function railAt(rail: Rail, chip: LabChip, pin: string) {
  const { side, column } = pinPlace(chip.type, pin);
  return {
    rail: `${rail.slice(0, 3)}_${side}` as Rail,
    col: chip.mountedAt.col + column,
  };
}

/**
 * The labs count a chip's pins from the top left, which no real package does:
 * a hole named by a chip's column moves to where that pin really is, and a
 * supply jumper starts from the rail right next to its pin.
 */
function turnChips(all: ComponentInstance[]): ComponentInstance[] {
  const chips = all.filter(isChip);
  const hole = (pin: PinRef): PinRef => {
    if (!isTie(pin)) return pin;
    const chip = chips.find(
      ({ type, mountedAt: { col } }) =>
        pin.col >= col && pin.col < col + chipColumns(type),
    );
    if (!chip) return pin;
    const { col } = chip.mountedAt;
    return { ...pin, col: 2 * col + chipColumns(chip.type) - 1 - pin.col };
  };
  const rail = (pin: PinRef, other: PinRef): PinRef => {
    const chip = "ic" in other && chips.find((c) => c.id === other.ic);
    if (!chip || !("rail" in pin) || !("ic" in other)) return pin;
    return { ...pin, ...railAt(pin.rail, chip, other.pin) };
  };
  return all.map((c) => {
    if (c.type === "wire")
      return {
        ...c,
        from: rail(hole(c.from), c.to),
        to: rail(hole(c.to), c.from),
      };
    if (c.type === "function-generator" && c.probes)
      return { ...c, probes: c.probes.map(hole) as typeof c.probes };
    return c;
  });
}

/** A supply, and a VCC and GND jumper for every IC the lab leaves unpowered. */
function power(circuit: Circuit, board: string): Extra[] {
  const all = circuit.components;
  const chips = all.filter(isChip);
  const chipIds = chips.map((c) => c.id);
  const out: Extra[] = [];
  const wire = (
    id: string,
    color: WireColor,
    from: PinRef,
    to: PinRef,
    along: string[],
  ) => out.push({ part: { id, type: "wire", color, from, to }, along });

  if (!all.some((c) => c.type === "dc-jack" || c.type === "battery"))
    out.push({
      part: {
        id: "psu",
        type: "dc-jack",
        label: "+5 V",
        mountedAt: { board, col: 1, row: "a" },
        terminals: [
          { board, rail: "vcc_top", col: 1 },
          { board, rail: "gnd_top", col: 1 },
        ],
      },
      along: chipIds,
    });
  for (const chip of chips) {
    for (const [pin, rail, color] of [
      ["VCC", "vcc_top", "red"],
      ["GND", "gnd_top", "black"],
      ...(CHIPS[chip.type].high ?? []).map(
        (pin) => [pin, "vcc_top", "red"] as const,
      ),
    ] as const) {
      const powered = all.some(
        (w) =>
          w.type === "wire" &&
          [w.from, w.to].some(
            (p) => "ic" in p && p.ic === chip.id && p.pin.toUpperCase() === pin,
          ),
      );
      if (!powered)
        wire(
          `${pin.toLowerCase()}_${chip.id}`,
          color,
          { board, ...railAt(rail, chip, pin) },
          { ic: chip.id, pin },
          [chip.id],
        );
    }
  }
  // the supply stands on the top rails: join the bottom ones that are used
  const parts = [...all, ...out.map((e) => e.part)];
  for (const [bot, top, color] of [
    ["vcc_bot", "vcc_top", "red"],
    ["gnd_bot", "gnd_top", "black"],
  ] as const) {
    const joined = parts.some((p) => usesRail(p, bot) && usesRail(p, top));
    const users = parts.filter((p) => usesRail(p, bot));
    if (!joined && users.length)
      wire(
        `link_${bot}`,
        color,
        { board, rail: top, col: 60 },
        { board, rail: bot, col: 60 },
        // a jumper added above comes along with its IC
        users.flatMap((p) => out.find((e) => e.part === p)?.along ?? [p.id]),
      );
  }
  return out;
}

/** The tie column of each input a step may set, by the `w_<input>_…` wire ids. */
function inputWires(circuit: Circuit): Map<string, WireInstance[]> {
  const names = new Set(
    circuit.steps.flatMap((s) => Object.keys(s.activeInputs ?? {})),
  );
  const found = new Map<string, WireInstance[]>();
  for (const name of names) {
    const wires = circuit.components.filter(
      (c): c is WireInstance =>
        c.type === "wire" &&
        isTie(c.from) &&
        c.id.split("_")[1]?.toLowerCase() === name.toLowerCase(),
    );
    if (wires.length) found.set(name, wires);
  }
  // in the order they enter the board, so the leads of the panel never cross
  const column = ([, [wire]]: [string, WireInstance[]]) =>
    (wire.from as TiePin).col;
  return new Map([...found].sort((a, b) => column(a) - column(b)));
}

/** The levels on the switch panel in each step; an input keeps its last one. */
function levels(steps: readonly Step[], names: readonly string[]): string[] {
  const now: Record<string, 0 | 1> = {};
  return steps.map((step) => {
    Object.assign(now, step.activeInputs);
    return names.map((n) => now[n] ?? 0).join("");
  });
}

export function completeBench(lab: Circuit): Circuit {
  const { bench } = lab;
  const board = lab.components.find((c) => c.type.endsWith("breadboard"));
  const digital =
    lab.components.some((c) => c.type in CHIPS) || inputWires(lab).size > 0;
  if (!bench || !board || !digital) return lab;
  const circuit = { ...lab, components: turnChips(lab.components) };

  const extra = power(circuit, board.id);
  const inputs = inputWires(circuit);
  const names = [...inputs.keys()];
  if (names.length)
    extra.push({
      part: {
        id: INPUTS,
        type: "logic-switches",
        labels: names.map(signalName),
        leads: [
          { board: board.id, rail: "gnd_top", col: 1 },
          ...[...inputs.values()].map(([first]) => first.from),
        ],
        colors: ["black", ...[...inputs.values()].map(([w]) => w.color)],
      },
      along: [...inputs.values()].flat().map((w) => w.id),
    });

  const on = levels(circuit.steps, names);
  return {
    ...circuit,
    components: [...circuit.components, ...extra.map((e) => e.part)],
    steps: circuit.steps.map((step) => {
      const shown = new Set(step.show);
      return {
        ...step,
        show: [
          ...step.show,
          ...extra
            .filter((e) => e.along.some((id) => shown.has(id)))
            .map((e) => e.part.id),
        ],
      };
    }),
    bench: {
      ...bench,
      parts: {
        // logic runs on 5 V: nothing to turn up first
        ...Object.fromEntries(
          [...circuit.components, ...extra.map((e) => e.part)]
            .filter((c) => c.type === "dc-jack" || c.type === "battery")
            .map((c) => [c.id, { params: { voltage: 5 } }]),
        ),
        ...bench.parts,
      },
      steps: bench.steps.map((step, i) => ({
        ...step,
        set: {
          ...step.set,
          ...(names.length ? { [INPUTS]: { on: on[i] } as BenchParams } : {}),
        },
      })),
    },
  };
}

/**
 * The switch positions a student has gone through by the end of a step, which
 * a flip-flop remembers. A clock that is high twice in a row was low between.
 */
export function inputHistory(circuit: Circuit, stepIndex: number): string[] {
  const panel = circuit.components.find((c) => c.type === "logic-switches");
  if (!panel || panel.type !== "logic-switches") return [];
  const clock = panel.labels.findIndex((l) => /^cl(oc)?k$/i.test(l));
  const withClock = (on: string, level: "0" | "1") =>
    on.slice(0, clock) + level + on.slice(clock + 1);
  const out: string[] = [];
  for (const step of circuit.bench!.steps.slice(0, stepIndex + 1)) {
    const on = String(step.set?.[INPUTS]?.on ?? "");
    const last = out[out.length - 1];
    for (let n = Number(step.pulse ?? 0); n > 0; n--)
      out.push(on, withClock(on, "1"), on);
    if (step.pulse || on === last) continue;
    if (clock >= 0 && last?.[clock] === "1" && on[clock] === "1")
      out.push(withClock(on, "0"));
    out.push(on);
  }
  return out;
}
