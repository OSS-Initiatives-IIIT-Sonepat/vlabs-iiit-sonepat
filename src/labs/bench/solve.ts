// Runs the circuit engine for one lab step, in the browser.
//
// First as fast as the processor allows, until the start-up is over and the
// instruments have settled; from then on live, in step with the clock on the
// wall, for as long as the page shows it. A fast signal takes more steps per
// second than a page can spare, so there the live part runs in slow motion.

import { getEntry, paramOf } from "@/simulator/model/catalog";
import { SimEngine } from "@/simulator/sim/engine";
import {
  type CircuitLayout,
  type ComponentInstance,
  type ParamValue,
  type SimTelemetry,
} from "@/simulator/model/types";

import { RUNNERS } from "./programs";

/** Time steps per cycle of the fastest signal. */
const STEPS_PER_CYCLE = 200;
/** Long enough for the coupling and filter capacitors of these labs (s). */
const SETTLE = 1;
/** Big steps for the part where nothing oscillates. */
const SETTLE_DT = 1e-3;
/** Meters average over 0.1 s; two of those are free of the start-up. */
const METER_TIME = 0.25;
/** Signal cycles that pass before the scopes start recording. */
const LEAD_IN_CYCLES = 10;
/** Recording time in screens: one to show and room to find a trigger. */
const SCOPE_SCREENS = 2.5;
/** Time a logic circuit gets for each position of its input switches (s). */
const SWITCH_TIME = 0.02;
/** Time steps per screen division of a circuit that oscillates by itself. */
const STEPS_PER_DIV = 100;
/** Parts that can make a waveform without a signal going in. */
const SELF_RUNNING = ["ne555", "lm741"];
/** Short enough for the 490 Hz PWM of an Arduino. */
const SKETCH_DT = 1e-4;
/** Simulation steps between two looks at the clock. */
const CHUNK = 250;
/** The same while live, where the picture must stay smooth. */
const LIVE_CHUNK = 40;

type Phase = { time: number; dt: number; start?: () => void };

/** A logic IC, whose circuit settles at once and has no waveforms to record. */
export const isLogic = (type: string) => /^(sn74|cd4|adc)/.test(type);

/** The board runs a program, so time matters from the start. */
export const hasSketch = (layout: CircuitLayout) =>
  layout.components.some((c) => c.type in RUNNERS);

const num = (part: ComponentInstance, key: string) =>
  Number(paramOf(part.params, getEntry(part.type)!, key) ?? 0);

export class BenchRun {
  private readonly engine: SimEngine;
  private readonly phases: Phase[] = [];
  private left = 0;
  /** Time step of the live part. */
  private readonly liveDt: number;
  /** The input switch panel, if the circuit has one. */
  private readonly panel: string | undefined;
  /** Wall time not simulated yet (s). */
  private owed = 0;

  /**
   * `history` holds the input switch positions leading up to this step, oldest
   * first: a flip-flop shows what it was taught, not only what it is given.
   * `runFor` (s) takes a circuit with a sketch that far before it goes live.
   */
  constructor(
    layout: CircuitLayout,
    history: readonly string[] = [],
    runFor = 0,
  ) {
    const of = (...types: string[]) =>
      layout.components.filter((c) => types.includes(c.type));
    const mains = of("ac_source", "mains_transformer").filter(
      (c) => num(c, "voltage") > 0,
    );
    const signals = of("function_generator").filter(
      (c) => num(c, "amplitude") > 0,
    );
    this.engine = new SimEngine(layout);
    // A sketch is watched from its first line on, at the pace of the clock.
    if (hasSketch(layout)) {
      this.liveDt = SKETCH_DT;
      if (runFor) this.phases.push({ time: runFor, dt: SKETCH_DT });
      this.begin();
      return;
    }
    this.panel = of("logic_switches")[0]?.id;

    const frequencies = [...mains, ...signals].map((c) => num(c, "frequency"));
    const slowest = Math.min(...frequencies);
    const scopes = of("oscilloscope");
    const selfRunning =
      !frequencies.length &&
      scopes.length > 0 &&
      of(...SELF_RUNNING).length > 0;
    const dt = selfRunning
      ? Math.min(...scopes.map((c) => num(c, "timePerDiv"))) / STEPS_PER_DIV
      : 1 / (Math.max(...frequencies) * STEPS_PER_CYCLE);
    this.liveDt = frequencies.length || selfRunning ? dt : SETTLE_DT;
    /** Forget the start-up, then record a settled screenful. */
    const record: Phase = {
      time: Math.max(
        frequencies.length ? 3 / slowest : 0,
        ...scopes.map((c) => SCOPE_SCREENS * 10 * num(c, "timePerDiv")),
      ),
      dt,
      start: () => {
        for (const c of scopes)
          this.engine.setRuntimeParam(c.id, "timePerDiv", num(c, "timePerDiv"));
      },
    };
    if (this.panel || layout.components.some((c) => isLogic(c.type))) {
      const levels = history.length ? history : [undefined];
      for (const on of levels)
        this.phases.push({
          time: SWITCH_TIME,
          dt: SETTLE_DT,
          start: () => on !== undefined && this.setInputs(on),
        });
      if (of("voltmeter", "ammeter", "multimeter").length)
        this.phases.push({ time: METER_TIME, dt: SETTLE_DT });
    } else if (selfRunning) {
      // two screens to get going, then the picture
      this.phases.push({ time: 2 * record.time, dt }, record);
    } else if (mains.length) {
      // capacitors charge from the mains itself, so there is no shortcut
      this.phases.push({ time: SETTLE, dt });
      if (scopes.length) this.phases.push(record);
    } else {
      // reach the DC operating point with the generators quiet
      const loud = signals.map((c) => [c.id, num(c, "amplitude")] as const);
      for (const [id] of loud) this.engine.setRuntimeParam(id, "amplitude", 0);
      this.phases.push({ time: SETTLE, dt: SETTLE_DT });
      if (signals.length) {
        const meters = of("voltmeter", "ammeter", "multimeter").length
          ? METER_TIME
          : 0;
        this.phases.push({
          time: Math.max(LEAD_IN_CYCLES / slowest, meters),
          dt,
          start: () => {
            for (const [id, amplitude] of loud)
              this.engine.setRuntimeParam(id, "amplitude", amplitude);
          },
        });
      }
      if (scopes.length)
        this.phases.push(
          signals.length ? record : { ...record, time: 0.1, dt: SETTLE_DT },
        );
    }
    this.begin();
  }

  /** Turn a knob, press a button or type into the serial line, live. */
  set(id: string, key: string, value: ParamValue): void {
    this.engine.setRuntimeParam(id, key, value);
  }

  /** Move the input switches while the circuit runs. */
  setInputs(on: string): void {
    if (this.panel) this.engine.setRuntimeParam(this.panel, "on", on);
  }

  private begin() {
    const phase = this.phases[0];
    if (!phase) return;
    phase.start?.();
    this.left = Math.ceil(phase.time / phase.dt);
  }

  get done(): boolean {
    return this.phases.length === 0;
  }

  /** Work for about `budgetMs`, then hand the thread back. */
  work(budgetMs = Infinity): void {
    const deadline = performance.now() + budgetMs;
    while (!this.done) {
      const { dt } = this.phases[0];
      const n = Math.min(CHUNK, this.left);
      for (let i = 0; i < n; i++) this.engine.step(dt);
      this.left -= n;
      if (this.left <= 0) {
        this.phases.shift();
        this.begin();
      }
      if (performance.now() >= deadline) return;
    }
  }

  /** Run on by `seconds` of real time, or by as much of it as fits in `budgetMs`. */
  live(seconds: number, budgetMs: number): void {
    const deadline = performance.now() + budgetMs;
    this.owed += seconds;
    while (this.owed >= this.liveDt) {
      const n = Math.min(LIVE_CHUNK, Math.floor(this.owed / this.liveDt));
      for (let i = 0; i < n; i++) this.engine.step(this.liveDt);
      this.owed -= n * this.liveDt;
      if (performance.now() >= deadline) {
        this.owed = 0; // too much for this page: slow motion, never a backlog
        return;
      }
    }
  }

  /** Simulated time since the step was opened (s). */
  get time(): number {
    return this.engine.time;
  }

  telemetry(): SimTelemetry {
    return this.engine.telemetry();
  }
}

/** Settled readings of a circuit, in one go. For tests and scripts. */
export function solve(
  layout: CircuitLayout,
  history?: readonly string[],
  runFor?: number,
): SimTelemetry {
  const run = new BenchRun(layout, history, runFor);
  run.work();
  return run.telemetry();
}
