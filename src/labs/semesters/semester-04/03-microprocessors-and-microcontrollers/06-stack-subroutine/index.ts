import { CPU8085 } from "@/labs/emulator";
import { modelLab } from "@/labs/model/model-lab";
import { box, h2, h4, wire, words } from "@/labs/model/mpu";

type Line = { at: number; bytes: number[]; text: string };
const program = (pop: boolean): Line[] => [
  { at: 0x8000, bytes: [0x31, 0x00, 0x90], text: "      LXI SP,9000H" },
  { at: 0x8003, bytes: [0x01, 0x34, 0x12], text: "      LXI B,1234H" },
  { at: 0x8006, bytes: [0xcd, 0x10, 0x80], text: "      CALL DELAY" },
  { at: 0x8009, bytes: [0x76], text: "      HLT" },
  { at: 0x8010, bytes: [0xc5], text: "DELAY PUSH B" },
  { at: 0x8011, bytes: [0x06, 0x55], text: "      MVI B,55H" },
  pop
    ? { at: 0x8013, bytes: [0xc1], text: "      POP B" }
    : { at: 0x8013, bytes: [0x00], text: "      NOP     ; POP B forgotten" },
  { at: 0x8014, bytes: [0xc9], text: "      RET" },
];

/** The processor after `count` instructions, from the 8085 emulator. */
export function runStack(count: number, pop: boolean) {
  const cpu = new CPU8085();
  const { memory } = cpu.getState();
  for (const l of program(pop)) memory.set(l.bytes, l.at);
  cpu.setState({ PC: 0x8000, SP: 0xffff });
  for (let i = 0; i < count; i++) cpu.step();
  return cpu.getState();
}

export const stackSubroutine8085Lab = modelLab({
  id: "8085-stack-subroutine",
  title: "Stack, CALL and RET in the 8085",
  description:
    "Step through a subroutine call and watch the return address and a register pair go onto the stack and come back.",
  tags: ["8085", "stack", "subroutine", "call", "ret", "push", "pop"],
  aim: "To follow SP, PC and the memory during CALL, PUSH, POP and RET, and to see why every PUSH needs its POP.",
  theory: [
    "A program often needs the same piece of code in several places, for example a delay. Write it once, as a **subroutine**, and call it whenever you need it. But how does the processor find its way back?",
    "**The stack** is the answer. It is a part of the RAM that works like a pile of plates: the last one put on is the first one taken off. The register **SP** holds the address of the top plate.",
    "**It grows downwards.** Something is always stored *below* the present top. LXI SP,9000H therefore means that the first byte goes to 8FFFH.",
    "**PUSH rp** saves a register pair, high byte first:",
    "$$SP \\leftarrow SP - 1, \\quad [SP] \\leftarrow \\text{high byte}$$",
    "$$SP \\leftarrow SP - 1, \\quad [SP] \\leftarrow \\text{low byte}$$",
    "**POP rp** takes the two bytes off in the opposite order, and SP goes up by 2:",
    "$$\\boxed{\\text{PUSH: } SP - 2, \\quad \\text{POP: } SP + 2}$$",
    "**CALL** does the same with PC. While CALL is executed, PC already points to the instruction *after* it. This return address goes onto the stack, and PC gets the address of the subroutine.",
    "**RET** takes the top two bytes off the stack and puts them into PC. The program goes on after the CALL.",
    "**The golden rule.** RET trusts the stack blindly. When it is executed, the return address must be on top. So a subroutine must POP everything it has PUSHed, in the reverse order.",
  ],
  tools: [
    ["8085 emulator", "Runs the program one instruction at a time"],
    ["Program", "Main part at 8000H, subroutine at 8010H"],
    ["Stack", "RAM below 9000H"],
  ],
  controls: [
    {
      kind: "range",
      id: "done",
      label: "Instructions executed",
      min: 0,
      max: 8,
      step: 1,
      value: 0,
    },
    {
      kind: "check",
      id: "pop",
      label: "The subroutine contains POP B",
      value: true,
    },
  ],
  compute: (v) => {
    const pop = v.pop === true;
    const s = runStack(Number(v.done), pop);
    const lines = program(pop);
    const set = s.SP <= 0x9000;
    const cells = [0x8fff, 0x8ffe, 0x8ffd, 0x8ffc];
    const known = lines.some((l) => l.at === s.PC) || s.halted;
    const what: Record<number, string> = {
      0x8fff: "return address, high",
      0x8ffe: "return address, low",
      0x8ffd: "B",
      0x8ffc: "C",
    };
    const row = (a: number) => 62 + (0x9000 - a) * 40;
    const sp = set ? h4(s.SP) : "not set";
    return {
      views: [
        {
          kind: "text",
          title: "Program (blue = next instruction)",
          mono: true,
          lines: lines.map((l) => ({
            text: `${h4(l.at)}  ${l.text}`,
            tone:
              l.at === s.PC && !s.halted
                ? "active"
                : s.halted && l.at === 0x8009
                  ? "done"
                  : undefined,
          })),
        },
        {
          kind: "diagram",
          title: known
            ? "The stack in memory"
            : `The processor has left the program: PC = ${h4(s.PC)}`,
          width: 660,
          height: 250,
          nodes: [
            words("t1", 330, 20, 200, "RAM"),
            box("base", 330, 62, 130, 36, "9000H", "faint"),
            ...cells.map((a) =>
              box(
                `c${a}`,
                330,
                row(a),
                130,
                36,
                `${h4(a)}:  ${s.memory[a] || a >= s.SP ? h2(s.memory[a]) : "—"}`,
                set && a >= s.SP ? "active" : s.memory[a] ? "faint" : undefined,
              ),
            ),
            ...cells.map((a) =>
              words(
                `w${a}`,
                480,
                row(a),
                150,
                set && a >= s.SP
                  ? what[a]
                  : s.memory[a]
                    ? "old, free again"
                    : "",
                "faint",
              ),
            ),
            box("sp", 110, 62 + 80, 120, 44, `SP\n${sp}`, "active"),
            box(
              "pc",
              110,
              215,
              120,
              44,
              `PC\n${h4(s.PC)}`,
              known ? "done" : "wrong",
            ),
            box("bc", 595, 215, 110, 44, `BC\n${h2(s.B)} ${h2(s.C)}`),
          ],
          edges: set
            ? [
                wire(
                  "sp",
                  s.SP === 0x9000 ? "base" : `c${s.SP}`,
                  [
                    [170, 142],
                    [215, 142],
                    [215, row(s.SP)],
                    [265, row(s.SP)],
                  ],
                  { tone: "active", label: "top" },
                ),
              ]
            : [],
        },
      ],
      readings: [
        { id: "sp", label: "SP", value: sp },
        { id: "pc", label: "PC", value: h4(s.PC) },
        { id: "bc", label: "BC", value: h4(s.B * 256 + s.C) },
        {
          id: "top",
          label: "Two bytes on top",
          value:
            set && s.SP < 0x9000
              ? h4(s.memory[s.SP + 1] * 256 + s.memory[s.SP])
              : "stack is empty",
        },
      ],
    };
  },
  steps: [
    {
      label: "Prepare SP and BC",
      body: "Set the slider to 2. LXI SP,9000H has told the processor where the stack begins, and LXI B,1234H has given BC a value that we want to keep.\nThe stack is still empty. The next instruction is the CALL at 8006H.",
      set: { done: 2 },
      expect: { sp: "9000H", bc: "1234H", pc: "8006H", top: "stack is empty" },
    },
    {
      label: "CALL the subroutine",
      body: "Set the slider to 3. The CALL is three bytes long, so the return address is\n$$8006H + 3 = 8009H$$\nIt is now on the stack: 80H at 8FFFH and 09H at 8FFEH. PC holds 8010H, the first instruction of the subroutine.",
      set: { done: 3 },
      expect: { sp: "8FFEH", pc: "8010H", top: "8009H" },
    },
    {
      label: "PUSH B",
      body: "Set the slider to 4. The subroutine wants to use B, so it saves BC first. 12H and 34H are stored below the return address, and SP has gone down by 2 again.",
      set: { done: 4 },
      expect: { sp: "8FFCH", top: "1234H" },
    },
    {
      label: "Use the register",
      body: "Set the slider to 5. MVI B,55H has overwritten B. That does no harm, because the old value is on the stack.",
      set: { done: 5 },
      expect: { bc: "5534H", sp: "8FFCH" },
    },
    {
      label: "POP B",
      body: "Set the slider to 6. BC is 1234H again, and SP has gone up by 2. The return address is back on top.\nThe bytes 12H and 34H are still in the memory, but they are below SP. The next PUSH may overwrite them.",
      set: { done: 6 },
      expect: { bc: "1234H", sp: "8FFEH", top: "8009H" },
    },
    {
      label: "RET",
      body: "Set the slider to 7. RET has moved 8009H from the stack into PC. The program goes on with the instruction after the CALL, and the stack is empty as at the beginning.",
      set: { done: 7 },
      expect: { pc: "8009H", sp: "9000H" },
    },
    {
      label: "Forget the POP",
      body: "Now remove the tick at *POP B* and stay at 7. The value 1234H was still on top of the stack. RET took it for the return address, and the processor jumped to 1234H, where there is no program.\nThis is one of the most common errors in assembly language.",
      set: { pop: false },
      expect: { pc: "1234H", sp: "8FFEH" },
    },
  ],
  observations: {
    paragraphs: [
      "SP, PC and BC after each instruction of the correct program:",
    ],
    table: {
      headers: ["Instruction", "SP", "PC", "BC"],
      rows: [
        ["LXI SP,9000H", "9000H", "8003H", "0000H"],
        ["LXI B,1234H", "9000H", "8006H", "1234H"],
        ["CALL 8010H", "8FFEH", "8010H", "1234H"],
        ["PUSH B", "8FFCH", "8011H", "1234H"],
        ["MVI B,55H", "8FFCH", "8013H", "5534H"],
        ["POP B", "8FFEH", "8014H", "1234H"],
        ["RET", "9000H", "8009H", "1234H"],
      ],
    },
  },
  conclusion: [
    "CALL stores the address of the next instruction on the stack, and RET brings it back into PC. PUSH and POP save and restore register pairs in the same place. The stack grows towards lower addresses.",
    "The number of PUSHes and POPs in a subroutine must be equal. If a POP is missing, RET jumps to a wrong address.",
  ],
});
