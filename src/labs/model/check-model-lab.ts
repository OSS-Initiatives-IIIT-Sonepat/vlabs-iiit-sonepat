// What is wrong with a model lab, in words. Used by the tests and by
// scripts/check-model-lab.ts; never part of a page.

import { type ModelLab } from "./model-lab";
import { type Control, type Value, type View } from "./types";

function badValue(c: Control, v: Value): boolean {
  if (c.kind === "range")
    return typeof v !== "number" || v < c.min || v > c.max;
  if (c.kind === "check") return typeof v !== "boolean";
  const legal = new Set(c.options.map(([value]) => value));
  const used =
    c.kind === "events" ? String(v).split(",").filter(Boolean) : [String(v)];
  return used.some((x) => !legal.has(x));
}

function viewProblems(view: View): string[] {
  const out: string[] = [];
  const at = (words: string) => out.push(`${view.title}: ${words}`);
  if (view.kind === "plot") {
    if (view.series.length > 4) at("more than four series");
    for (const axis of [view.x, view.y])
      if (!(axis.max > axis.min) || (axis.log && axis.min <= 0))
        at(`axis ${axis.label} runs from ${axis.min} to ${axis.max}`);
    for (const s of view.series) {
      if (!s.points.length) at(`${s.name} has no points`);
      if (s.points.some((p) => !p.every(Number.isFinite)))
        at(`${s.name} has a point that is not a number`);
      const [lo, hi] = [view.y.min, view.y.max];
      const slack = (hi - lo) * 0.001;
      if (
        !view.y.log &&
        s.points.some(
          ([x, y]) =>
            x >= view.x.min &&
            x <= view.x.max &&
            (y < lo - slack || y > hi + slack),
        )
      )
        at(`${s.name} leaves the plot`);
    }
  }
  if (view.kind === "diagram") {
    const ids = new Set(view.nodes.map((n) => n.id));
    if (ids.size < view.nodes.length) at("two nodes share an id");
    for (const e of view.edges)
      for (const end of [e.from, e.to])
        if (!ids.has(end)) at(`a line leads to ${end}, which is not there`);
    for (const n of view.nodes)
      if (
        n.x - n.w / 2 < 0 ||
        n.x + n.w / 2 > view.width ||
        n.y - n.h / 2 < 0 ||
        n.y + n.h / 2 > view.height
      )
        at(`${n.id} is outside the drawing`);
    const solid = view.nodes.filter(
      (n) => n.shape !== "text" && n.shape !== "frame",
    );
    solid.forEach((a, i) =>
      solid.slice(0, i).forEach((b) => {
        if (
          Math.abs(a.x - b.x) < (a.w + b.w) / 2 &&
          Math.abs(a.y - b.y) < (a.h + b.h) / 2
        )
          at(`${a.id} lies on ${b.id}`);
      }),
    );
  }
  if (view.kind === "timing") {
    const last = view.columns.length;
    for (const s of view.signals) {
      const times =
        "bus" in s
          ? s.bus.flatMap((b) => [b.from, b.to])
          : s.levels.map((l) => l[0]);
      if (times.some((t, i) => t < 0 || t > last || t < (times[i - 1] ?? 0)))
        at(`${s.name} is not in order of time`);
    }
    if (view.cursor !== undefined && (view.cursor < 0 || view.cursor > last))
      at("the cursor is outside");
  }
  if (view.kind === "table")
    for (const row of view.rows)
      if (row.length !== view.headers.length) at("a row has the wrong length");
  return out;
}

export function readingsAt(lab: ModelLab, stepIndex: number) {
  return Object.fromEntries(
    lab.model
      .compute(lab.model.steps[stepIndex])
      .readings.map((r) => [r.id, r.value]),
  );
}

export function problemsOf(lab: ModelLab): string[] {
  const out: string[] = [];
  const { controls, steps, compute } = lab.model;
  for (const c of controls) {
    if (badValue(c, c.value)) out.push(`${c.id} starts at ${c.value}`);
    if ("answer" in c && c.answer !== undefined) {
      if (badValue(c, c.answer)) out.push(`${c.id}: impossible answer`);
      if (!c.why) out.push(`${c.id}: no reason for the answer`);
    }
    // every position of a choice, and both ends of a slider, must compute
    const tries: Value[] =
      c.kind === "range"
        ? [c.min, c.max]
        : c.kind === "choice"
          ? c.options.map(([v]) => v)
          : c.kind === "check"
            ? [true, false]
            : [c.options.map(([v]) => v).join(",")];
    for (const v of tries)
      for (const base of [steps[0], steps[steps.length - 1]])
        for (const view of compute({ ...base, [c.id]: v }).views)
          for (const p of viewProblems(view)) out.push(`${c.id} = ${v}: ${p}`);
  }
  if (!lab.expect.some((e) => Object.keys(e).length))
    out.push("no step promises a reading");
  steps.forEach((values, i) => {
    const at = `step ${i + 1}`;
    for (const [id, v] of Object.entries(values)) {
      const c = controls.find((x) => x.id === id);
      if (!c || badValue(c, v)) out.push(`${at}: ${id} cannot be ${v}`);
    }
    for (const view of compute(values).views)
      for (const p of viewProblems(view)) out.push(`${at}: ${p}`);
    const got = readingsAt(lab, i);
    for (const [id, e] of Object.entries(lab.expect[i])) {
      const [want, tolerance] = Array.isArray(e)
        ? e
        : [e, typeof e === "number" ? Math.abs(e) * 0.01 + 1e-9 : 0];
      const ok =
        typeof want === "number"
          ? Math.abs(Number(got[id]) - want) <= tolerance
          : got[id] === want;
      if (!ok) out.push(`${at}: ${id} is ${got[id]}, the text says ${want}`);
    }
  });
  return [...new Set(out)];
}
