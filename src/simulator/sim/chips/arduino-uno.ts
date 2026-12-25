/**
 * Arduino Uno R3: an ATmega328P on its board, running the user's own sketch.
 *
 * Every pin is a real circuit element: an output is 5 V or 0 V behind 25 Ω, a
 * pull-up is 35 kΩ to 5 V, an input loads nothing, and the ADC measures the
 * solved voltage against the solved 5 V. All of it is measured from the
 * board's own GND pin, so a forgotten ground wire breaks the circuit here too.
 */
import { BLINK_SKETCH, UNO_IO } from '../../model/arduino-uno'
import type { ComponentInstance, ComponentTelemetry, ParamValue } from '../../model/types'
import { registerChip, type ChipInstance, type ChipStepCtx, type PinDrive } from '../chip-api'
import { SketchError, compile, type Program } from '../arduino/compile'
import { SketchFault, SketchVm, type PinPort } from '../arduino/vm'
import type { DeviceIssue } from '../device-api'

/** PWM pins and the rate of their timer (Hz). */
const PWM_HZ: Record<number, number> = {
  3: 490.196, 5: 976.5625, 6: 976.5625, 9: 490.196, 10: 490.196, 11: 490.196,
}
/** Output resistance of a pin: it gives 4.5 V at 20 mA. */
const PIN_OHMS = 25
const PULLUP_OHMS = 35e3
const RESET_OHMS = 10e3
/** The 5 V pin on USB power, and what USB lets through (A). */
const SUPPLY_OHMS = 0.05
const USB_LIMIT = 0.5
/** The most one pin survives, and all pins together (A). */
const PIN_LIMIT = 0.04
const CHIP_LIMIT = 0.2
const OVERLOAD_TIME = 2e-3
/** A regulator needs this much more than 5 V to hold it. */
const VIN_MIN = 6.5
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
  duty: number
  hz: number
  /** servo pulse (s) */
  pulse: number
  /** last level read, for the hysteresis */
  seen: boolean
}

const text = (v: ParamValue | undefined, fallback: string) => (typeof v === 'string' ? v : fallback)

registerChip('arduino_uno', (comp: ComponentInstance): ChipInstance => {
  let program: Program | null = null
  let problem: DeviceIssue | null = null
  const say = (message: string) => {
    problem ??= { level: 'error', message: `${comp.id}: ${message}` }
  }
  try {
    program = compile(text(comp.params?.sketch, BLINK_SKETCH))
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
  let ctx: ChipStepCtx
  let supply = 0
  let ground = 0
  const pins: Pin[] = UNO_IO.map(() => ({ mode: 'in', high: false, duty: 0, hz: 0, pulse: 0, seen: false }))
  const drives: (PinDrive | null)[] = UNO_IO.map(() => null)
  const mean: number[] = UNO_IO.map(() => 0)

  const volts = (name: string) => {
    const v = ctx.readPin(name)
    return Number.isNaN(v) ? 0 : v - ground
  }
  const port: PinPort = {
    mode(n, mode) {
      const p = pins[n]
      p.mode = mode === 1 ? 'out' : 'in'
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
      const v = volts(UNO_IO[n])
      const p = pins[n]
      p.seen = v > supply * (p.seen ? LEVEL_LOW : LEVEL_HIGH)
      return p.seen
    },
    adc(channel) {
      const full = reference === 3 ? 1.1 : reference === 0 ? volts('AREF') : supply
      if (!(full > 0)) return 1023
      return Math.min(Math.max(Math.floor((volts(UNO_IO[14 + channel]) / full) * 1024), 0), 1023)
    },
    reference(mode) {
      reference = mode
    },
    hasPwm: (n) => n in PWM_HZ,
  }

  const stop = () => {
    if (vm) output = ''
    vm = null
    halted = false
    reference = 1
    for (const p of pins) Object.assign(p, { mode: 'in', high: false, seen: false })
  }
  /** Is this output high at time t? */
  const highAt = (p: Pin, n: number, t: number): boolean => {
    switch (p.mode) {
      case 'pwm':
        return p.duty >= 1 || (t * PWM_HZ[n]) % 1 < p.duty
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
      const i = (drive.v - volts(UNO_IO[n])) / PIN_OHMS
      total += Math.abs(i)
      if (Math.abs(i) > worst) {
        worst = Math.abs(i)
        where = n
      }
    })
    overload = worst > PIN_LIMIT || total > CHIP_LIMIT ? overload + dt : 0
    if (overload < OVERLOAD_TIME) return
    say(
      worst > PIN_LIMIT
        ? `pin ${where > 13 ? UNO_IO[where] : where} carries ${Math.round(worst * 1000)} mA. More than 40 mA destroys it: add a series resistor`
        : `the pins carry ${Math.round(total * 1000)} mA together. The chip allows 200 mA`,
    )
  }

  return {
    comp,
    step(c) {
      ctx = c
      now = c.time
      const g = c.readPin('GND')
      ground = Number.isNaN(g) ? 0 : g
      const vin = volts('VIN')
      const own = usb || vin >= VIN_MIN
      // without its own supply the board also runs from 5 V put on the 5V pin
      if (own) c.drivePin('5V', { v: 5, rout: SUPPLY_OHMS, from: 'GND' })
      else c.drivePin('5V', null)
      const v5 = volts('5V')
      // the first step has no solution to look at yet
      supply = own && v5 < 1 && !powered ? 5 : v5
      if (own && powered) {
        const load = (5 - v5) / SUPPLY_OHMS
        if (load > USB_LIMIT) say(`the 5V pin gives ${load.toFixed(1)} A. USB allows 0.5 A: is 5V joined to GND?`)
      }
      // what the board itself takes from a battery or adapter
      c.drivePin('VIN', !usb && vin > 1 ? { v: 0, rout: vin / 0.045, from: 'GND' } : null)
      const alive = supply > BROWN_OUT
      c.drivePin('3V3', alive ? { v: 3.3, rout: 0.5, from: 'GND' } : null)
      c.drivePin('RESET', alive ? { v: supply, rout: RESET_OHMS, from: 'GND' } : null)

      if (powered) checkLoad(c.dt)
      pins.forEach((p, n) => {
        const v = volts(UNO_IO[n])
        mean[n] += (v - mean[n]) * (p.mode === 'in' || p.mode === 'out' ? 1 : Math.min(1, c.dt / METER))
      })
      const inReset = resetHeld || (powered && alive && volts('RESET') < 0.2 * supply)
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
          if (p.high) drive = { v: supply, rout: PULLUP_OHMS, from: 'GND' }
        } else if (alive) drive = { v: highAt(p, n, tNow) ? supply : 0, rout: PIN_OHMS, from: 'GND' }
        drives[n] = drive
        c.drivePin(UNO_IO[n], drive)
      })
      const d13 = pins[13]
      const lit = alive && d13.mode !== 'in' && highAt(d13, 13, tNow) ? 1 : 0
      level += (lit - level) * Math.min(1, c.dt / EYE)
    },
    outputs() {
      const out: Record<string, boolean> = {}
      pins.forEach((p, n) => {
        if (p.mode !== 'in') out[UNO_IO[n]] = p.mode === 'pwm' ? p.duty >= 0.5 : highAt(p, n, now - started)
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
        if (p.mode !== 'in' && p.mode !== 'out') t.pinVoltages[UNO_IO[n]] = mean[n] + ground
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
})
