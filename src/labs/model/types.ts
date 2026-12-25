// A model lab: controls go in, a pure function computes what is seen.
// Everything on the screen of such a lab follows from the control values.

export type Value = number | string | boolean;
export type Values = Readonly<Record<string, Value>>;

type Named = { id: string; label: string };
/** `answer` turns a control into a question; `why` is shown once it is checked. */
type Question<T> = { answer?: T; why?: string };

export type Control =
  | (Named & {
      kind: "range";
      min: number;
      max: number;
      step: number;
      unit?: string;
      value: number;
    })
  | (Named & {
      kind: "choice";
      options: readonly (readonly [value: string, label: string])[];
      value: string;
    } & Question<string>)
  | (Named & { kind: "check"; value: boolean } & Question<boolean>)
  /** Buttons that add an event; the value is the list so far, by commas. */
  | (Named & {
      kind: "events";
      options: readonly (readonly [value: string, label: string])[];
      value: string;
    });

export type Point = readonly [x: number, y: number];
export type Axis = {
  label: string;
  min: number;
  max: number;
  log?: boolean;
  ticks?: readonly number[];
};
export type Series = {
  name: string;
  points: readonly Point[];
  /** Stems for sequences, steps for held values. */
  style?: "line" | "stem" | "dots" | "steps";
  /** Colour slot 1 to 4; by position when left out. */
  color?: 1 | 2 | 3 | 4;
};
export type PlotView = {
  kind: "plot";
  title: string;
  x: Axis;
  y: Axis;
  series: readonly Series[];
  /** Dashed reference lines. */
  marks?: readonly { axis: "x" | "y"; value: number; label: string }[];
  height?: number;
};

export type Tone = "active" | "done" | "wrong" | "amber" | "faint";
export type DiagramNode = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  shape:
    | "box"
    | "round"
    | "oval"
    | "diamond"
    | "double-diamond"
    | "circle"
    | "actor"
    | "store"
    | "bar"
    | "start"
    | "end"
    | "double-box"
    | "double-oval"
    | "frame"
    | "text";
  label?: string;
  /** Compartments under the name, as in a class. */
  rows?: readonly (readonly string[])[];
  underline?: boolean;
  tone?: Tone;
};
export type DiagramEdge = {
  from: string;
  to: string;
  label?: string;
  /** Marks at the two ends, such as multiplicities. */
  fromLabel?: string;
  toLabel?: string;
  /** Points on the way, for a line that must go round something. */
  via?: readonly Point[];
  /** Where the line leaves and meets the nodes, for right-angled wiring. */
  start?: Point;
  end?: Point;
  /** A bus, drawn thicker than a single wire. */
  bus?: boolean;
  dashed?: boolean;
  head?: "arrow" | "triangle" | "none";
  tail?: "diamond" | "open-diamond" | "none";
  tone?: Tone;
};
export type DiagramView = {
  kind: "diagram";
  title: string;
  width: number;
  height: number;
  nodes: readonly DiagramNode[];
  edges: readonly DiagramEdge[];
};

/** One line of a timing diagram. Times are in columns, from 0. */
export type Signal = {
  name: string;
  /** Active LOW: the name gets a bar. */
  low?: boolean;
  tone?: Tone;
} & (
  | { levels: readonly (readonly [time: number, level: 0 | 1 | "z"])[] }
  /** Stretches with a value; between them the bus floats. */
  | { bus: readonly { from: number; to: number; label: string }[] }
);
export type TimingView = {
  kind: "timing";
  title: string;
  /** Clock periods, such as T1, T2, T3. */
  columns: readonly string[];
  signals: readonly Signal[];
  /** The moment that the other figures show. */
  cursor?: number;
};

export type TableView = {
  kind: "table";
  title: string;
  headers: readonly string[];
  rows: readonly (readonly (string | number)[])[];
  /** Rows to point out. */
  marked?: readonly number[];
};
export type TextView = {
  kind: "text";
  title: string;
  /** Lines of a document or a program; a tone colours the line. */
  lines: readonly { text: string; tone?: Tone }[];
  mono?: boolean;
};
export type View = PlotView | DiagramView | TimingView | TableView | TextView;

export type Reading = {
  id: string;
  label: string;
  value: number | string;
  unit?: string;
  /** Digits after the point; significant digits decide when left out. */
  digits?: number;
};

export type Model = {
  id: string;
  controls: readonly Control[];
  compute: (values: Values) => {
    views: readonly View[];
    readings: readonly Reading[];
  };
  /** Control values of each procedure step. */
  steps: readonly Values[];
};
