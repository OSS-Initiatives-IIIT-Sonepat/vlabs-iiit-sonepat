"use client";

import { useMemo, useState } from "react";

import { MathText } from "@/ui/Math";

import { Barred } from "./Barred";
import { DiagramFigure } from "./DiagramFigure";
import { startValues } from "./model-lab";
import { PlotFigure, short } from "./PlotFigure";
import { MODELS } from "./registry";
import { TimingFigure } from "./TimingFigure";
import {
  type Control,
  type Model,
  type Reading,
  type TableView,
  type TextView,
  type Value,
} from "./types";

const PANEL =
  "bg-white rounded-[20px] border border-black/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]";
const PILL =
  "cursor-pointer rounded-full border px-3 py-1 font-sans text-[12.5px] transition-colors";

const TONE_CLASS = {
  active: "bg-[#e8f1fc]",
  done: "bg-[#e9f6eb]",
  wrong: "bg-[#fdeeee]",
  amber: "bg-[#fff3d1]",
  faint: "text-[var(--ink-subtle)]",
};

function show(r: Reading): string {
  if (typeof r.value === "string") return r.value;
  const n =
    r.digits === undefined
      ? short(r.value)
      : r.value.toFixed(r.digits).replace("-", "−");
  return r.unit ? `${n} ${r.unit}` : n;
}

function ControlRow({
  control: c,
  value,
  checked,
  onChange,
}: {
  control: Control;
  value: Value;
  /** The answers are being shown. */
  checked: boolean;
  onChange: (v: Value) => void;
}) {
  const isQuestion = "answer" in c && c.answer !== undefined;
  const right = isQuestion && value === c.answer;
  const verdict = checked && isQuestion && (
    <p
      className={`m-0 mt-1 font-sans text-[12px] leading-[1.5] ${right ? "text-[#006e12]" : "text-[#a8201f]"}`}
    >
      {right ? "✓ Right. " : "✗ Not yet. "}
      {"why" in c && c.why}
    </p>
  );
  if (c.kind === "range")
    return (
      <label className="block font-sans text-[12.5px] text-[var(--ink)]">
        <span className="flex justify-between gap-2">
          <span>{c.label}</span>
          <span className="font-medium tabular-nums">
            {short(Number(value))}
            {c.unit ? ` ${c.unit}` : ""}
          </span>
        </span>
        <input
          type="range"
          className="mt-1 w-full accent-[#257de0]"
          min={c.min}
          max={c.max}
          step={c.step}
          value={Number(value)}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </label>
    );
  if (c.kind === "check")
    return (
      <div>
        <label className="flex cursor-pointer items-start gap-2 font-sans text-[12.5px] leading-[1.5] text-[var(--ink)]">
          <input
            type="checkbox"
            className="mt-[3px] accent-[#257de0]"
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
          />
          {c.label}
        </label>
        {verdict}
      </div>
    );
  if (c.kind === "events") {
    const list = String(value).split(",").filter(Boolean);
    return (
      <div className="font-sans text-[12.5px] text-[var(--ink)]">
        <div className="mb-1.5">{c.label}</div>
        <div className="flex flex-wrap gap-1.5">
          {c.options.map(([v, words]) => (
            <button
              key={v}
              type="button"
              className={`${PILL} border-black/[0.12] bg-white text-[var(--ink)] hover:bg-black/[0.04]`}
              onClick={() => onChange([...list, v].join(","))}
            >
              {words}
            </button>
          ))}
          <button
            type="button"
            disabled={!list.length}
            className={`${PILL} border-transparent bg-black/[0.05] text-[var(--ink-muted)] disabled:opacity-40`}
            onClick={() => onChange(list.slice(0, -1).join(","))}
          >
            Undo
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="font-sans text-[12.5px] text-[var(--ink)]">
      <label className="block leading-[1.5]">
        {c.label}
        <select
          className="mt-1 block w-full rounded-lg border border-black/[0.12] bg-white px-2 py-1.5 font-sans text-[12.5px] text-[var(--ink)]"
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
        >
          {c.options.map(([v, words]) => (
            <option key={v} value={v}>
              {words}
            </option>
          ))}
        </select>
      </label>
      {verdict}
    </div>
  );
}

function TableFigure({ view }: { view: TableView }) {
  return (
    <figure className="m-0">
      <figcaption className="mb-1 font-sans text-[12.5px] font-medium text-[var(--ink)]">
        <Barred text={view.title} />
      </figcaption>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-sans text-[12.5px] text-[var(--ink)]">
          <thead>
            <tr>
              {view.headers.map((h) => (
                <th
                  key={h}
                  className="border-b border-black/[0.12] px-2 py-1.5 text-left font-medium text-[var(--ink-muted)]"
                >
                  <MathText text={h} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.rows.map((row, i) => (
              <tr
                key={i}
                className={view.marked?.includes(i) ? "bg-[#e8f1fc]" : ""}
              >
                {row.map((cell, k) => (
                  <td
                    key={k}
                    className="border-b border-black/[0.06] px-2 py-1.5 tabular-nums"
                  >
                    {typeof cell === "number" ? (
                      short(cell)
                    ) : (
                      <Barred text={cell} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

function TextFigure({ view }: { view: TextView }) {
  return (
    <figure className="m-0">
      <figcaption className="mb-1 font-sans text-[12.5px] font-medium text-[var(--ink)]">
        <Barred text={view.title} />
      </figcaption>
      <div
        className={`rounded-lg bg-[#fafafa] py-2 text-[var(--ink)] ${view.mono ? "font-mono text-[12px] leading-5 whitespace-pre-wrap" : "font-sans text-[12.5px] leading-[1.6]"}`}
      >
        {view.lines.map((l, i) => (
          <div key={i} className={`px-3 ${l.tone ? TONE_CLASS[l.tone] : ""}`}>
            {l.text || " "}
          </div>
        ))}
      </div>
    </figure>
  );
}

function Bench({
  model,
  stepIndex,
}: {
  model: Model;
  stepIndex: number | null;
}) {
  const start = useMemo(
    () =>
      stepIndex === null ? startValues(model.controls) : model.steps[stepIndex],
    [model, stepIndex],
  );
  const [values, setValues] = useState(start);
  const [checked, setChecked] = useState(false);
  // a new step sets the controls, as its text says
  const [from, setFrom] = useState(start);
  if (from !== start) {
    setFrom(start);
    setValues(start);
    setChecked(false);
  }
  const { views, readings } = useMemo(
    () => model.compute(values),
    [model, values],
  );
  const questions = model.controls.some(
    (c) => "answer" in c && c.answer !== undefined,
  );
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 xl:flex-row">
      <div
        className={`${PANEL} flex max-h-[45%] w-full shrink-0 flex-col gap-3 overflow-y-auto p-4 xl:order-2 xl:max-h-none xl:w-[272px]`}
      >
        {model.controls.map((c) => (
          <ControlRow
            key={c.id}
            control={c}
            value={values[c.id]}
            checked={checked}
            onChange={(v) => {
              setValues({ ...values, [c.id]: v });
              setChecked(false);
            }}
          />
        ))}
        <div className="flex gap-2">
          {questions && (
            <button
              type="button"
              className={`${PILL} border-transparent bg-[var(--color-blue)] text-white`}
              onClick={() => setChecked(true)}
            >
              Check answers
            </button>
          )}
          <button
            type="button"
            className={`${PILL} border-black/[0.12] bg-white text-[var(--ink)]`}
            onClick={() => {
              setValues(start);
              setChecked(false);
            }}
          >
            Reset
          </button>
        </div>
        <dl
          className="m-0 grid grid-cols-2 gap-2 border-t border-black/[0.06] pt-3 font-sans"
          aria-live="polite"
        >
          {readings.map((r) => (
            <div
              key={r.id}
              className={
                typeof r.value === "string" && r.value.length > 14
                  ? "col-span-2"
                  : ""
              }
            >
              <dt className="text-[11.5px] text-[var(--ink-muted)]">
                <Barred text={r.label} />
              </dt>
              <dd className="m-0 text-[14px] font-medium text-[var(--ink)]">
                <Barred text={show(r)} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div
        className={`${PANEL} flex min-h-0 min-w-0 flex-1 flex-col gap-5 overflow-y-auto p-4`}
      >
        {views.map((view, i) => {
          if (view.kind === "plot") return <PlotFigure key={i} view={view} />;
          if (view.kind === "diagram")
            return <DiagramFigure key={i} view={view} />;
          if (view.kind === "timing")
            return <TimingFigure key={i} view={view} />;
          if (view.kind === "table") return <TableFigure key={i} view={view} />;
          return <TextFigure key={i} view={view} />;
        })}
      </div>
    </div>
  );
}

/** The workbench of a model lab. `stepIndex` is null outside the procedure. */
export function ModelBench({
  labId,
  stepIndex,
}: {
  labId: string;
  stepIndex: number | null;
}) {
  const model = MODELS[labId];
  return model ? (
    <Bench key={labId} model={model} stepIndex={stepIndex} />
  ) : null;
}
