// Subject id → the machine drawn on its explore card. Each figure is built
// on first use and kept, so geometry runs once per subject.

import type { FigureDef } from "../figure-kit";

import advancedAdders from "./advanced-adders";
import assembly8085 from "./assembly-8085";
import assemblySystems from "./assembly-systems";
import analogElectronics from "./analog-electronics";
import coa from "./coa";
import combinationalArithmetic from "./combinational-arithmetic";
import combinationalLogic from "./combinational-logic";
import computerApplication from "./computer-application";
import computerArithmetic from "./computer-arithmetic";
import computerNetworks from "./computer-networks";
import digitalLogicDesign from "./digital-logic-design";
import embeddedSystems from "./embedded-systems";
import digitalElectronics from "./digital-electronics";
import electricalMeasurements from "./electrical-measurements";
import fee from "./fee";
import memoryIo from "./memory-io";
import microprocessors from "./microprocessors";
import peripheralInterfacing from "./peripheral-interfacing";
import processorDesign from "./processor-design";
import programmingFundamentals from "./programming-fundamentals";
import semiconductorDevices from "./semiconductor-devices";
import studyBasicComponents from "./study-basic-components";
import sequentialLogic from "./sequential-logic";
import signalsDsp from "./signals-dsp";
import softwareEngineering from "./software-engineering";

// Each figure has its own state type; the card only passes it back in.
const BUILDERS: Record<string, () => FigureDef<any>> = {
  // Semester 1
  "01-analog-electronics": analogElectronics,
  // Featured experiment on the explore hero (ids are experiment ids too)
  "study-basic-components": studyBasicComponents,
  "02-computer-application": computerApplication,
  "03-FEE": fee,
  // Semester 2
  "01-digital-electronics": digitalElectronics,
  "02-advanced-adders": advancedAdders,
  "03-combinational-logic": combinationalLogic,
  "04-sequential-logic": sequentialLogic,
  "05-digital-logic-design": digitalLogicDesign,
  "06-electrical-measurements": electricalMeasurements,
  // Semester 3
  "01-combinational-arithmetic": combinationalArithmetic,
  "04-computer-organisation-architecture": coa,
  "05-computer-arithmetic": computerArithmetic,
  "06-processor-design": processorDesign,
  "07-memory-and-io": memoryIo,
  "08-assembly-systems": assemblySystems,
  "03-programming-fundamentals": programmingFundamentals,
  // Semester 4
  "01-8085-assembly-programming": assembly8085,
  "02-peripheral-interfacing": peripheralInterfacing,
  "03-microprocessors-and-microcontrollers": microprocessors,
  "04-embedded-systems": embeddedSystems,
  "05-signals-dsp": signalsDsp,
  // Semester 5
  "01-computer-networks": computerNetworks,
  "02-semiconductor-devices": semiconductorDevices,
  "03-software-engineering": softwareEngineering,
};

const built = new Map<string, FigureDef<unknown>>();

export function figureFor(subjectId: string): FigureDef<unknown> | null {
  const cached = built.get(subjectId);
  if (cached) return cached;
  const build = BUILDERS[subjectId];
  if (!build) return null;
  const def = build() as FigureDef<unknown>;
  built.set(subjectId, def);
  return def;
}

/** Every subject that has a figure, in catalog order of registration. */
export const SUBJECT_IDS = Object.keys(BUILDERS);
