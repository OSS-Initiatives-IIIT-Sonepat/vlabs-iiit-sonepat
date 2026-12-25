/**
 * Breadboard MCUs — Arduino Nano (5 V) and ESP32 devkit (3.3 V).
 *
 * These are not instruction-set simulators. They are electrically complete
 * GPIO engines: each sketch is a real program over pinMode / digitalWrite /
 * digitalRead / analogWrite / analogRead, and every output is a push-pull
 * (or 490 Hz PWM) driver stamped into the MNA netlist. Inputs read the last
 * solved pin voltage. Unconfigured pins stay high-Z so they do not load the
 * circuit.
 */

import type { ComponentInstance, ParamValue } from '../../model/types'
import {
  registerChip,
  driveLogic,
  readLogic,
  type ChipInstance,
  type ChipStepCtx,
} from '../chip-api'

const PULLUP = 35000
const PWM_HZ = 490

type PinMode = 'hiz' | 'in' | 'out' | 'pwm'

interface SketchApi {
  time: number
  vdd: number
  mode(pin: string, mode: PinMode): void
  write(pin: string, high: boolean): void
  pwm(pin: string, duty: number): void
  read(pin: string): boolean
  volts(pin: string): number
}

interface BoardMap {
  led: string
  fade: string
  button: string
  red: string
  yellow: string
  green: string
  chase: readonly string[]
  adc: string
  meterOut: string
  servo: string
}

interface McuSpec {
  model: string
  vddPin: string
  minV: number
  logicPins: readonly string[]
  inputOnly: ReadonlySet<string>
  auxOut?: { pin: string; volts: number }
  pins: BoardMap
}

function paramStr(comp: ComponentInstance, key: string, fallback: string): string {
  const v: ParamValue | undefined = comp.params?.[key]
  return typeof v === 'string' ? v : fallback
}

function runSketch(id: string, s: SketchApi, p: BoardMap): void {
  switch (id) {
    case 'fade': {
      s.mode(p.fade, 'pwm')
      const x = (s.time % 2) / 2
      const tri = x < 0.5 ? x * 2 : 2 - x * 2
      s.pwm(p.fade, tri)
      return
    }
    case 'button': {
      s.mode(p.button, 'in')
      s.mode(p.led, 'out')
      s.write(p.led, !s.read(p.button))
      return
    }
    case 'traffic': {
      s.mode(p.red, 'out')
      s.mode(p.yellow, 'out')
      s.mode(p.green, 'out')
      const t = s.time % 4
      s.write(p.red, t < 2)
      s.write(p.yellow, t >= 2 && t < 2.5)
      s.write(p.green, t >= 2.5)
      return
    }
    case 'chase': {
      const n = p.chase.length
      const i = Math.floor(s.time / 0.1) % n
      for (let k = 0; k < n; k++) {
        s.mode(p.chase[k], 'out')
        s.write(p.chase[k], k === i)
      }
      return
    }
    case 'meter': {
      s.mode(p.adc, 'hiz')
      s.mode(p.meterOut, 'pwm')
      const duty = s.vdd > 0.5 ? s.volts(p.adc) / s.vdd : 0
      s.pwm(p.meterOut, Math.min(1, Math.max(0, duty)))
      return
    }
    case 'servo': {
      s.mode(p.servo, 'out')
      s.write(p.servo, s.time % 0.02 < 0.001472)
      return
    }
    case 'servo-sweep': {
      s.mode(p.servo, 'out')
      const sweep = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.25 * s.time)
      const pulse = 0.000544 + 0.001856 * sweep
      s.write(p.servo, s.time % 0.02 < pulse)
      return
    }
    case 'blink':
    default: {
      s.mode(p.led, 'out')
      s.write(p.led, Math.floor(s.time * 2) % 2 === 0)
    }
  }
}

function registerMcu(spec: McuSpec): void {
  registerChip(spec.model, (comp: ComponentInstance): ChipInstance => {
    const modes = new Map<string, PinMode>()
    const levels = new Map<string, boolean>()
    const duties = new Map<string, number>()
    let gndV = 0

    const api = (ctx: ChipStepCtx, vdd: number): SketchApi => ({
      time: ctx.time,
      vdd,
      mode(pin, mode) {
        if (!spec.logicPins.includes(pin)) return
        if (spec.inputOnly.has(pin) && (mode === 'out' || mode === 'pwm')) return
        modes.set(pin, mode)
      },
      write(pin, high) {
        levels.set(pin, high)
      },
      pwm(pin, duty) {
        duties.set(pin, Math.min(1, Math.max(0, duty)))
      },
      read(pin) {
        return readLogic(ctx, pin, vdd)
      },
      volts(pin) {
        const v = ctx.readPin(pin)
        if (Number.isNaN(v)) return 0
        return v - gndV
      },
    })

    const releaseAll = (ctx: ChipStepCtx) => {
      for (const p of spec.logicPins) ctx.drivePin(p, null)
      if (spec.auxOut) ctx.drivePin(spec.auxOut.pin, null)
    }

    return {
      comp,
      step(ctx) {
        const vRaw = ctx.readPin(spec.vddPin)
        const gRaw = ctx.readPin('GND')
        const vddAbs = Number.isNaN(vRaw) ? 0 : vRaw
        gndV = Number.isNaN(gRaw) ? 0 : gRaw
        const vdd = vddAbs - gndV
        if (vdd < spec.minV) {
          releaseAll(ctx)
          return
        }
        modes.clear()
        runSketch(paramStr(comp, 'sketch', 'blink'), api(ctx, vdd), spec.pins)
        if (spec.auxOut) {
          ctx.drivePin(spec.auxOut.pin, { v: gndV + spec.auxOut.volts, rout: 20 })
        }
        const phase = (ctx.time * PWM_HZ) % 1
        for (const p of spec.logicPins) {
          const m = modes.get(p) ?? 'hiz'
          if (m === 'out') driveLogic(ctx, p, levels.get(p) ?? false, vddAbs)
          else if (m === 'pwm') driveLogic(ctx, p, phase < (duties.get(p) ?? 0), vddAbs)
          else if (m === 'in') ctx.drivePin(p, { v: vddAbs, rout: PULLUP })
          else ctx.drivePin(p, null)
        }
      },
      outputs() {
        const out: Record<string, boolean> = {}
        for (const p of spec.logicPins) {
          const m = modes.get(p) ?? 'hiz'
          if (m === 'out') out[p] = levels.get(p) ?? false
          else if (m === 'pwm') out[p] = (duties.get(p) ?? 0) >= 0.5
        }
        return out
      },
      visual() {
        const led = spec.pins.led
        const m = modes.get(led) ?? 'hiz'
        if (m === 'pwm') return { ledBrightness: duties.get(led) ?? 0 }
        if (m === 'out') return { ledBrightness: levels.get(led) ? 1 : 0 }
        return { ledBrightness: 0 }
      },
    }
  })
}

const NANO_LOGIC = [
  'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13',
  'A0', 'A1', 'A2', 'A3', 'A4', 'A5',
] as const

registerMcu({
  model: 'arduino_nano',
  vddPin: '5V',
  minV: 4,
  logicPins: NANO_LOGIC,
  inputOnly: new Set(),
  auxOut: { pin: '3V3', volts: 3.3 },
  pins: {
    led: 'D13',
    fade: 'D13',
    button: 'D2',
    red: 'D11',
    yellow: 'D12',
    green: 'D13',
    chase: ['D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9'],
    adc: 'A0',
    meterOut: 'D9',
    servo: 'D9',
  },
})

const ESP_LOGIC = [
  'GPIO0', 'GPIO1', 'GPIO2', 'GPIO4', 'GPIO5',
  'GPIO12', 'GPIO13', 'GPIO14', 'GPIO15', 'GPIO16', 'GPIO17', 'GPIO18', 'GPIO19',
  'GPIO21', 'GPIO22', 'GPIO23', 'GPIO25', 'GPIO26', 'GPIO27', 'GPIO32', 'GPIO33',
  'GPIO34', 'GPIO35',
] as const

registerMcu({
  model: 'esp32',
  vddPin: '3V3',
  minV: 3,
  logicPins: ESP_LOGIC,
  inputOnly: new Set(['GPIO34', 'GPIO35']),
  pins: {
    led: 'GPIO2',
    fade: 'GPIO2',
    button: 'GPIO4',
    red: 'GPIO25',
    yellow: 'GPIO26',
    green: 'GPIO27',
    chase: ['GPIO12', 'GPIO13', 'GPIO14', 'GPIO15', 'GPIO16', 'GPIO17', 'GPIO18', 'GPIO19'],
    adc: 'GPIO34',
    meterOut: 'GPIO18',
    servo: 'GPIO18',
  },
})
