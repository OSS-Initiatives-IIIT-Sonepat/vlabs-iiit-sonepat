// Short ways to write the drawings of the microprocessor labs.

import {
  type DiagramEdge,
  type DiagramNode,
  type Point,
  type Tone,
} from "./types";

const hex = (n: number, digits: number) =>
  n.toString(16).toUpperCase().padStart(digits, "0");
export const h2 = (n: number) => `${hex(n & 0xff, 2)}H`;
export const h4 = (n: number) => `${hex(n & 0xffff, 4)}H`;
export const bin8 = (n: number) => (n & 0xff).toString(2).padStart(8, "0");

/** A bar over a signal name that is active LOW, drawn by Barred. */
export const bar = (name: string) => `~${name}~`;

export const box = (
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  tone?: Tone,
): DiagramNode => ({ id, x, y, w, h, shape: "box", label, tone });

export const words = (
  id: string,
  x: number,
  y: number,
  w: number,
  label: string,
  tone?: Tone,
): DiagramNode => ({ id, x, y, w, h: 16, shape: "text", label, tone });

/** Wiring from one point through corners to another, along the grid. */
export const wire = (
  from: string,
  to: string,
  points: readonly Point[],
  more: Partial<DiagramEdge> = {},
): DiagramEdge => ({
  from,
  to,
  start: points[0],
  via: points.slice(1, -1),
  end: points[points.length - 1],
  ...more,
});

export const on = (yes: boolean): Tone | undefined =>
  yes ? "active" : undefined;
