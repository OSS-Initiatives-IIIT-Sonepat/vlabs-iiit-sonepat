import { frames, memword } from "../diagram";

export const basicComputerFigures = frames([
  {
    title: "Direct addressing",
    height: 260,
    elements: [
      memword("m0", 200, 90, "0", "0 101", "ADD, I = 0"),
      memword("m5", 200, 150, "5", "1001", "operand", true),
    ],
    notes: ["The address field 101 is 5, and word 5 is the operand."],
  },
  {
    title: "Indirect addressing",
    height: 320,
    elements: [
      memword("m1", 200, 90, "1", "1 110", "ADD, I = 1"),
      memword("m6", 200, 150, "6", "0111", "pointer"),
      memword("m7", 200, 210, "7", "0011", "operand", true),
    ],
    notes: ["Word 6 is not the operand. It holds 7, the operand's address."],
  },
]);
