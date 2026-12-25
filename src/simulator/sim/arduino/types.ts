/** The value types of a sketch, with the sizes they have on an ATmega328P. */

export type Num = 'bool' | 'char' | 'i8' | 'u8' | 'i16' | 'u16' | 'i32' | 'u32' | 'f'
export type Type =
  | { k: Num | 'void' | 'str' | 'servo' }
  | { k: 'arr'; of: Type; len: number }
  | { k: 'ptr'; of: Type }

export const T = {
  void: { k: 'void' } as Type,
  bool: { k: 'bool' } as Type,
  char: { k: 'char' } as Type,
  int: { k: 'i16' } as Type,
  uint: { k: 'u16' } as Type,
  long: { k: 'i32' } as Type,
  ulong: { k: 'u32' } as Type,
  float: { k: 'f' } as Type,
  str: { k: 'str' } as Type,
}

/** Memory cells a value takes. A cell holds one number or one string. */
export const cells = (t: Type): number => (t.k === 'arr' ? t.len * cells(t.of) : 1)
/** Bytes it takes on the chip, for `sizeof`. */
export function bytes(t: Type): number {
  switch (t.k) {
    case 'arr':
      return t.len * bytes(t.of)
    case 'i32':
    case 'u32':
    case 'f':
      return 4
    case 'bool':
    case 'char':
    case 'i8':
    case 'u8':
      return 1
    case 'str':
      return 6
    default:
      return 2
  }
}

const NUMS = new Set(['bool', 'char', 'i8', 'u8', 'i16', 'u16', 'i32', 'u32', 'f'])
export const isNum = (t: Type): t is { k: Num } => NUMS.has(t.k)

/** `v` as the chip would store it: whole numbers wrap around, a float keeps 32 bits. */
export function cast(v: number, k: Num): number {
  switch (k) {
    case 'bool':
      return v ? 1 : 0
    case 'f':
      return Math.fround(v)
    case 'i16':
      return (Math.trunc(v) << 16) >> 16
    case 'u16':
      return Math.trunc(v) & 0xffff
    case 'i32':
      return Math.trunc(v) | 0
    case 'u32':
      return Math.trunc(v) >>> 0
    case 'u8':
      return Math.trunc(v) & 0xff
    default:
      return (Math.trunc(v) << 24) >> 24
  }
}

const RANK: Num[] = ['i16', 'u16', 'i32', 'u32', 'f']
/** Small types are worked out as `int`. */
export const promote = (k: Num): Num => (RANK.includes(k) ? k : 'i16')
/** The type two numbers are worked out in. */
export function common(a: Num, b: Num): Num {
  const [x, y] = [promote(a), promote(b)]
  return RANK.indexOf(x) > RANK.indexOf(y) ? x : y
}

const NAMES: Record<string, string> = {
  i8: 'int8_t', u8: 'byte', i16: 'int', u16: 'unsigned int', i32: 'long', u32: 'unsigned long',
  f: 'float', str: 'String', servo: 'Servo', arr: 'array', ptr: 'pointer',
}
export const nameOf = (t: Type): string => NAMES[t.k] ?? t.k
