import {
  type SchematicData,
  type SchematicElement,
} from "@/labs/CircuitSchematic";

import { PINS_8085, PIN_IDS_8085 } from "@/labs/mpu8085/pins";
import { PIN_STEPS, revealedThrough } from "@/labs/mpu8085/steps";

const W = 440;
const PITCH = 28;
const TOP = 40;
const BODY = { x: 150, w: 140, h: 20 * PITCH + 12 };
const H = TOP + BODY.h + 40;
const LEAD = 30;
const BLUE = "#2563eb";

/** Active LOW signals carry a bar, as in the data sheet. */
const BARRED: Record<string, string> = {
  INTA: "~INTA~",
  RD: "~RD~",
  WR: "~WR~",
  "IO/M": "IO/~M~",
  "RESET IN": "~RESET IN~",
};

function pinout(
  revealed: ReadonlySet<string>,
  focus: ReadonlySet<string>,
): SchematicData {
  const mid = BODY.x + BODY.w / 2;
  const elements: SchematicElement[] = [
    // the outline, with the notch at the end of pin 1
    {
      type: "wire",
      id: "body",
      points: [
        { x: mid - 12, y: TOP },
        { x: mid - 9, y: TOP + 8 },
        { x: mid + 9, y: TOP + 8 },
        { x: mid + 12, y: TOP },
        { x: BODY.x + BODY.w, y: TOP },
        { x: BODY.x + BODY.w, y: TOP + BODY.h },
        { x: BODY.x, y: TOP + BODY.h },
        { x: BODY.x, y: TOP },
        { x: mid - 12, y: TOP },
      ],
    },
    {
      type: "label",
      id: "title",
      x: mid,
      y: TOP + BODY.h / 2,
      text: "8085A",
      size: 16,
    },
    {
      type: "label",
      id: "notch_text",
      x: mid,
      y: 26,
      text: "notch",
      size: 11,
    },
    {
      type: "label",
      id: "key",
      x: mid,
      y: H - 14,
      text: "arrow = direction of the signal, bar = active LOW",
      size: 11,
    },
  ];

  for (const pin of PINS_8085) {
    const y = TOP + 20 + pin.index * PITCH;
    const hot = focus.has(pin.id);
    const known = revealed.has(pin.id);
    const left = pin.side === "L";
    const edge = left ? BODY.x : BODY.x + BODY.w;
    const tip = left ? edge - LEAD : edge + LEAD;
    const color = hot ? BLUE : undefined;
    elements.push({
      type: "label",
      id: `n_${pin.id}`,
      x: left ? edge + 8 : edge - 8,
      y: y + 4,
      text: String(pin.n),
      size: 11,
      anchor: left ? "start" : "end",
      color: hot ? BLUE : "#525252",
    });
    const inward = [
      { x: tip, y },
      { x: edge, y },
    ];
    if (!known || pin.dir === "power")
      elements.push({
        type: "wire",
        id: `lead_${pin.id}`,
        points: inward,
        color,
      });
    else
      elements.push({
        type: "arrow",
        id: `lead_${pin.id}`,
        points: pin.dir === "out" ? inward.reverse() : inward,
        double: pin.dir === "both",
        size: 7,
        color,
      });
    if (known)
      elements.push({
        type: "label",
        id: `name_${pin.id}`,
        x: left ? tip - 6 : tip + 6,
        y: y + 4,
        text: BARRED[pin.id] ?? pin.name,
        size: 12,
        weight: hot ? 700 : 500,
        anchor: left ? "end" : "start",
        color: hot ? BLUE : "#171717",
      });
  }

  return { width: W, height: H, gallery: true, elements };
}

export const pinLabellingStepSchematics: SchematicData[] = PIN_STEPS.map(
  (step, i) => pinout(new Set(revealedThrough(i)), new Set(step.focus)),
);

export const pinLabellingTheoryDiagram: SchematicData = pinout(
  new Set(PIN_IDS_8085),
  new Set(),
);
