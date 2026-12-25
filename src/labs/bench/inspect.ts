// What the part card shows: electrical values and the settings a student may turn.

import {
  getEntry,
  paramOf,
  type CatalogEntry,
  type ParamDef,
} from "@/simulator/model/catalog";
import {
  type ComponentInstance,
  type ComponentTelemetry,
  type Wire,
} from "@/simulator/model/types";
import { DIODE_MODELS, modelOf } from "@/simulator/model/device-models";
import { formatReading } from "@/simulator/sim/bench-devices";

export type Reading = { label: string; value: string };

/** Smaller than this is solver noise, not a value (V, A, W). */
const NOISE: Record<string, number> = { V: 1e-4, A: 1e-8, W: 1e-8 };

function show(value: number, unit: string): string {
  return formatReading(Math.abs(value) < NOISE[unit] ? 0 : value, unit);
}

/** Voltages on the header pins of a board that something is plugged into. */
function pinsInUse(
  id: string,
  t: ComponentTelemetry,
  wires: readonly Wire[],
): Reading[] {
  const mine = wires
    .flatMap((w) => [w.from, w.to])
    .filter((ref) => ref.startsWith(`${id}:`))
    .map((ref) => ref.slice(id.length + 1));
  return [...new Set(mine)]
    .filter((pin) => !pin.startsWith("GND"))
    .map((pin) => ({
      label: /^D\d/.test(pin) ? `Pin ${pin.slice(1)}` : `Pin ${pin}`,
      value: show(t.pinVoltages[pin], "V"),
    }));
}

/** Instantaneous values mean nothing for a part that carries AC, so `ac` hides them. */
export function readingsOf(
  part: ComponentInstance,
  t: ComponentTelemetry | undefined,
  ac: boolean,
  wires: readonly Wire[] = [],
): Reading[] {
  if (!t) return [];
  if (t.board) return pinsInUse(part.id, t, wires);
  if (t.reading) return [{ label: "Reading", value: t.reading.text }];
  const entry = getEntry(part.type);
  if (!entry || ac) return [];
  const v = t.pinVoltages;
  const out: Reading[] = [];
  const add = (label: string, value: number | undefined, unit: string) => {
    if (value !== undefined && Number.isFinite(value))
      out.push({ label, value: show(value, unit) });
  };
  if ("collector" in v) {
    add("V_BE", v.base - v.emitter, "V");
    add("V_CE", v.collector - v.emitter, "V");
    add("I_C", t.current, "A");
  } else if ("drain" in v) {
    add("V_GS", v.gate - v.source, "V");
    add("V_DS", v.drain - v.source, "V");
    add("I_D", t.current, "A");
  } else if (entry.pins.length === 2) {
    const [a, b] = entry.pins;
    add("Voltage", v[a] - v[b], "V");
    add("Current", t.current, "A");
    add("Power", t.power, "W");
  }
  return out;
}

/** What the part is rated for, as its datasheet says; known before it runs. */
export function ratingsOf(part: ComponentInstance): Reading[] {
  if (part.type === "zener")
    return [{ label: "Zener voltage", value: `${knobValue(part, "vz")} V` }];
  if (part.type === "diode") {
    const { vbr } = modelOf(DIODE_MODELS, String(knobValue(part, "model")));
    return [{ label: "Breakdown voltage", value: `${vbr} V` }];
  }
  return [];
}

/** Settings on the part's own front panel, plus any the current step works with. */
export function knobsOf(
  part: ComponentInstance,
  used: readonly string[] = [],
): ParamDef[] {
  return (getEntry(part.type)?.params ?? []).filter(
    (p) =>
      (p.runtime || used.includes(p.key)) &&
      (p.kind === "number" || p.kind === "select"),
  );
}

export function knobValue(part: ComponentInstance, key: string) {
  return paramOf(part.params, getEntry(part.type) as CatalogEntry, key);
}

/** Slider travel that suits these labs; the catalog's own limits are far wider. */
const TRAVEL: Record<string, { min: number; max: number; step: number }> = {
  "power_supply.voltage": { min: 0, max: 30, step: 0.01 },
  "ac_source.voltage": { min: 0, max: 24, step: 0.1 },
  "mains_transformer.voltage": { min: 0, max: 24, step: 0.1 },
  "function_generator.amplitude": { min: 0, max: 5, step: 0.001 },
  "function_generator.offset": { min: -5, max: 5, step: 0.05 },
};

/** Values spread over decades: the slider moves through the exponent. */
const DECADES: Record<string, [number, number]> = {
  frequency: [1, 1e5],
  timePerDiv: [1e-6, 0.1],
  resistance: [100, 1e6],
};

export type Travel = {
  min: number;
  max: number;
  step: number;
  toSlider: (value: number) => number;
  fromSlider: (position: number) => number;
  /** How far one press of − or + goes from `value`: fine, middle, coarse. */
  steps: (value: number, by: -1 | 1) => number[];
};

export function travelOf(type: string, def: ParamDef): Travel {
  const decades = DECADES[def.key];
  if (decades) {
    return {
      min: Math.log10(decades[0]),
      max: Math.log10(decades[1]),
      step: 0.01,
      toSlider: (v) => Math.log10(Math.max(v, decades[0])),
      fromSlider: (p) => +(10 ** p).toPrecision(3),
      // one unit in the third, second or first digit of the value
      steps: (v, by) => {
        const top = 10 ** Math.floor(Math.log10(v) + 1e-9);
        // from 1 kHz a coarse step down is 100 Hz, not all of it
        return [top / 100, top / 10, by < 0 && v < 1.5 * top ? top / 10 : top];
      },
    };
  }
  const linear = TRAVEL[`${type}.${def.key}`] ?? {
    min: def.min ?? 0,
    max: def.max ?? 10,
    step: def.step ?? 0.01,
  };
  const steps = [1, 10, 100]
    .map((n) => n * linear.step)
    .filter((s) => s <= (linear.max - linear.min) / 5);
  return {
    ...linear,
    toSlider: (v) => v,
    fromSlider: (p) => p,
    steps: () => steps,
  };
}

/** The value one press of − or + away, kept on the knob's travel. */
export function nudge(
  travel: Travel,
  value: number,
  by: -1 | 1,
  size: number,
): number {
  const next = value + by * travel.steps(value, by)[size];
  const low = travel.fromSlider(travel.min);
  const high = travel.fromSlider(travel.max);
  return +Math.min(Math.max(next, low), high).toPrecision(9);
}
