// Short ways to write the plots of the model labs.

import { linspace } from "./signals";
import { type Axis, type PlotView, type Point, type Series } from "./types";

export const curve = (
  name: string,
  f: (x: number) => number,
  from: number,
  to: number,
  n = 400,
): Series => ({
  name,
  points: linspace(from, to, n).map((x): Point => [x, f(x)]),
});

export const stems = (
  name: string,
  values: readonly number[],
  from = 0,
): Series => ({
  name,
  style: "stem",
  points: values.map((v, i): Point => [i + from, v]),
});

/** Largest reading of the plot, in round numbers, so the scale seldom jumps. */
export function around(series: readonly Series[], label: string): Axis {
  const v = series.flatMap((s) => s.points.map((p) => p[1]));
  const top = Math.max(...v, 0);
  const low = Math.min(...v, 0);
  const span = Math.max(top - low, 1e-9);
  const p = 10 ** Math.floor(Math.log10(span));
  const unit = p * [0.1, 0.2, 0.5, 1].find((m) => (m * p * 10) / span >= 1)!;
  const up = (x: number) => Math.ceil((x + span * 0.04) / unit) * unit;
  return {
    label,
    min: low < -1e-9 ? -up(-low) : 0,
    max: top > 1e-9 ? up(top) : unit,
  };
}

export function stemPlot(
  title: string,
  series: Series[],
  y: string,
  x = "n",
  height = 180,
): PlotView {
  const xs = series.flatMap((s) => s.points.map((p) => p[0]));
  return {
    kind: "plot",
    title,
    height,
    x: { label: x, min: Math.min(...xs) - 0.5, max: Math.max(...xs) + 0.5 },
    y: around(series, y),
    series,
  };
}
