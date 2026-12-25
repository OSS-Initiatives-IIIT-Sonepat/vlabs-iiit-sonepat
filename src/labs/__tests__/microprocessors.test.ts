// The microprocessor labs against data-sheet values and against results
// worked out in another way.
import { describe, expect, it } from "vitest";

import { assemble } from "@/labs/emulator";
import * as assembly from "@/labs/schematics/semester-04/01-8085-assembly-programming/assembly-diagrams";
import { runStack } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/06-stack-subroutine";
import {
  frameOf,
  receive,
} from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/08-serial-io";
import {
  bsrWord,
  controlWord,
} from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/09-8255-ppi";
import { outOf } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/10-8254-timer";
import { columnsAt } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/12-keypad";
import {
  byteOf,
  PHASES,
} from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/13-traffic-light";
import {
  fieldOf,
  stepByte,
} from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/14-stepper-motor";
import { physical } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/15-8086-addressing";
import { timerSetup } from "@/labs/semesters/semester-04/03-microprocessors-and-microcontrollers/16-8051-timer";

describe("microprocessor labs", () => {
  it("has the program bytes that the assembler makes", () => {
    const built = assemble(`
        ORG 8000H
        LXI SP,9000H
        LXI B,1234H
        CALL DELAY
        HLT
        ORG 8010H
DELAY:  PUSH B
        MVI B,55H
        POP B
        RET
`);
    expect(built.errors).toEqual([]);
    const { memory } = runStack(0, true);
    for (const { address, bytes } of built.listing) {
      const want = bytes.split(" ").filter(Boolean);
      expect(
        want.map((_, k) => memory[address + k]),
        bytes,
      ).toEqual(want.map((b) => parseInt(b, 16)));
    }
    const end = runStack(8, true);
    expect([end.halted, end.SP, end.B, end.C]).toEqual([
      true,
      0x9000,
      0x12,
      0x34,
    ]);
    expect(runStack(7, false).PC).toBe(0x1234);
  });

  it("frames a character, and bears 4 % but not 8 % of clock error", () => {
    expect(frameOf(0x41).join("")).toBe("0100000101");
    for (let byte = 0; byte < 256; byte++)
      for (const e of [-0.04, 0, 0.04])
        expect(receive(byte, e)).toMatchObject({ byte, framed: true });
    expect(receive(0x55, 0.08).byte).not.toBe(0x55);
    expect(receive(0x55, -0.08).byte).not.toBe(0x55);
  });

  it("builds 8255 words as in the data sheet", () => {
    const word = (mode: 0 | 1, dirs: string) => {
      const [pa, pb, pcu, pcl] = [...dirs].map((d) => d === "i");
      return controlWord({ mode, pa, pb, pcu, pcl });
    };
    expect(word(0, "oooo")).toBe(0x80);
    expect(word(0, "oioo")).toBe(0x82);
    expect(word(0, "iooo")).toBe(0x90);
    expect(word(0, "ooio")).toBe(0x88);
    expect(word(0, "oooi")).toBe(0x81);
    expect(word(0, "iiii")).toBe(0x9b);
    expect(word(1, "iooo")).toBe(0xb0);
    expect([bsrWord(7, true), bsrWord(0, false)]).toEqual([0x0f, 0x00]);
  });

  it("counts like an 8254", () => {
    // a counter clocked one pulse at a time, for comparison
    const byClock = (mode: number, N: number, columns: number) => {
      const out: number[] = [mode === 0 ? 0 : 1];
      let count = N;
      let phase = 1;
      for (let k = 1; k < columns; k++) {
        if (k > 1) count--;
        if (mode === 2) {
          if (count === 0) count = N;
          out.push(count === 1 ? 0 : 1);
        } else if (mode === 3) {
          const half = phase ? Math.ceil(N / 2) : Math.floor(N / 2);
          if (N - count === half) {
            phase = 1 - phase;
            count = N;
          }
          out.push(phase);
        } else if (mode === 0) out.push(count <= 0 ? 1 : 0);
        else if (mode === 1) out.push(count <= 0 ? 1 : 0);
        else out.push(count === 0 ? 0 : 1);
      }
      return out;
    };
    for (let mode = 0; mode < 6; mode++)
      for (let N = 2; N <= 6; N++) {
        const columns = mode === 2 || mode === 3 ? 2 * N + 1 : N + 4;
        const drawn = outOf(mode, N, columns);
        const level = (t: number) => drawn.filter(([at]) => at <= t).pop()![1];
        expect(
          Array.from({ length: columns }, (_, k) => level(k + 0.5)),
          `mode ${mode}, N = ${N}`,
        ).toEqual(byClock(mode, N, columns));
      }
  });

  it("finds each key in one row only", () => {
    for (let key = 0; key < 16; key++) {
      const hits = [0, 1, 2, 3].filter((r) => columnsAt(key, r) !== 0x0f);
      expect(hits).toEqual([Math.floor(key / 4)]);
      const low = [0, 1, 2, 3].filter(
        (c) => !((columnsAt(key, hits[0]) >> c) & 1),
      );
      expect(4 * hits[0] + low[0]).toBe(key);
    }
  });

  it("never lets both roads go", () => {
    for (const p of PHASES) {
      const b = byteOf(p);
      const [ns, ew] = [b & 7, (b >> 3) & 7];
      for (const side of [ns, ew]) expect([1, 2, 4]).toContain(side);
      expect(ns === 1 || ew === 1).toBe(true);
    }
  });

  it("turns the field evenly in every drive", () => {
    for (const [drive, turn, length] of [
      ["wave", 90, 4],
      ["full", 90, 4],
      ["half", 45, 8],
    ] as const)
      for (let n = -length; n < length; n++) {
        const [a, b] = [n, n + 1].map((k) => fieldOf(stepByte(drive, k)));
        expect((b - a + 360) % 360, `${drive} ${n}`).toBe(turn);
      }
  });

  it("adds segment and offset in 20 bits", () => {
    expect(physical(0x1000, 0x2345)).toBe(0x12345);
    expect(physical(0xffff, 0x0010)).toBe(0);
    expect(physical(0xffff, 0xffff)).toBe(0x0ffef);
  });

  it("loads the 8051 timer so that it overflows on time", () => {
    for (const mode of [1, 2] as const)
      for (const us of [100, 250, 1000, 50000]) {
        const s = timerSetup(us, 12, mode);
        if (!s.fits) continue;
        let [count, cycles] = [s.load, 0];
        do {
          count = (count + 1) % s.size;
          cycles++;
        } while (count !== 0);
        expect(cycles).toBe(us);
      }
    expect(timerSetup(50000, 12, 1).load).toBe(0x3cb0);
    expect(timerSetup(50000, 11.0592, 1).load).toBe(0x4c00);
    expect(timerSetup(100000, 12, 1).fits).toBe(false);
  });

  it("draws every flowchart inside its frame", () => {
    for (const [name, chart] of Object.entries(assembly))
      for (const el of chart.elements)
        if (el.type === "arrow")
          for (const p of el.points) {
            expect(p.x, name).toBeGreaterThan(8);
            expect(p.x, name).toBeLessThan(chart.width! - 8);
          }
  });
});
