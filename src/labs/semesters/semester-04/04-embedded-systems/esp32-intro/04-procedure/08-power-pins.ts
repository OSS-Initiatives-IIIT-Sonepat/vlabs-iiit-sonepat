import { type SceneProcedureStep } from "@/labs/experiments/types";

export const step: SceneProcedureStep = {
  label: "8. Power pins: 3V3, 5V and GND",
  body: "Three kinds of power pin sit at the ends of the rows. 3V3 is the regulator's 3.3 V output, for sensors and the breadboard rail. 5V is the USB 5 V, before the regulator. The GND pins are ground. Two voltmeters now measure them: press Play and they show 3.30 V and 5.00 V. Use 3V3, not 5V, for anything that connects back to a GPIO pin.",
  show: ["bb", "esp", "w_gnd", "w_3v3", "w_5v", "vm33", "vm5"],
  highlight: "esp",
};
