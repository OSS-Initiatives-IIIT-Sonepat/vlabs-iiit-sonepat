import { ZenerDiodeCircuit } from "@/labs/semesters/semester-01/01-analog-electronics/03-zener-diode";
import { Demux1to2Circuit } from "@/labs/semesters/semester-01/02-computer-application/demux-1to2";
import { HalfSubtractorCircuit } from "@/labs/semesters/semester-01/02-computer-application/half-subtractor";
import { LogicGatesCircuit } from "@/labs/semesters/semester-01/02-computer-application/logic-gates";
import { Mux2to1Circuit } from "@/labs/semesters/semester-01/02-computer-application/mux-2to1";
import { FullAdderCircuit } from "@/labs/semesters/semester-02/01-digital-electronics/04-01-full-adder";
import { FullSubtractorCircuit } from "@/labs/semesters/semester-02/01-digital-electronics/04-02-full-subtractor";
import { Encoder4to2Circuit } from "@/labs/semesters/semester-02/01-digital-electronics/11-encoder-4to2";
import { Decoder2to4Circuit } from "@/labs/semesters/semester-02/01-digital-electronics/12-decoder-2to4";
import { type Circuit } from "@/labs/types";

import { type HeroBoardId } from "./hero-boards";

/** Only the hero's labs, imported one by one so the rest stay out of the chunk. */
export const HERO_CIRCUITS: Record<HeroBoardId, Circuit> = {
  "full-adder": FullAdderCircuit,
  "half-subtractor": HalfSubtractorCircuit,
  "full-subtractor": FullSubtractorCircuit,
  "mux-2to1": Mux2to1Circuit,
  "demux-1to2": Demux1to2Circuit,
  "encoder-4to2": Encoder4to2Circuit,
  "decoder-2to4": Decoder2to4Circuit,
  "zener-diode": ZenerDiodeCircuit,
  "logic-gates": LogicGatesCircuit,
};
