/**
 * The boards that run the user's own sketch: the Arduino Uno R3 with its
 * ATmega328P, and the ESP32-DevKitC.
 *
 * Every pin is a real circuit element: an output is the supply or 0 V behind
 * 25 Ω, a pull-up is a resistor to the supply, an input loads nothing, and the
 * ADC measures the solved voltage. All of it is measured from the
 * board's own GND pin, so a forgotten ground wire breaks the circuit here too.
 */
import { BLINK_SKETCH, UNO_IO } from '../../model/arduino-uno'
import { BLINK_ESP32, ESP32_BOARD_PINS } from '../../model/controllers'
import type { ComponentInstance, ComponentTelemetry, ParamValue } from '../../model/types'
import { registerChip, type ChipInstance, type ChipStepCtx, type PinDrive } from '../chip-api'
import { SketchError, compile, type Program } from '../arduino/compile'
import type { Target } from '../arduino/target'
import { T } from '../arduino/types'
import { SketchFault, SketchVm, type PinPort } from '../arduino/vm'
import { pwmHigh } from './controllers'
import type { DeviceIssue } from '../device-api'

/** PWM pins and the rate of their timer (Hz). */
const PWM_HZ: Record<number, number> = {
  3: 490.196, 5: 976.5625, 6: 976.5625, 9: 490.196, 10: 490.196, 11: 490.196,
}
/** Output resistance of a pin: it gives 4.5 V at 20 mA. */
const PIN_OHMS = 25
const RESET_OHMS = 10e3
/** The 5 V pin on USB power, and what USB lets through (A). */
const SUPPLY_OHMS = 0.05
const USB_LIMIT = 0.5
/** The most one pin survives, and all pins together (A). */
const PIN_LIMIT = 0.04
const OVERLOAD_TIME = 2e-3
/** Supply below which the chip stays in reset (V). */
const BROWN_OUT = 2.7
/** Schmitt trigger of a digital input, as parts of the supply. */
const LEVEL_LOW = 0.3
const LEVEL_HIGH = 0.6
/** A meter shows the mean of a switching pin (s). */
const METER = 0.05
/** The eye blurs anything faster than this (s). */
const EYE = 0.015

interface Pin {
  mode: 'in' | 'out' | 'pwm' | 'tone' | 'servo'
  high: boolean
  /** an input pulled down instead of up */
  down: boolean
  duty: number
  hz: number
  /** servo pulse (s) */
  pulse: number
  /** last level read, for the hysteresis */
  seen: boolean
}

const text = (v: ParamValue | undefined, fallback: string) => (typeof v === 'string' ? v : fallback)

interface Board {
  sketch: string
  target?: Target
  /** pin number → name on the header; a hole where the board has no such pin */
  io: readonly string[]
  /** the adapter socket: below this it cannot hold 5 V */
  vinMin?: number
  /** supply of the chip and its pins, made from the 5 V */
  core: '5V' | '3V3'
  resetPin: string
  pullup: number
  /** all pins together (A) */
  chipLimit: number
  /** PWM rate of a pin (Hz), or undefined where there is none */
  pwmHz(pin: number): number | undefined
  /** counts of the ADC */
  adcFull: number
  adcPin(channel: number): number
  inputOnly?: ReadonlySet<number>
  /** pin of the light on the board */
  light?: number
  traits?: Omit<NonNullable<PinPort['board']>, 'pwmAt' | 'has'>
}

function sketchBoard(board: Board, comp: ComponentInstance): ChipInstance {
  const { io } = board
  const fresh = (): Pin => ({ mode: 'in', high: false, down: false, duty: 0, hz: 0, pulse: 0, seen: false })
  let program: Program | null = null
  let problem: DeviceIssue | null = null
  const say = (message: string) => {
    problem ??= { level: 'error', message: `${comp.id}: ${message}` }
  }
  try {
    program = compile(text(comp.params?.sketch, board.sketch), board.target)
  } catch (err) {
    if (!(err instanceof SketchError)) throw err
    say(`the sketch does not compile. ${err.message[0].toUpperCase()}${err.message.slice(1)}`)
  }

  let usb = comp.params?.usb !== false
  let resetHeld = false
  let vm: SketchVm | null = null
  let started = 0
  let halted = false
  let output = ''
  let reference = 1
  let level = 0 // brightness of L
  let powered = false
  let now = 0
  let step = 1e-4
  let ctx: ChipStepCtx
  let supply = 0
  let ground = 0
  const pins: Pin[] = io.map(fresh)
  const drives: (PinDrive | null)[] = io.map(() => null)
  const mean: number[] = io.map(() => 0)

  const volts = (name: string) => {
    const v = ctx.readPin(name)
    return Number.isNaN(v) ? 0 : v - ground
  }
  const port: PinPort = {
    mode(n, mode) {
      const p = pins[n]
      p.mode = mode === 1 && !board.inputOnly?.has(n) ? 'out' : 'in'
      p.down = mode === 3
      // an output keeps the level written before it was switched on
      if (mode === 2) p.high = true
      else if (mode === 0) p.high = false
    },
    write(n, high) {
      const p = pins[n]
      if (p.mode !== 'in') p.mode = 'out'
      p.high = high // on an input this is the pull-up
    },
    pwm(n, duty) {
      pins[n].mode = 'pwm'
      pins[n].duty = duty
    },
    tone(n, hz) {
      pins[n].mode = hz === null ? 'out' : 'tone'
      pins[n].hz = hz ?? 0
      pins[n].high = false
    },
    servo(n, us) {
      pins[n].mode = us === null ? 'out' : 'servo'
      pins[n].pulse = (us ?? 0) / 1e6
      pins[n].high = false
    },
    read(n) {
      const v = volts(io[n])
      const p = pins[n]
      p.seen = v > supply * (p.seen ? LEVEL_LOW : LEVEL_HIGH)
      return p.seen
    },
    adc(channel) {
      const full = reference === 3 ? 1.1 : reference === 0 ? volts('AREF') : supply
      if (!(full > 0)) return board.adcFull - 1
      return Math.min(Math.max(Math.floor((volts(io[board.adcPin(channel)]) / full) * board.adcFull), 0), board.adcFull - 1)
    },
    reference(mode) {
      reference = mode
    },
    hasPwm: (n) => board.pwmHz(n) !== undefined,
    ...(board.traits && {
      board: {
        ...board.traits,
        has: (n: number) => io[n] !== undefined,
        pwmAt(n: number, hz: number) {
          pins[n].hz = hz
        },
      },
    }),
  }

  const stop = () => {
    if (vm) output = ''
    vm = null
    halted = false
    reference = 1
    pins.forEach((p) => Object.assign(p, { ...fresh(), duty: p.duty, pulse: p.pulse }))
  }
  /** Is this output high at time t? */
  const highAt = (p: Pin, n: number, t: number): boolean => {
    switch (p.mode) {
      case 'pwm':
        return board.traits ? pwmHigh(t, p.hz || board.pwmHz(n)!, p.duty, step) : p.duty >= 1 || (t * board.pwmHz(n)!) % 1 < p.duty
      case 'tone':
        return p.hz > 0 && (t * p.hz) % 1 < 0.5
      case 'servo':
        return t % 0.02 < p.pulse
      default:
        return p.high
    }
  }

  /** how long a pin has been overloaded (s); a capacitor may take a short gulp */
  let overload = 0
  /** Currents of the last solve against what the chip survives. */
  const checkLoad = (dt: number) => {
    let total = 0
    let worst = 0
    let where = 0
    drives.forEach((drive, n) => {
      if (!drive || drive.rout !== PIN_OHMS) return
      const i = (drive.v - volts(io[n])) / PIN_OHMS
      total += Math.abs(i)
      if (Math.abs(i) > worst) {
        worst = Math.abs(i)
        where = n
      }
    })
    overload = worst > PIN_LIMIT || total > board.chipLimit ? overload + dt : 0
    if (overload < OVERLOAD_TIME) return
    say(
      worst > PIN_LIMIT
        ? `pin ${where > 13 && !board.traits ? io[where] : where} carries ${Math.round(worst * 1000)} mA. More than 40 mA destroys it: add a series resistor`
        : `the pins carry ${Math.round(total * 1000)} mA together. The chip allows ${board.chipLimit * 1000} mA`,
    )
  }

  return {
    comp,
    step(c) {
      ctx = c
      now = c.time
      step = c.dt
      const g = c.readPin('GND')
      ground = Number.isNaN(g) ? 0 : g
      const vin = board.vinMin ? volts('VIN') : 0
      const own = usb || (!!board.vinMin && vin >= board.vinMin)
      // without its own supply the board also runs from 5 V put on the 5V pin
      if (own) c.drivePin('5V', { v: 5, rout: SUPPLY_OHMS, from: 'GND' })
      else c.drivePin('5V', null)
      const v5 = volts('5V')
      // the first step has no solution to look at yet
      const five = own && v5 < 1 && !powered ? 5 : v5
      if (own && powered) {
        const load = (5 - v5) / SUPPLY_OHMS
        if (load > USB_LIMIT) say(`the 5V pin gives ${load.toFixed(1)} A. USB allows 0.5 A: is 5V joined to GND?`)
      }
      // what the board itself takes from a battery or adapter
      if (board.vinMin) c.drivePin('VIN', !usb && vin > 1 ? { v: 0, rout: vin / 0.045, from: 'GND' } : null)
      const regulated = five > BROWN_OUT
      c.drivePin('3V3', regulated ? { v: 3.3, rout: 0.5, from: 'GND' } : null)
      const v3 = volts('3V3')
      supply = board.core === '5V' ? five : regulated && !powered ? 3.3 : v3
      const alive = supply > BROWN_OUT
      c.drivePin(board.resetPin, alive ? { v: supply, rout: RESET_OHMS, from: 'GND' } : null)

      if (powered) checkLoad(c.dt)
      pins.forEach((p, n) => {
        const v = volts(io[n])
        mean[n] += (v - mean[n]) * (p.mode === 'in' || p.mode === 'out' ? 1 : Math.min(1, c.dt / METER))
      })
      const inReset = resetHeld || (powered && alive && volts(board.resetPin) < 0.2 * supply)
      if (!alive || inReset) stop()
      else if (program && !halted) {
        try {
          if (!vm) {
            vm = new SketchVm(program, port)
            started = now
          }
          vm.run((now - started) * 1e6 + 0.01)
          output = vm.output
        } catch (err) {
          if (!(err instanceof SketchFault)) throw err
          halted = true
          say(`the sketch stopped at line ${vm?.line ?? 1}: ${err.message}`)
        }
      }
      powered = alive

      const tNow = now - started
      pins.forEach((p, n) => {
        let drive: PinDrive | null = null
        if (alive && p.mode === 'in') {
          if (p.high) drive = { v: supply, rout: board.pullup, from: 'GND' }
          else if (p.down) drive = { v: 0, rout: board.pullup, from: 'GND' }
        } else if (alive) drive = { v: highAt(p, n, tNow) ? supply : 0, rout: PIN_OHMS, from: 'GND' }
        drives[n] = drive
        c.drivePin(io[n], drive)
      })
      const lamp = board.light === undefined ? undefined : pins[board.light]
      const lit = alive && lamp && lamp.mode !== 'in' && highAt(lamp, board.light!, tNow) ? 1 : 0
      level += (lit - level) * Math.min(1, c.dt / EYE)
    },
    outputs() {
      const out: Record<string, boolean> = {}
      pins.forEach((p, n) => {
        if (p.mode !== 'in') out[io[n]] = p.mode === 'pwm' ? p.duty >= 0.5 : highAt(p, n, now - started)
      })
      return out
    },
    fillTelemetry(t: ComponentTelemetry) {
      const us = (now - started) * 1e6
      t.board = {
        on: powered ? 1 : 0,
        l: level < 0.01 ? 0 : level > 0.99 ? 1 : level,
        tx: vm && vm.txUntil > us ? 1 : 0,
        rx: vm && vm.rxUntil > us ? 1 : 0,
      }
      t.ledBrightness = t.board.l
      t.serial = output
      // what a meter on a PWM pin reads, not one moment of the square wave
      pins.forEach((p, n) => {
        if (p.mode !== 'in' && p.mode !== 'out') t.pinVoltages[io[n]] = mean[n] + ground
      })
      if (vm) t.sketchLine = vm.line
    },
    setRuntimeParam(key, value) {
      if (key === 'usb') usb = value !== false
      else if (key === 'reset') {
        resetHeld = value === true
        // a press shorter than a step still counts
        if (resetHeld) stop()
      } else if (key === 'serialIn' && typeof value === 'string') vm?.type(value)
    },
    issue: () => {
      const p = problem
      problem = null
      return p
    },
  }
}

registerChip('arduino_uno', (comp) =>
  sketchBoard(
    {
      sketch: BLINK_SKETCH,
      io: UNO_IO,
      vinMin: 6.5,
      core: '5V',
      resetPin: 'RESET',
      pullup: 35e3,
      chipLimit: 0.2,
      pwmHz: (n) => PWM_HZ[n],
      adcFull: 1024,
      adcPin: (channel) => 14 + channel,
      light: 13,
    },
    comp,
  ),
)

/** GPIO number → pin of the DevKitC. GPIO6 to 11 belong to the flash chip. */
const ESP32_IO: string[] = []
for (const name of ESP32_BOARD_PINS) {
  const n = Number(/^GPIO(\d+)$/.exec(name)?.[1] ?? 6)
  if (n < 6 || n > 11) ESP32_IO[n] = name
}
const ESP32_ADC = new Set([0, 2, 4, 12, 13, 14, 15, 25, 26, 27, 32, 33, 34, 35, 36, 39])

export const TARGET_ESP32: Target = {
  headers: ['Arduino.h'],
  int32: true,
  constants: { INPUT_PULLDOWN: { v: 3, t: T.int }, SDA: { v: 21, t: T.int }, SCL: { v: 22, t: T.int } },
  builtins: {
    ledcAttach: { args: [3, 3], ret: T.bool, us: 10 },
    ledcWrite: { args: [2, 2], ret: T.bool, us: 5 },
  },
}

registerChip('esp32_devkitc', (comp) =>
  sketchBoard(
    {
      sketch: BLINK_ESP32,
      target: TARGET_ESP32,
      io: ESP32_IO,
      core: '3V3',
      resetPin: 'EN',
      pullup: 45e3,
      chipLimit: 1.2,
      pwmHz: (n) => (n < 34 ? 1000 : undefined),
      adcFull: 4096,
      adcPin: (pin) => pin,
      inputOnly: new Set([34, 35, 36, 39]),
      traits: { name: 'this ESP32 board', channel: (pin) => (ESP32_ADC.has(pin) ? pin : null) },
    },
    comp,
  ),
)
