"use client";

import { useId, useState, type PointerEvent } from "react";

import { type Axis, type PlotView, type Point } from "./types";

/** Validated for neighbours and for all pairs of the first three. */
export const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600"];
const GRID = "#e8e8e8";
const TEXT = { fontFamily: "inherit", fontSize: 11 } as const;

const W = 640;
const PAD = { left: 56, right: 16, top: 12, bottom: 40 };

/** Round tick values, about `n` of them. */
function ticksOf(axis: Axis, n: number): number[] {
  if (axis.ticks) return [...axis.ticks];
  if (axis.log) {
    const out: number[] = [];
    const [lo, hi] = [axis.min, axis.max].map((v) => Math.log10(v));
    const step = Math.max(1, Math.ceil((hi - lo) / n));
    for (let e = Math.ceil(lo - 1e-9); e <= hi + 1e-9; e += step)
      out.push(10 ** e);
    return out;
  }
  const raw = (axis.max - axis.min) / n;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = p * [1, 2, 5, 10].find((m) => m * p >= raw)!;
  const out: number[] = [];
  for (
    let k = Math.ceil(axis.min / step - 1e-9);
    k * step <= axis.max + 1e-9 * step;
    k++
  )
    out.push(+(k * step).toPrecision(12));
  return out;
}

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
export function short(v: number): string {
  if (v === 0) return "0";
  const a = Math.abs(v);
  if (a >= 1e5 || a < 1e-3) {
    const e = Math.floor(Math.log10(a) + 1e-9);
    const m = +(v / 10 ** e).toPrecision(3);
    const power = `10${e < 0 ? "⁻" : ""}${[...String(Math.abs(e))].map((d) => SUP[+d]).join("")}`;
    return m === 1 ? power : m === -1 ? `−${power}` : `${m} × ${power}`;
  }
  return String(+v.toPrecision(4)).replace("-", "−");
}

export function PlotFigure({ view }: { view: PlotView }) {
  const clip = useId();
  const [hover, setHover] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const H = view.height ?? 230;
  const inner = { w: W - PAD.left - PAD.right, h: H - PAD.top - PAD.bottom };
  const part = (axis: Axis, v: number) =>
    axis.log
      ? (Math.log10(Math.max(v, 1e-300)) - Math.log10(axis.min)) /
        (Math.log10(axis.max) - Math.log10(axis.min))
      : (v - axis.min) / (axis.max - axis.min);
  const px = (v: number) => PAD.left + part(view.x, v) * inner.w;
  const py = (v: number) => PAD.top + (1 - part(view.y, v)) * inner.h;
  const colour = (i: number) => SERIES[(view.series[i].color ?? i + 1) - 1];
  const zero = Math.min(
    Math.max(view.y.log ? view.y.min : 0, view.y.min),
    view.y.max,
  );

  const nearest = (points: readonly Point[], x: number) =>
    points.reduce((a, b) =>
      Math.abs(px(b[0]) - px(x)) < Math.abs(px(a[0]) - px(x)) ? b : a,
    );
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const f = (((e.clientX - box.left) / box.width) * W - PAD.left) / inner.w;
    if (f < 0 || f > 1) return setHover(null);
    const { min, max, log } = view.x;
    setHover(log ? min * (max / min) ** f : min + f * (max - min));
  };
  const read =
    hover === null ? null : view.series.map((s) => nearest(s.points, hover));
  const tableX = [...new Set(view.series[0].points.map((p) => p[0]))].filter(
    (_, i, all) => i % Math.ceil(all.length / 24) === 0,
  );

  return (
    <figure className="m-0">
      <figcaption className="mb-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-[12.5px] text-[var(--ink)]">
        <span className="font-medium">{view.title}</span>
        {view.series.length > 1 &&
          view.series.map((s, i) => (
            <span
              key={s.name}
              className="flex items-center gap-1.5 text-[var(--ink-muted)]"
            >
              <span
                aria-hidden
                className={
                  s.style === "dots" || s.style === "stem"
                    ? "h-2 w-2 rounded-full"
                    : "h-0.5 w-4 rounded"
                }
                style={{ background: colour(i) }}
              />
              {s.name}
            </span>
          ))}
        <button
          type="button"
          onClick={() => setAsTable(!asTable)}
          className="ml-auto cursor-pointer rounded-full border border-black/[0.1] bg-white px-2.5 py-0.5 font-sans text-[11px] text-[var(--ink-muted)]"
        >
          {asTable ? "Show plot" : "Show values"}
        </button>
      </figcaption>
      {asTable ? (
        <div className="max-h-[230px] overflow-auto">
          <table className="w-full border-collapse font-sans text-[12px] text-[var(--ink)]">
            <thead>
              <tr>
                {[view.x.label, ...view.series.map((s) => s.name)].map((h) => (
                  <th
                    key={h}
                    className="border-b border-black/[0.1] px-2 py-1 text-left font-medium"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableX.map((x) => (
                <tr key={x}>
                  <td className="px-2 py-0.5 tabular-nums">{short(x)}</td>
                  {view.series.map((s) => (
                    <td key={s.name} className="px-2 py-0.5 tabular-nums">
                      {short(nearest(s.points, x)[1])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="block h-auto w-full"
            role="img"
            aria-label={`${view.title}: ${view.series.map((s) => s.name).join(", ")}`}
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          >
            <clipPath id={clip}>
              <rect
                x={PAD.left - 5}
                y={PAD.top - 5}
                width={inner.w + 10}
                height={inner.h + 10}
              />
            </clipPath>
            {ticksOf(view.y, 5).map((t) => (
              <g key={t}>
                <line
                  x1={PAD.left}
                  x2={W - PAD.right}
                  y1={py(t)}
                  y2={py(t)}
                  stroke={GRID}
                />
                <text
                  x={PAD.left - 7}
                  y={py(t) + 4}
                  textAnchor="end"
                  fill="#666"
                  {...TEXT}
                >
                  {short(t)}
                </text>
              </g>
            ))}
            {ticksOf(view.x, 8).map((t) => (
              <g key={t}>
                <line
                  x1={px(t)}
                  x2={px(t)}
                  y1={H - PAD.bottom}
                  y2={H - PAD.bottom + 4}
                  stroke="#aaa"
                />
                <text
                  x={px(t)}
                  y={H - PAD.bottom + 16}
                  textAnchor="middle"
                  fill="#666"
                  {...TEXT}
                >
                  {short(t)}
                </text>
              </g>
            ))}
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={H - PAD.bottom}
              y2={H - PAD.bottom}
              stroke="#aaa"
            />
            <text
              x={PAD.left + inner.w / 2}
              y={H - 6}
              textAnchor="middle"
              fill="#444"
              {...TEXT}
            >
              {view.x.label}
            </text>
            <text
              transform={`translate(12 ${PAD.top + inner.h / 2}) rotate(-90)`}
              textAnchor="middle"
              fill="#444"
              {...TEXT}
            >
              {view.y.label}
            </text>
            {view.marks?.map((m) =>
              m.axis === "x" ? (
                <g key={m.label}>
                  <line
                    x1={px(m.value)}
                    x2={px(m.value)}
                    y1={PAD.top}
                    y2={H - PAD.bottom}
                    stroke="#666"
                    strokeWidth={1.5}
                    strokeDasharray="6 4"
                  />
                  <text
                    x={px(m.value) + (part(view.x, m.value) > 0.8 ? -5 : 5)}
                    y={PAD.top + 10}
                    textAnchor={part(view.x, m.value) > 0.8 ? "end" : "start"}
                    fill="#444"
                    {...TEXT}
                  >
                    {m.label}
                  </text>
                </g>
              ) : (
                <g key={m.label}>
                  <line
                    x1={PAD.left}
                    x2={W - PAD.right}
                    y1={py(m.value)}
                    y2={py(m.value)}
                    stroke="#666"
                    strokeWidth={1.5}
                    strokeDasharray="6 4"
                  />
                  <text
                    x={W - PAD.right - 4}
                    y={py(m.value) - 5}
                    textAnchor="end"
                    fill="#444"
                    {...TEXT}
                  >
                    {m.label}
                  </text>
                </g>
              ),
            )}
            <g clipPath={`url(#${clip})`}>
              {view.series.map((s, i) => {
                const c = colour(i);
                if (s.style === "stem" || s.style === "dots")
                  return (
                    <g key={s.name}>
                      {s.points.map(([x, y], k) => (
                        <g key={k}>
                          {s.style === "stem" && (
                            <line
                              x1={px(x)}
                              x2={px(x)}
                              y1={py(zero)}
                              y2={py(y)}
                              stroke={c}
                              strokeWidth={1.5}
                            />
                          )}
                          <circle
                            cx={px(x)}
                            cy={py(y)}
                            r={4}
                            fill={c}
                            stroke="#fff"
                            strokeWidth={s.points.length > 60 ? 0 : 1.5}
                          />
                        </g>
                      ))}
                    </g>
                  );
                const d = s.points
                  .map(([x, y], k) =>
                    k === 0
                      ? `M${px(x).toFixed(1)} ${py(y).toFixed(1)}`
                      : s.style === "steps"
                        ? `H${px(x).toFixed(1)}V${py(y).toFixed(1)}`
                        : `L${px(x).toFixed(1)} ${py(y).toFixed(1)}`,
                  )
                  .join("");
                return (
                  <path
                    key={s.name}
                    d={d}
                    fill="none"
                    stroke={c}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
            {read && (
              <g pointerEvents="none">
                <line
                  x1={px(read[0][0])}
                  x2={px(read[0][0])}
                  y1={PAD.top}
                  y2={H - PAD.bottom}
                  stroke="#999"
                />
                {read.map((p, i) => (
                  <circle
                    key={i}
                    cx={px(p[0])}
                    cy={Math.min(Math.max(py(p[1]), PAD.top), H - PAD.bottom)}
                    r={4.5}
                    fill={colour(i)}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                ))}
              </g>
            )}
          </svg>
          {read && (
            <div
              className="pointer-events-none absolute top-2 z-10 rounded-lg border border-black/[0.08] bg-white/95 px-2.5 py-1.5 font-sans text-[11.5px] text-[var(--ink)] shadow-sm"
              style={
                part(view.x, read[0][0]) > 0.6
                  ? { left: `${(PAD.left / W) * 100 + 1}%` }
                  : { right: `${(PAD.right / W) * 100 + 1}%` }
              }
            >
              <div className="text-[var(--ink-muted)]">
                {view.x.label}: {short(read[0][0])}
              </div>
              {read.map((p, i) => (
                <div key={i} className="flex items-center gap-1.5 tabular-nums">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: colour(i) }}
                  />
                  {view.series[i].name}: {short(p[1])}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
