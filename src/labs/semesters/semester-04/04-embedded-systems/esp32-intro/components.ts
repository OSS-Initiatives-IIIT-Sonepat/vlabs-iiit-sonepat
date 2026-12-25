import { voltmeter, wire } from "@/labs/experiments/bench-parts";
import { type ComponentInstance } from "@/labs/types";

// The DevKitC stands left of the breadboard for the whole tour. Two voltmeters measure
// its supply pins.
export const components: ComponentInstance[] = [
  { id: "bb", type: "breadboard" },
  { id: "esp", type: "esp32-devkit", side: "left" },
  wire("w_gnd", "esp:GND", "-1", "black"),
  wire("w_3v3", "esp:3V3", "a8", "orange"),
  wire("w_5v", "esp:5V", "a14", "red"),
  voltmeter("vm33", "3V3 pin", "c8", "-8"),
  voltmeter("vm5", "5V pin", "c14", "-14"),
];
