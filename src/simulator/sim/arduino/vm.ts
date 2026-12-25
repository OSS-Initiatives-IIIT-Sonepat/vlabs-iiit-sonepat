/**
 * Runs a compiled sketch in step with the circuit.
 *
 * The sketch has its own clock (µs). `run(until)` executes instructions until
 * that clock has caught up with the circuit, so delay() is only a jump of the
 * clock. Two things keep pins honest:
 *   - a read waits until the circuit has been solved with every earlier write;
 *   - a pin that changes twice waits for one solve in between, so no pulse is
 *     ever lost. Pulses shorter than a solver step come out one step long.
 */
import { compute, type Op, type Program } from './compile'
import type { RegisterFile } from './target'
import { cast, type Type } from './types'

/** The chip's pins, by Arduino number (0-13, then A0 = 14 … A5 = 19). */
export interface PinPort {
  mode(pin: number, mode: number): void
  write(pin: number, high: boolean): void
  /** duty 0..1 */
  pwm(pin: number, duty: number): void
  /** a square wave, or null to stop it */
  tone(pin: number, hz: number | null): void
  /** servo pulse length (µs), or null to stop */
  servo(pin: number, us: number | null): void
  read(pin: number): boolean
  /** ADC count 0..1023 */
  adc(channel: number): number
  reference(mode: number): void
  hasPwm(pin: number): boolean
  /** set on a board that is not an Uno */
  board?: {
    name: string
    has(pin: number): boolean
    /** analogRead's argument → what `adc` takes, or null */
    channel(pin: number): number | null
    /** a PWM output with a frequency of its own (ledcAttach) */
    pwmAt(pin: number, hz: number): void
  }
}

export class SketchFault extends Error {}

/** One instruction takes about eight cycles at 16 MHz (µs). */
const OP_US = 0.5
/** The hardware buffer; printing more than this waits for the line. */
const TX_BUFFER = 64
const RX_BUFFER = 64
/** Memory cells: about what fits in the 2 KB of an ATmega328P. */
const CELLS = 2048
const MONITOR_LENGTH = 4000
/** An interrupt routine that runs longer than this never ends. */
const ISR_LIMIT = 200_000

interface Frame {
  pc: number
  fp: number
  sp: number
}
interface Watch {
  fn: number
  mode: number
  last: boolean
}
interface ServoState {
  pin: number
  angle: number
}

export class SketchVm {
  /** the sketch's own time since reset (µs) */
  clock = 0
  /** what the Serial Monitor shows */
  output = ''
  /** line being executed */
  line = 0
  serialOn = false
  /** until when the TX / RX LEDs are lit (µs) */
  txUntil = 0
  rxUntil = 0

  private readonly mem: (number | string)[]
  private readonly stack: (number | string)[] = []
  private readonly calls: Frame[] = []
  private pc = 0
  private fp: number
  private sp: number
  /** pins that changed since the last solve */
  private readonly changed = new Set<number>()
  private readonly level = new Map<number, boolean>()
  private dirty = false
  /** time of one instruction (µs) */
  private op = OP_US
  private charUs = 1e7 / 9600
  private lineFree = 0
  private rx: { at: number; code: number }[] = []
  private seed = 1
  private readonly servos = new Map<number, ServoState>()
  private readonly tones = new Map<number, number>()
  private readonly watches = new Map<number, Watch>()
  private interruptsOn = true
  private inIsr = false
  private pulse: { pin: number; level: boolean; until: number; state: 0 | 1 | 2; from: number } | null = null

  /** bits of the duty of each pin with a PWM channel (ledcAttach) */
  private readonly channels = new Map<number, number>()

  constructor(
    private readonly program: Program,
    private readonly port: PinPort,
    private readonly registers: RegisterFile | null = null,
    /** the first memory cells are the chip's registers */
    private readonly registerCells = 0,
  ) {
    this.mem = new Array<number | string>(Math.max(CELLS, program.globals)).fill(0)
    this.fp = this.sp = program.globals
    if (program.globals > CELLS) throw new SketchFault('the variables need more memory than the chip has (2 KB)')
  }

  /** Characters typed into the Serial Monitor. */
  type(text: string): void {
    if (!this.serialOn) return
    let at = Math.max(this.clock, this.rx[this.rx.length - 1]?.at ?? 0)
    for (const ch of text) this.rx.push({ at: (at += this.charUs), code: ch.charCodeAt(0) & 0xff })
    this.rxUntil = at
  }

  /**
   * The circuit has been solved up to `now` (µs). Run the sketch until its
   * clock has passed that, or until it needs another solve.
   */
  run(now: number): void {
    this.changed.clear()
    this.dirty = false
    for (const [pin, until] of this.tones)
      if (now >= until) {
        this.tones.delete(pin)
        this.port.tone(pin, null)
      }
    this.watchPins()
    if (this.registers) {
      this.registers.clock = this.clock
      const due = this.registers.tick(now)
      if (due !== null && this.program.isr !== undefined) {
        const main = this.clock
        this.clock = due // the routine's clock starts when the event happened
        this.interrupt(this.program.isr)
        this.clock = main
      }
      this.op = this.registers.opUs()
    }
    if (this.pulse && !this.measure(now)) return
    while (this.clock <= now) if (!this.exec(now)) return
  }

  // ------------------------------------------------------- interrupts

  private watchPins(): void {
    for (const [n, w] of this.watches) {
      const high = this.port.read(this.port.board ? n : n + 2)
      const was = w.last
      w.last = high
      if (high === was || !this.interruptsOn) continue
      if ((w.mode === 2 && high) || (w.mode === 3 && !high)) continue
      this.interrupt(w.fn)
    }
  }

  /** Runs one function to its end, wherever the sketch happens to be. */
  private interrupt(fn: number): void {
    const saved = { pc: this.pc, clock: this.clock, depth: this.calls.length, stack: this.stack.length, line: this.line }
    this.inIsr = true
    this.enter(fn)
    for (let n = 0; this.calls.length > saved.depth; n++) {
      if (n > ISR_LIMIT) throw new SketchFault(`the interrupt function ${this.program.fns[fn].name}() never ends`)
      this.exec(Infinity)
    }
    this.inIsr = false
    this.stack.length = saved.stack
    this.pc = saved.pc
    this.clock = saved.clock
    this.line = saved.line
  }

  // -------------------------------------------------------- execution

  private enter(fn: number): void {
    const f = this.program.fns[fn]
    this.calls.push({ pc: this.pc, fp: this.fp, sp: this.sp })
    this.fp = this.sp
    this.sp += f.frame
    if (this.sp > CELLS || this.calls.length > 200)
      throw new SketchFault(`out of memory in ${f.name}(): does it call itself without end?`)
    this.pc = f.at
  }
  private num(): number {
    return Number(this.stack.pop())
  }
  private cell(at: number): number {
    if (at < 0 || at >= this.mem.length) throw new SketchFault('an array position is outside the memory')
    return at
  }
  private get(at: number, latch = false): number | string {
    if (!this.registers || at >= this.registerCells) return this.mem[at]
    this.registers.clock = this.clock
    return this.registers.read(at, latch)
  }
  private set(at: number, v: number | string): void {
    if (!this.registers || at >= this.registerCells) this.mem[at] = v
    else {
      this.registers.clock = this.clock
      this.registers.write(at, Number(v))
    }
  }
  /** Is this instruction about a register whose pins the circuit has not answered yet? */
  private registerWaits(op: Op): boolean {
    const { stack } = this
    let at: number
    let v: number | undefined
    if (op.op === 'loadv') {
      if (!op.global) return false
      at = op.at
    } else if (op.op === 'load') {
      if (op.latch) return false
      at = Number(stack[stack.length - 1])
    } else if (op.op === 'store') {
      at = Number(stack[stack.length - 2])
      v = Number(stack[stack.length - 1])
    } else return false
    return at < this.registerCells && this.registers!.waits(at, v)
  }
  /** Zero-ended characters from `at` on. */
  private chars(at: number): string {
    let s = ''
    for (let i = at; i < this.mem.length && this.mem[i]; i++) s += String.fromCharCode(Number(this.mem[i]) & 0xff)
    return s
  }
  private text(v: number | string, t: Type, format?: number): string {
    if (t.k === 'str') return String(v)
    if (t.k === 'ptr' || t.k === 'arr') return t.of.k === 'char' ? this.chars(Number(v)) : String(v)
    const n = Number(v)
    if (t.k === 'f') {
      if (Number.isNaN(n)) return 'nan'
      if (!Number.isFinite(n)) return 'inf'
      return Math.abs(n) > 4294967040 ? 'ovf' : n.toFixed(Math.min(Math.max(format ?? 2, 0), 10))
    }
    if (t.k === 'char' && format === undefined) return String.fromCharCode(n & 0xff)
    const base = format && format >= 2 && format <= 36 ? format : 10
    return (base === 10 ? n : n >>> 0).toString(base).toUpperCase()
  }

  /** One instruction. False when the circuit has to be solved first. */
  private exec(now: number): boolean {
    const { program, stack, mem } = this
    const i = this.pc
    const op: Op = program.code[i]
    this.line = program.lines[i]
    if (op.op === 'builtin' && !this.ready(op, now)) return false
    if (this.registers && !this.inIsr && this.registerWaits(op)) {
      this.clock = Math.max(this.clock, now)
      return false
    }
    this.pc = i + 1
    this.clock += this.op
    switch (op.op) {
      case 'push':
        stack.push(op.v)
        break
      case 'pop':
        stack.pop()
        break
      case 'dup':
        stack.push(stack[stack.length - 1])
        break
      case 'addr':
        stack.push(op.global ? op.at : this.fp + op.at)
        break
      case 'loadv':
        stack.push(op.global ? this.get(op.at) : mem[this.fp + op.at])
        break
      case 'setlocal':
        mem[this.fp + op.at] = stack.pop()!
        break
      case 'load':
        stack.push(this.get(this.cell(this.num()), op.latch))
        break
      case 'store': {
        const v = stack.pop()!
        this.set(this.cell(this.num()), v)
        stack.push(v)
        break
      }
      case 'index': {
        const n = this.num()
        if (op.len && (n < 0 || n >= op.len))
          throw new SketchFault(`position ${n} is outside the array, which has ${op.len} elements (0 to ${op.len - 1})`)
        stack.push(this.num() + n * op.size)
        break
      }
      case 'bin': {
        const b = this.num()
        stack.push(compute(op.f, this.num(), b, op.k))
        break
      }
      case 'neg':
        stack.push(cast(-this.num(), op.k))
        break
      case 'inv':
        stack.push(cast(~this.num(), op.k))
        break
      case 'not':
        stack.push(this.num() ? 0 : 1)
        break
      case 'cast':
        stack.push(cast(this.num(), op.k))
        break
      case 'postfix': {
        const at = this.cell(this.num())
        const old = Number(this.get(at, true))
        this.set(at, cast(old + op.by, op.k))
        stack.push(old)
        break
      }
      case 'cat': {
        const b = stack.pop()!
        const a = stack.pop()!
        stack.push(this.text(a, op.a) + this.text(b, op.b))
        break
      }
      case 'cmps': {
        const b = String(stack.pop())
        const a = String(stack.pop())
        const order = a < b ? -1 : a > b ? 1 : 0
        stack.push(compute(op.f, order, 0, 'i16'))
        break
      }
      case 'tostr':
        stack.push(this.text(stack.pop()!, op.t))
        break
      case 'charof': {
        const n = this.num()
        stack.push(String(stack.pop()).charCodeAt(n) || 0)
        break
      }
      case 'jmp':
        this.pc = op.to
        break
      case 'jz':
        if (!this.num()) this.pc = op.to
        break
      case 'jnz':
        if (this.num()) this.pc = op.to
        break
      case 'call': {
        this.enter(op.fn)
        const n = program.fns[op.fn].params.length
        for (let a = n - 1; a >= 0; a--) mem[this.fp + a] = stack.pop()!
        break
      }
      case 'ret': {
        const back = this.calls.pop()!
        this.pc = back.pc
        this.fp = back.fp
        this.sp = back.sp
        if (!this.calls.length && !this.inIsr) this.startLoop()
        break
      }
      case 'halt':
        this.pc = i // where setup() returns to; never executed again
        this.enter(program.setup)
        break
      case 'print': {
        const format = op.format ? this.num() : undefined
        this.send(this.text(stack.pop()!, op.t, format) + (op.newline ? '\n' : ''))
        stack.push(0)
        break
      }
      case 'attachInterrupt': {
        const mode = this.num()
        const n = this.num()
        const { board } = this.port
        if (!board && n !== 0 && n !== 1) throw new SketchFault('only pins 2 and 3 of an Uno can start an interrupt')
        this.watches.set(n, { fn: op.fn, mode, last: this.port.read(board ? this.pin(n, 'attachInterrupt') : n + 2) })
        stack.push(0)
        break
      }
      case 'builtin':
        this.clock += op.def.us ?? 0
        this.builtin(op, now)
        break
    }
    return true
  }

  private startLoop(): void {
    // whatever setup() or loop() left behind
    this.stack.length = 0
    this.clock += 1
    this.enter(this.program.loop)
  }

  /** May this pin instruction run now, or does the circuit have to answer first? */
  private ready(op: Extract<Op, { op: 'builtin' }>, now: number): boolean {
    if (this.inIsr) return true
    const wait = () => {
      this.clock = Math.max(this.clock, now)
      return false
    }
    if (op.def.reads && this.dirty) return wait()
    if (op.name === 'digitalWrite') {
      const pin = Number(this.stack[this.stack.length - 2])
      const high = !!this.stack[this.stack.length - 1]
      if (this.changed.has(pin) && this.level.get(pin) !== high) return wait()
    }
    if (op.name === 'shiftOut') return this.shift(wait)
    return true
  }

  // ------------------------------------------------------------- pins

  private pin(n: number, what: string): number {
    const { board } = this.port
    if (board ? !board.has(n) : !Number.isInteger(n) || n < 0 || n > 19)
      throw new SketchFault(`${what}: ${board?.name ?? 'an Uno'} has no pin ${n}`)
    return n
  }
  private write(pin: number, high: boolean): void {
    if (this.level.get(pin) !== high) this.changed.add(pin)
    this.level.set(pin, high)
    this.dirty = true
    this.port.write(pin, high)
  }

  private shiftBit = 0
  /** shiftOut, one clock edge per solve: data, clock high, clock low. */
  private shift(wait: () => boolean): boolean {
    const [data, clock, order, v] = this.stack.slice(-4).map(Number)
    if (this.shiftBit < 16) {
      const bit = this.shiftBit >> 1
      if (this.shiftBit % 2 === 0) {
        this.write(clock, false)
        this.write(data, !!((v >> (order ? 7 - bit : bit)) & 1))
      } else this.write(clock, true)
      this.shiftBit++
      return wait()
    }
    this.write(clock, false)
    this.shiftBit = 0
    return true
  }

  /** pulseIn: 0 = wait for the pulse to be over, 1 = for its start, 2 = for its end. */
  private measure(now: number): boolean {
    const p = this.pulse!
    const there = this.port.read(p.pin) === p.level
    if (p.state === 0 && !there) p.state = 1
    else if (p.state === 1 && there) {
      p.state = 2
      p.from = now
    } else if (p.state === 2 && !there) return this.measured(now - p.from, now)
    return now >= p.until ? this.measured(0, now) : false
  }
  private measured(us: number, now: number): boolean {
    this.pulse = null
    this.stack.push(Math.round(us))
    this.clock = now
    return true
  }

  // ----------------------------------------------------------- serial

  private send(s: string): void {
    if (!this.serialOn) return
    this.output = (this.output + s).slice(-MONITOR_LENGTH)
    this.lineFree = Math.max(this.lineFree, this.clock) + s.length * this.charUs
    this.txUntil = this.lineFree
    // a full buffer makes print() wait
    this.clock = Math.max(this.clock, this.lineFree - TX_BUFFER * this.charUs)
  }
  private waiting(): number {
    let n = 0
    while (n < this.rx.length && this.rx[n].at <= this.clock) n++
    if (n > RX_BUFFER) this.rx.splice(RX_BUFFER, n - RX_BUFFER)
    return Math.min(n, RX_BUFFER)
  }

  private random(): number {
    // the generator of avr-libc
    const hi = Math.floor(this.seed / 127773)
    const lo = this.seed % 127773
    this.seed = 16807 * lo - 2836 * hi
    if (this.seed <= 0) this.seed += 0x7fffffff
    return this.seed
  }

  // --------------------------------------------------------- builtins

  private builtin(op: Extract<Op, { op: 'builtin' }>, now: number): void {
    const { stack, port } = this
    const raw = stack.splice(stack.length - op.n, op.n)
    const [a = 0, b = 0, c = 0, d = 0, e = 0] = raw.map(Number)
    let out: number | string = 0
    if (op.on === 'Serial') out = this.serial(op.name, raw)
    else if (op.on === 'servo') out = this.servo(op.name, Number(stack.pop()), a, op.n)
    else if (op.on === 'str') out = strings(op.name, String(stack.pop()), raw, op.n)
    else
      switch (op.name) {
        case 'pinMode': {
          const pin = this.pin(a, 'pinMode')
          port.mode(pin, b)
          this.level.set(pin, b === 2)
          this.dirty = true
          break
        }
        case 'digitalWrite':
          this.write(this.pin(a, 'digitalWrite'), !!b)
          break
        case 'digitalRead':
          out = +port.read(this.pin(a, 'digitalRead'))
          break
        case 'analogRead': {
          const { board } = port
          const channel = board ? board.channel(a) : a >= 14 ? a - 14 : a
          if (channel === null) throw new SketchFault(`analogRead: pin ${a} of ${board!.name} has no analog input`)
          if (channel < 0 || (!board && channel > 5)) throw new SketchFault(`analogRead: an Uno has A0 to A5, not ${a}`)
          out = port.adc(channel)
          break
        }
        case 'analogWrite': {
          const pin = this.pin(a, 'analogWrite')
          const v = Math.min(Math.max(b, 0), 255)
          this.level.delete(pin)
          // only six pins have a PWM timer; the others go to the nearer level
          if (port.hasPwm(pin)) {
            port.board?.pwmAt(pin, 1000)
            port.pwm(pin, v / 255)
          }
          else {
            port.mode(pin, 1)
            port.write(pin, v >= 128)
          }
          this.dirty = true
          break
        }
        case 'analogReference':
          port.reference(a)
          break
        case 'tone':
          this.pin(a, 'tone')
          port.tone(a, b)
          this.tones.set(a, op.n > 2 ? this.clock + c * 1000 : Infinity)
          this.dirty = true
          break
        case 'noTone':
          this.tones.delete(a)
          port.tone(a, null)
          this.dirty = true
          break
        case 'pulseIn':
          this.pulse = { pin: this.pin(a, 'pulseIn'), level: !!b, until: now + (op.n > 2 ? c : 1e6), state: 0, from: 0 }
          this.clock = Infinity // measure() sets it right
          return
        case '__delay_ms':
        case '__delay_us':
          // counted in cycles for _XTAL_FREQ, so another clock makes it longer or shorter
          if (!this.inIsr) this.clock += a * (op.name === '__delay_ms' ? 1000 : 1) * (b / this.registers!.hz())
          break
        case 'ledcAttach': {
          const pin = this.pin(a, 'ledcAttach')
          // the timer counts at 80 MHz
          if (!(c >= 1 && c <= 20 && b > 0 && b * 2 ** c <= 80e6))
            throw new SketchFault(`ledcAttach: ${b} Hz with ${c} bits is not possible`)
          this.channels.set(pin, c)
          this.level.delete(pin)
          port.board!.pwmAt(pin, b)
          port.pwm(pin, 0)
          this.dirty = true
          out = 1
          break
        }
        case 'ledcWrite': {
          const bits = this.channels.get(a)
          if (bits === undefined) throw new SketchFault(`ledcWrite: call ledcAttach(${a}, …) first`)
          port.pwm(a, Math.min(Math.max(b, 0) / 2 ** bits, 1))
          this.dirty = true
          out = 1
          break
        }
        case 'delay':
          // no time passes inside an interrupt, so delay() cannot wait there
          if (!this.inIsr) this.clock += cast(a, 'u32') * 1000
          break
        case 'delayMicroseconds':
          this.clock += cast(a, 'u16')
          break
        case 'millis':
          out = cast(this.clock / 1000, 'u32')
          break
        case 'micros':
          out = cast(Math.floor(this.clock / 4) * 4, 'u32')
          break
        case 'map': {
          const [x, il, ih, ol, oh] = [a, b, c, d, e].map((v) => cast(v, 'i32'))
          out = ih === il ? -1 : cast(cast((x - il) * (oh - ol), 'i32') / (ih - il) + 0, 'i32') + ol
          break
        }
        case 'constrain':
          out = cast(a < b ? b : a > c ? c : a, op.k)
          break
        case 'min':
          out = cast(Math.min(a, b), op.k)
          break
        case 'max':
          out = cast(Math.max(a, b), op.k)
          break
        case 'abs':
          out = cast(Math.abs(a), op.k)
          break
        case 'sq':
          out = compute('*', a, a, op.k)
          break
        case 'round':
          out = cast(a >= 0 ? a + 0.5 : a - 0.5, 'i32')
          break
        case 'pow':
          out = cast(a ** b, 'f')
          break
        case 'random': {
          const [low, high] = op.n > 1 ? [a, b] : [0, a]
          out = high > low ? low + (this.random() % (high - low)) : low
          break
        }
        case 'randomSeed':
          if (a) this.seed = cast(a, 'u32') % 0x7fffffff || 1
          break
        case 'bit':
          out = cast(1 << a, 'u32')
          break
        case 'bitRead':
          out = (a >> b) & 1
          break
        case 'bitWrite':
          out = cast(c ? a | (1 << b) : a & ~(1 << b), 'u32')
          break
        case 'lowByte':
          out = a & 0xff
          break
        case 'highByte':
          out = (a >> 8) & 0xff
          break
        case 'isDigit':
          out = +(a >= 48 && a <= 57)
          break
        case 'isAlpha':
          out = +/[a-z]/i.test(String.fromCharCode(a))
          break
        case 'isSpace':
          out = +/\s/.test(String.fromCharCode(a))
          break
        case 'digitalPinToInterrupt':
          out = port.board ? a : a === 2 ? 0 : a === 3 ? 1 : -1
          break
        case 'detachInterrupt':
          this.watches.delete(a)
          break
        case 'interrupts':
          this.interruptsOn = true
          break
        case 'noInterrupts':
          this.interruptsOn = false
          break
        default: {
          // sqrt, sin, cos, tan, exp, log, log10, floor, ceil
          const f = (Math as unknown as Record<string, ((x: number) => number) | undefined>)[op.name]
          if (f) out = cast(f(a), 'f')
        }
      }
    stack.push(out)
  }

  private serial(name: string, args: (number | string)[]): number | string {
    switch (name) {
      case 'begin': {
        const baud = Number(args[0])
        if (!(baud >= 300)) throw new SketchFault(`Serial.begin(${baud}) is too slow; 9600 is usual`)
        this.charUs = 1e7 / baud // ten bits per character
        this.serialOn = true
        this.port.mode(1, 1)
        this.port.write(1, true) // an idle line is high
        return 0
      }
      case 'end':
        this.serialOn = false
        this.port.mode(1, 0)
        return 0
      case 'flush':
        this.clock = Math.max(this.clock, this.lineFree)
        return 0
      case 'write':
        this.send(typeof args[0] === 'string' ? args[0] : String.fromCharCode(Number(args[0]) & 0xff))
        return 1
      case 'available':
        return this.waiting()
      case 'peek':
        return this.waiting() ? this.rx[0].code : -1
      case 'read':
        return this.waiting() ? this.rx.shift()!.code : -1
      case 'parseInt':
      case 'readString': {
        // both wait for the text to end; here it is already on its way
        const last = this.rx[this.rx.length - 1]
        this.clock = Math.max(this.clock, last?.at ?? 0) + (name === 'readString' || !last ? 1e6 : 0)
        const all = String.fromCharCode(...this.rx.map((r) => r.code))
        if (name === 'readString') {
          this.rx = []
          return all
        }
        const found = /^[^\d-]*(-?\d+)/.exec(all)
        this.rx.splice(0, found ? found[0].length : all.length)
        return found ? cast(Number(found[1]), 'i32') : 0
      }
      default:
        return 0
    }
  }

  private servo(name: string, cell: number, v: number, n: number): number {
    const s = this.servos.get(cell)
    const pulse = (angle: number) => 544 + (Math.min(Math.max(angle, 0), 180) / 180) * (2400 - 544)
    switch (name) {
      case 'attach':
        void n
        this.servos.set(cell, { pin: this.pin(v, 'attach'), angle: s?.angle ?? 90 })
        this.port.servo(v, pulse(s?.angle ?? 90))
        return 0
      case 'detach':
        if (s) this.port.servo(s.pin, null)
        this.servos.delete(cell)
        return 0
      case 'write':
      case 'writeMicroseconds': {
        // as in the library, a value of 544 or more is a pulse length
        const us = name === 'write' && v < 544 ? pulse(v) : Math.min(Math.max(v, 544), 2400)
        if (s) {
          s.angle = Math.round(((us - 544) / (2400 - 544)) * 180)
          this.port.servo(s.pin, us)
        }
        return 0
      }
      case 'read':
        return s?.angle ?? 0
      default:
        return s ? 1 : 0
    }
  }
}

function strings(name: string, s: string, args: (number | string)[], n: number): number | string {
  const [a, b] = args
  switch (name) {
    case 'length':
      return s.length
    case 'charAt':
      return s.charCodeAt(Number(a)) || 0
    case 'toInt':
      return cast(parseInt(s, 10) || 0, 'i32')
    case 'toFloat':
      return cast(parseFloat(s) || 0, 'f')
    case 'equals':
      return +(s === String(a))
    case 'indexOf':
      return s.indexOf(typeof a === 'string' ? a : String.fromCharCode(Number(a)))
    default:
      return s.substring(Number(a), n > 1 ? Number(b) : undefined)
  }
}
