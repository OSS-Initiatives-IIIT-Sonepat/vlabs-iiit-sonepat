"use client";

// A lab step on the simulator's 3D bench, with real readings.
//
// Look and measure only: parts and wires come from the procedure and cannot be
// added, moved or removed. The student can turn the instruments' own knobs,
// and take the same circuit to the simulator site to change it freely.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  componentDisplayName,
  useLabInteraction,
} from "@/labs/lab-interaction";
import { NavPill, PILL_SURFACE_CLASS } from "@/labs/NavPill";
import { type Circuit } from "@/labs/types";
import { encodeLayout, SHARE_KEY } from "@/simulator/bridge/share";
import { getEntry, type ParamDef } from "@/simulator/model/catalog";
import {
  type ComponentInstance as BenchPart,
  type ParamValue,
  type SimTelemetry,
} from "@/simulator/model/types";
import { BreadboardScene } from "@/simulator/three/scene";

import {
  knobsOf,
  knobValue,
  nudge,
  ratingsOf,
  readingsOf,
  travelOf,
} from "./inspect";
import { BenchRun } from "./solve";
import { ownerOf, stepLayout, wholeBench } from "./to-layout";
import { type BenchParams } from "./types";

const SIMULATOR_URL =
  process.env.NEXT_PUBLIC_SIMULATOR_URL ??
  "https://vlabs-simulation.vercel.app";

/** Solver time per frame (ms); the rest of the frame belongs to the picture. */
const FRAME_BUDGET = 7;
/** The same once the readings have settled and the engine only keeps running. */
const LIVE_BUDGET = 2.5;
/** Time between two looks at the instruments (ms), as on a real meter. */
const REFRESH = 200;
/** The same while the readings are still climbing to their value. */
const REFRESH_SETTLING = 60;
/** Space the lab page's own cards take from the picture (px). */
const INSETS = { left: 300, right: 0, top: 72, bottom: 110 };
const NO_INSETS = { left: 0, right: 0, top: 0, bottom: 0 };

const CARD_CLASS =
  "bg-white/90 backdrop-blur-md border border-[var(--color-black-10)] rounded-[14px] shadow-[0_4px_24px_rgba(0,0,0,0.12),0_1px_3px_rgba(0,0,0,0.04)]";

type Knobs = Record<string, BenchParams>;

type Layout = ReturnType<typeof stepLayout>;
type Live = { layout: Layout; telemetry: SimTelemetry; time: number };

/**
 * The circuit engine, running in this page on this step's circuit while
 * `playing`. A turned knob starts it afresh; pausing holds the
 * readings where they are. With `once` it stops as soon as they have settled.
 */
function useEngine(
  layout: Layout,
  playing: boolean,
  once: boolean,
): Live | null {
  const [state, setState] = useState<Live | null>(null);
  const engine = useRef<{ layout: Layout; run: BenchRun } | null>(null);
  useEffect(() => {
    if (!playing) return;
    if (engine.current?.layout !== layout)
      engine.current = { layout, run: new BenchRun(layout) };
    const { run } = engine.current;
    let frame = 0;
    let last = performance.now();
    let shown = 0;
    const tick = (now: number) => {
      const settling = !run.done;
      if (settling) run.work(FRAME_BUDGET);
      // after a hidden tab the clock has jumped: do not chase it
      else run.live(Math.min(Math.max(now - last, 0), 100) / 1000, LIVE_BUDGET);
      last = now;
      const settled = settling && run.done;
      if (settled || now - shown >= (settling ? REFRESH_SETTLING : REFRESH)) {
        shown = now;
        setState({ layout, telemetry: run.telemetry(), time: run.time });
      }
      if (!run.done || !once) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [layout, playing, once]);
  // While running, the old readings stay up until the new circuit has its
  // first ones; a circuit that was never started has none.
  return playing || state?.layout === layout ? state : null;
}

/** Link that opens this exact circuit on the simulator site. */
function useSimulatorLink(layout: ReturnType<typeof stepLayout>): string {
  const [href, setHref] = useState(SIMULATOR_URL);
  useEffect(() => {
    let current = true;
    encodeLayout(layout)
      .then((code) => {
        if (current) setHref(`${SIMULATOR_URL}/#${SHARE_KEY}=${code}`);
      })
      .catch(() => undefined); // an old browser without CompressionStream: plain link
    return () => {
      current = false;
    };
  }, [layout]);
  return href;
}

export function BenchScene({
  circuit,
  activeStepIndex,
  preview = false,
}: {
  circuit: Circuit;
  activeStepIndex: number;
  /** Only the picture, for cards and thumbnails. */
  preview?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<BreadboardScene | null>(null);
  const { hovered, hover, unhover, selectedId, setSelectedId } =
    useLabInteraction();

  // Hand-turned knobs belong to the step they were turned in.
  const stepKey = `${circuit.id}/${activeStepIndex}`;
  const [turned, setTurned] = useState<{ step: string; knobs: Knobs }>({
    step: stepKey,
    knobs: {},
  });
  const knobs = turned.step === stepKey ? turned.knobs : undefined;
  const layout = useMemo(
    () => stepLayout(circuit, activeStepIndex, knobs),
    [circuit, activeStepIndex, knobs],
  );
  const turn = useCallback(
    (id: string, key: string, value: ParamValue) =>
      setTurned((prev) => {
        const now = prev.step === stepKey ? prev.knobs : {};
        return {
          step: stepKey,
          knobs: { ...now, [id]: { ...now[id], [key]: value } },
        };
      }),
    [stepKey],
  );

  // The student starts the circuit of each step; the next step stops it.
  const [startedStep, setStartedStep] = useState<string | null>(null);
  if (startedStep && startedStep !== stepKey) setStartedStep(null);
  const playing = startedStep === stepKey;
  const live = useEngine(layout, preview || playing, preview);
  const telemetry = live?.telemetry ?? null;
  const href = useSimulatorLink(layout);

  useEffect(() => {
    const scene = new BreadboardScene();
    scene.setViewOnly(true);
    scene.setRenderMode("performance");
    scene.setInsets(preview ? NO_INSETS : INSETS);
    scene.mount(hostRef.current!);
    sceneRef.current = scene;
    return () => {
      sceneRef.current = null;
      scene.dispose();
    };
  }, [preview]);

  useEffect(() => {
    if (preview) return;
    const find = (id: string) => {
      const owner = ownerOf(circuit, id);
      return circuit.components.some((c) => c.id === owner) ? owner : null;
    };
    sceneRef.current?.setCallbacks({
      onObjectClick: (id) => setSelectedId(find(id)),
      onBackgroundClick: () => setSelectedId(null),
      onObjectHover: (id) => {
        const owner = id && find(id);
        if (owner) hover(owner, "3d");
        else unhover("3d");
      },
    });
  }, [circuit, hover, unhover, setSelectedId, preview]);

  useEffect(
    () => sceneRef.current?.setHomeLayout(wholeBench(circuit)),
    [circuit, preview],
  );
  useEffect(() => sceneRef.current?.setLayout(layout), [layout, preview]);
  useEffect(
    () => sceneRef.current?.setTelemetry(telemetry),
    [telemetry, preview],
  );
  useEffect(
    () => sceneRef.current?.setHighlight(hovered?.id ?? null),
    [hovered, preview],
  );

  const parts = layout.components;
  const selectedPart = parts.find((p) => p.id === selectedId);
  const selected =
    selectedId && circuit.steps[activeStepIndex]?.show.includes(selectedId)
      ? circuit.components.find((c) => c.id === selectedId)
      : undefined;
  const focusId = selected?.id ?? null;
  useEffect(
    () => sceneRef.current?.setSelection(focusId ? [focusId] : []),
    [focusId, preview],
  );

  // A part that is not in the new step cannot stay open.
  useEffect(() => {
    if (selectedId && !focusId) setSelectedId(null);
  }, [selectedId, focusId, setSelectedId]);

  const at = parts.findIndex((p) => p.id === focusId);
  const cycle = useCallback(
    (by: number) => {
      if (parts.length)
        setSelectedId(
          parts[(Math.max(at, 0) + by + parts.length) % parts.length].id,
        );
    },
    [parts, at, setSelectedId],
  );
  useEffect(() => {
    if (!focusId) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      )
        return;
      if (e.key === "Escape") setSelectedId(null);
      if (e.key === "ArrowRight") cycle(1);
      if (e.key === "ArrowLeft") cycle(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusId, cycle, setSelectedId]);

  const nameOf = (id: string) => {
    const inst = circuit.components.find((c) => c.id === id);
    if (inst?.type === "resistor") {
      // a step may swap the value
      const part = parts.find((p) => p.id === id);
      return componentDisplayName({
        ...inst,
        ohms: Number(part?.params?.resistance ?? inst.ohms),
      });
    }
    return inst ? componentDisplayName(inst) : id;
  };

  const ac = parts.some(
    (p) =>
      ["ac_source", "mains_transformer"].includes(p.type) ||
      (p.type === "function_generator" &&
        Number(knobValue(p, "amplitude")) > 0),
  );
  const toRead =
    !playing && !live && !!circuit.bench?.steps[activeStepIndex]?.read;
  const instruments = parts.filter((p) => telemetry?.components[p.id]?.reading);
  const stepSettings = circuit.bench?.steps[activeStepIndex]?.set ?? {};
  const stepKnobs = parts.flatMap((part) => {
    const keys = Object.keys(stepSettings[part.id] ?? {});
    return knobsOf(part, keys).flatMap((def) =>
      def.kind === "number" && keys.includes(def.key) ? [{ part, def }] : [],
    );
  });
  const problems = [
    ...new Set(
      (telemetry?.issues ?? [])
        .filter((i) => i.level === "error")
        .map((i) => i.message),
    ),
  ];

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={hostRef} className="absolute inset-0" />

      {!preview && (
        <div className="pointer-events-none absolute bottom-6 left-[310px] flex max-w-[min(560px,calc(100vw-760px))] min-w-[300px] flex-col items-start gap-3 max-lg:left-4 max-lg:max-w-[calc(100vw-2rem)]">
          {selected && (
            <div className={`pointer-events-auto w-[300px] p-4 ${CARD_CLASS}`}>
              <p className="m-0 text-[13.5px] font-medium text-[var(--ink)]">
                {nameOf(selected.id)}
              </p>
              {selectedPart && (
                <PartValues
                  part={selectedPart}
                  telemetry={telemetry}
                  ac={ac}
                  used={Object.keys(stepSettings[selectedPart.id] ?? {})}
                  onTurn={turn}
                />
              )}
            </div>
          )}

          {!selected && stepKnobs.length > 0 && (
            <div
              className={`pointer-events-auto flex w-[300px] flex-col gap-3 p-4 ${CARD_CLASS}`}
            >
              {stepKnobs.map(({ part, def }) => (
                <Knob
                  key={`${part.id}.${def.key}`}
                  part={part}
                  def={def}
                  title={nameOf(part.id)}
                  onTurn={turn}
                />
              ))}
            </div>
          )}

          {problems.map((message) => (
            <p
              key={message}
              className={`pointer-events-auto m-0 px-4 py-2.5 text-[12.5px] text-[#b42318] ${CARD_CLASS}`}
            >
              {message}
            </p>
          ))}

          <div className="flex flex-wrap items-center gap-2">
            {parts.length > 0 && (
              <button
                type="button"
                onClick={() => setStartedStep(playing ? null : stepKey)}
                className={`pointer-events-auto relative flex h-[52px] cursor-pointer appearance-none items-center gap-2.5 rounded-full border-0 px-5 text-[13px] font-medium text-white shadow-[0_4px_24px_rgba(0,0,0,0.16)] transition-[background-color,opacity] hover:opacity-90 ${toRead ? "bg-[#2563eb]" : "bg-[var(--ink)]"}`}
              >
                {toRead && (
                  <span
                    aria-hidden
                    className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#2563eb]/40 [animation-duration:1.8s] motion-reduce:animate-none"
                  />
                )}
                <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden>
                  <path
                    d={
                      playing
                        ? "M1 1h3v12H1zM8 1h3v12H8z"
                        : "M1 0.5v13l10.5-6.5z"
                    }
                    fill="currentColor"
                  />
                </svg>
                {playing ? "Pause" : toRead ? "Play to take readings" : "Play"}
                {live && (
                  <span className="font-mono tabular-nums opacity-70">
                    {live.time.toFixed(1)} s
                  </span>
                )}
              </button>
            )}
            {selected ? (
              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className={`h-[52px] cursor-pointer appearance-none px-5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-white ${PILL_SURFACE_CLASS}`}
                >
                  Back
                </button>
                <NavPill
                  eyebrow={
                    at >= 0 ? `Component ${at + 1} of ${parts.length}` : "Wire"
                  }
                  label={nameOf(selected.id)}
                  onPrev={() => cycle(-1)}
                  onNext={() => cycle(1)}
                  prevLabel="Previous component"
                  nextLabel="Next component"
                />
              </div>
            ) : (
              <>
                {instruments.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    onPointerEnter={() => hover(p.id, "2d")}
                    onPointerLeave={() => unhover("2d")}
                    className={`pointer-events-auto cursor-pointer appearance-none px-3.5 py-2 text-left transition-colors hover:bg-white ${CARD_CLASS}`}
                  >
                    <span className="block text-[11px] text-[var(--ink-muted)]">
                      {nameOf(p.id)}
                    </span>
                    <span className="block font-mono text-[14px] tabular-nums text-[var(--ink)]">
                      {readingsOf(p, telemetry?.components[p.id], ac)[0]?.value}
                    </span>
                  </button>
                ))}
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`pointer-events-auto px-4 py-2.5 text-[12.5px] font-medium text-[var(--ink)] no-underline transition-colors hover:bg-white ${PILL_SURFACE_CLASS}`}
                >
                  Open in simulator
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

type OnTurn = (id: string, key: string, value: ParamValue) => void;

function PartValues({
  part,
  telemetry,
  ac,
  used,
  onTurn,
}: {
  part: BenchPart;
  telemetry: SimTelemetry | null;
  ac: boolean;
  used: string[];
  onTurn: OnTurn;
}) {
  const readings = [
    ...ratingsOf(part),
    ...readingsOf(part, telemetry?.components[part.id], ac),
  ];
  const knobs = knobsOf(part, used);
  return (
    <>
      {readings.length > 0 && (
        <dl className="m-0 mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
          {readings.map((r) => (
            <div key={r.label} className="contents">
              <dt className="text-[var(--ink-muted)]">
                {r.label.replace("_", "")}
              </dt>
              <dd className="m-0 text-right font-mono tabular-nums text-[var(--ink)]">
                {r.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {knobs.length > 0 && (
        <div className="mt-3 flex flex-col gap-3">
          {knobs.map((def) => (
            <Knob key={def.key} part={part} def={def} onTurn={onTurn} />
          ))}
        </div>
      )}
    </>
  );
}

const PREFIXES: [number, string][] = [
  [1e6, "M"],
  [1e3, "k"],
  [1, ""],
  [1e-3, "m"],
  [1e-6, "µ"],
];

function formatSetting(value: number, unit = ""): string {
  if (value === 0) return `0 ${unit}`;
  const [scale, prefix] =
    PREFIXES.find(([s]) => Math.abs(value) >= s * 0.9999) ??
    PREFIXES[PREFIXES.length - 1];
  return `${+(value / scale).toPrecision(4)} ${prefix}${unit}`;
}

function Knob({
  part,
  def,
  title,
  onTurn,
}: {
  part: BenchPart;
  def: ParamDef;
  title?: string;
  onTurn: OnTurn;
}) {
  const value = knobValue(part, def.key);
  // a resistor's name already is its value
  const label =
    title && def.key !== "resistance"
      ? `${title}: ${def.label.toLowerCase()}`
      : (title ?? def.label);
  if (def.kind === "select") {
    return (
      <label className="flex items-center justify-between gap-3 text-[12px] text-[var(--ink-muted)]">
        {label}
        <select
          value={String(value)}
          onChange={(e) => onTurn(part.id, def.key, e.target.value)}
          className="rounded-[6px] border border-[var(--color-black-10)] bg-white px-2 py-1 text-[12px] text-[var(--ink)]"
        >
          {def.options?.map((o) => (
            <option key={String(o)} value={String(o)}>
              {String(o)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return <NumberKnob part={part} def={def} label={label} onTurn={onTurn} />;
}

function NumberKnob({
  part,
  def,
  label,
  onTurn,
}: {
  part: BenchPart;
  def: ParamDef;
  label: string;
  onTurn: OnTurn;
}) {
  const travel = travelOf(getEntry(part.type)!.type, def);
  const n = Number(knobValue(part, def.key) ?? 0);
  const steps = travel.steps(n, 1);
  const [size, setSize] = useState(Math.min(1, steps.length - 1));
  const press = (by: -1 | 1) =>
    onTurn(part.id, def.key, nudge(travel, n, by, size));
  const step = formatSetting(steps[size], def.unit);
  const round =
    "flex h-7 w-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border border-[var(--color-black-10)] bg-white text-[16px] leading-none text-[var(--ink)] transition-colors hover:bg-[var(--color-black-10)] disabled:cursor-default disabled:opacity-35";
  return (
    <div className="text-[12px] text-[var(--ink-muted)]">
      <div className="flex items-baseline justify-between gap-3">
        {label}
        <span className="shrink-0 font-mono text-[12.5px] text-[var(--ink)] tabular-nums">
          {formatSetting(n, def.unit)}
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <button
          type="button"
          aria-label={`${label}: ${step} less`}
          disabled={nudge(travel, n, -1, size) === n}
          onClick={() => press(-1)}
          className={round}
        >
          −
        </button>
        <input
          type="range"
          aria-label={label}
          min={travel.min}
          max={travel.max}
          step={travel.step}
          value={travel.toSlider(n)}
          onChange={(e) =>
            onTurn(part.id, def.key, travel.fromSlider(Number(e.target.value)))
          }
          className="block min-w-0 flex-1 cursor-pointer accent-[var(--ink)]"
        />
        <button
          type="button"
          aria-label={`${label}: ${step} more`}
          disabled={nudge(travel, n, 1, size) === n}
          onClick={() => press(1)}
          className={round}
        >
          +
        </button>
        {steps.length > 1 && (
          <button
            type="button"
            title="How much − and + change the value"
            aria-label={`Step size ${step}, change`}
            onClick={() => setSize((size + 1) % steps.length)}
            className="w-[62px] shrink-0 cursor-pointer appearance-none rounded-[6px] border border-[var(--color-black-10)] bg-transparent px-1 py-1 text-center font-mono text-[11px] whitespace-nowrap text-[var(--ink-muted)] transition-colors hover:bg-white"
          >
            ±{step}
          </button>
        )}
      </div>
    </div>
  );
}
