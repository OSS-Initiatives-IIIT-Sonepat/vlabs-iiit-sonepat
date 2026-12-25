import { type StepMarker } from "@/labs/LabScene";
import { type SchematicSpec } from "@/labs/TheoryScene";
import { type SchematicData } from "@/labs/CircuitSchematic";
import { type OsiFrame } from "@/labs/networks/osi";
import { type KitFrame, type KitProgram } from "@/labs/mpu8085/trainer";
import { type NetBench, type NetFrame } from "@/labs/networks/bench";

// ── Lab content types ──────────────────────────────────────────────────────
// Sections are displayed in the sidebar in order.

export type LabSection =
  | TheorySection
  | ApparatusSection
  | ProcedureSection
  | ObservationSection
  | ConclusionSection
  | CodeLabSection
  | SimulationSection;

export type CodeLabSection = {
  id: string;
  type: "code-lab";
  title: string;
  audioPath?: string;
  language: "8085";
  starterCode: string;
  description: string;
  memoryInit?: Record<string, number>;
  expectedOutputs?: string;
};

export type SimulationSection = {
  id: string;
  type: "simulation";
  title: string;
  audioPath?: string;
  simType: "alu" | "memory" | "cache-direct" | "cache-assoc" | "cpu" | "fsm";
  description?: string;
};

// Theory: paragraphs with optional inline math ($$...$$ blocks) + 3D schematic spec
export type TheorySection = {
  id: string;
  type: "text";
  title: string;
  audioPath?: string;
  /** Each paragraph may contain $$...$$ for display math and $...$ for inline math */
  paragraphs: string[];
  /** Schematic spec rendered in the Three.js TheoryScene (2D symbols, same canvas) */
  schematic?: SchematicSpec;
  /** Optional 2D circuit diagram rendered inline in the text card */
  circuitDiagram?: SchematicData;
};

// Apparatus: list of items — rendered as 3D slider in ApparatusScene
export type ApparatusSection = {
  id: string;
  type: "apparatus";
  title: string;
  audioPath?: string;
  /** Replaces the default "inspect each component" line when the scene is not a component slider. */
  lead?: string;
  items: ApparatusItem[];
};

// Procedure: steps that drive the 3D scene
export type ProcedureSection = {
  id: string;
  type: "procedure";
  title: string;
  audioPath?: string;
  steps: ProcedureStep[];
};

// Observation: data paragraphs + optional table
export type ObservationSection = {
  id: string;
  type: "observation";
  title: string;
  audioPath?: string;
  paragraphs: string[];
  table?: ObservationTable;
  /**
   * A labelled top view of a board or chip, drawn from its 3D model, shown
   * as the scene of this section (see BoardTopView).
   */
  figure?: { board: TopViewBoard };
};

/** Boards and chips that have a labelled top view. */
export type TopViewBoard =
  "arduino-uno" | "esp32-devkit" | "at89s52" | "pic18f4550";

// Conclusion: summary paragraphs
export type ConclusionSection = {
  id: string;
  type: "conclusion";
  title: string;
  audioPath?: string;
  paragraphs: string[];
};

export type ApparatusCallout = {
  /** 3D world-space position to point at [x, y, z] */
  pos: [number, number, number];
  /** Label text (supports MathText syntax) */
  label: string;
};

export type ApparatusItem = {
  name: string;
  specification?: string;
  quantity?: string;
  /**
   * 3D callout labels shown in ApparatusScene pointing to parts of the component.
   * World space is local to the model (centred at origin).
   */
  callouts?: ApparatusCallout[];
};

export type ProcedureStep = {
  /** Short label shown truncated in the sidebar sub-list */
  label: string;
  /** Full instruction shown in the floating card.
   *  May contain $$...$$ display math and $...$ inline math. */
  body: string;
  /** Path to the audio file for this step (e.g., '/semester/semester-01/.../04-procedure/01-place.mp3') */
  audioPath?: string;
  /**
   * Which circuit.steps[] index to show in the 3D scene for this step.
   * Legacy labs only — unified experiments set `show` on each procedure step instead.
   */
  circuitStepIndex?: number;
  /**
   * Pre-placement markers shown BEFORE this step's parts are seated.
   * Each marker shows a bobbing arrow cone pointing to the insertion point
   * — exactly like the bob-the-builder screw pointers.
   */
  markers?: StepMarker[];
  /** Unified experiment: component ids visible in the 3D scene for this step. */
  show?: string[];
  highlight?: string;
  activeInputs?: Record<string, 0 | 1>;
  supplyVoltage?: number;
  readings?: Record<string, string>;
  ledBrightness?: Record<string, number>;
  /** Optional 2D circuit schematic to display for this step in FloatingCircuitCard */
  schematic?: SchematicData;
  /**
   * 8085 pin scene. `revealed` names are labelled. `focus` pins are drawn blue.
   * Ignored unless the lab's `scene` is "8085".
   */
  chipPins?: {
    revealed: string[];
    focus: string[];
    landmarks?: {
      id: string;
      pins: string[];
      title: string;
      text: string;
    }[];
  };
  /**
   * OSI journey scene: where the data is and which headers it carries.
   * Ignored unless the lab's `scene` is "osi".
   */
  osi?: OsiFrame;
  /**
   * Network bench: the devices, cables and traffic this step shows.
   * Ignored unless the lab's `scene` is "net".
   */
  net?: NetFrame;
  /**
   * 8085 trainer kit: the keys pressed, what the displays show, and the
   * bytes that move. Ignored unless the lab's `scene` is "kit".
   */
  kit?: KitFrame;
  /**
   * Rows revealed so far. Later steps pass a longer table, so the
   * observation card above the schematic grows as the procedure advances.
   */
  table?: ObservationTable;
};

export type ObservationTable = {
  headers: string[];
  rows: (string | number)[][];
};

export type LabContent = {
  id: string;
  title: string;
  /** Circuit id for the 3D scene */
  circuitId?: string;
  /**
   * Lab rendering mode.
   * - 'breadboard' (default): interactive 3D breadboard scene
   * - 'text': text/theory-only lab — no breadboard scene rendered
   * - 'code': code editor / programming lab
   * - 'simulation': circuit simulation without physical breadboard
   */
  labType?: "breadboard" | "text" | "code" | "simulation";
  /**
   * Replaces the breadboard (and a diagram lab's full-bleed figure) with a
   * dedicated scene. "8085" is the labelled 40-pin package. "osi" is the
   * laptop-to-server bench with a seven-floor stack at each end. "net" is a
   * room of network devices, described by `bench`. "kit" is the 8085
   * trainer kit, running `trainer`. "model" is a workbench of controls, plots
   * and diagrams (see model/registry.ts).
   */
  scene?: "8085" | "osi" | "net" | "kit" | "model";
  /** The devices and cables of a "net" scene. */
  bench?: NetBench;
  /** The program, and the kit before and after it, of a "kit" scene. */
  trainer?: { program: KitProgram; overview: KitFrame; final: KitFrame };
  sections: LabSection[];
};
