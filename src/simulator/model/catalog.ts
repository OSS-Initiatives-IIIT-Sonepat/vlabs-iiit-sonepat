/**
 * Component catalog: every part the simulator can place.
 *
 * Pin order in `pins` IS the package pin number (index 0 = pin 1) for 'dip'
 * and 'footprint' parts, and the order of `holes[]` for 'leads'/'probe' parts.
 */

import type { ComponentInstance, StripRow } from './types'
import { BLINK_SKETCH, UNO_PINS, UNO_SHAPE } from './arduino-uno'
import {
  ADC0804_PINS, AT89S52_PINS, BLINK_8051, BLINK_ESP32, BLINK_PIC, ESP32_BOARD_PINS, ESP32_SHAPE, PIC18F4550_PINS, WIDE_DIP,
} from './controllers'
import { BJT_MODELS, DIODE_MODELS } from './device-models'
import { LOGIC_PARTS } from './parts-logic'
import type { OffboardShape } from './breadboard'

export type PlacementKind =
  | 'leads' // free 2/3-lead part: instance lists one HoleRef per pin in `holes`
  | 'dip' // DIP package straddling the channel: instance gives pin-1 hole in `at` (row f)
  | 'footprint' // fixed multi-hole footprint (e.g. pushbutton): pin-1 hole in `at`
  | 'offboard' // instrument with terminals, not on the board (wire to "ID:PIN")
  | 'probe' // single-hole instrument probe

export type ComponentCategory =
  | 'passive'
  | 'semiconductor'
  | 'switch'
  | 'display'
  | 'ic'
  | 'power'
  | 'instrument'

/**
 * Plan-rect the molded BODY of a part covers, for occlusion checks
 * (src/model/occlusion.ts): a hole under the body that is not one of the
 * part's own pin holes must stay completely empty — no other component pin
 * and no wire end may plug into it. The rects mirror the rendered meshes
 * (a hole counts as covered when the body crosses its center in plan view).
 *
 * Interpretation by placement kind:
 *  - 'dip' / 'footprint' (anchored, row-pinned): `dCols` is the inclusive
 *    column range covered relative to the `at` anchor column, and `rows`
 *    lists the absolute strip rows covered (exact, because these anchors are
 *    pinned to fixed rows). Rotation re-maps the rect together with the pins.
 *  - 'leads' (free parts, e.g. the potentiometer): the rect floats with the
 *    pins — `dCols` is the column overhang beyond the leftmost/rightmost pin
 *    column ([-1, 1] = one extra column each side), and `rows` is a window
 *    RE-CENTERED on the pins' rows: its extent each side of its middle letter
 *    is the rows of overhang above/below the pin rows (['e','f','g'] = one
 *    row each side).
 */
export type BodyFootprint = { dCols: [number, number]; rows: StripRow[] }

export interface ParamDef {
  key: string
  label: string
  kind: 'number' | 'select' | 'boolean' | 'text'
  default: number | string | boolean
  min?: number
  max?: number
  step?: number
  unit?: string
  options?: string[]
  /** text of many lines (a program), edited as a whole and then applied */
  multiline?: boolean
  /** runtime params are adjustable while the simulation runs (knobs, switches) */
  runtime?: boolean
}

export interface CatalogEntry {
  type: string
  label: string
  category: ComponentCategory
  placement: PlacementKind
  /** pin names; order = package pin number (dip/footprint) or holes[] order (leads) */
  pins: string[]
  /** for placement 'footprint': hole offsets per pin, relative to the pin-1 anchor */
  footprintOffsets?: { dCol: number; row: StripRow }[]
  /** for placement 'offboard': size and terminals of a unit that is not a standard bench box */
  offboard?: OffboardShape
  /** pin-name pairs permanently connected inside the part (merged in the netlist) */
  internalBridges?: [string, string][]
  /**
   * Plan-rect the molded body covers, for occlusion (see BodyFootprint).
   * 'auto' = the bounding box of the pin holes (a body that covers exactly
   * its pin rect, like a plain DIP package). Absent = the body covers nothing
   * beyond its own pin holes (thin leaded parts the router can stand up).
   */
  bodyFootprint?: BodyFootprint | 'auto'
  params?: ParamDef[]
  sim:
    | { kind: 'device'; model: string } // analog model in src/sim/devices.ts
    | { kind: 'chip'; model: string } // behavioral IC in src/sim/chips/*
    | { kind: 'probe' } // no electrical stamp
  /** rendering hints for src/three/component-meshes.ts (free to ignore) */
  visual?: { shape?: string; color?: string; body?: [number, number, number] }
  /**
   * Set on parts that power a circuit. `ref` is the terminal that becomes 0 V
   * when nothing else claims it; the lowest rank wins. `dc` marks supplies
   * that chip supply pins are expected to reach.
   */
  source?: { hot: string; ref: string; rank: number; dc?: boolean }
  /** The part's only pin IS 0 V. All such parts share one net. */
  reference?: boolean
  /** Id prefix for new instances ("VM" → VM1, VM2…) */
  idPrefix?: string
  /** 1-3 sentence usage doc — embedded verbatim in the LLM system prompt */
  doc: string
}

/** Net shared by every `reference` part. */
export const REFERENCE_NET = 'ref:0V'

/** Most switches one `logic_switches` panel can have. */
export const MAX_LOGIC_SWITCHES = 10

/** The names on a `logic_switches` panel, in terminal order. */
export function switchLabels(params: ComponentInstance['params']): string[] {
  return String(params?.labels ?? 'A B').split(/\s+/).filter(Boolean).slice(0, MAX_LOGIC_SWITCHES)
}

/** How many terminals an off-board unit really has: a switch panel only has its named ones. */
export function terminalCount(comp: ComponentInstance): number {
  if (comp.type === 'logic_switches') return switchLabels(comp.params).length + 1
  return getEntry(comp.type)?.pins.length ?? 0
}

const E = (e: CatalogEntry) => e

const modelParam = (options: string[]): ParamDef => ({
  key: 'model', label: 'Part number', kind: 'select', default: options[0], options,
})
const resistanceParam = (label: string, value: number, max = 1e4): ParamDef => ({
  key: 'resistance', label, kind: 'number', default: value, min: 0.001, max, unit: 'Ω',
})

const ESP_A = [
  '3V3', 'GND', 'GPIO2', 'GPIO4', 'GPIO5', 'GPIO12', 'GPIO13', 'GPIO14', 'GPIO15',
  'GPIO16', 'GPIO17', 'GPIO18', 'GPIO19', 'GPIO21', 'GPIO22',
] as const
const ESP_J = [
  '5V', 'GND2', 'GPIO23', 'GPIO25', 'GPIO26', 'GPIO27', 'GPIO32', 'GPIO33', 'GPIO34',
  'GPIO35', 'VP', 'VN', 'EN', 'GPIO0', 'GPIO1',
] as const

const SKETCHES = ['blink', 'fade', 'button', 'traffic', 'chase', 'meter', 'servo', 'servo-sweep'] as const

const GAIN: ParamDef = {
  key: 'gain', label: 'Gain hFE (custom part)', kind: 'number', default: BJT_MODELS.custom.bf, min: 1, max: 1000,
}
const EARLY: ParamDef = {
  key: 'early', label: 'Early voltage (custom part, 0 = ideal)', kind: 'number', default: 0, min: 0, max: 1000, unit: 'V',
}
const TRANSCONDUCTANCE: ParamDef = {
  key: 'transconductance', label: 'Transconductance (custom part)', kind: 'number', default: 0.1, min: 0.0001, max: 100, unit: 'A/V²',
}
const CHANNEL_LENGTH: ParamDef = {
  key: 'lambda', label: 'Channel-length modulation (custom part, 0 = ideal)', kind: 'number', default: 0.01, min: 0, max: 1, unit: '1/V',
}
const THRESHOLD: ParamDef = {
  key: 'threshold', label: 'Threshold (custom part)', kind: 'number', default: 2, min: 0.1, max: 10, step: 0.1, unit: 'V',
}
const meterMode = (options: string[]): ParamDef => ({
  key: 'mode', label: 'Mode', kind: 'select', default: options[0], options, runtime: true,
})
const transformerParams = (secondary: string): ParamDef[] => [
  { key: 'primary', label: 'Primary voltage', kind: 'number', default: 230, min: 1, max: 1000, unit: 'V' },
  { key: 'secondary', label: secondary, kind: 'number', default: 12, min: 0.1, max: 1000, unit: 'V' },
  { key: 'primaryResistance', label: 'Primary winding', kind: 'number', default: 10, min: 0.001, max: 1e4, unit: 'Ω' },
  { key: 'secondaryResistance', label: 'Secondary winding', kind: 'number', default: 0.2, min: 0.001, max: 1e4, unit: 'Ω' },
  { key: 'magnetising', label: 'Magnetising inductance', kind: 'number', default: 10, min: 0.001, max: 1000, unit: 'H' },
]

export const CATALOG: Record<string, CatalogEntry> = {
  // ----------------------------------------------------------- passives
  resistor: E({
    type: 'resistor',
    label: 'Resistor',
    category: 'passive',
    placement: 'leads',
    pins: ['p1', 'p2'],
    params: [
      { key: 'resistance', label: 'Resistance', kind: 'number', default: 1000, min: 0.1, max: 1e8, unit: 'Ω' },
    ],
    sim: { kind: 'device', model: 'resistor' },
    visual: { shape: 'resistor' },
    doc: 'Basic resistor. Two leads, place each lead in any hole. Always put 220Ω–1kΩ in series with every LED.',
  }),
  capacitor: E({
    type: 'capacitor',
    label: 'Capacitor',
    category: 'passive',
    placement: 'leads',
    pins: ['p1', 'p2'],
    params: [
      { key: 'capacitance', label: 'Capacitance', kind: 'number', default: 1e-5, min: 1e-12, max: 1, unit: 'F' },
      { key: 'polarized', label: 'Polarized (electrolytic)', kind: 'boolean', default: false },
    ],
    sim: { kind: 'device', model: 'capacitor' },
    visual: { shape: 'capacitor' },
    doc: 'Capacitor. For polarized (electrolytic) caps, p1 is +, p2 is −. Timing for a 555: t ≈ 1.1·R·C.',
  }),
  inductor: E({
    type: 'inductor',
    label: 'Inductor',
    category: 'passive',
    placement: 'leads',
    pins: ['p1', 'p2'],
    params: [
      { key: 'inductance', label: 'Inductance', kind: 'number', default: 0.01, min: 1e-9, max: 100, unit: 'H' },
    ],
    sim: { kind: 'device', model: 'inductor' },
    visual: { shape: 'inductor' },
    doc: 'Inductor (coil). Two leads.',
  }),
  potentiometer: E({
    type: 'potentiometer',
    label: 'Potentiometer',
    category: 'passive',
    placement: 'leads',
    pins: ['ccw', 'wiper', 'cw'],
    params: [
      { key: 'resistance', label: 'Total resistance', kind: 'number', default: 10000, min: 100, max: 1e6, unit: 'Ω' },
      { key: 'position', label: 'Position', kind: 'number', default: 0.5, min: 0, max: 1, step: 0.01, runtime: true },
    ],
    // wide square trimmer body (3296P-style): overhangs one column beyond each
    // outer lead and one row above/below the lead row — matches the rendered mesh
    bodyFootprint: { dCols: [-1, 1], rows: ['e', 'f', 'g'] },
    sim: { kind: 'device', model: 'potentiometer' },
    visual: { shape: 'pot' },
    doc: 'Potentiometer with 3 leads: ccw end, wiper, cw end. The user can turn the knob while the simulation runs. Its wide body overhangs neighboring holes (one column left/right of the outer leads, one row above/below) — leave those holes empty.',
  }),
  photoresistor: E({
    type: 'photoresistor',
    label: 'Photoresistor (LDR)',
    category: 'passive',
    placement: 'leads',
    pins: ['p1', 'p2'],
    params: [
      { key: 'light', label: 'Light level', kind: 'number', default: 0.5, min: 0, max: 1, step: 0.01, runtime: true },
    ],
    sim: { kind: 'device', model: 'photoresistor' },
    visual: { shape: 'ldr' },
    doc: 'Light-dependent resistor: ~200kΩ in the dark down to ~200Ω in bright light. The user can change the light level slider while simulating — great for night-light circuits.',
  }),

  // ------------------------------------------------------ semiconductors
  diode: E({
    type: 'diode',
    label: 'Diode (1N4148)',
    category: 'semiconductor',
    placement: 'leads',
    pins: ['anode', 'cathode'],
    params: [modelParam(Object.keys(DIODE_MODELS))],
    sim: { kind: 'device', model: 'diode' },
    visual: { shape: 'diode' },
    doc: 'Diode. Conducts anode→cathode with ~0.7V drop. Part numbers: 1N4148 signal (breaks down at 100V reverse), 1N4007 rectifier (1000V), 1N5819 Schottky (~0.3V drop, 40V reverse).',
  }),
  bridge_rectifier: E({
    type: 'bridge_rectifier',
    label: 'Bridge rectifier (DB107)',
    category: 'semiconductor',
    placement: 'leads',
    pins: ['AC1', 'AC2', '+', '-'],
    idPrefix: 'BR',
    sim: { kind: 'device', model: 'bridge_rectifier' },
    visual: { shape: 'bridge' },
    doc: 'Four 1N4007 diodes in one package, for full-wave rectification. AC on AC1 and AC2, rectified output between + and -. Two diode drops are lost.',
  }),
  zener: E({
    type: 'zener',
    label: 'Zener diode',
    category: 'semiconductor',
    placement: 'leads',
    pins: ['anode', 'cathode'],
    params: [
      { key: 'vz', label: 'Zener voltage', kind: 'number', default: 5.1, min: 1, max: 30, step: 0.1, unit: 'V' },
    ],
    sim: { kind: 'device', model: 'zener' },
    visual: { shape: 'zener' },
    doc: 'Zener diode. Forward-biased it behaves like a silicon diode. Reverse-biased past vz (default 5.1V, a 1N4733A) it conducts and holds the cathode-to-anode voltage near vz. Cathode toward the higher potential in a shunt regulator, with a series resistor.',
  }),
  led: E({
    type: 'led',
    label: 'LED',
    category: 'semiconductor',
    placement: 'leads',
    pins: ['anode', 'cathode'],
    params: [
      { key: 'color', label: 'Color', kind: 'select', default: 'red', options: ['red', 'green', 'yellow', 'blue', 'white'] },
    ],
    sim: { kind: 'device', model: 'led' },
    visual: { shape: 'led' },
    doc: 'LED. Anode (+) to the higher potential through a series resistor (220Ω–1kΩ); cathode (−) toward ground. Sustained current above 30mA burns it out permanently.',
  }),
  npn: E({
    type: 'npn',
    label: 'NPN transistor (2N3904)',
    category: 'semiconductor',
    placement: 'leads',
    pins: ['emitter', 'base', 'collector'],
    params: [modelParam(['2N3904', '2N2222', 'BC547', 'BC547B', 'custom']), GAIN, EARLY],
    sim: { kind: 'device', model: 'npn' },
    visual: { shape: 'to92' },
    doc: 'NPN BJT, pin order emitter/base/collector (2N3904 flat side facing you: E-B-C). Drive the base through a resistor (1k–10k).',
  }),
  pnp: E({
    type: 'pnp',
    label: 'PNP transistor (2N3906)',
    category: 'semiconductor',
    placement: 'leads',
    pins: ['emitter', 'base', 'collector'],
    params: [modelParam(['2N3906', '2N2907', 'BC557', 'custom']), GAIN, EARLY],
    sim: { kind: 'device', model: 'pnp' },
    visual: { shape: 'to92' },
    doc: 'PNP BJT, pin order emitter/base/collector.',
  }),
  nmos: E({
    type: 'nmos',
    label: 'N-MOSFET (2N7000)',
    category: 'semiconductor',
    placement: 'leads',
    pins: ['source', 'gate', 'drain'],
    params: [modelParam(['2N7000', 'BS170', 'IRLZ44N', 'custom']), THRESHOLD, TRANSCONDUCTANCE, CHANNEL_LENGTH],
    sim: { kind: 'device', model: 'nmos' },
    visual: { shape: 'to92' },
    doc: 'N-channel MOSFET, pin order source/gate/drain. The default 2N7000 has Vth ≈ 2V.',
  }),
  pmos: E({
    type: 'pmos',
    label: 'P-MOSFET (BS250)',
    category: 'semiconductor',
    placement: 'leads',
    pins: ['source', 'gate', 'drain'],
    idPrefix: 'Q',
    params: [modelParam(['BS250', 'IRF9540', 'custom']), THRESHOLD, TRANSCONDUCTANCE, CHANNEL_LENGTH],
    sim: { kind: 'device', model: 'pmos' },
    visual: { shape: 'to92' },
    doc: 'P-channel MOSFET, pin order source/gate/drain. Source to the positive side; it conducts when the gate is more than the threshold (default ≈ 2.5V) BELOW the source.',
  }),

  // ------------------------------------------------------------ switches
  pushbutton: E({
    type: 'pushbutton',
    label: 'Pushbutton (tactile)',
    category: 'switch',
    placement: 'footprint',
    pins: ['A1', 'A2', 'B1', 'B2'],
    footprintOffsets: [
      { dCol: 0, row: 'f' }, // A1 (pin 1, anchor)
      { dCol: 0, row: 'e' }, // A2
      { dCol: 2, row: 'f' }, // B1
      { dCol: 2, row: 'e' }, // B2
    ],
    internalBridges: [
      ['A1', 'A2'],
      ['B1', 'B2'],
    ],
    params: [{ key: 'pressed', label: 'Pressed', kind: 'boolean', default: false, runtime: true }],
    // 3-column-wide molded base: the middle column (at+1, rows e/f) sits
    // under the body and must stay empty
    bodyFootprint: { dCols: [0, 2], rows: ['e', 'f'] },
    sim: { kind: 'device', model: 'pushbutton' },
    visual: { shape: 'button' },
    doc: 'Momentary tactile button straddling the center channel. `at` = hole for pin A1 (row f). Occupies columns at and at+2 in rows e and f. A-side and B-side connect while pressed. A1/A2 are internally joined, as are B1/B2. The body also covers the middle column (at+1, rows e and f) — leave those two holes empty.',
  }),
  slide_switch: E({
    type: 'slide_switch',
    label: 'Slide switch (SPDT)',
    category: 'switch',
    placement: 'leads',
    pins: ['a', 'common', 'b'],
    params: [
      { key: 'state', label: 'Position', kind: 'select', default: 'a', options: ['a', 'b'], runtime: true },
    ],
    sim: { kind: 'device', model: 'slide_switch' },
    visual: { shape: 'slide' },
    doc: 'SPDT slide switch with 3 leads: the common connects to lead a or lead b depending on the slider position. User-togglable during simulation.',
  }),
  dip_switch_8: E({
    type: 'dip_switch_8',
    label: 'DIP switch ×8',
    category: 'switch',
    placement: 'dip',
    pins: [
      '1A', '2A', '3A', '4A', '5A', '6A', '7A', '8A',
      '8B', '7B', '6B', '5B', '4B', '3B', '2B', '1B',
    ],
    params: [
      { key: 'on', label: 'Switch states (1=on)', kind: 'text', default: '00000000', runtime: true },
    ],
    // explicit rect = the full DIP-16 package span (cols at..at+7 × rows e/f);
    // the rendered body stays inside the pin rows, so nothing beyond the pins
    bodyFootprint: { dCols: [0, 7], rows: ['e', 'f'] },
    sim: { kind: 'device', model: 'dip_switch_8' },
    visual: { shape: 'dipswitch' },
    doc: 'Eight independent switches in a DIP-16 package. Switch n connects pin nA to pin nB when on. Perfect for setting BCD digit inputs by hand.',
  }),

  // ----------------------------------------------------- power / sources
  power_supply: E({
    type: 'power_supply',
    label: 'DC power supply',
    category: 'power',
    placement: 'offboard',
    pins: ['+', '-'],
    params: [
      { key: 'voltage', label: 'Voltage', kind: 'number', default: 5, min: 0, max: 30, step: 0.1, unit: 'V', runtime: true },
      resistanceParam('Output resistance', 0.01, 100),
    ],
    source: { hot: '+', ref: '-', rank: 0, dc: true },
    sim: { kind: 'device', model: 'power_supply' },
    visual: { shape: 'psu' },
    doc: 'Adjustable bench DC supply, off-board. Wire its terminals ("ID:+" and "ID:-") to the power rails, e.g. {"from":"PS1:+","to":"top+0"}. Its "-" terminal defines circuit ground. Two supplies in series make a dual rail: join the second one\'s "+" to the first one\'s "-".',
  }),
  battery: E({
    type: 'battery',
    label: 'Battery',
    category: 'power',
    placement: 'offboard',
    pins: ['+', '-'],
    idPrefix: 'BAT',
    params: [
      { key: 'voltage', label: 'Voltage', kind: 'number', default: 9, min: 0.1, max: 48, step: 0.1, unit: 'V' },
      resistanceParam('Internal resistance', 1, 1000),
    ],
    source: { hot: '+', ref: '-', rank: 1, dc: true },
    sim: { kind: 'device', model: 'power_supply' },
    visual: { shape: 'battery' },
    doc: 'Off-board battery with internal resistance, so its voltage sags under load. Without a DC supply in the circuit, its "-" is ground.',
  }),
  ac_source: E({
    type: 'ac_source',
    label: 'AC source',
    category: 'power',
    placement: 'offboard',
    pins: ['L', 'N'],
    idPrefix: 'AC',
    params: [
      { key: 'voltage', label: 'Voltage (RMS)', kind: 'number', default: 12, min: 0, max: 250, step: 0.1, unit: 'V', runtime: true },
      { key: 'frequency', label: 'Frequency', kind: 'number', default: 50, min: 0.1, max: 2000, unit: 'Hz', runtime: true },
      { key: 'phase', label: 'Phase', kind: 'number', default: 0, min: -360, max: 360, step: 1, unit: '°' },
      resistanceParam('Source resistance', 0.1, 1000),
    ],
    source: { hot: 'L', ref: 'N', rank: 2 },
    sim: { kind: 'device', model: 'ac_source' },
    visual: { shape: 'acsource' },
    doc: 'Off-board sine source, set by RMS voltage (peak = 1.414 × RMS). Feeds a transformer or a rectifier. "N" is ground when there is no DC supply; behind a transformer, put a ground clip on the secondary side.',
  }),
  mains_transformer: E({
    type: 'mains_transformer',
    label: 'Mains transformer, centre-tapped',
    category: 'power',
    placement: 'offboard',
    pins: ['S1', 'CT', 'S2'],
    idPrefix: 'T',
    params: [
      { key: 'voltage', label: 'Each half (RMS)', kind: 'number', default: 12, min: 0, max: 250, step: 0.1, unit: 'V', runtime: true },
      { key: 'frequency', label: 'Mains frequency', kind: 'number', default: 50, min: 0.1, max: 2000, unit: 'Hz', runtime: true },
      resistanceParam('Winding resistance (each half)', 0.2, 1000),
    ],
    source: { hot: 'S1', ref: 'CT', rank: 2 },
    sim: { kind: 'device', model: 'mains_transformer' },
    visual: { shape: 'mainsxfmr' },
    doc: 'Off-board transformer already plugged into the mains, e.g. 12-0-12. S1 and S2 are opposite in phase about CT. Ground CT for a two-diode full-wave rectifier.',
  }),
  power_transformer: E({
    type: 'power_transformer',
    label: 'Power transformer',
    category: 'power',
    placement: 'offboard',
    pins: ['P1', 'P2', 'S1', 'S2'],
    idPrefix: 'T',
    params: [
      ...transformerParams('Secondary voltage'),
      { key: 'primaryLeakage', label: 'Primary leakage inductance', kind: 'number', default: 0, min: 0, max: 10, unit: 'H' },
      { key: 'secondaryLeakage', label: 'Secondary leakage inductance', kind: 'number', default: 0, min: 0, max: 10, unit: 'H' },
      { key: 'coreResistance', label: 'Core loss resistance, primary side (0 = no loss)', kind: 'number', default: 0, min: 0, max: 1e7, unit: 'Ω' },
    ],
    sim: { kind: 'device', model: 'transformer' },
    visual: { shape: 'mainsxfmr' },
    doc: 'Off-board two-winding transformer for the open-circuit and short-circuit tests. Feed it from an "ac_source". Core loss and magnetising inductance set the no-load current; winding resistance and leakage set the short-circuit voltage.',
  }),
  logic_switches: E({
    type: 'logic_switches',
    label: 'Logic switches',
    category: 'switch',
    placement: 'offboard',
    pins: ['GND', ...Array.from({ length: MAX_LOGIC_SWITCHES }, (_, i) => String(i + 1))],
    idPrefix: 'IN',
    params: [
      { key: 'labels', label: 'Switch names (separated by spaces)', kind: 'text', default: 'A B' },
      { key: 'on', label: 'Switch states (1=high)', kind: 'text', default: '00', runtime: true },
    ],
    sim: { kind: 'device', model: 'logic_switches' },
    visual: { shape: 'logicswitches' },
    doc: `Off-board input panel of a digital trainer: one toggle switch per name in \`labels\` (up to ${MAX_LOGIC_SWITCHES}). Terminal "ID:1" is the first switch, "ID:2" the second; each gives 5 V when its digit in \`on\` is 1, else 0 V. Wire "ID:GND" to the ground rail.`,
  }),
  function_generator: E({
    type: 'function_generator',
    label: 'Function generator',
    category: 'power',
    placement: 'offboard',
    pins: ['out', 'gnd'],
    params: [
      { key: 'waveform', label: 'Waveform', kind: 'select', default: 'square', options: ['sine', 'square', 'triangle'], runtime: true },
      { key: 'frequency', label: 'Frequency', kind: 'number', default: 1, min: 0.01, max: 100000, unit: 'Hz', runtime: true },
      { key: 'amplitude', label: 'Amplitude (peak)', kind: 'number', default: 2.5, min: 0, max: 20, step: 0.1, unit: 'V', runtime: true },
      { key: 'offset', label: 'DC offset', kind: 'number', default: 2.5, min: -10, max: 10, step: 0.1, unit: 'V', runtime: true },
      resistanceParam('Output resistance', 50, 1e4),
    ],
    source: { hot: 'out', ref: 'gnd', rank: 3 },
    sim: { kind: 'device', model: 'function_generator' },
    visual: { shape: 'fungen' },
    doc: 'Off-board signal source: out = offset + amplitude·wave(2π·f·t). Wire "ID:out" and "ID:gnd". Tie gnd to the supply ground rail.',
  }),

  transformer: E({
    type: 'transformer',
    label: 'Transformer',
    category: 'power',
    placement: 'leads',
    pins: ['P1', 'P2', 'S1', 'S2'],
    idPrefix: 'T',
    params: transformerParams('Secondary voltage'),
    sim: { kind: 'device', model: 'transformer' },
    visual: { shape: 'transformer' },
    doc: 'Isolating transformer: primary P1–P2, secondary S1–S2. The ratio is secondary/primary voltage, both RMS. AC only. The secondary floats, so put a ground clip on it.',
  }),
  transformer_ct: E({
    type: 'transformer_ct',
    label: 'Transformer, centre-tapped',
    category: 'power',
    placement: 'leads',
    pins: ['P1', 'P2', 'S1', 'CT', 'S2'],
    idPrefix: 'T',
    params: transformerParams('Each half (CT to end)'),
    sim: { kind: 'device', model: 'transformer' },
    visual: { shape: 'transformer' },
    doc: 'Transformer with a centre-tapped secondary (e.g. 12-0-12). S1 and S2 are opposite in phase about CT; ground CT for a two-diode full-wave rectifier.',
  }),

  // ----------------------------------------------------------- displays
  seven_segment: E({
    type: 'seven_segment',
    label: '7-segment display',
    category: 'display',
    placement: 'dip',
    pins: ['E', 'D', 'COM1', 'C', 'DP', 'B', 'A', 'COM2', 'F', 'G'],
    internalBridges: [['COM1', 'COM2']],
    // explicit rect = the DIP-10 package span (cols at..at+4 × rows e/f); the
    // rendered display body stays inside the pin rows, nothing beyond the pins
    bodyFootprint: { dCols: [0, 4], rows: ['e', 'f'] },
    sim: { kind: 'device', model: 'seven_segment' },
    visual: { shape: 'sevenseg' },
    doc: 'Common-cathode single-digit 7-segment display (DIP-10, straddles the channel; `at` = pin E hole in row f). Segment pins A–G and DP are LED anodes (~2V forward); wire COM1 or COM2 to ground. Use series resistors on segment lines, or a CD4511/CD4026 driver.',
  }),
  buzzer: E({
    type: 'buzzer',
    label: 'Buzzer',
    category: 'display',
    placement: 'leads',
    pins: ['p1', 'p2'],
    params: [resistanceParam('Resistance', 300)],
    sim: { kind: 'device', model: 'buzzer' },
    visual: { shape: 'buzzer' },
    doc: 'Simple buzzer (~300Ω load). Sounds when more than ~1V is applied (p1 positive).',
  }),

  njfet: E({
    type: 'njfet',
    label: 'N-channel JFET (2N5457)',
    category: 'semiconductor',
    placement: 'leads',
    pins: ['drain', 'source', 'gate'],
    idPrefix: 'Q',
    params: [modelParam(['2N5457'])],
    sim: { kind: 'device', model: 'njfet' },
    visual: { shape: 'to92' },
    doc: 'N-channel JFET, pin order drain/source/gate. It conducts IDSS = 3 mA with the gate at the source and pinches off at VGS = −3 V. Keep the gate at or below the source: the gate junction conducts above +0.6 V.',
  }),
  pjfet: E({
    type: 'pjfet',
    label: 'P-channel JFET (2N5460)',
    category: 'semiconductor',
    placement: 'leads',
    pins: ['drain', 'source', 'gate'],
    idPrefix: 'Q',
    params: [modelParam(['2N5460'])],
    sim: { kind: 'device', model: 'pjfet' },
    visual: { shape: 'to92' },
    doc: 'P-channel JFET, pin order drain/source/gate. The drain goes to the negative side. IDSS = 2.5 mA; it pinches off with the gate 3 V ABOVE the source.',
  }),

  // ----------------------------------------------------------------- ICs
  ne555: E({
    type: 'ne555',
    label: 'NE555 timer',
    category: 'ic',
    placement: 'dip',
    pins: ['GND', 'TRIG', 'OUT', 'RESET', 'CTRL', 'THRES', 'DISCH', 'VCC'],
    sim: { kind: 'chip', model: 'ne555' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'Classic 555 timer (DIP-8). Astable blinker: R_A from VCC to DISCH, R_B from DISCH to THRES, C from THRES to GND, tie TRIG to THRES, RESET to VCC. f ≈ 1.44/((R_A+2·R_B)·C). OUT drives loads directly.',
  }),
  lm358: E({
    type: 'lm358',
    label: 'LM358 dual op-amp',
    category: 'ic',
    placement: 'dip',
    pins: ['OUT1', 'IN1-', 'IN1+', 'GND', 'IN2+', 'IN2-', 'OUT2', 'VCC'],
    sim: { kind: 'chip', model: 'lm358' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'Dual single-supply op-amp (DIP-8). Output swings from 0V to about VCC−1.2V. Use as comparator or amplifier.',
  }),
  lm324: E({
    type: 'lm324',
    label: 'LM324 quad op-amp',
    category: 'ic',
    placement: 'dip',
    pins: ['OUT1', 'IN1-', 'IN1+', 'VCC', 'IN2+', 'IN2-', 'OUT2', 'OUT3', 'IN3-', 'IN3+', 'GND', 'IN4+', 'IN4-', 'OUT4'],
    sim: { kind: 'chip', model: 'lm324' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto',
    doc: 'Four LM358-type op-amps (DIP-14). Power is VCC on pin 4 and GND on pin 11; GND may go to a negative rail.',
  }),
  lm741: E({
    type: 'lm741',
    label: 'LM741 op-amp',
    category: 'ic',
    placement: 'dip',
    pins: ['OFF1', 'IN-', 'IN+', 'V-', 'OFF2', 'OUT', 'V+', 'NC'],
    sim: { kind: 'chip', model: 'lm741' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto',
    doc: 'Single op-amp for a dual supply, e.g. V+ at +12V and V- at −12V (DIP-8). The output stops about 1.5V short of either rail. Leave OFF1 and OFF2 open.',
  }),
  lm393: E({
    type: 'lm393',
    label: 'LM393 dual comparator',
    category: 'ic',
    placement: 'dip',
    pins: ['OUT1', 'IN1-', 'IN1+', 'GND', 'IN2+', 'IN2-', 'OUT2', 'VCC'],
    sim: { kind: 'chip', model: 'lm393' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto',
    doc: 'Dual comparator with open-collector outputs (DIP-8): OUT pulls to GND when IN+ is below IN-, and floats otherwise. Needs a pull-up resistor.',
  }),
  ...LOGIC_PARTS,
  sn7400: E({
    type: 'sn7400',
    label: '7400 quad NAND',
    category: 'ic',
    placement: 'dip',
    pins: ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'],
    sim: { kind: 'chip', model: 'sn7400' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'Quad 2-input NAND gates (DIP-14). Gate n: inputs nA,nB → output nY. Power VCC (pin 14) and GND (pin 7) must be wired.',
  }),
  sn7404: E({
    type: 'sn7404',
    label: '7404 hex inverter',
    category: 'ic',
    placement: 'dip',
    pins: ['1A', '1Y', '2A', '2Y', '3A', '3Y', 'GND', '4Y', '4A', '5Y', '5A', '6Y', '6A', 'VCC'],
    sim: { kind: 'chip', model: 'sn7404' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'Six independent inverters (DIP-14). nY = NOT nA.',
  }),
  sn7408: E({
    type: 'sn7408',
    label: '7408 quad AND',
    category: 'ic',
    placement: 'dip',
    pins: ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'],
    sim: { kind: 'chip', model: 'sn7408' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'Quad 2-input AND gates (DIP-14).',
  }),
  sn7432: E({
    type: 'sn7432',
    label: '7432 quad OR',
    category: 'ic',
    placement: 'dip',
    pins: ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'],
    sim: { kind: 'chip', model: 'sn7432' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'Quad 2-input OR gates (DIP-14).',
  }),
  sn7486: E({
    type: 'sn7486',
    label: '7486 quad XOR',
    category: 'ic',
    placement: 'dip',
    pins: ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'],
    sim: { kind: 'chip', model: 'sn7486' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'Quad 2-input XOR gates (DIP-14).',
  }),
  sn7474: E({
    type: 'sn7474',
    label: '7474 dual D flip-flop',
    category: 'ic',
    placement: 'dip',
    pins: ['1CLR', '1D', '1CLK', '1PRE', '1Q', '1QN', 'GND', '2QN', '2Q', '2PRE', '2CLK', '2D', '2CLR', 'VCC'],
    sim: { kind: 'chip', model: 'sn7474' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'Dual D flip-flop with async preset/clear, rising-edge clock (DIP-14). CLR and PRE are active-low — tie them to VCC when unused. Tie QN back to D for a divide-by-2 toggle.',
  }),
  cd4017: E({
    type: 'cd4017',
    label: 'CD4017 decade counter',
    category: 'ic',
    placement: 'dip',
    pins: ['Q5', 'Q1', 'Q0', 'Q2', 'Q6', 'Q7', 'Q3', 'VSS', 'Q8', 'Q4', 'Q9', 'CO', 'INH', 'CLK', 'RST', 'VDD'],
    sim: { kind: 'chip', model: 'cd4017' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'Johnson decade counter (DIP-16): one of Q0–Q9 goes high in sequence on each rising CLK edge. Tie INH and RST to GND for free running. Great for LED chasers.',
  }),
  cd4026: E({
    type: 'cd4026',
    label: 'CD4026 counter + 7-seg driver',
    category: 'ic',
    placement: 'dip',
    pins: ['CLK', 'INH', 'DEI', 'DEO', 'CO', 'F', 'G', 'VSS', 'D', 'A', 'E', 'B', 'C', 'UCS', 'RST', 'VDD'],
    sim: { kind: 'chip', model: 'cd4026' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'Decade counter with direct 7-segment outputs A–G (DIP-16) — drives a common-cathode display through ~330Ω resistors. CO emits one pulse per 10 counts (chain it to the next digit CLK). Tie DEI to VDD, INH and RST to GND.',
  }),
  cd4511: E({
    type: 'cd4511',
    label: 'CD4511 BCD→7-seg latch/decoder',
    category: 'ic',
    placement: 'dip',
    pins: ['B', 'C', 'LT', 'BL', 'LE', 'D', 'A', 'VSS', 'E_SEG', 'D_SEG', 'C_SEG', 'B_SEG', 'A_SEG', 'G_SEG', 'F_SEG', 'VDD'],
    sim: { kind: 'chip', model: 'cd4511' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'BCD-to-7-segment latch/decoder/driver (DIP-16) for common-cathode displays. BCD in on A(lsb) B C D(msb); segment outputs *_SEG drive the display through ~330Ω resistors. Tie LT and BL to VDD, LE to GND for transparent display. To show a fixed digit, tie A–D to VDD/GND in its BCD pattern — ideal for hardwired date displays.',
  }),
  sn74193: E({
    type: 'sn74193',
    label: '74193 4-bit up/down counter',
    category: 'ic',
    placement: 'dip',
    pins: ['B', 'QB', 'QA', 'DOWN', 'UP', 'QC', 'QD', 'GND', 'D', 'C', 'LOAD', 'CO', 'BO', 'CLR', 'A', 'VCC'],
    sim: { kind: 'chip', model: 'sn74193' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: 'Presettable 4-bit binary up/down counter (DIP-16). Rising edge on UP counts up (hold DOWN high), on DOWN counts down (hold UP high). LOAD (active low) presets QA–QD from inputs A–D; CLR high resets to 0.',
  }),
  cd4040: E({
    type: 'cd4040',
    label: 'CD4040 12-bit ripple counter',
    category: 'ic',
    placement: 'dip',
    pins: ['Q12', 'Q6', 'Q5', 'Q7', 'Q4', 'Q3', 'Q2', 'VSS', 'Q1', 'CLK', 'RST', 'Q9', 'Q8', 'Q10', 'Q11', 'VDD'],
    sim: { kind: 'chip', model: 'cd4040' },
    visual: { shape: 'dip' },
    bodyFootprint: 'auto', // plain DIP package: the body covers exactly its pin rect
    doc: '12-stage binary ripple counter (DIP-16), advances on the FALLING edge of CLK. Qn toggles at CLK/2^n — chain after a 555 to divide a fast clock down to ~1Hz. RST high clears.',
  }),

  // ----------------------------------------------------- modules / actuators
  rgb_led: E({
    type: 'rgb_led',
    label: 'RGB LED (common cathode)',
    category: 'semiconductor',
    placement: 'leads',
    pins: ['R', 'G', 'B', 'cathode'],
    sim: { kind: 'device', model: 'rgb_led' },
    visual: { shape: 'rgb' },
    doc: 'Common-cathode RGB LED. Four leads: red, green, blue anodes, then cathode. Each die is a real junction (red ~1.8 V, green ~2.2 V, blue ~3.0 V at 10 mA). Always use a series resistor on each anode.',
  }),
  ntc: E({
    type: 'ntc',
    label: 'NTC thermistor 10k',
    category: 'passive',
    placement: 'leads',
    pins: ['p1', 'p2'],
    params: [
      {
        key: 'temperature',
        label: 'Temperature',
        kind: 'number',
        default: 25,
        min: -40,
        max: 150,
        step: 1,
        unit: '°C',
        runtime: true,
      },
    ],
    sim: { kind: 'device', model: 'ntc' },
    visual: { shape: 'ntc' },
    doc: '10 kΩ NTC thermistor, Beta 3950. Resistance follows R = 10k·exp(3950·(1/T − 1/298.15)). Drag temperature while the sim runs.',
  }),
  relay: E({
    type: 'relay',
    label: 'Relay SPDT (5 V)',
    category: 'switch',
    placement: 'leads',
    pins: ['coilA', 'coilB', 'COM', 'NO', 'NC'],
    params: [
      { key: 'coilResistance', label: 'Coil resistance', kind: 'number', default: 70, min: 1, max: 1e4, unit: 'Ω' },
      { key: 'pullIn', label: 'Pull-in current', kind: 'number', default: 40, min: 0.1, max: 1000, unit: 'mA' },
      { key: 'dropOut', label: 'Drop-out current', kind: 'number', default: 15, min: 0.1, max: 1000, unit: 'mA' },
    ],
    sim: { kind: 'device', model: 'relay' },
    visual: { shape: 'relay' },
    doc: 'Sugar-cube SPDT relay. Coil is 70 Ω between coilA and coilB; it pulls in above 40 mA and drops out below 15 mA. COM connects to NO when energized, otherwise to NC.',
  }),
  dc_motor: E({
    type: 'dc_motor',
    label: 'DC motor',
    category: 'power',
    placement: 'leads',
    pins: ['p1', 'p2'],
    params: [
      resistanceParam('Armature resistance', 5.6, 1000),
      { key: 'ke', label: 'Back-EMF constant', kind: 'number', default: 0.02, min: 0.001, max: 1, unit: 'V·s' },
    ],
    sim: { kind: 'device', model: 'dc_motor' },
    visual: { shape: 'motor' },
    doc: 'Small permanent-magnet DC motor: 5.6 Ω armature, back-EMF, and shaft inertia. Speed builds until back-EMF cancels the applied voltage. Reverse the leads to reverse the shaft.',
  }),
  servo: E({
    type: 'servo',
    label: 'Servo (SG90)',
    category: 'power',
    placement: 'leads',
    pins: ['vcc', 'gnd', 'sig'],
    sim: { kind: 'device', model: 'servo' },
    visual: { shape: 'servo' },
    doc: 'Hobby servo. Power vcc/gnd (needs about 5 V). sig is a high-Z input: a 50 Hz pulse of 0.544 ms, 1.472 ms, 2.4 ms sets the horn to 0°, 90°, 180°, as Servo.write() of the Arduino library does. The Arduino Nano "servo" sketch emits the 90° pulse on D9.',
  }),
  arduino_nano: E({
    type: 'arduino_nano',
    label: 'Arduino Nano',
    category: 'ic',
    placement: 'dip',
    pins: [
      'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'GND', '5V', 'VIN',
      'NC4', 'NC3', 'NC2', 'NC1', 'GND2', 'RST', '3V3', 'A5', 'A4', 'A3', 'A2', 'A1', 'A0', 'D1', 'D0',
    ],
    internalBridges: [['GND', 'GND2']],
    params: [
      { key: 'sketch', label: 'Sketch', kind: 'select', default: 'blink', options: [...SKETCHES] },
    ],
    sim: { kind: 'chip', model: 'arduino_nano' },
    visual: { shape: 'nano' },
    bodyFootprint: { dCols: [0, 14], rows: ['e', 'f'] },
    doc: 'Arduino Nano across the channel (`at` = D2, row f, 15 columns). Wire 5V and GND to the supply; 3V3 is a 3.3 V regulator output. Sketches drive real GPIO: blink/fade toggle D13 (onboard LED), button reads D2 with a pull-up, traffic is D11–D13, chase walks D2–D9, meter PWMs D9 from A0, servo holds 90° with pulses on D9. Outputs are 50 Ω push-pull; PWM is 490 Hz.',
  }),
  arduino_uno: E({
    type: 'arduino_uno',
    label: 'Arduino Uno',
    category: 'ic',
    placement: 'offboard',
    pins: [...UNO_PINS],
    offboard: UNO_SHAPE,
    internalBridges: [['GND', 'GND2'], ['GND', 'GND3'], ['5V', 'IOREF'], ['A4', 'SDA'], ['A5', 'SCL']],
    idPrefix: 'UNO',
    params: [
      { key: 'sketch', label: 'Sketch', kind: 'text', default: BLINK_SKETCH, multiline: true },
      { key: 'usb', label: 'USB cable plugged in', kind: 'boolean', default: true, runtime: true },
    ],
    source: { hot: '5V', ref: 'GND', rank: 1, dc: true },
    sim: { kind: 'chip', model: 'arduino_uno' },
    visual: { shape: 'uno' },
    doc: 'Arduino Uno R3, off-board, running its "sketch" param: real Arduino C++ with setup() and loop(). Wire its headers by name, e.g. {"from":"UNO1:D13","to":"a5"} and "UNO1:GND" to the ground rail; in the sketch pin D13 is just 13. USB powers it, so 5V and 3V3 can feed the circuit; with "usb": false give VIN 7-12 V. Outputs are 5 V behind 25Ω and must stay below 40 mA: always put a resistor in series with an LED. PWM pins: 3, 5, 6, 9, 10, 11. analogRead gives 0-1023 for 0-5 V. Serial.print shows on its Serial Monitor. Libraries: Servo only.',
  }),
  at89s52: E({
    type: 'at89s52',
    label: 'AT89S52 (8051)',
    category: 'ic',
    placement: 'footprint',
    pins: [...AT89S52_PINS],
    footprintOffsets: WIDE_DIP,
    bodyFootprint: { dCols: [0, 19], rows: ['d', 'e', 'f', 'g'] },
    params: [
      { key: 'program', label: 'Program', kind: 'text', default: BLINK_8051, multiline: true },
      { key: 'clock', label: 'Crystal', kind: 'number', default: 11.0592, min: 1, max: 33, unit: 'MHz' },
    ],
    sim: { kind: 'chip', model: 'at89s52' },
    visual: { shape: 'controller' },
    doc: '8051 microcontroller running its "program" param: C as for Keil C51 with main(), P0-P3, sbit X = P1^0; and the names of reg51.h. Pin 1 (P1.0) in row g at `at`, 20 columns; the other row is d. It needs VCC (40) and EA (31) at 5 V, GND (20), and a crystal between XTAL1 and XTAL2 with "clock" set to its MHz. RST HIGH holds it in reset. A LOW pin sinks up to 10 mA; a HIGH pin is only a weak pull-up, so wire LEDs from +5 V through a resistor to the pin. Port 0 has no pull-ups. Timers, the serial port and interrupts are not modelled.',
  }),
  pic18f4550: E({
    type: 'pic18f4550',
    label: 'PIC18F4550',
    category: 'ic',
    placement: 'footprint',
    pins: [...PIC18F4550_PINS],
    footprintOffsets: WIDE_DIP,
    bodyFootprint: { dCols: [0, 19], rows: ['d', 'e', 'f', 'g'] },
    internalBridges: [['VDD', 'VDD2'], ['VSS', 'VSS2']],
    params: [{ key: 'program', label: 'Program', kind: 'text', default: BLINK_PIC, multiline: true }],
    sim: { kind: 'chip', model: 'pic18f4550' },
    visual: { shape: 'controller' },
    doc: 'PIC18F4550 microcontroller running its "program" param: C as for MPLAB XC8 with main(), PORTx/LATx/TRISx and their bits, OSCCON (internal oscillator), __delay_ms with _XTAL_FREQ, Timer0 with its interrupt, the ADC and CCP1 in PWM mode on RC2. Pin 1 (MCLR) in row g at `at`, 20 columns; the other row is d. It needs VDD at 5 V, VSS, and MCLR pulled up to 5 V through 10 kΩ. Outputs are 5 V behind 70 Ω and must stay below 25 mA. Pins are inputs until TRISx clears their bit, and analog until ADCON1 = 0x0F.',
  }),
  adc0804: E({
    type: 'adc0804',
    label: 'ADC0804',
    category: 'ic',
    placement: 'dip',
    pins: [...ADC0804_PINS],
    bodyFootprint: 'auto',
    sim: { kind: 'chip', model: 'adc0804' },
    visual: { shape: 'dip' },
    doc: '8-bit A/D converter. With CS low, a pulse on WR (low, then high) starts a conversion; INTR goes low 0.12 ms later; while RD is low, DB0-DB7 give (VIN+ − VIN−) / 5 V × 256. It needs VCC, AGND, DGND, and its clock: 10 kΩ from CLKR to CLKIN and 150 pF from CLKIN to ground.',
  }),
  crystal: E({
    type: 'crystal',
    label: 'Quartz crystal',
    category: 'passive',
    placement: 'leads',
    pins: ['1', '2'],
    params: [{ key: 'frequency', label: 'Frequency', kind: 'number', default: 11.0592, min: 0.03, max: 50, unit: 'MHz' }],
    sim: { kind: 'device', model: 'crystal' },
    visual: { shape: 'crystal' },
    idPrefix: 'X',
    doc: 'Quartz crystal for a microcontroller, on two neighbouring columns. Its oscillation is not drawn: a controller with a crystal between its clock pins runs, at the speed given by its own "clock" param.',
  }),
  esp32_devkitc: E({
    type: 'esp32_devkitc',
    label: 'ESP32-DevKitC',
    category: 'ic',
    placement: 'offboard',
    pins: [...ESP32_BOARD_PINS],
    offboard: ESP32_SHAPE,
    internalBridges: [['GND', 'GND2'], ['GND', 'GND3'], ['GND', 'GND4']],
    idPrefix: 'ESP',
    params: [
      { key: 'sketch', label: 'Sketch', kind: 'text', default: BLINK_ESP32, multiline: true },
      { key: 'usb', label: 'USB cable plugged in', kind: 'boolean', default: true, runtime: true },
    ],
    source: { hot: '3V3', ref: 'GND', rank: 1, dc: true },
    sim: { kind: 'chip', model: 'esp32_devkitc' },
    visual: { shape: 'esp32devkitc' },
    doc: 'ESP32-DevKitC with 38 pins, off-board, running its "sketch" param: Arduino C++ with setup() and loop(). Wire its pins by name, e.g. "ESP1:GPIO2" and "ESP1:GND". USB powers it. Outputs are 3.3 V behind 25 Ω and must stay below 40 mA; inputs take 3.3 V at most. GPIO34, 35, 36 and 39 are inputs only; GPIO6-11 belong to the flash chip. PWM on any output: ledcAttach(pin, hz, bits) and ledcWrite(pin, duty). analogRead gives 0-4095 for 0-3.3 V. No radio.',
  }),
  esp32: E({
    type: 'esp32',
    label: 'ESP32 devkit',
    category: 'ic',
    placement: 'footprint',
    pins: [...ESP_A, ...ESP_J],
    footprintOffsets: [
      ...ESP_A.map((_name, i) => ({ dCol: i, row: 'a' as const })),
      ...ESP_J.map((_name, i) => ({ dCol: i, row: 'j' as const })),
    ],
    internalBridges: [['GND', 'GND2']],
    params: [
      {
        key: 'sketch',
        label: 'Sketch',
        kind: 'select',
        default: 'blink',
        options: [...SKETCHES],
      },
    ],
    sim: { kind: 'chip', model: 'esp32' },
    visual: { shape: 'esp32' },
    bodyFootprint: { dCols: [0, 14], rows: ['c', 'd', 'e', 'f', 'g', 'h'] },
    doc: 'ESP32 devkit. `at` is the 3V3 pin in row a; the other header is row j, 15 columns. Power the 3V3 pin (not 5V) and GND. Tap row-a pins from row b and row-j pins from row i — the PCB covers the middle rows. GPIO is 3.3 V push-pull. GPIO34 and GPIO35 are input-only. Onboard LED is GPIO2. Same sketches as the Nano (button = GPIO4, traffic = GPIO25–27, chase = GPIO12–19, meter reads GPIO34 and PWMs GPIO18). No radio — Wi-Fi is not modeled.',
  }),

  // -------------------------------------------------------- instruments
  voltmeter: E({
    type: 'voltmeter',
    label: 'Voltmeter',
    category: 'instrument',
    placement: 'offboard',
    pins: ['+', 'COM'],
    idPrefix: 'VM',
    params: [meterMode(['DC V', 'AC V'])],
    sim: { kind: 'device', model: 'meter' },
    visual: { shape: 'meter' },
    doc: 'Off-board voltmeter (10MΩ). Connect across the part to measure, "ID:+" to the higher side. DC V shows the average, AC V the RMS of the AC part.',
  }),
  ammeter: E({
    type: 'ammeter',
    label: 'Ammeter',
    category: 'instrument',
    placement: 'offboard',
    pins: ['+', 'COM'],
    idPrefix: 'AM',
    params: [meterMode(['DC A', 'AC A'])],
    sim: { kind: 'device', model: 'meter' },
    visual: { shape: 'meter' },
    doc: 'Off-board ammeter (0.01Ω). Break the circuit and connect in SERIES; current into "ID:+" reads positive. Across a supply it is a short circuit.',
  }),
  multimeter: E({
    type: 'multimeter',
    label: 'Digital multimeter',
    category: 'instrument',
    placement: 'offboard',
    pins: ['+', 'COM'],
    idPrefix: 'DMM',
    params: [meterMode(['DC V', 'AC V', 'DC A', 'AC A', 'Ohm'])],
    sim: { kind: 'device', model: 'meter' },
    visual: { shape: 'meter' },
    doc: 'Off-board DMM with a mode knob: volts across a part, amps in series, or ohms on an unpowered part. Changing mode does not move the leads.',
  }),
  wattmeter: E({
    type: 'wattmeter',
    label: 'Wattmeter',
    category: 'instrument',
    placement: 'offboard',
    pins: ['M', 'L', 'C', 'V'],
    idPrefix: 'W',
    sim: { kind: 'device', model: 'wattmeter' },
    visual: { shape: 'wattmeter' },
    doc: 'Off-board wattmeter, reading the average of v·i. The current coil M–L (0.01Ω) goes in series with the line, M on the supply side; the pressure coil goes from C (joined to M or L) to V on the other line. Swap M and L when it reads negative.',
  }),
  oscilloscope: E({
    type: 'oscilloscope',
    label: 'Oscilloscope',
    category: 'instrument',
    placement: 'offboard',
    pins: ['CH1', 'GND'],
    idPrefix: 'CRO',
    params: [
      { key: 'timePerDiv', label: 'Time per division', kind: 'number', default: 0.001, min: 1e-6, max: 1, unit: 's', runtime: true },
      { key: 'coupling', label: 'Coupling', kind: 'select', default: 'DC', options: ['DC', 'AC'], runtime: true },
    ],
    sim: { kind: 'device', model: 'oscilloscope' },
    visual: { shape: 'scope' },
    doc: 'Off-board oscilloscope with its own screen (10MΩ probe). Wire "ID:CH1" to the signal and "ID:GND" to its reference. It triggers on the rising edge, scales the volts itself, and prints peak-to-peak and frequency.',
  }),
  ground_clip: E({
    type: 'ground_clip',
    label: 'Ground clip (0 V)',
    category: 'instrument',
    placement: 'probe',
    pins: ['gnd'],
    idPrefix: 'GND',
    reference: true,
    sim: { kind: 'probe' },
    visual: { shape: 'probe', color: 'black' },
    doc: 'Makes the net it touches 0V, the point all voltages are measured from. Needed on the secondary side of a transformer. All ground clips are connected together.',
  }),
  scope_probe: E({
    type: 'scope_probe',
    label: 'Oscilloscope probe',
    category: 'instrument',
    placement: 'probe',
    pins: ['tip'],
    params: [
      { key: 'channel', label: 'Channel', kind: 'number', default: 1, min: 1, max: 4, step: 1 },
    ],
    sim: { kind: 'probe' },
    visual: { shape: 'probe' },
    doc: 'Oscilloscope probe: place its single hole on any net to plot that voltage on the scope panel (channels 1–4).',
  }),
}

export function getEntry(type: string): CatalogEntry | undefined {
  return CATALOG[type]
}

export function paramDefault(entry: CatalogEntry, key: string): number | string | boolean | undefined {
  return entry.params?.find((p) => p.key === key)?.default
}

/** Effective param value with catalog default fallback. */
export function paramOf(
  params: Record<string, number | string | boolean> | undefined,
  entry: CatalogEntry,
  key: string,
): number | string | boolean | undefined {
  return params?.[key] ?? paramDefault(entry, key)
}
