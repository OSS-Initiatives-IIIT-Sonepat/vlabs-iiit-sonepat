// A flowchart with real decisions and loops: boxes stand in one column, and a
// jump runs along a rail beside it, back up on the left or down on the right.

import {
  type Pt,
  type SchematicData,
  type SchematicElement,
} from "@/labs/CircuitSchematic";

type Jump = {
  to: string;
  /** Written where the jump leaves a decision. */
  when?: string;
  /** 0 is the rail next to the boxes. */
  rail?: number;
  /** Run down on the left, where the right side is taken. */
  left?: boolean;
};
export type ChartBox = {
  id?: string;
  text: string;
  /** A question: the jump is one answer, `down` the way on to the next box. */
  ask?: boolean;
  down?: string;
  jump?: Jump;
};

const W = 380;
const MID = W / 2;
const BOX = 210;
const GAP = 26;

export function flowchart(title: string, boxes: ChartBox[]): SchematicData {
  const elements: SchematicElement[] = [
    { type: "label", id: "title", x: MID, y: 22, text: title, size: 12 },
  ];
  let y = 40;
  const placed = boxes.map((b, i) => {
    const end = i === 0 || i === boxes.length - 1;
    const w = b.ask ? 170 : end ? 140 : BOX;
    const h = b.ask ? 56 : b.text.includes("\n") ? 46 : 34;
    const at = { ...b, id: b.id ?? `b${i}`, end, w, h, y: y + h / 2 };
    y += h + GAP;
    return at;
  });
  const word = (id: string, x: number, wy: number, text: string) =>
    elements.push({
      type: "label",
      id,
      x,
      y: wy,
      text,
      size: 11,
      color: "#2563eb",
    });
  placed.forEach((b, i) => {
    elements.push({
      type: b.ask ? "decision" : b.end ? "terminal" : "block",
      id: b.id,
      x: MID,
      y: b.y,
      w: b.w,
      h: b.h,
      label: b.text,
    });
    const next = placed[i + 1];
    // a plain box with a jump always jumps
    if (next && (!b.jump || b.ask)) {
      elements.push({
        type: "arrow",
        id: `down${i}`,
        size: 8,
        points: [
          { x: MID, y: b.y + b.h / 2 },
          { x: MID, y: next.y - next.h / 2 },
        ],
      });
      if (b.down) word(`d${i}`, MID + 16, b.y + b.h / 2 + 13, b.down);
    }
    if (!b.jump) return;
    const to = placed.find((p) => p.id === b.jump!.to);
    if (!to) throw new Error(`${title}: no box ${b.jump.to}`);
    const side = to.y < b.y || b.jump.left ? -1 : 1;
    const rail = MID + side * (BOX / 2 + 18 + (b.jump.rail ?? 0) * 22);
    // a box whose own jump leaves on this side is entered from above
    const taken =
      to.jump && side === 1 && to.y > b.y && !to.jump.left && to.id !== b.id;
    const above = to.y - to.h / 2 - GAP / 2 - 3;
    const points: Pt[] = [
      { x: MID + (side * b.w) / 2, y: b.y },
      { x: rail, y: b.y },
      ...(taken && placed.find((p) => p.id === to.jump!.to)!.y > to.y
        ? [
            { x: rail, y: above },
            { x: MID + 1, y: above },
          ]
        : [
            { x: rail, y: to.y },
            { x: MID + (side * to.w) / 2, y: to.y },
          ]),
    ];
    elements.push({ type: "arrow", id: `jump${i}`, size: 8, points });
    if (b.jump.when)
      word(`j${i}`, MID + side * (b.w / 2 + 14), b.y - 6, b.jump.when);
  });
  return { width: W, height: y, gallery: true, elements };
}
