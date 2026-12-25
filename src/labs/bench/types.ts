import { type ParamValue } from "@/simulator/model/types";

import { type Pointed } from "./programs";

/** Settings of one part, by simulator parameter name (see simulator/model/catalog.ts). */
export type BenchParams = Record<string, ParamValue>;

/**
 * The numbers an experiment's circuit does not already say, kept in the
 * `bench.json` next to its `components.ts`. A lab that has one is solved by
 * the circuit engine and drawn on the simulator's 3D bench.
 */
export type BenchConfig = {
  /** Fixed facts about a part: which simulator part it is, and its settings. */
  parts?: Record<string, { type?: string; params?: BenchParams }>;
  /**
   * The part each 2D symbol stands for, by symbol id. A list means "whichever
   * of these the step shows"; `null` is a mark on the drawing (a node label)
   * with no part on the bench. Symbols not listed go by matching id.
   */
  symbols?: Record<string, string | string[] | null>;
  /**
   * What the student turns in each procedure step, in step order. A setting
   * stays until a later step changes it, as on a real bench. Supplies and
   * generators start at zero.
   */
  steps: {
    set?: Record<string, BenchParams>;
    /** Readings are taken in this step: the Play button asks to be pressed. */
    read?: boolean;
    /**
     * The clock goes high and low again once the inputs of this step are set,
     * as many times as given.
     */
    pulse?: boolean | number;
    /** How long a circuit with a program runs before a check reads it (s). */
    run?: number;
    /** What the student does by hand in this step; a check does the same. */
    hand?: Record<string, BenchParams>;
    /** Parts of the board, or legs of a chip, the arrows point at. */
    point?: Pointed[];
  }[];
};
