/** Names an Arduino sketch may use without declaring them. */
import { T, type Type } from './types'

export const CONSTANTS: Record<string, { v: number; t: Type }> = {}
const define = (t: Type, values: Record<string, number>) => {
  for (const [name, v] of Object.entries(values)) CONSTANTS[name] = { v, t }
}
define(T.int, {
  HIGH: 1, LOW: 0, INPUT: 0, OUTPUT: 1, INPUT_PULLUP: 2, LED_BUILTIN: 13,
  A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, SDA: 18, SCL: 19,
  DEC: 10, HEX: 16, OCT: 8, BIN: 2, MSBFIRST: 1, LSBFIRST: 0,
  CHANGE: 1, FALLING: 2, RISING: 3, DEFAULT: 1, INTERNAL: 3, EXTERNAL: 0,
})
define(T.bool, { true: 1, false: 0 })
define(T.float, { PI: Math.PI, HALF_PI: Math.PI / 2, TWO_PI: Math.PI * 2 })

export interface Builtin {
  /** fewest and most arguments */
  args: [number, number]
  /** 'same' = the type the arguments have in common */
  ret: Type | 'same'
  /** time it takes on a 16 MHz Uno (µs) */
  us?: number
  /** it looks at a pin, so the circuit has to have answered every earlier write */
  reads?: boolean
}
const b = (min: number, max: number, ret: Builtin['ret'], us?: number, reads?: boolean): Builtin => ({
  args: [min, max], ret, us, reads,
})

export const BUILTINS: Record<string, Builtin> = {
  pinMode: b(2, 2, T.void, 4),
  digitalWrite: b(2, 2, T.void, 4),
  digitalRead: b(1, 1, T.int, 4, true),
  analogRead: b(1, 1, T.int, 112, true),
  analogWrite: b(2, 2, T.void, 6),
  analogReference: b(1, 1, T.void),
  tone: b(2, 3, T.void, 10),
  noTone: b(1, 1, T.void, 5),
  pulseIn: b(2, 3, T.ulong, 0, true),
  shiftOut: b(4, 4, T.void, 0),
  delay: b(1, 1, T.void),
  delayMicroseconds: b(1, 1, T.void),
  millis: b(0, 0, T.ulong, 1.5),
  micros: b(0, 0, T.ulong, 3),
  map: b(5, 5, T.long, 40),
  constrain: b(3, 3, 'same'),
  min: b(2, 2, 'same'),
  max: b(2, 2, 'same'),
  abs: b(1, 1, 'same'),
  sq: b(1, 1, 'same'),
  round: b(1, 1, T.long, 10),
  pow: b(2, 2, T.float, 100),
  sqrt: b(1, 1, T.float, 30),
  sin: b(1, 1, T.float, 100),
  cos: b(1, 1, T.float, 100),
  tan: b(1, 1, T.float, 100),
  exp: b(1, 1, T.float, 100),
  log: b(1, 1, T.float, 100),
  log10: b(1, 1, T.float, 100),
  floor: b(1, 1, T.float, 10),
  ceil: b(1, 1, T.float, 10),
  random: b(1, 2, T.long, 50),
  randomSeed: b(1, 1, T.void),
  bit: b(1, 1, T.ulong),
  bitRead: b(2, 2, T.int),
  lowByte: b(1, 1, { k: 'u8' }),
  highByte: b(1, 1, { k: 'u8' }),
  isDigit: b(1, 1, T.bool),
  isAlpha: b(1, 1, T.bool),
  isSpace: b(1, 1, T.bool),
  digitalPinToInterrupt: b(1, 1, T.int),
  detachInterrupt: b(1, 1, T.void),
  interrupts: b(0, 0, T.void),
  noInterrupts: b(0, 0, T.void),
}

/** Methods, by object: `Serial.available()`, `servo.write(90)`, `text.length()`. */
export const METHODS: Record<string, Record<string, Builtin>> = {
  Serial: {
    begin: b(1, 2, T.void),
    end: b(0, 0, T.void),
    available: b(0, 0, T.int, 2),
    read: b(0, 0, T.int, 2),
    peek: b(0, 0, T.int, 2),
    flush: b(0, 0, T.void),
    write: b(1, 1, T.int, 5),
    parseInt: b(0, 0, T.long, 50),
    readString: b(0, 0, T.str, 50),
    setTimeout: b(1, 1, T.void),
  },
  servo: {
    attach: b(1, 3, T.int, 10),
    detach: b(0, 0, T.void, 5),
    write: b(1, 1, T.void, 10),
    writeMicroseconds: b(1, 1, T.void, 10),
    read: b(0, 0, T.int, 5),
    attached: b(0, 0, T.bool, 2),
  },
  str: {
    length: b(0, 0, T.uint, 2),
    charAt: b(1, 1, T.char, 3),
    toInt: b(0, 0, T.long, 20),
    toFloat: b(0, 0, T.float, 50),
    equals: b(1, 1, T.bool, 10),
    indexOf: b(1, 1, T.int, 20),
    substring: b(1, 2, T.str, 40),
  },
}
