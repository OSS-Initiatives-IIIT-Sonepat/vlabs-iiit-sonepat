"use client";

import { Barred, plain } from "./Barred";
import { TONES } from "./DiagramFigure";
import { type Signal, type TimingView } from "./types";

const W = 660;
const LEFT = 92;
const RIGHT = 12;
const TOP = 24;
const ROW = 34;
const SWING = 18;
/** Half the width of a sloping edge. */
const EDGE = 3;

export function TimingFigure({ view }: { view: TimingView }) {
  const n = view.columns.length;
  const H = TOP + view.signals.length * ROW + 8;
  const px = (t: number) => LEFT + (t / n) * (W - LEFT - RIGHT);
  const font = { fontFamily: "inherit", fontSize: 11.5, fill: "#1c1c1c" };

  const wave = (s: Signal, y: number) => {
    const line = TONES[s.tone ?? "plain"].line;
    const paint = { fill: "none", stroke: line, strokeWidth: 1.8 };
    if ("bus" in s) {
      const gaps: [number, number][] = [];
      let at = 0;
      for (const b of s.bus) {
        if (b.from > at) gaps.push([at, b.from]);
        at = b.to;
      }
      if (at < n) gaps.push([at, n]);
      return (
        <>
          {gaps.map(([a, b]) => (
            <path
              key={`z${a}`}
              d={`M${px(a)} ${y}H${px(b)}`}
              {...paint}
              stroke="#999"
              strokeDasharray="3 3"
            />
          ))}
          {s.bus.map((b) => {
            const [x1, x2, h] = [px(b.from), px(b.to), SWING / 2];
            return (
              <g key={b.from}>
                <path
                  d={`M${x1} ${y}L${x1 + EDGE * 2} ${y - h}H${x2 - EDGE * 2}L${x2} ${y}L${x2 - EDGE * 2} ${y + h}H${x1 + EDGE * 2}Z`}
                  {...paint}
                  fill={TONES[s.tone ?? "plain"].fill}
                />
                <text
                  x={(x1 + x2) / 2}
                  y={y + 4}
                  textAnchor="middle"
                  {...font}
                  fontSize={11}
                >
                  {b.label}
                </text>
              </g>
            );
          })}
        </>
      );
    }
    const at = (l: 0 | 1 | "z") =>
      l === "z" ? y : l ? y - SWING / 2 : y + SWING / 2;
    let path = `M${px(s.levels[0][0])} ${at(s.levels[0][1])}`;
    s.levels.slice(1).forEach(([t, l]) => {
      path += `H${px(t) - EDGE}L${px(t) + EDGE} ${at(l)}`;
    });
    return <path d={`${path}H${px(n)}`} {...paint} />;
  };

  return (
    <figure className="m-0">
      <figcaption className="mb-1 font-sans text-[12.5px] font-medium text-[var(--ink)]">
        <Barred text={view.title} />
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={plain(
          `${view.title}: ${view.signals.map((s) => s.name).join(", ")}`,
        )}
      >
        {view.columns.map((c, i) => (
          <g key={i}>
            {i % 2 === 0 && (
              <rect
                x={px(i)}
                y={0}
                width={px(1) - px(0)}
                height={H}
                fill="#f6f6f6"
              />
            )}
            <text
              x={px(i + 0.5)}
              y={15}
              textAnchor="middle"
              {...font}
              fontWeight={600}
            >
              {c}
            </text>
          </g>
        ))}
        {view.signals.map((s, i) => {
          const y = TOP + i * ROW + ROW / 2;
          return (
            <g key={s.name}>
              <text
                x={LEFT - 10}
                y={y + 4}
                textAnchor="end"
                {...font}
                textDecoration={s.low ? "overline" : undefined}
              >
                <Barred text={s.name} svg />
              </text>
              {wave(s, y)}
            </g>
          );
        })}
        {view.cursor !== undefined && (
          <line
            x1={px(view.cursor)}
            x2={px(view.cursor)}
            y1={TOP - 4}
            y2={H}
            stroke="#c62f30"
            strokeWidth={1.6}
            strokeDasharray="5 3"
          />
        )}
      </svg>
    </figure>
  );
}
