import { type ComponentInstance } from "@/labs/types";
import { ids } from "@/labs/semesters/semester-02/01-digital-electronics/_board";
import { components as adder } from "@/labs/semesters/semester-02/01-digital-electronics/13-binary-adder-4bit/components";

// The four-bit adder of the Digital Electronics labs: bit i uses gate i + 1 of
// each of the five ICs, and the carry runs through the 74HC32.
export const components: ComponentInstance[] = adder;

const all = ids(components);
/** Wires of one full adder: `w_a0_xp`, `w_p_xs0`, `w_g_oc0`… */
const isBit = (id: string, bit: number) =>
  id.startsWith(`w_a${bit}_`) ||
  id.startsWith(`w_b${bit}_`) ||
  (bit === 0 && id.startsWith("w_cin_")) ||
  new RegExp(`^w_[pgtc]_[a-z]+${bit}$`).test(id);
const isWiring = (id: string) => [0, 1, 2, 3].some((bit) => isBit(id, bit));
const isLamp = (id: string) => /(_|^)(s\d|cout)(_|$)/.test(id);
const isSupply = (id: string) => ["bb", "psu", "w_rail_link"].includes(id);

/** What is on the bench in each procedure step. */
export const stages: string[][] = [
  all.filter(isSupply),
  all.filter(
    (id) =>
      (!isWiring(id) && !isLamp(id)) || isBit(id, 0) || /_s0(_|$)/.test(id),
  ),
  all,
  all,
  all,
  all,
  all,
];
