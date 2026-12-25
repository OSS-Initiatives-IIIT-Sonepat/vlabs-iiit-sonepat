/**
 * Arduino Uno R3, from the real board's dimensions: positions are in mil from
 * the front left corner (USB on the left, digital header along the back) and
 * one plan unit is 0.1 inch. The header sockets are UNO_SHAPE's terminals, so
 * every wire lands in the socket it names.
 */

import * as THREE from 'three'
import type { ComponentInstance } from '../../model/types'
import { paramOf, type CatalogEntry } from '../../model/catalog'
import {
  UNO_BASE_Y,
  UNO_HEADER_H,
  UNO_OVERHANG,
  UNO_PCB_H,
  UNO_PINS,
  UNO_SHAPE,
  UNO_SIZE,
} from '../../model/arduino-uno'
import { mergeStatic, metal, plastic, type BuildResult } from './shared'

const { w, d } = UNO_SIZE
/** units per mil and per millimetre */
const UNO_MIL = 0.01
const MM = UNO_MIL * 39.37
const PITCH = 1
/** top of the PCB; the model stands on y = 0 */
const TOP = UNO_PCB_H
/** the artwork below was drawn for a smaller scene */
const SCALE = 27 / 5.94

const pins = [
  ...UNO_PINS.map((name, i) => ({
    name,
    x: UNO_SHAPE.terminals[i].x - UNO_OVERHANG - w / 2,
    z: UNO_SHAPE.terminals[i].z - d / 2,
  })),
  { name: 'NC', ...unoAt(1260, 100) },
]

/** Mil on the top view → centred plan position. */
function unoAt(mx: number, my: number): { x: number; z: number } {
  return { x: mx * UNO_MIL - w / 2, z: d / 2 - my * UNO_MIL }
}

const SHINY = new Set([0xd2d6db, 0xd8dce1, 0xe2e5e9, 0xc7ccd2, 0xcfd4da])
const mat = (color: number): THREE.Material => (SHINY.has(color) ? metal(color, 0.35) : plastic(color, 0.55))

function add(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, material)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
/** Box resting on `base`. */
function block(
  parent: THREE.Object3D,
  x: number,
  z: number,
  base: number,
  sx: number,
  sy: number,
  sz: number,
  color: number,
): THREE.Mesh {
  return add(parent, new THREE.BoxGeometry(sx, sy, sz), mat(color), x, base + sy / 2, z)
}
/** Upright cylinder resting on `base`. */
function post(
  parent: THREE.Object3D,
  x: number,
  z: number,
  base: number,
  r: number,
  h: number,
  color: number,
  seg = 24,
): THREE.Mesh {
  return add(parent, new THREE.CylinderGeometry(r, r, h, seg), mat(color), x, base + h / 2, z)
}

/** Flat artwork drawn on a canvas, laid on a horizontal surface. */
function decal(
  draw: (ctx: CanvasRenderingContext2D, W: number, H: number) => void,
  worldW: number,
  worldH: number,
  pxPerUnit = 420 / SCALE,
): THREE.Mesh | null {
  if (typeof document === 'undefined') return null
  const cvs = document.createElement('canvas')
  cvs.width = Math.max(16, Math.round(worldW * pxPerUnit))
  cvs.height = Math.max(16, Math.round(worldH * pxPerUnit))
  const ctx = cvs.getContext('2d')
  if (!ctx) return null
  draw(ctx, cvs.width, cvs.height)
  const tex = new THREE.CanvasTexture(cvs)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(worldW, worldH),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    }),
  )
  mesh.rotation.x = -Math.PI / 2
  return mesh
}

/** Where each part sits. */
const UNO_PARTS = {
  usb: unoAt(89, 1550),
  powerJack: unoAt(200, 297),
  regulator: unoAt(700, 250),
  chip: unoAt(1950, 750),
  crystal: unoAt(1000, 1000),
  resetButton: unoAt(430, 1960),
  powerLed: unoAt(2380, 1480),
  pinLed: unoAt(850, 1640),
  icsp: unoAt(2550, 1050),
  capA: unoAt(760, 470),
  capB: unoAt(1020, 470),
  digitalHeader: unoAt(1720, 2000),
  powerHeader: unoAt(1610, 100),
  analogHeader: unoAt(2410, 100),
} as const

// Colours sampled from a CAD render of the board.
const C = {
  pcb: 0x2f74c6,
  header: 0x1b1b1e,
  cavity: 0x08080a,
  socket: 0x222226,
  chip: 0x202024,
  leg: 0xd2d6db,
  shell: 0xd8dce1,
  shellDark: 0x3a3c40,
  tongue: 0xc9b48e,
  jack: 0x1c1c1f,
  can: 0xe2e5e9,
  canMark: 0x2d2f33,
  base: 0x141416,
  smdBody: 0x1e1e20,
  smdEnd: 0xc7ccd2,
  ledBody: 0xf2f2ec,
}

// ── The PCB ───────────────────────────────────────────────────────────────

function pcb(root: THREE.Group) {
  // R3 outline with the chamfered back-right corner.
  const outlineMil: [number, number][] = [
    [0, 0],
    [2700, 0],
    [2700, 2000],
    [2600, 2100],
    [0, 2100],
  ]
  const shape = new THREE.Shape()
  outlineMil.forEach(([mx, my], i) => {
    // Shape (x, y) becomes world (x, -y) after the rotation below.
    const x = mx * UNO_MIL - w / 2
    const y = my * UNO_MIL - d / 2
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  })
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: UNO_PCB_H,
    bevelEnabled: false,
  })
  geo.rotateX(-Math.PI / 2)
  add(root, geo, mat(C.pcb), 0, 0, 0)
}

// ── Silkscreen: one decal over the whole board, drawn in mil ───────────────

const DIGITAL_LABEL: Record<string, string> = {
  D0: 'RX←0',
  D1: 'TX→1',
  D2: '2',
  D3: '~3',
  D4: '4',
  D5: '~5',
  D6: '~6',
  D7: '7',
  D8: '8',
  D9: '~9',
  D10: '~10',
  D11: '~11',
  D12: '12',
  D13: '13',
  GND3: 'GND',
  AREF: 'AREF',
}
const POWER_LABEL: Record<string, string> = {
  IOREF: 'IOREF',
  RESET: 'RESET',
  '3V3': '3.3V',
  '5V': '5V',
  GND: 'GND',
  GND2: 'GND',
  VIN: 'Vin',
}

// Areas kept free of vias: parts and headers, in mil [x0, y0, x1, y1].
const KEEP_OUT: [number, number, number, number][] = [
  [-300, 1280, 470, 1820], // USB
  [-100, 90, 520, 500], // barrel jack
  [1200, 520, 2700, 980], // chip and socket
  [760, 1880, 2700, 2100], // digital headers
  [1180, 0, 2700, 220], // power and analog headers
  [600, 300, 1180, 620], // capacitors
  [760, 880, 1240, 1120], // crystal
  [1020, 1300, 1900, 1560], // logo and UNO
  [520, 1600, 780, 1920], // ICSP2
  [2420, 900, 2700, 1200], // ICSP1
]

function silkscreen(root: THREE.Group) {
  const k = 0.75 // px per mil
  const sheet = decal(
    (ctx, W, H) => {
      const X = (mx: number) => mx * k
      const Y = (my: number) => H - my * k
      ctx.clearRect(0, 0, W, H)
      const white = '#f4f7fb'

      // Gold vias, scattered with a fixed seed so the board looks the same
      // every time, and kept clear of parts.
      let seed = 7
      const rand = () => {
        seed = (seed * 16807) % 2147483647
        return seed / 2147483647
      }
      let placed = 0
      for (let tries = 0; tries < 900 && placed < 95; tries++) {
        const mx = 80 + rand() * 2540
        const my = 80 + rand() * 1940
        if (KEEP_OUT.some(([a, b, c, e]) => mx > a && mx < c && my > b && my < e)) continue
        placed++
        ctx.fillStyle = '#d9ac44'
        ctx.beginPath()
        ctx.arc(X(mx), Y(my), 17 * k, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#6d5420'
        ctx.beginPath()
        ctx.arc(X(mx), Y(my), 6 * k, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.strokeStyle = white
      ctx.fillStyle = white
      ctx.lineCap = 'round'
      ctx.textBaseline = 'middle'

      // Arduino logo: the infinity loop with minus and plus, and the name.
      ctx.lineWidth = 34 * k
      for (const cx of [1150, 1350]) {
        ctx.beginPath()
        ctx.arc(X(cx), Y(1440), 92 * k, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.lineWidth = 24 * k
      ctx.beginPath()
      ctx.moveTo(X(1105), Y(1440))
      ctx.lineTo(X(1195), Y(1440))
      ctx.moveTo(X(1305), Y(1440))
      ctx.lineTo(X(1395), Y(1440))
      ctx.moveTo(X(1350), Y(1395))
      ctx.lineTo(X(1350), Y(1485))
      ctx.stroke()
      ctx.textAlign = 'center'
      ctx.font = `800 ${92 * k}px Helvetica, Arial, sans-serif`
      ctx.fillText('ARDUINO', X(1250), Y(1255))

      // "UNO" in outlined letters inside a rounded frame.
      ctx.lineWidth = 14 * k
      const ux = X(1700)
      const uy = Y(1445)
      const uw = 380 * k
      const uh = 180 * k
      ctx.beginPath()
      ctx.roundRect(ux - uw / 2, uy - uh / 2, uw, uh, uh / 2)
      ctx.stroke()
      ctx.lineWidth = 9 * k
      ctx.font = `700 ${132 * k}px Helvetica, Arial, sans-serif`
      ctx.strokeText('UNO', ux, uy + 6 * k)

      // Header captions and pin numbers. Pin numbers read from the board
      // edge inward, rotated like the real silkscreen.
      ctx.font = `700 ${72 * k}px Helvetica, Arial, sans-serif`
      ctx.fillText('DIGITAL (PWM~)', X(2160), Y(1690))
      ctx.fillText('POWER', X(1610), Y(470))
      ctx.fillText('ANALOG IN', X(2410), Y(470))
      ctx.font = `700 ${64 * k}px Helvetica, Arial, sans-serif`
      for (const p of pins) {
        const mx = (p.x + w / 2) / UNO_MIL
        const my = (d / 2 - p.z) / UNO_MIL
        const digital = DIGITAL_LABEL[p.name]
        const power = POWER_LABEL[p.name]
        const analog = /^A\d$/.test(p.name) ? p.name : undefined
        const text = digital ?? power ?? analog
        if (!text) continue
        ctx.save()
        if (digital) {
          ctx.translate(X(mx), Y(my - 125))
          ctx.rotate(-Math.PI / 2)
          ctx.textAlign = 'right'
        } else {
          ctx.translate(X(mx), Y(my + 125))
          ctx.rotate(-Math.PI / 2)
          ctx.textAlign = 'left'
        }
        ctx.fillText(text, 0, 0)
        ctx.restore()
      }

      // Small part markings.
      ctx.textAlign = 'left'
      ctx.font = `700 ${56 * k}px Helvetica, Arial, sans-serif`
      ctx.fillText('ON', X(2450), Y(1480))
      ctx.fillText('L', X(930), Y(1640))
      ctx.fillText('TX', X(930), Y(1540))
      ctx.fillText('RX', X(930), Y(1450))
      ctx.font = `700 ${44 * k}px Helvetica, Arial, sans-serif`
      ctx.fillText('ICSP', X(2420), Y(1250))
      ctx.fillText('RESET', X(300), Y(1880))

      // Silkscreen frames around the crystal and the regulator.
      ctx.lineWidth = 8 * k
      ctx.strokeRect(X(760), Y(1120), 480 * k, 240 * k)
      ctx.strokeRect(X(555), Y(345), 290 * k, 180 * k)
    },
    w,
    d,
    k / UNO_MIL,
  )
  if (sheet) {
    sheet.position.set(0, TOP + 0.014, 0)
    root.add(sheet)
  }
}

// ── Headers ───────────────────────────────────────────────────────────────

/** Female header: black housing with a square funnel cavity at every pin. */
function femaleHeader(root: THREE.Group, names: string[]) {
  const ps = names.map((n) => {
    const p = pins.find((q) => q.name === n)
    if (!p) throw new Error(`Uno pin ${n} missing`)
    return p
  })
  const x0 = Math.min(...ps.map((p) => p.x))
  const x1 = Math.max(...ps.map((p) => p.x))
  const len = x1 - x0 + PITCH
  const z = ps[0].z
  const depth = 2.5 * MM
  block(root, (x0 + x1) / 2, z, TOP, len, UNO_HEADER_H, depth, C.header)
  const top = TOP + UNO_HEADER_H
  for (const p of ps) {
    // Funnel: a dark square opening with a darker pin hole in its centre.
    add(root, new THREE.BoxGeometry(PITCH * 0.66, 0.02, PITCH * 0.66), mat(C.cavity), p.x, top + 0.01, z)
    add(root, new THREE.BoxGeometry(PITCH * 0.3, 0.02, PITCH * 0.3), mat(0x000000), p.x, top + 0.02, z)
  }
}

/** Male 2 x 3 header (ICSP): black base and six tall square pins. */
function icspHeader(root: THREE.Group, cxMil: number, cyMil: number) {
  const c = unoAt(cxMil, cyMil)
  block(root, c.x, c.z, TOP, PITCH * 2, 2.5 * MM, PITCH * 3, C.header)
  const pinH = 8.5 * MM
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 3; j++) {
      const px = c.x + (i - 0.5) * PITCH
      const pz = c.z + (j - 1) * PITCH
      block(root, px, pz, TOP, 0.64 * MM, pinH, 0.64 * MM, C.leg)
    }
  }
}

// ── Connectors ────────────────────────────────────────────────────────────

/** USB-B receptacle: a hollow silver shell with a tongue inside. */
function usbB(root: THREE.Group) {
  const L = 16.5 * MM // along x, the shell overhangs the left edge
  const Wd = 12.0 * MM // along z
  const H = 10.9 * MM
  const c = UNO_PARTS.usb
  const front = c.x - L / 2

  // Front profile (in the z-y plane) with the USB-B opening cut through it.
  const outer = new THREE.Shape()
  outer.moveTo(-Wd / 2, 0)
  outer.lineTo(Wd / 2, 0)
  outer.lineTo(Wd / 2, H)
  outer.lineTo(-Wd / 2, H)
  outer.closePath()
  const ow = 8.45 * MM
  const oh = 7.78 * MM
  const cut = 1.0 * MM
  const y0 = (H - oh) / 2
  const hole = new THREE.Path()
  hole.moveTo(-ow / 2, y0)
  hole.lineTo(ow / 2, y0)
  hole.lineTo(ow / 2, y0 + oh - cut)
  hole.lineTo(ow / 2 - cut, y0 + oh)
  hole.lineTo(-ow / 2 + cut, y0 + oh)
  hole.lineTo(-ow / 2, y0 + oh - cut)
  hole.closePath()
  outer.holes.push(hole)
  const shellGeo = new THREE.ExtrudeGeometry(outer, {
    depth: L,
    bevelEnabled: false,
  })
  // Shape x is z, shape y is height, extrusion runs along +x from the front.
  shellGeo.rotateY(Math.PI / 2)
  add(root, shellGeo, mat(C.shell), front, TOP, c.z)

  // Back wall of the cavity and the plastic tongue with two contacts.
  const cavityDepth = 9 * MM
  block(root, front + cavityDepth, c.z, TOP + y0, 0.2 * MM, oh, ow, C.shellDark)
  const tongueL = 7.5 * MM
  const tongueW = 5.2 * MM
  const tongueH = 3.6 * MM
  const tongueBase = TOP + y0 + oh - tongueH - 0.9 * MM
  block(root, front + cavityDepth - tongueL / 2, c.z, tongueBase, tongueL, tongueH, tongueW, C.tongue)
  for (const s of [-1, 1]) {
    block(
      root,
      front + cavityDepth - tongueL / 2 - 0.5 * MM,
      c.z + s * 1.25 * MM,
      tongueBase + tongueH,
      tongueL * 0.7,
      0.15 * MM,
      0.8 * MM,
      C.leg,
    )
  }
  // Rear chamfer: the sloped strip along the back of the shell's top.
  const chamfer = block(
    root,
    c.x + L / 2 - 1.2 * MM,
    c.z,
    TOP + H - 2.4 * MM,
    2.6 * MM,
    0.2 * MM,
    Wd,
    C.shell,
  )
  chamfer.rotation.z = Math.PI / 4
}

/** DC barrel jack: black body, round opening and centre pin. */
function barrelJack(root: THREE.Group) {
  const c = UNO_PARTS.powerJack
  const L = 14.2 * MM
  const Wd = 9.0 * MM
  const H = 11.0 * MM
  const front = c.x - L / 2
  const frontL = 3.6 * MM

  // Front collar with the plug opening cut through it.
  const prof = new THREE.Shape()
  prof.moveTo(-Wd / 2, 0)
  prof.lineTo(Wd / 2, 0)
  prof.lineTo(Wd / 2, H)
  prof.lineTo(-Wd / 2, H)
  prof.closePath()
  const r = 3.2 * MM
  const cy = 6.3 * MM
  const hole = new THREE.Path()
  hole.absarc(0, cy, r, 0, Math.PI * 2, false)
  prof.holes.push(hole)
  const collar = new THREE.ExtrudeGeometry(prof, {
    depth: frontL,
    bevelEnabled: false,
    curveSegments: 24,
  })
  collar.rotateY(Math.PI / 2)
  add(root, collar, mat(C.jack), front, TOP, c.z)
  // Rear body, slightly narrower and lower.
  block(root, front + frontL + (L - frontL) / 2, c.z, TOP, L - frontL, H * 0.9, Wd * 0.94, C.jack)
  // Inside the opening: a dark back and the silver centre pin.
  const back = add(
    root,
    new THREE.CylinderGeometry(r, r, 0.2 * MM, 24),
    mat(0x050506),
    front + frontL,
    TOP + cy,
    c.z,
  )
  back.rotation.z = Math.PI / 2
  const pin = add(
    root,
    new THREE.CylinderGeometry(1.0 * MM, 1.0 * MM, frontL * 0.9, 16),
    mat(C.leg),
    front + frontL * 0.55,
    TOP + cy,
    c.z,
  )
  pin.rotation.z = Math.PI / 2
  // Metal mounting tab on the side.
  block(root, front + 2 * MM, c.z + Wd / 2 + 0.3 * MM, TOP, 2.5 * MM, 3.5 * MM, 0.4 * MM, C.leg)
}

// ── ICs and passives ──────────────────────────────────────────────────────

/** ATmega328P in a DIP-28 socket, with its legs and markings. */
function atmega(root: THREE.Group) {
  const c = UNO_PARTS.chip
  const len = 1450 * UNO_MIL
  const sockH = 3.0 * MM
  block(root, c.x, c.z, TOP, len + 0.27, sockH, 400 * UNO_MIL, C.socket)
  // Socket contact holes along both rows.
  for (let i = 0; i < 14; i++) {
    const px = c.x - 650 * UNO_MIL + i * 100 * UNO_MIL
    for (const s of [-1, 1]) {
      add(
        root,
        new THREE.BoxGeometry(0.27, 0.014, 0.27),
        mat(C.cavity),
        px,
        TOP + sockH + 0.01,
        c.z + s * 150 * UNO_MIL,
      )
    }
  }
  // Chip body, lifted on its legs above the socket.
  const bodyLen = 1400 * UNO_MIL
  const bodyW = 290 * UNO_MIL
  const bodyH = 3.4 * MM
  const bodyBase = TOP + sockH + 0.6 * MM
  block(root, c.x, c.z, bodyBase, bodyLen, bodyH, bodyW, C.chip)
  // Legs: out of the body side, then down into the socket.
  for (let i = 0; i < 14; i++) {
    const px = c.x - 650 * UNO_MIL + i * 100 * UNO_MIL
    for (const s of [-1, 1]) {
      const zEdge = c.z + s * (bodyW / 2)
      block(root, px, zEdge + s * 0.11, bodyBase + bodyH * 0.35, 0.23, 0.14, 0.23, C.leg)
      block(
        root,
        px,
        c.z + s * 150 * UNO_MIL,
        TOP + sockH,
        0.23,
        bodyBase + bodyH * 0.38 - (TOP + sockH),
        0.11,
        C.leg,
      )
    }
  }
  // Pin-1 notch and the printed part number.
  const top = bodyBase + bodyH
  const notch = add(
    root,
    new THREE.CircleGeometry(0.32, 20, -Math.PI / 2, Math.PI),
    mat(0x0c0c0e),
    c.x - bodyLen / 2,
    top + 0.01,
    c.z,
  )
  notch.rotation.x = -Math.PI / 2
  const mark = decal(
    (ctx, W, H) => {
      ctx.fillStyle = '#c9cdd3'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `600 ${H * 0.34}px Helvetica, Arial, sans-serif`
      ctx.fillText('ATMEGA328P-PU', W * 0.42, H * 0.36)
      ctx.font = `600 ${H * 0.26}px Helvetica, Arial, sans-serif`
      ctx.fillText('1121', W * 0.42, H * 0.72)
      ctx.fillStyle = '#c79a3a'
      ctx.fillRect(W * 0.74, H * 0.28, W * 0.12, H * 0.42)
    },
    bodyLen * 0.8,
    bodyW * 0.8,
  )
  if (mark) {
    mark.position.set(c.x, top + 0.014, c.z)
    root.add(mark)
  }
}

/** HC-49/S crystal: a silver stadium-shaped can with its marking. */
function crystal(root: THREE.Group) {
  const c = UNO_PARTS.crystal
  const L = 11.0 * MM
  const Wd = 4.65 * MM
  const H = 3.5 * MM
  const s = new THREE.Shape()
  const r = Wd / 2
  s.moveTo(-L / 2 + r, -r)
  s.lineTo(L / 2 - r, -r)
  s.absarc(L / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false)
  s.lineTo(-L / 2 + r, r)
  s.absarc(-L / 2 + r, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false)
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: H,
    bevelEnabled: true,
    bevelSize: 0.25 * MM,
    bevelThickness: 0.25 * MM,
    bevelSegments: 2,
    curveSegments: 20,
  })
  geo.rotateX(-Math.PI / 2)
  add(root, geo, mat(C.can), c.x, TOP + 0.25 * MM, c.z)
  const mark = decal(
    (ctx, W, Hc) => {
      ctx.fillStyle = '#3a3d42'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `700 ${Hc * 0.5}px Helvetica, Arial, sans-serif`
      ctx.fillText('SPK16.000G', W / 2, Hc / 2)
    },
    L * 0.78,
    Wd * 0.6,
  )
  if (mark) {
    mark.position.set(c.x, TOP + H + 0.5 * MM + 0.014, c.z)
    root.add(mark)
  }
}

/** SMD electrolytic capacitor: black base, silver can, marked top. */
function electrolytic(root: THREE.Group, at: { x: number; z: number }) {
  const r = 3.15 * MM
  const h = 7.7 * MM
  block(root, at.x, at.z, TOP, 6.6 * MM, 1.0 * MM, 6.6 * MM, C.base)
  post(root, at.x, at.z, TOP + 1.0 * MM, r, h - 1.0 * MM, C.can, 32)
  const sector = add(
    root,
    new THREE.CircleGeometry(r * 0.98, 24, Math.PI * 0.6, Math.PI * 0.8),
    mat(C.canMark),
    at.x,
    TOP + h + 0.01,
    at.z,
  )
  sector.rotation.x = -Math.PI / 2
}

/** Tiny two-terminal SMD part (resistor or capacitor). */
function smd(root: THREE.Group, mx: number, my: number, along: 'x' | 'z', body: number) {
  const c = unoAt(mx, my)
  const L = 1.6 * MM
  const W = 0.8 * MM
  const H = 0.5 * MM
  const alongX = along === 'x'
  block(root, c.x, c.z, TOP, alongX ? L * 0.6 : W, H, alongX ? W : L * 0.6, body)
  for (const s of [-1, 1]) {
    const ex = alongX ? c.x + s * L * 0.4 : c.x
    const ez = alongX ? c.z : c.z + s * L * 0.4
    block(root, ex, ez, TOP, alongX ? L * 0.2 : W, H, alongX ? W : L * 0.2, C.smdEnd)
  }
}

// ── Build ─────────────────────────────────────────────────────────────────

/** The status LEDs: mil position and lens colour. */
const LEDS = [
  { key: 'on', at: [2380, 1480], lens: 0x2fd05a },
  { key: 'l', at: [850, 1640], lens: 0xffa726 },
  { key: 'tx', at: [850, 1540], lens: 0xffa726 },
  { key: 'rx', at: [850, 1450], lens: 0xffa726 },
] as const

/** USB plug and its cable, leaving to the left and down behind the table. */
function usbCable(): THREE.Group {
  const cable = new THREE.Group()
  const { x, z } = UNO_PARTS.usb
  const front = x - (16.5 * MM) / 2
  const y = TOP + 5.45 * MM
  const parts = new THREE.Group()
  block(parts, front + 1, z, y - 1.5, 4, 3, 3.2, C.shell)
  block(parts, front - 3, z, y - 2, 5, 4, 4.1, 0x2b2d31)
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(front - 5.4, y, z),
    new THREE.Vector3(front - 8, y - 0.2, z),
    new THREE.Vector3(front - 10.5, 0.75, z - 1),
    new THREE.Vector3(front - 13, 0.75, z - 5),
    new THREE.Vector3(front - 13.5, 0.75, z - 11),
  ])
  add(parts, new THREE.TubeGeometry(path, 28, 0.72, 10), mat(0x2b2d31), 0, 0, 0)
  for (const m of mergeStatic([parts])) cable.add(m)
  return cable
}

export function buildUno(
  comp: ComponentInstance,
  entry: CatalogEntry,
  pinWorld: THREE.Vector3[],
): BuildResult {
  const root = new THREE.Group()
  pcb(root)

  // Headers along the back and front edges, in R3 order.
  femaleHeader(root, ['SCL', 'SDA', 'AREF', 'GND3', 'D13', 'D12', 'D11', 'D10', 'D9', 'D8'])
  femaleHeader(root, ['D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'D1', 'D0'])
  femaleHeader(root, ['NC', 'IOREF', 'RESET', '3V3', '5V', 'GND', 'GND2', 'VIN'])
  femaleHeader(root, ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'])
  icspHeader(root, 2550, 1050) // ICSP for the ATmega328P
  icspHeader(root, 650, 1750) // ICSP for the ATmega16U2 (USB chip)

  usbB(root)
  barrelJack(root)
  atmega(root)
  crystal(root)
  electrolytic(root, UNO_PARTS.capA)
  electrolytic(root, UNO_PARTS.capB)

  // Voltage regulator (SOT-223) with its wide tab.
  const reg = UNO_PARTS.regulator
  block(root, reg.x, reg.z + 0.6 * MM, TOP, 6.5 * MM, 1.8 * MM, 3.5 * MM, C.smdBody)
  block(root, reg.x, reg.z - 2.6 * MM, TOP, 3.0 * MM, 0.3 * MM, 1.8 * MM, C.smdEnd)

  // ATmega16U2, the USB-to-serial chip (QFN).
  const u2 = unoAt(780, 1290)
  block(root, u2.x, u2.z, TOP, 5 * MM, 0.9 * MM, 5 * MM, C.smdBody)

  // Reset push-button: silver frame with a dark round cap.
  const rb = UNO_PARTS.resetButton
  block(root, rb.x, rb.z, TOP, 6.0 * MM, 1.6 * MM, 3.6 * MM, C.shell)
  post(root, rb.x, rb.z, TOP + 1.6 * MM, 1.2 * MM, 0.9 * MM, 0x2a2a2e, 20)

  // Small resistors and capacitors around the board.
  const smdParts: [number, number, 'x' | 'z', number][] = [
    [1050, 1640, 'z', C.smdBody],
    [1050, 1540, 'z', C.smdBody],
    [1050, 1450, 'z', C.smdBody],
    [2250, 1480, 'z', C.smdBody],
    [600, 1180, 'x', 0xb59a72],
    [600, 1100, 'x', 0xb59a72],
    [960, 1150, 'z', C.smdBody],
    [1150, 1050, 'x', 0xb59a72],
    [2560, 1300, 'x', C.smdBody],
    [2250, 1180, 'x', 0xb59a72],
    [1080, 620, 'x', 0xb59a72],
    [520, 700, 'z', C.smdBody],
    [1180, 300, 'x', C.smdBody],
    [1300, 380, 'x', 0xb59a72],
  ]
  for (const [mx, my, along, body] of smdParts) smd(root, mx, my, along, body)

  // Mounting holes: a plated ring with a dark centre.
  for (const [mx, my] of [
    [550, 100],
    [600, 2000],
    [2600, 1400],
    [2600, 300],
  ] as const) {
    const h = unoAt(mx, my)
    const ring = add(
      root,
      new THREE.RingGeometry(1.6 * MM, 2.3 * MM, 28),
      mat(0xcfd4da),
      h.x,
      TOP + 0.01,
      h.z,
    )
    ring.rotation.x = -Math.PI / 2
    const holeDisc = add(root, new THREE.CircleGeometry(1.6 * MM, 28), mat(0x0b0b0d), h.x, TOP + 0.014, h.z)
    holeDisc.rotation.x = -Math.PI / 2
  }

  // four rubber feet
  for (const [fx, fz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const)
    post(root, fx * (w / 2 - 2), fz * (d / 2 - 2), UNO_BASE_Y / 4, 0.7, -UNO_BASE_Y / 4, 0x1c1c1f, 16)

  const group = new THREE.Group()
  const lamps = LEDS.map(({ key, at, lens }) => {
    const c = unoAt(at[0], at[1])
    block(root, c.x, c.z, TOP, 2 * MM, 0.6 * MM, 1.25 * MM, C.ledBody)
    const material = new THREE.MeshStandardMaterial({
      color: lens,
      emissive: lens,
      emissiveIntensity: 0,
      roughness: 0.4,
    })
    add(group, new THREE.BoxGeometry(1.4 * MM, 0.35 * MM, 1.05 * MM), material, c.x, TOP + 0.78 * MM, c.z)
    // a soft pool of light around a lit LED, as on the real white-printed board
    const glow = new THREE.MeshBasicMaterial({
      color: lens,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    const halo = add(group, new THREE.CircleGeometry(1.05, 24), glow, c.x, TOP + 0.03, c.z)
    halo.rotation.x = -Math.PI / 2
    return { key, material, glow }
  })
  for (const m of mergeStatic([root])) group.add(m)
  silkscreen(group)
  const cable = usbCable()
  group.add(cable)

  // pin 0 of the shape is a known place, so the unit follows its terminals
  group.position.set(
    pinWorld[0].x - UNO_SHAPE.terminals[0].x + UNO_OVERHANG + w / 2,
    UNO_BASE_Y,
    pinWorld[0].z - UNO_SHAPE.terminals[0].z + d / 2,
  )
  const object = new THREE.Group()
  object.add(group)
  cable.visible = paramOf(comp.params, entry, 'usb') !== false
  return {
    object,
    pinWorld: pinWorld.map((p) => p.clone()),
    update: (c, e, tele) => {
      cable.visible = paramOf(c.params, e, 'usb') !== false
      for (const lamp of lamps) {
        const v = tele?.board?.[lamp.key] ?? 0
        lamp.material.emissiveIntensity = v > 0.01 ? 0.5 + 0.9 * v : 0
        lamp.glow.opacity = 0.65 * v
      }
    },
  }
}
