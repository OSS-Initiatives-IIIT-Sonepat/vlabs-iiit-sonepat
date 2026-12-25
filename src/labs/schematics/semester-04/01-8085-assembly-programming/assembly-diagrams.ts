// The flowcharts follow the programs of the labs, register by register.

import { type ChartBox, flowchart } from "@/labs/schematics/flowchart";

const START: ChartBox = { text: "Start at 8100H" };
const HALT: ChartBox = { id: "halt", text: "Halt" };

export const addSub8bitTheoryDiagram = flowchart("Add, then subtract", [
  START,
  { text: "B ← (8000H), A ← (8001H)" },
  { text: "A ← A + B" },
  { text: "(8002H) ← A, the sum" },
  { text: "B ← (8000H), C ← (8001H)" },
  { text: "A ← B − C" },
  { text: "(8003H) ← A, the difference" },
  HALT,
]);

export const addSubCarryTheoryDiagram = flowchart(
  "Sum with carry, difference with borrow",
  [
    START,
    { text: "A ← NUM1 + NUM2" },
    { text: "(8002H) ← A" },
    { text: "(8003H) ← CY, the carry" },
    { text: "A ← NUM1 − NUM2" },
    { text: "(8004H) ← A, B ← 0" },
    {
      text: "CY = 1?",
      ask: true,
      down: "yes",
      jump: { to: "store", when: "no" },
    },
    { text: "B ← 1, there was a borrow" },
    { id: "store", text: "(8005H) ← B" },
    HALT,
  ],
);

export const bcdAdditionTheoryDiagram = flowchart("Packed BCD add", [
  START,
  { text: "B ← (8000H), A ← (8001H)" },
  { text: "A ← A + B, in binary" },
  { text: "DAA corrects both digits" },
  { text: "(8002H) ← A" },
  { text: "(8003H) ← CY, the hundreds" },
  HALT,
]);

export const multiply8bitTheoryDiagram = flowchart("Multiply by adding", [
  START,
  { text: "C ← multiplier\nB ← multiplicand" },
  { text: "HL ← 0" },
  { id: "loop", text: "HL ← HL + B" },
  { text: "C ← C − 1" },
  { text: "C = 0?", ask: true, down: "yes", jump: { to: "loop", when: "no" } },
  { text: "(8002H) ← L, (8003H) ← H" },
  HALT,
]);

export const divide8bitTheoryDiagram = flowchart("Divide by subtracting", [
  START,
  { text: "B ← divisor" },
  {
    text: "B = 0?",
    ask: true,
    down: "no",
    jump: { to: "error", when: "yes", rail: 1 },
  },
  { text: "A ← dividend, C ← 0" },
  {
    id: "loop",
    text: "A < B?",
    ask: true,
    down: "no",
    jump: { to: "done", when: "yes" },
  },
  { text: "A ← A − B, C ← C + 1", jump: { to: "loop" } },
  {
    id: "done",
    text: "(8003H) ← A, the remainder\n(8002H) ← C, the quotient",
    jump: { to: "halt", left: true },
  },
  { id: "error", text: "(8002H), (8003H) ← FFH" },
  HALT,
]);

export const arraySumTheoryDiagram = flowchart("Sum a counted array", [
  START,
  { text: "B ← (8000H), the count\nHL ← 8001H" },
  { text: "A ← 0, C ← 0" },
  { id: "loop", text: "A ← A + (HL)" },
  { text: "CY = 1?", ask: true, down: "yes", jump: { to: "next", when: "no" } },
  { text: "C ← C + 1" },
  { id: "next", text: "HL ← HL + 1, B ← B − 1" },
  { text: "B = 0?", ask: true, down: "yes", jump: { to: "loop", when: "no" } },
  { text: "(8010H) ← A, (8011H) ← C" },
  HALT,
]);

export const arraySquareTheoryDiagram = flowchart("Square each element", [
  START,
  { text: "C ← (8000H), the count\nHL ← 8001H, DE ← 8020H" },
  { id: "loop", text: "n ← (HL)\nPUSH HL, DE and BC" },
  { text: "CALL SQUARE: HL ← n × n" },
  { text: "POP, then store n × n at (DE)\nDE ← DE + 2" },
  { text: "HL ← HL + 1, C ← C − 1" },
  { text: "C = 0?", ask: true, down: "yes", jump: { to: "loop", when: "no" } },
  HALT,
]);

export const minMaxTheoryDiagram = flowchart("Minimum and maximum", [
  START,
  { text: "B ← count, HL → first byte" },
  { text: "C ← (HL), D ← (HL)\nB ← B − 1" },
  {
    text: "B = 0?",
    ask: true,
    down: "no",
    jump: { to: "store", when: "yes", rail: 1 },
  },
  { id: "loop", text: "HL ← HL + 1, A ← (HL)" },
  { text: "A < C?", ask: true, down: "yes", jump: { to: "max", when: "no" } },
  { text: "C ← A, a new minimum" },
  {
    id: "max",
    text: "A < D?",
    ask: true,
    down: "no",
    jump: { to: "next", when: "yes" },
  },
  { text: "D ← A, a new maximum" },
  { id: "next", text: "B ← B − 1" },
  { text: "B = 0?", ask: true, down: "yes", jump: { to: "loop", when: "no" } },
  { id: "store", text: "(8010H) ← C, (8011H) ← D" },
  HALT,
]);

export const bubbleSortTheoryDiagram = flowchart("Bubble sort", [
  START,
  { text: "passes ← n − 1" },
  {
    id: "outer",
    text: "passes = 0?",
    ask: true,
    down: "no",
    jump: { to: "halt", when: "yes", rail: 1 },
  },
  { text: "D ← 0, C ← n − 1\nHL → first byte" },
  { id: "inner", text: "A ← (HL), HL ← HL + 1" },
  {
    text: "A > (HL)?",
    ask: true,
    down: "yes",
    jump: { to: "skip", when: "no" },
  },
  { text: "Swap the two bytes, D ← 1" },
  { id: "skip", text: "C ← C − 1" },
  { text: "C = 0?", ask: true, down: "yes", jump: { to: "inner", when: "no" } },
  {
    text: "D = 0, no swap?",
    ask: true,
    down: "no",
    jump: { to: "halt", when: "yes", rail: 1 },
  },
  { text: "passes ← passes − 1", jump: { to: "outer", rail: 1 } },
  HALT,
]);

export const bcdBinaryTheoryDiagram = flowchart("BCD to binary, and back", [
  START,
  { text: "C ← tens digit, D ← 0" },
  { text: "C = 0?", ask: true, down: "no", jump: { to: "units", when: "yes" } },
  { id: "ten", text: "D ← D + 10, C ← C − 1" },
  { text: "C = 0?", ask: true, down: "yes", jump: { to: "ten", when: "no" } },
  { id: "units", text: "(8001H) ← D + units digit" },
  { text: "A ← (8002H), B ← 0" },
  {
    id: "tens",
    text: "A < 10?",
    ask: true,
    down: "no",
    jump: { to: "pack", when: "yes" },
  },
  { text: "A ← A − 10, B ← B + 1", jump: { to: "tens" } },
  { id: "pack", text: "(8003H) ← digits B and A" },
  HALT,
]);

export const sqrtTheoryDiagram = flowchart("Square root by odd numbers", [
  START,
  { text: "A ← N, B ← 1, C ← 0" },
  {
    id: "loop",
    text: "A < B?",
    ask: true,
    down: "no",
    jump: { to: "done", when: "yes" },
  },
  { text: "A ← A − B" },
  { text: "C ← C + 1, B ← B + 2", jump: { to: "loop" } },
  { id: "done", text: "(8001H) ← C, the root" },
  HALT,
]);
