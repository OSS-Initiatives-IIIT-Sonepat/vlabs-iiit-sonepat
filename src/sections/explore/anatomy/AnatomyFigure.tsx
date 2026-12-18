"use client";

import "./kit/iso.css";
import "./anatomy.css";

import * as React from "react";

import { H, W, type FigureDef } from "./figure-kit";

const STILLNESS = "(prefers-reduced-motion: reduce)";
const LONGEST_FRAME = 1 / 30;

type Props = {
  /** The machine to draw; built once per subject. */
  def: FigureDef<unknown>;
  /** Plate number, top left, e.g. "Fig 2.3". */
  fig: string;
  /** True while the card is hovered or focused: the machine runs. */
  active: boolean;
};

/**
 * One Anatomy figure inside a framed plate. The static drawing is an SVG
 * string; the loop moves `data-part` nodes by attribute while the card is
 * active, then lets the machine settle back to rest and stops.
 */
export function AnatomyFigure({ def, fig, active }: Props) {
  const stage = React.useRef<HTMLDivElement>(null);
  const readout = React.useRef<HTMLSpanElement>(null);
  const state = React.useRef<unknown>(null);
  if (state.current === null) state.current = def.rest();
  const on = React.useRef(active);
  const frame = React.useRef(0);
  const last = React.useRef(0);
  const nodes = React.useRef(new Map<string, Element | null>());

  const find = React.useCallback((name: string) => {
    const cached = nodes.current.get(name);
    if (cached && cached.isConnected) return cached;
    const node = stage.current?.querySelector(`[data-part="${name}"]`) ?? null;
    nodes.current.set(name, node);
    return node;
  }, []);

  const kick = React.useCallback(() => {
    if (frame.current) return;
    last.current = 0;
    const tick = (now: number) => {
      const dt = last.current
        ? Math.min((now - last.current) / 1000, LONGEST_FRAME)
        : 1 / 60;
      last.current = now;
      const calm = window.matchMedia(STILLNESS).matches;
      const moving = def.step(state.current, dt, on.current, calm);
      def.draw(state.current, find);
      const text = def.readout(state.current);
      const slot = readout.current;
      if (slot && slot.textContent !== text) slot.textContent = text;
      frame.current = moving ? requestAnimationFrame(tick) : 0;
    };
    frame.current = requestAnimationFrame(tick);
  }, [def, find]);

  React.useEffect(() => {
    on.current = active;
    kick();
  }, [active, kick]);

  React.useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  const steer = def.steer
    ? (event: React.PointerEvent<HTMLDivElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const share = Math.min(
          1,
          Math.max(0, (event.clientX - box.left) / box.width),
        );
        def.steer?.(state.current, share);
        kick();
      }
    : undefined;

  return (
    <div className="iso anatomy-card" data-theme="light">
      <div className="iso-plate">
        <div className="iso-plate-corners" aria-hidden="true">
          <span className="iso-plate-corner" data-corner="fig">
            {fig}
          </span>
          <span className="iso-plate-corner" data-corner="title">
            {def.title}
          </span>
          <span className="iso-plate-corner" data-corner="hint">
            {def.hint}
          </span>
          <span
            ref={readout}
            className="iso-plate-corner"
            data-corner="readout"
          >
            {def.readout(def.rest())}
          </span>
        </div>
        <div ref={stage} className="iso-stage" onPointerMove={steer}>
          <svg
            className="iso-svg"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={def.label}
            focusable="false"
            // Paths are rounded to 0.1; another engine's trig can differ in
            // the last digit, which is not worth a hydration warning.
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: def.svg }}
          />
        </div>
      </div>
    </div>
  );
}
