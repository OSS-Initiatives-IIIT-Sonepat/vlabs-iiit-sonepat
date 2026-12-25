"use client";

import { useId } from "react";

import { Barred, plain } from "./Barred";
import {
  type DiagramNode,
  type DiagramView,
  type Point,
  type Tone,
} from "./types";

const INK = "#1c1c1c";
export const TONES: Record<
  Tone | "plain",
  { line: string; fill: string; text: string }
> = {
  plain: { line: "#555", fill: "#fff", text: INK },
  active: { line: "#257de0", fill: "#e8f1fc", text: INK },
  done: { line: "#008a17", fill: "#e9f6eb", text: INK },
  wrong: { line: "#c62f30", fill: "#fdeeee", text: INK },
  amber: { line: "#c98a00", fill: "#ffe9b0", text: INK },
  faint: { line: "#c4c4c4", fill: "#fff", text: "#777" },
};
const LINE = 13;

/** Breaks a label into lines that fit `w`. */
export function wrap(label: string, w: number): string[] {
  const room = Math.max(4, Math.floor(w / 5.9));
  return label.split("\n").flatMap((part) => {
    const out = [""];
    for (const word of part.split(" ")) {
      const last = out[out.length - 1];
      if (last && last.length + 1 + word.length > room) out.push(word);
      else out[out.length - 1] = last ? `${last} ${word}` : word;
    }
    return out;
  });
}

/** Where the line from a node's centre towards `to` leaves the node. */
function edgeOf(n: DiagramNode, to: Point): Point {
  const [dx, dy] = [to[0] - n.x, to[1] - n.y];
  if (!dx && !dy) return [n.x, n.y];
  const [a, b] = [n.w / 2, n.h / 2];
  // a line meets a fork or join bar straight on
  if (n.shape === "bar" && Math.abs(dx) < a)
    return [to[0], n.y + Math.sign(dy) * b];
  const k = ["oval", "double-oval", "circle", "start", "end"].includes(n.shape)
    ? 1 / Math.hypot(dx / a, dy / b)
    : n.shape.includes("diamond")
      ? 1 / (Math.abs(dx) / a + Math.abs(dy) / b)
      : Math.min(a / Math.abs(dx || 1e-9), b / Math.abs(dy || 1e-9));
  return [n.x + dx * k, n.y + dy * k];
}

function Shape({ n }: { n: DiagramNode }) {
  const t = TONES[n.tone ?? "plain"];
  const paint = {
    fill: t.fill,
    stroke: t.line,
    strokeWidth: n.tone && n.tone !== "faint" ? 2 : 1.4,
  };
  const [x, y, w, h] = [n.x - n.w / 2, n.y - n.h / 2, n.w, n.h];
  switch (n.shape) {
    case "text":
      return null;
    case "frame":
      return (
        <rect x={x} y={y} width={w} height={h} rx={6} {...paint} fill="none" />
      );
    case "round":
      return <rect x={x} y={y} width={w} height={h} rx={12} {...paint} />;
    case "oval":
    case "circle":
      return <ellipse cx={n.x} cy={n.y} rx={w / 2} ry={h / 2} {...paint} />;
    case "double-oval":
      return (
        <>
          <ellipse cx={n.x} cy={n.y} rx={w / 2} ry={h / 2} {...paint} />
          <ellipse
            cx={n.x}
            cy={n.y}
            rx={w / 2 - 4}
            ry={h / 2 - 4}
            {...paint}
            fill="none"
          />
        </>
      );
    case "double-box":
      return (
        <>
          <rect x={x} y={y} width={w} height={h} {...paint} />
          <rect
            x={x + 4}
            y={y + 4}
            width={w - 8}
            height={h - 8}
            {...paint}
            fill="none"
          />
        </>
      );
    case "diamond":
    case "double-diamond": {
      const path = (a: number, b: number) =>
        `M${n.x - a} ${n.y}L${n.x} ${n.y - b}L${n.x + a} ${n.y}L${n.x} ${n.y + b}Z`;
      return (
        <>
          <path d={path(w / 2, h / 2)} {...paint} />
          {n.shape === "double-diamond" && (
            <path d={path(w / 2 - 8, h / 2 - 4.5)} {...paint} fill="none" />
          )}
        </>
      );
    }
    case "start":
      return <circle cx={n.x} cy={n.y} r={w / 2} fill={INK} />;
    case "end":
      return (
        <>
          <circle
            cx={n.x}
            cy={n.y}
            r={w / 2}
            fill="#fff"
            stroke={INK}
            strokeWidth={1.5}
          />
          <circle cx={n.x} cy={n.y} r={w / 2 - 4} fill={INK} />
        </>
      );
    case "bar":
      return (
        <rect x={x} y={y} width={w} height={h} fill={n.tone ? t.line : INK} />
      );
    case "store":
      return (
        <>
          <rect x={x} y={y} width={w} height={h} fill={t.fill} stroke="none" />
          <path
            d={`M${x} ${y}H${x + w}M${x} ${y + h}H${x + w}M${x} ${y}V${y + h}`}
            {...paint}
            fill="none"
          />
        </>
      );
    case "actor": {
      const cy = y + 8;
      return (
        <>
          <rect x={x} y={y} width={w} height={h} fill="#fff" fillOpacity={0} />
          <circle cx={n.x} cy={cy} r={7} {...paint} />
          <path
            d={`M${n.x} ${cy + 7}V${cy + 25}M${n.x - 11} ${cy + 13}H${n.x + 11}M${n.x} ${cy + 25}L${n.x - 9} ${cy + 38}M${n.x} ${cy + 25}L${n.x + 9} ${cy + 38}`}
            {...paint}
            fill="none"
          />
        </>
      );
    }
    default:
      return <rect x={x} y={y} width={w} height={h} {...paint} />;
  }
}

function Label({ n }: { n: DiagramNode }) {
  if (!n.label && !n.rows) return null;
  const t = TONES[n.tone ?? "plain"];
  const font = { fontFamily: "inherit", fontSize: 11.5, fill: t.text };
  if (n.rows) {
    const y = n.y - n.h / 2;
    // each compartment starts below the ones before it
    const topOf = (i: number) =>
      n
        .rows!.slice(0, i)
        .reduce((at, rows) => at + rows.length * LINE + 7, y + 23);
    const left = n.x - n.w / 2;
    return (
      <>
        <text x={n.x} y={y + 16} textAnchor="middle" {...font} fontWeight={600}>
          {n.label}
        </text>
        {n.rows.map((rows, i) => {
          const top = topOf(i);
          return (
            <g key={i}>
              <line
                x1={left}
                x2={left + n.w}
                y1={top}
                y2={top}
                stroke={t.line}
              />
              {rows.map((r, k) => (
                <text
                  key={k}
                  x={left + 7}
                  y={top + 13 + k * LINE}
                  {...font}
                  fontSize={10.5}
                >
                  {r}
                </text>
              ))}
            </g>
          );
        })}
      </>
    );
  }
  const inside = n.shape.includes("diamond")
    ? n.w * 0.62
    : n.shape.includes("oval") || n.shape === "circle"
      ? n.w * 0.84
      : n.w - 8;
  const lines = wrap(n.label!, n.shape === "actor" ? 90 : inside);
  const y =
    n.shape === "actor"
      ? n.y + n.h / 2 + 12
      : n.shape === "frame"
        ? n.y - n.h / 2 + 16
        : n.y + 4 - ((lines.length - 1) * LINE) / 2;
  return (
    <text
      textAnchor="middle"
      {...font}
      textDecoration={n.underline ? "underline" : undefined}
    >
      {lines.map((l, i) => (
        <tspan key={i} x={n.x} y={y + i * LINE}>
          <Barred text={l} svg />
        </tspan>
      ))}
    </text>
  );
}

export function DiagramFigure({ view }: { view: DiagramView }) {
  const base = useId();
  const node = new Map(view.nodes.map((n) => [n.id, n]));
  const tones = Object.keys(TONES) as (keyof typeof TONES)[];
  const note = {
    fontFamily: "inherit",
    fontSize: 10.5,
    fill: "#333",
    stroke: "#fff",
    strokeWidth: 4,
    paintOrder: "stroke" as const,
  };
  return (
    <figure className="m-0">
      <figcaption className="mb-1 font-sans text-[12.5px] font-medium text-[var(--ink)]">
        <Barred text={view.title} />
      </figcaption>
      <svg
        viewBox={`0 0 ${view.width} ${view.height}`}
        className="block h-auto w-full"
        role="img"
        aria-label={plain(view.title)}
      >
        <defs>
          {tones.map((t) => (
            <g key={t}>
              <marker
                id={`${base}-arrow-${t}`}
                viewBox="0 0 10 10"
                refX={9}
                refY={5}
                markerWidth={8}
                markerHeight={8}
                orient="auto"
              >
                <path
                  d="M1 1L9 5L1 9"
                  fill="none"
                  stroke={TONES[t].line}
                  strokeWidth={1.6}
                />
              </marker>
              <marker
                id={`${base}-bus-${t}`}
                viewBox="0 0 10 10"
                refX={9}
                refY={5}
                markerWidth={13}
                markerHeight={13}
                markerUnits="userSpaceOnUse"
                orient="auto"
              >
                <path d="M0 0L10 5L0 10Z" fill={TONES[t].line} />
              </marker>
              <marker
                id={`${base}-triangle-${t}`}
                viewBox="0 0 12 12"
                refX={11}
                refY={6}
                markerWidth={11}
                markerHeight={11}
                orient="auto"
              >
                <path
                  d="M1 1L11 6L1 11Z"
                  fill="#fff"
                  stroke={TONES[t].line}
                  strokeWidth={1.3}
                />
              </marker>
              {["diamond", "open-diamond"].map((d) => (
                <marker
                  key={d}
                  id={`${base}-${d}-${t}`}
                  viewBox="0 0 18 10"
                  refX={1}
                  refY={5}
                  markerWidth={15}
                  markerHeight={9}
                  orient="auto"
                >
                  <path
                    d="M1 5L9 1L17 5L9 9Z"
                    fill={d === "diamond" ? TONES[t].line : "#fff"}
                    stroke={TONES[t].line}
                    strokeWidth={1.2}
                  />
                </marker>
              ))}
            </g>
          ))}
        </defs>
        {view.nodes
          .filter((n) => n.shape === "frame")
          .map((n) => (
            <g key={n.id}>
              <Shape n={n} />
              <Label n={n} />
            </g>
          ))}
        {view.edges.map((e, i) => {
          const [a, b] = [node.get(e.from)!, node.get(e.to)!];
          const via = e.via ?? [];
          const start = e.start ?? edgeOf(a, via[0] ?? e.end ?? [b.x, b.y]);
          const end = e.end ?? edgeOf(b, via[via.length - 1] ?? start);
          const path = [start, ...via, end];
          const tone = e.tone ?? "plain";
          // right-angled wiring has its label on the longest piece
          const size = (k: number) =>
            Math.hypot(
              path[k + 1][0] - path[k][0],
              path[k + 1][1] - path[k][1],
            );
          const mid = e.start
            ? path
                .slice(1)
                .reduce((best, _, k) => (size(k) > size(best) ? k : best), 0)
            : Math.floor((path.length - 1) / 2);
          const [p, q] = [path[mid], path[mid + 1]];
          const near = (from: Point, to: Point): Point => {
            const d = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
            const [ux, uy] = [(to[0] - from[0]) / d, (to[1] - from[1]) / d];
            return [from[0] + ux * 20 - uy * 9, from[1] + uy * 20 + ux * 9 + 3];
          };
          const lines = (e.label ?? "").split("\n");
          return (
            <g key={i}>
              <polyline
                points={path.map((c) => c.join(",")).join(" ")}
                fill="none"
                stroke={TONES[tone].line}
                strokeWidth={
                  e.bus ? 4 : tone === "plain" || tone === "faint" ? 1.4 : 2.2
                }
                strokeDasharray={e.dashed ? "6 4" : undefined}
                markerEnd={
                  (e.head ?? "arrow") === "none"
                    ? undefined
                    : `url(#${base}-${e.bus ? "bus" : (e.head ?? "arrow")}-${tone})`
                }
                markerStart={
                  (e.tail ?? "none") === "none"
                    ? undefined
                    : `url(#${base}-${e.tail}-${tone})`
                }
              />
              {e.label && (
                <text textAnchor="middle" {...note}>
                  {lines.map((l, k) => (
                    <tspan
                      key={k}
                      x={(p[0] + q[0]) / 2}
                      y={
                        (p[1] + q[1]) / 2 -
                        (e.bus ? 8 : 5) -
                        (lines.length - 1 - k) * 12
                      }
                    >
                      <Barred text={l} svg />
                    </tspan>
                  ))}
                </text>
              )}
              {(
                [
                  [e.fromLabel, near(start, path[1])],
                  [e.toLabel, near(end, path[path.length - 2])],
                ] as const
              ).map(
                ([words, at], k) =>
                  words && (
                    <text
                      key={k}
                      x={at[0]}
                      y={at[1]}
                      textAnchor="middle"
                      {...note}
                    >
                      {words}
                    </text>
                  ),
              )}
            </g>
          );
        })}
        {view.nodes
          .filter((n) => n.shape !== "frame")
          .map((n) => (
            <g key={n.id}>
              <Shape n={n} />
              <Label n={n} />
            </g>
          ))}
      </svg>
    </figure>
  );
}
