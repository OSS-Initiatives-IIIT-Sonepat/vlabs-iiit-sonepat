/**
 * What differs between the chips a program can be written for. Without a
 * target the compiler reads an Arduino Uno sketch.
 */
import type { Builtin } from './builtins'
import type { Type } from './types'

/** A name in the program that is a register of the chip, or one bit of it. */
export interface Register {
  /** memory cell; the chip's registers take the first cells */
  at: number
  t: Type
}

export interface Target {
  /** what `#include <…>` may name */
  headers: readonly string[]
  /** `int` has 32 bits */
  int32?: boolean
  constants?: Record<string, { v: number; t: Type }>
  builtins?: Record<string, Builtin>
  /** Plain C for a bare chip: main(), registers, and none of the Arduino's functions. */
  bare?: {
    chip: string
    registers: Record<string, Register>
    cells: number
    /** `P1^0`: the bit of a port that `sbit` gives a name */
    bitOf?: (register: string, bit: number) => Register | undefined
  }
}

/** The chip's registers while a program runs. */
export interface RegisterFile {
  /** the program's clock when a register is touched (µs) */
  clock: number
  /** `latch`: the value last written, not the level on the pins */
  read(at: number, latch: boolean): number
  write(at: number, v: number): void
  /** must the circuit answer before this read (or this write of `v`)? */
  waits(at: number, v?: number): boolean
  /** time of one instruction (µs) */
  opUs(): number
  /** clock of the chip (Hz), for the delays counted in its cycles */
  hz(): number
  /** The circuit has been solved up to `now`: the moment of an interrupt that is due. */
  tick(now: number): number | null
}
