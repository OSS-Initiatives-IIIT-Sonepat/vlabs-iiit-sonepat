import { type SceneProcedureStep } from "@/labs/experiments/types";
import {
  SUPPLY,
  SYSTEM_8051,
} from "@/labs/semesters/semester-04/04-embedded-systems/chip-bench";
import { LADDER, BITS, METER } from "../components";
import { dac8051Diagrams } from "@/labs/schematics/semester-04/04-embedded-systems/esd-diagrams";

export const step: SceneProcedureStep = {
  label: "Connect the voltmeter",
  body: "Connect the voltmeter's red probe to the output node N3 (column 49, row b) and its black probe to the top ground rail. The chip has no program yet. After a reset the 8051 sets every port pin to 1, so this is code 1111 and the meter shows the highest output, about 4.63 V.",
  show: [...SUPPLY, ...SYSTEM_8051, ...LADDER, ...BITS, ...METER],
  highlight: "vm",
  schematic: dac8051Diagrams[6],
};
