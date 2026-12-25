/**
 * Two bare controllers that run the user's C program: the AT89S52 (8051) and
 * the PIC18F4550.
 *
 * The program is compiled by the sketch compiler and touches the chip only
 * through its registers, as real C for these chips does. A pin is a driver
 * with a resistance or an input that loads nothing; the chip needs its supply,
 * its reset pin at the right level and its clock, or it does not run. A
 * register that is not modelled is refused when the program is compiled.
 */
import { AT89S52_PINS, BLINK_8051, BLINK_PIC, PIC18F4550_PINS } from '../../model/controllers'
import type { ComponentInstance, ComponentTelemetry } from '../../model/types'
import { registerChip, type ChipInstance, type ChipStepCtx, type PinDrive } from '../chip-api'
import { SketchError, compile, type Program } from '../arduino/compile'
import type { Register, RegisterFile, Target } from '../arduino/target'
import { T } from '../arduino/types'
import { SketchFault, SketchVm, type PinPort } from '../arduino/vm'
import type { DeviceIssue } from '../device-api'

const OVERLOAD_TIME = 2e-3
/** A chip that is not running says why after this long (s). */
const PATIENCE = 0.02
/** Solves until the parts around the chip have answered a change of its pins. */
const ANSWER = 2
/** Steps the circuit gets for one period of a PWM signal. */
const PWM_STEPS = 20

interface Cell {
  reg: number
  bit?: number
}

/** The register names of a chip: whole bytes first, then their bits. */
class RegisterMap {
  readonly names: Record<string, Register> = {}
  readonly cells: Cell[] = []
  private readonly regs: string[] = []

  byte(name: string, t = T.uint): this {
    this.regs.push(name)
    this.names[name] = { at: this.cells.length, t: t === T.uint ? { k: 'u8' } : t }
    this.cells.push({ reg: this.regs.length - 1 })
    return this
  }
  bit(name: string, reg: string, bit: number): this {
    this.names[name] = { at: this.cells.length, t: T.bool }
    this.cells.push({ reg: this.index(reg), bit })
    return this
  }
  get bytes(): readonly string[] {
    return this.regs
  }
  index(name: string): number {
    const i = this.regs.indexOf(name)
    if (i < 0) throw new Error(`no register ${name}`)
    return i
  }
  get count(): number {
    return this.regs.length
  }
}

abstract class Core implements RegisterFile {
  clock = 0
  protected readonly regs: number[]
  private settle = 0
  private readonly moved = new Set<string>()
  /** voltage of a pin over the chip's ground, from the last solve */
  volts: (pin: string) => number = () => 0
  supply = 0

  constructor(
    protected readonly map: RegisterMap,
    /** register → its pins, bit 0 first; null where the chip has none */
    protected readonly outputs: Map<number, (string | null)[]>,
  ) {
    this.regs = new Array<number>(map.count).fill(0)
  }
  abstract reset(): void
  abstract opUs(): number
  abstract hz(): number
  /** Why the chip does not run; `quiet` is a reset that is meant. */
  abstract halted(): { quiet?: boolean; why: string } | null
  abstract drive(pin: string, t: number, dt: number): PinDrive | null
  /** the chip's own parts: how it brings its clock and reset pins to life */
  abstract own(): Record<string, PinDrive | null>
  protected abstract inputByte(reg: number): number | undefined
  /** what a debugger would show of the registers */
  view(): Record<string, number> {
    return Object.fromEntries(this.map.bytes.map((name, i) => [name, this.regs[i]]))
  }
  protected onWrite(_reg: number, _v: number, _bit?: number): void {}
  protected onRead(_reg: number): void {}

  /** The circuit has been solved once more. */
  solved(): void {
    if (this.settle > 0) this.settle--
    this.moved.clear()
  }
  read(at: number, latch: boolean): number {
    const { reg, bit } = this.map.cells[at]
    this.onRead(reg)
    const v = (latch ? undefined : this.inputByte(reg)) ?? this.regs[reg]
    return bit === undefined ? v : (v >> bit) & 1
  }
  write(at: number, v: number): void {
    const { reg, bit } = this.map.cells[at]
    const old = this.regs[reg]
    const next = bit === undefined ? v : v ? old | (1 << bit) : old & ~(1 << bit)
    const pins = this.outputs.get(reg)
    if (pins && next !== old) {
      this.settle = ANSWER
      pins.forEach((pin, b) => {
        if (pin && ((next ^ old) >> b) & 1) this.moved.add(pin)
      })
    }
    this.regs[reg] = next
    this.onWrite(reg, next, bit)
  }
  waits(at: number, v?: number): boolean {
    const { reg, bit } = this.map.cells[at]
    if (v === undefined) return this.settle > 0 && this.inputByte(reg) !== undefined
    const pins = this.outputs.get(reg)
    if (!pins) return false
    // a pin that has just changed is seen by the circuit before it changes again
    const old = this.regs[reg]
    const change = bit === undefined ? old ^ v : (((old >> bit) & 1) !== (v ? 1 : 0) ? 1 : 0) << bit
    return pins.some((pin, b) => pin !== null && ((change >> b) & 1) === 1 && this.moved.has(pin))
  }
  tick(_now: number): number | null {
    return null
  }
  protected levels(pins: (string | null)[], threshold: number): number {
    return pins.reduce((sum, pin, b) => sum + (pin && this.volts(pin) > threshold * this.supply ? 1 << b : 0), 0)
  }
}

// ------------------------------------------------------------- AT89S52

const PORTS_8051 = ['P0', 'P1', 'P2', 'P3']
const map8051 = PORTS_8051.reduce((m, p) => m.byte(p), new RegisterMap())
for (const port of PORTS_8051) for (let b = 0; b < 8; b++) map8051.bit(`${port}_${b}`, port, b)
// the second jobs of port 3 have names in reg51.h
;['RXD', 'TXD', 'INT0', 'INT1', 'T0', 'T1', 'WR', 'RD'].forEach((name, b) => map8051.bit(name, 'P3', b))

export const TARGET_8051: Target = {
  headers: ['reg51.h', 'reg52.h', 'at89x51.h', 'at89x52.h'],
  bare: {
    chip: 'AT89S52',
    registers: map8051.names,
    cells: map8051.cells.length,
    bitOf: (port, bit) => (bit >= 0 && bit < 8 ? map8051.names[`${port}_${bit}`] : undefined),
  },
}

/** A pin that is low, and the weak pull-up of one that is high. */
const SINK_8051 = 50
const PULLUP_8051 = 45e3

class Core8051 extends Core {
  constructor(private readonly mhz: number) {
    super(map8051, new Map(PORTS_8051.map((p, i) => [i, Array.from({ length: 8 }, (_, b) => `${p}.${b}`)])))
    this.reset()
  }
  reset() {
    this.regs.fill(0xff)
  }
  /** twelve clock periods make one machine cycle; ten steps here do the work of eight of them */
  opUs = () => (0.8 * 12) / this.mhz
  hz = () => this.mhz * 1e6
  halted() {
    if (this.volts('XTAL1') < 0.25 * this.supply)
      return { why: 'it has no clock. Put a crystal between XTAL1 and XTAL2' }
    if (this.volts('EA') < 0.5 * this.supply)
      return { why: 'EA (pin 31) is not at +5 V, so the chip looks for its program in an external memory' }
    if (this.volts('RST') > 0.5 * this.supply) return { quiet: true, why: 'RST is HIGH, which holds the chip in reset' }
    return null
  }
  own() {
    return {
      XTAL2: { v: 0.5 * this.supply, rout: 1e4, from: 'GND' },
      RST: { v: 0, rout: 1e5, from: 'GND' },
      PSEN: { v: this.supply, rout: PULLUP_8051, from: 'GND' },
      ALE: { v: this.supply / 3, rout: 1e3, from: 'GND' },
    }
  }
  protected inputByte(reg: number) {
    return this.levels(this.outputs.get(reg)!, 0.3)
  }
  drive(pin: string): PinDrive | null {
    const high = (this.regs[Number(pin[1])] >> Number(pin[3])) & 1
    if (!high) return { v: 0, rout: SINK_8051, from: 'GND' }
    // port 0 has no pull-ups of its own
    return pin[1] === '0' ? null : { v: this.supply, rout: PULLUP_8051, from: 'GND' }
  }
}

// ---------------------------------------------------------- PIC18F4550

const PIC_PORTS: Record<string, number[]> = {
  A: [0, 1, 2, 3, 4, 5],
  B: [0, 1, 2, 3, 4, 5, 6, 7],
  C: [0, 1, 2, 6, 7],
  D: [0, 1, 2, 3, 4, 5, 6, 7],
  E: [0, 1, 2],
}
/** Pins that are analog inputs until ADCON1 says otherwise, by channel. */
const PIC_ANALOG = ['RA0', 'RA1', 'RA2', 'RA3', 'RA5', 'RE0', 'RE1', 'RE2', 'RB2', 'RB3', 'RB1', 'RB4', 'RB0']

const mapPic = new RegisterMap()
for (const [port, bits] of Object.entries(PIC_PORTS)) {
  mapPic.byte(`PORT${port}`).byte(`LAT${port}`).byte(`TRIS${port}`)
  for (const b of bits) {
    mapPic.bit(`PORT${port}bits.R${port}${b}`, `PORT${port}`, b)
    mapPic.bit(`LAT${port}bits.LAT${port}${b}`, `LAT${port}`, b)
    mapPic.bit(`TRIS${port}bits.TRIS${port}${b}`, `TRIS${port}`, b)
  }
}
for (const r of ['OSCCON', 'INTCON', 'T0CON', 'PR2', 'T2CON', 'CCP1CON', 'CCPR1L', 'ADCON0', 'ADCON1', 'ADCON2', 'ADRESH', 'ADRESL'])
  mapPic.byte(r)
mapPic.byte('TMR0', { k: 'u16' })
mapPic.byte('ADRES', { k: 'u16' })
mapPic
  .bit('INTCONbits.TMR0IF', 'INTCON', 2).bit('INTCONbits.T0IF', 'INTCON', 2)
  .bit('INTCONbits.TMR0IE', 'INTCON', 5).bit('INTCONbits.T0IE', 'INTCON', 5)
  .bit('INTCONbits.PEIE', 'INTCON', 6).bit('INTCONbits.GIE', 'INTCON', 7)
  .bit('T0CONbits.TMR0ON', 'T0CON', 7).bit('T2CONbits.TMR2ON', 'T2CON', 2)
  .bit('ADCON0bits.ADON', 'ADCON0', 0).bit('ADCON0bits.GO', 'ADCON0', 1)
  .bit('ADCON0bits.GO_DONE', 'ADCON0', 1).bit('ADCON0bits.GO_nDONE', 'ADCON0', 1)
const R = Object.fromEntries(
  ['OSCCON', 'INTCON', 'T0CON', 'PR2', 'T2CON', 'CCP1CON', 'CCPR1L', 'ADCON0', 'ADCON1', 'ADCON2', 'ADRESH', 'ADRESL', 'TMR0', 'ADRES'].map(
    (n) => [n, mapPic.index(n)],
  ),
)

export const TARGET_PIC: Target = {
  headers: ['xc.h', 'p18f4550.h'],
  builtins: {
    __delay_ms: { args: [1, 1], ret: T.void },
    __delay_us: { args: [1, 1], ret: T.void },
    NOP: { args: [0, 0], ret: T.void },
  },
  bare: { chip: 'PIC18F4550', registers: mapPic.names, cells: mapPic.cells.length },
}

const OUT_PIC = 70
/** speeds of the internal oscillator, by the IRCF bits (Hz) */
const INTOSC = [31e3, 125e3, 250e3, 500e3, 1e6, 2e6, 4e6, 8e6]
const TMR0IF = 1 << 2
const TMR0IE = 1 << 5
const GIE = 1 << 7
const GO = 1 << 1

class CorePic extends Core {
  /** the timer's count at `since` (µs) */
  private base = 0
  private since = 0
  private conversion: { until: number; result: number } | null = null

  constructor() {
    const outputs = new Map<number, (string | null)[]>()
    for (const [port, bits] of Object.entries(PIC_PORTS)) {
      const pins = Array.from({ length: 8 }, (_, b) => (bits.includes(b) ? `R${port}${b}` : null))
      for (const r of ['PORT', 'LAT', 'TRIS']) outputs.set(mapPic.index(r + port), pins)
    }
    super(mapPic, outputs)
    this.reset()
  }
  reset() {
    this.regs.fill(0)
    for (const port of Object.keys(PIC_PORTS)) this.regs[mapPic.index(`TRIS${port}`)] = 0xff
    this.regs[R.OSCCON] = 0x40 // 1 MHz
    this.regs[R.T0CON] = 0xff
    this.regs[R.PR2] = 0xff
    this.base = this.since = 0
    this.conversion = null
  }
  hz = () => INTOSC[(this.regs[R.OSCCON] >> 4) & 7]
  /** a C statement takes a few instructions of four clock periods each */
  opUs = () => 10e6 / this.hz()
  halted() {
    if (this.volts('MCLR') < 0.7 * this.supply)
      return { why: 'MCLR (pin 1) is not HIGH, which holds the chip in reset. Pull it up to +5 V through 10 kΩ' }
    return null
  }
  own() {
    return {}
  }

  private port(reg: number): string | undefined {
    return Object.keys(PIC_PORTS).find((p) => mapPic.index(`PORT${p}`) === reg)
  }
  protected inputByte(reg: number) {
    const port = this.port(reg)
    if (!port) return undefined
    // an analog pin reads as 0
    const analog = PIC_ANALOG.slice(0, Math.min(15 - (this.regs[R.ADCON1] & 15), 13))
    const pins = this.outputs.get(reg)!.map((pin) => (pin && analog.includes(pin) ? null : pin))
    return this.levels(pins, 0.5)
  }
  protected onWrite(reg: number, v: number, bit?: number) {
    const port = this.port(reg)
    if (port) this.regs[mapPic.index(`LAT${port}`)] = v
    else if (reg === R.TMR0) {
      this.base = v
      this.since = this.clock
    } else if (reg === R.T0CON || reg === R.OSCCON) {
      this.base = this.count
      this.since = this.clock
    } else if (reg === R.ADCON0) {
      if (!(v & 1)) this.regs[reg] = v & ~GO
      else if (v & GO && (bit === undefined || bit === 1) && !this.conversion) this.convert((v >> 2) & 15)
    }
  }
  protected onRead(reg: number) {
    this.overflow(this.clock)
    if (reg === R.TMR0) this.regs[reg] = Math.floor(this.count)
    if (this.conversion && this.clock >= this.conversion.until) {
      const { result } = this.conversion
      this.conversion = null
      this.regs[R.ADCON0] &= ~GO
      const word = this.regs[R.ADCON2] & 0x80 ? result : result << 6
      this.regs[R.ADRES] = word
      this.regs[R.ADRESH] = word >> 8
      this.regs[R.ADRESL] = word & 0xff
    }
  }
  private convert(channel: number) {
    const pin = PIC_ANALOG[channel]
    const share = pin && this.supply > 0 ? this.volts(pin) / this.supply : 0
    const con = this.regs[R.ADCON2]
    const clocks = [2, 8, 32, 0, 4, 16, 64, 0][con & 7]
    const tad = clocks ? (clocks * 1e6) / this.hz() : 1.7
    const acquire = [0, 2, 4, 6, 8, 12, 16, 20][(con >> 3) & 7]
    this.conversion = {
      until: this.clock + (11 + acquire) * tad,
      result: Math.min(Math.max(Math.floor(share * 1024 + 1e-6), 0), 1023),
    }
  }

  view() {
    // the counter runs on between two reads of the program
    return { ...super.view(), TMR0: Math.floor(this.count) }
  }

  /** counts of Timer0 per µs */
  private get rate(): number {
    const con = this.regs[R.T0CON]
    if (!(con & 0x80) || con & 0x20) return 0 // off, or counting pulses on RA4
    return this.hz() / 4 / (con & 8 ? 1 : 2 << (con & 7)) / 1e6
  }
  private get full(): number {
    return this.regs[R.T0CON] & 0x40 ? 256 : 65536
  }
  private get count(): number {
    return (this.base + Math.max(0, this.clock - this.since) * this.rate) % this.full
  }
  /** Sets the flag when the timer has run over by `t`; gives that moment. */
  private overflow(t: number): number | null {
    const { rate } = this
    if (!rate) return null
    const at = this.since + (this.full - this.base) / rate
    if (at > t) return null
    this.regs[R.INTCON] |= TMR0IF
    this.base = 0
    this.since = at
    return at
  }
  tick(now: number): number | null {
    const at = this.overflow(now)
    const on = this.regs[R.INTCON]
    return on & GIE && on & TMR0IE && on & TMR0IF ? (at ?? now) : null
  }

  drive(pin: string, t: number, dt: number): PinDrive | null {
    const bit = Number(pin[2])
    if ((this.regs[mapPic.index(`TRIS${pin[1]}`)] >> bit) & 1) return null
    let high = (this.regs[mapPic.index(`LAT${pin[1]}`)] >> bit) & 1
    if (pin === 'RC2' && (this.regs[R.CCP1CON] & 0x0c) === 0x0c) {
      const con = this.regs[R.T2CON]
      const period = (4 * (this.regs[R.PR2] + 1) * [1, 4, 16, 16][con & 3]) / this.hz()
      const duty = ((this.regs[R.CCPR1L] << 2) | ((this.regs[R.CCP1CON] >> 4) & 3)) / (4 * (this.regs[R.PR2] + 1))
      high = con & 4 ? +pwmHigh(t, 1 / period, duty, dt) : 0
    }
    return { v: high ? this.supply : 0, rout: OUT_PIC, from: 'VSS' }
  }
}

/**
 * A PWM output at time t. One that is too fast for the solver's steps switches
 * slower with the same duty, so everything that takes its mean stays right.
 */
export function pwmHigh(t: number, hz: number, duty: number, dt: number): boolean {
  if (duty >= 1) return true
  if (hz * PWM_STEPS * dt < 1) return (t * hz) % 1 < duty - 1e-9
  // whole steps; what one period rounds off, the next ones make up for
  const step = Math.round(t / dt)
  const period = Math.floor(step / PWM_STEPS)
  const until = (n: number) => Math.round(n * PWM_STEPS * duty)
  return step % PWM_STEPS < until(period + 1) - until(period)
}

// ------------------------------------------------------ the chip itself

interface Spec {
  target: Target
  program: string
  cells: number
  core(comp: ComponentInstance): Core
  io: string[]
  vdd: string
  gnd: string
  /** supply below which it does not start (V) */
  minimum: number
  /** the most one pin and all of them together survive (A) */
  pinLimit: number
  chipLimit: number
  /** resistance of a driven output */
  strong: number
}

/** A bare chip has no Arduino pins. */
const NO_PORT: PinPort = {
  mode() {}, write() {}, pwm() {}, tone() {}, servo() {}, reference() {},
  read: () => false, adc: () => 0, hasPwm: () => false,
}

function controller(spec: Spec, comp: ComponentInstance): ChipInstance {
  let problem: DeviceIssue | null = null
  const say = (message: string) => {
    problem ??= { level: 'error', message: `${comp.id}: ${message}` }
  }
  let program: Program | null = null
  try {
    program = compile(String(comp.params?.program ?? spec.program), spec.target)
  } catch (err) {
    if (!(err instanceof SketchError)) throw err
    say(`the program does not compile. ${err.message[0].toUpperCase()}${err.message.slice(1)}`)
  }
  // a chip that nobody has programmed has nothing to complain about
  const wanted = program !== null && program.code.length > 12

  const core = spec.core(comp)
  const drives = new Map<string, PinDrive | null>()
  let vm: SketchVm | null = null
  let started = 0
  let failed = false
  let held = false
  let waiting = 0
  let overload = 0
  let powered = false

  const checkLoad = (ctx: ChipStepCtx, volts: (pin: string) => number) => {
    let total = 0
    let worst = 0
    let where = ''
    for (const [pin, drive] of drives) {
      if (drive?.rout !== spec.strong) continue
      const i = Math.abs(drive.v - volts(pin)) / spec.strong
      total += i
      if (i > worst) [worst, where] = [i, pin]
    }
    overload = worst > spec.pinLimit || total > spec.chipLimit ? overload + ctx.dt : 0
    if (overload < OVERLOAD_TIME) return
    say(
      worst > spec.pinLimit
        ? `pin ${where} carries ${Math.round(worst * 1000)} mA. It survives ${spec.pinLimit * 1000} mA: add a series resistor`
        : `the pins carry ${Math.round(total * 1000)} mA together. The chip allows ${spec.chipLimit * 1000} mA`,
    )
  }

  return {
    comp,
    step(ctx) {
      const g = ctx.readPin(spec.gnd)
      const ground = Number.isNaN(g) ? 0 : g
      const volts = (pin: string) => {
        const v = ctx.readPin(pin)
        return Number.isNaN(v) ? 0 : v - ground
      }
      core.volts = volts
      core.supply = volts(spec.vdd)
      powered = core.supply > spec.minimum
      if (powered) checkLoad(ctx, volts)
      const own = core.own()
      for (const pin of Object.keys(own)) ctx.drivePin(pin, powered ? own[pin] : null)

      const halt = powered ? core.halted() : null
      if (!powered || halt || held) {
        if (vm) core.reset()
        else if (!powered) core.reset()
        vm = null
        failed = false
        waiting = halt && !halt.quiet ? waiting + ctx.dt : 0
        if (halt && waiting > PATIENCE && wanted) say(halt.why)
      } else if (program && !failed) {
        waiting = 0
        try {
          if (!vm) {
            core.reset()
            vm = new SketchVm(program, NO_PORT, core, spec.cells)
            started = ctx.time
          }
          core.solved()
          vm.run((ctx.time - started) * 1e6 + 0.01)
        } catch (err) {
          if (!(err instanceof SketchFault)) throw err
          failed = true
          say(`the program stopped at line ${vm?.line ?? 1}: ${err.message}`)
        }
      }
      for (const pin of spec.io) {
        const drive = powered ? core.drive(pin, ctx.time - started, ctx.dt) : null
        drives.set(pin, drive)
        ctx.drivePin(pin, drive)
      }
    },
    outputs() {
      const out: Record<string, boolean> = {}
      for (const [pin, drive] of drives) if (drive?.rout === spec.strong) out[pin] = drive.v > 0
      return out
    },
    fillTelemetry(t: ComponentTelemetry) {
      if (!vm) return
      t.sketchLine = vm.line
      t.registers = core.view()
    },
    setRuntimeParam(key, value) {
      if (key !== 'reset') return
      held = value === true
      if (held) {
        vm = null
        core.reset()
      }
    },
    issue: () => {
      const p = problem
      problem = null
      return p
    },
  }
}

const named = (pins: readonly string[], pattern: RegExp) => pins.filter((p) => pattern.test(p))

registerChip('at89s52', (comp) =>
  controller(
    {
      target: TARGET_8051,
      program: BLINK_8051,
      cells: map8051.cells.length,
      core: (c) => new Core8051(Number(c.params?.clock ?? 11.0592)),
      io: named(AT89S52_PINS, /^P\d\./),
      vdd: 'VCC',
      gnd: 'GND',
      minimum: 3.5,
      pinLimit: 0.015,
      chipLimit: 0.071,
      strong: SINK_8051,
    },
    comp,
  ),
)
registerChip('pic18f4550', (comp) =>
  controller(
    {
      target: TARGET_PIC,
      program: BLINK_PIC,
      cells: mapPic.cells.length,
      core: () => new CorePic(),
      io: named(PIC18F4550_PINS, /^R[A-E]\d$/).filter((p) => p !== 'RC4' && p !== 'RC5'),
      vdd: 'VDD',
      gnd: 'VSS',
      minimum: 3.5,
      pinLimit: 0.025,
      chipLimit: 0.2,
      strong: OUT_PIC,
    },
    comp,
  ),
)

// ------------------------------------------------------------- ADC0804

/** Clock periods of one conversion, and the frequency of its RC clock: 1 / (1.1 RC). */
const ADC_CLOCKS = 73
const ADC_HZ = 606e3

registerChip('adc0804', (comp): ChipInstance => {
  let code = 0
  /** end of the conversion that is running (s) */
  let until: number | null = null
  let ready = false
  /** WR was low, so letting it go starts a conversion; one also starts at power-up */
  let wrLow = true
  return {
    comp,
    step(ctx) {
      const at = (pin: string, open: number) => {
        const v = ctx.readPin(pin)
        return Number.isNaN(v) ? open : v
      }
      const ground = at('DGND', 0)
      const vcc = at('VCC', 0) - ground
      const on = vcc > 4
      const high = (pin: string) => at(pin, vcc + ground) - ground > 0.3 * vcc
      const drive = (pin: string, level: boolean | null, rout = 60) =>
        ctx.drivePin(pin, on && level !== null ? { v: level ? vcc : 0, rout, from: 'DGND' } : null)
      // the clock runs through the resistor from CLKR into CLKIN
      drive('CLKR', true, 300)
      // left open, VREF/2 sits at half the supply: the full scale is the supply
      ctx.drivePin('VREF/2', on ? { v: vcc / 2, rout: 2.5e3, from: 'DGND' } : null)
      const clock = on && at('CLKIN', 0) - ground > 0.3 * vcc
      if (!on) [until, ready, wrLow] = [null, false, true]
      else {
        const wr = !high('CS') && !high('WR')
        if (wr) [until, ready] = [null, false]
        else if (wrLow && clock) {
          const span = 2 * (at('VREF/2', ground + vcc / 2) - ground)
          const v = at('VIN+', 0) - at('VIN-', 0)
          code = Math.min(Math.max(Math.round((v / Math.max(span, 1e-3)) * 256), 0), 255)
          until = ctx.time + ADC_CLOCKS / ADC_HZ
        }
        wrLow = wr || (wrLow && !clock)
        if (until !== null && ctx.time >= until) [until, ready] = [null, true]
      }
      const reading = on && !high('CS') && !high('RD')
      if (reading) ready = false
      drive('INTR', !ready)
      for (let b = 0; b < 8; b++) drive(`DB${b}`, reading ? ((code >> b) & 1) === 1 : null)
    },
    outputs: () => Object.fromEntries(Array.from({ length: 8 }, (_, b) => [`DB${b}`, ((code >> b) & 1) === 1])),
  }
})
