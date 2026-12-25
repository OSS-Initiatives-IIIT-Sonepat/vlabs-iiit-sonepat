import { SEMESTER_CIRCUITS } from "@/labs/semesters/catalog";

/** The labs of the ESP32, the 8051 and the PIC18; see controller-labs.test.ts. */
export const CONTROLLER_LABS = SEMESTER_CIRCUITS.filter((c) =>
  c.components.some(
    (x) =>
      (x.type === "dip-mcu" && x.chip !== "adc0804") ||
      x.type === "esp32-devkit",
  ),
);
