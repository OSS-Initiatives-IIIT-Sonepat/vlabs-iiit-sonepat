/**
 * The controllers of the embedded labs: a DIP chip with a sticker that names
 * every pin, a quartz crystal, and the ESP32-DevKitC board. Dimensions are
 * those of the real parts; one unit is 0.1 inch.
 */

import * as THREE from 'three'
import type { ComponentInstance } from '../../model/types'
import { paramOf, type CatalogEntry } from '../../model/catalog'
import {
  ESP32_BACK, ESP32_BASE_Y, ESP32_FRONT, ESP32_LIFT, ESP32_PCB_H, ESP32_ROW, ESP32_SHAPE, ESP32_SIZE,
} from '../../model/controllers'
import { draftBodyGeometry } from './ics'
import { cachedGeometry, centroidOf, gullWingLeg, mergeStatic, metal, moldedEpoxy, pinLeg, plastic, type BuildResult } from './shared'

const MM = 1 / 2.54

type Ctx = CanvasRenderingContext2D

function add(parent: THREE.Object3D, geo: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(geo, material)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
/** Flat artwork drawn on a canvas, laid on a horizontal surface. */
function decal(draw: (ctx: Ctx, W: number, H: number) => void, w: number, h: number, pxPerUnit: number): THREE.Mesh | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(16, Math.round(w * pxPerUnit))
  canvas.height = Math.max(16, Math.round(h * pxPerUnit))
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  draw(ctx, canvas.width, canvas.height)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  )
  mesh.rotation.x = -Math.PI / 2
  return mesh
}

// ------------------------------------------------------ chip with sticker

const MARKING: Record<string, string> = {
  at89s52: 'AT89S52  8051',
  pic18f4550: 'PIC18F4550',
}

export function buildController(comp: ComponentInstance, entry: CatalogEntry, pins: THREE.Vector3[]): BuildResult {
  const group = new THREE.Group()
  const { x: cx, z: cz } = centroidOf(pins)
  const half = pins.length / 2
  const gap = Math.abs(pins[0].z - pins[pins.length - 1].z)
  const w = half - 1 + 1.5
  const d = gap - 0.55
  const h = 1.1
  const base = 0.32
  const top = base + h
  add(group, draftBodyGeometry(w, h, d, 0.1), moldedEpoxy(0x1a1a1c, 0.45), cx, base, cz)
  const legs = pins.map((p) =>
    gullWingLeg(p, cz, { enterY: base + h * 0.4, reach: Math.abs(p.z - cz) - d / 2, width: 0.34 }),
  )
  for (const m of mergeStatic(legs)) group.add(m)

  const name = MARKING[comp.type] ?? entry.label
  const sw = w - 0.3
  const sd = d - 0.3
  /** The name runs along the middle; the pin names must stop short of it. */
  const nameSize = 0.55
  const pinName = Math.min(1.45, (sd - nameSize) / 2 - 0.3)
  // a chip turned half a turn carries its sticker the same way round
  const turned = pins[0].x > cx
  const sticker = decal(
    (ctx, W, H) => {
      const u = W / sw
      ctx.fillStyle = '#fbfbf8'
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = '#3a3b40'
      ctx.beginPath()
      ctx.arc(0, H / 2, u * 0.5, -Math.PI / 2, Math.PI / 2)
      ctx.fill()
      ctx.fillStyle = '#17181c'
      ctx.font = `700 ${u * 0.56}px Helvetica, Arial, sans-serif`
      ctx.textBaseline = 'middle'
      const label = (text: string, i: number, front: boolean) => {
        ctx.save()
        ctx.translate((sw / 2 - (half - 1) / 2 + i) * u, front ? H - u * 0.14 : u * 0.14)
        ctx.rotate(-Math.PI / 2)
        ctx.textAlign = front ? 'left' : 'right'
        ctx.fillText(text.replace(/^(V[DS][DS])2$/, '$1'), 0, 0, u * pinName)
        ctx.restore()
      }
      for (let i = 0; i < half; i++) {
        label(entry.pins[i], i, true)
        label(entry.pins[pins.length - 1 - i], i, false)
      }
      ctx.textAlign = 'center'
      ctx.font = `800 ${u * nameSize}px Helvetica, Arial, sans-serif`
      ctx.fillText(name, W / 2, H / 2)
    },
    sw,
    sd,
    96,
  )
  if (sticker) {
    sticker.position.set(cx, top + 0.02, cz)
    if (turned) sticker.rotation.z = Math.PI
    group.add(sticker)
  }
  return { object: group, pinWorld: pins.map((p) => p.clone()) }
}

// --------------------------------------------------------------- crystal

/** HC-49/S: a low metal can with two legs one hole apart. */
export function buildCrystal(comp: ComponentInstance, entry: CatalogEntry, pins: THREE.Vector3[]): BuildResult {
  const group = new THREE.Group()
  const { x: cx, z: cz } = centroidOf(pins)
  const [a, b] = pins
  const along = Math.atan2(-(b.z - a.z), b.x - a.x)
  const base = 0.45
  const can = (length: number, depth: number, height: number) =>
    cachedGeometry(`crystal:${length}:${depth}:${height}`, () => {
      const r = depth / 2
      const s = new THREE.Shape()
      s.moveTo(-length / 2 + r, -r)
      s.lineTo(length / 2 - r, -r)
      s.absarc(length / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false)
      s.lineTo(-length / 2 + r, r)
      s.absarc(-length / 2 + r, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false)
      const g = new THREE.ExtrudeGeometry(s, {
        depth: height, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 16,
      })
      g.rotateX(-Math.PI / 2)
      return g
    })
  const body = new THREE.Group()
  // drawn a little smaller than life, so that the holes beside it stay in view
  add(body, can(3.6, 1.35, 0.1), metal(0xb9bec6, 0.4), 0, base, 0)
  add(body, can(3.4, 1.2, 0.95), metal(0xd9dde2, 0.28), 0, base + 0.15, 0)
  const mark = decal(
    (ctx, W, H) => {
      ctx.fillStyle = '#2f3339'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `700 ${H * 0.62}px Helvetica, Arial, sans-serif`
      ctx.fillText(String(paramOf(comp.params, entry, 'frequency')), W / 2, H / 2)
    },
    2.6,
    0.8,
    110,
  )
  if (mark) {
    mark.position.y = base + 1.19
    body.add(mark)
  }
  body.position.set(cx, 0, cz)
  body.rotation.y = Math.abs(along) > Math.PI / 2 ? along + Math.PI : along
  group.add(body)
  for (const p of pins) group.add(pinLeg(p, base + 0.05))
  return { object: group, pinWorld: pins.map((p) => p.clone()) }
}

// --------------------------------------------------------- ESP32-DevKitC

const PCB = ESP32_LIFT
const TOP = ESP32_LIFT + ESP32_PCB_H
const GOLD = 0xd9b04a
const TIN = 0xc9cdd2
const EPOXY = 0x1d1d20

export function buildEsp32Board(comp: ComponentInstance, entry: CatalogEntry, pinWorld: THREE.Vector3[]): BuildResult {
  const { w, d } = ESP32_SIZE
  const root = new THREE.Group()
  const shiny = new Set([GOLD, TIN, 0xd9dce0, 0xd4d8dd])
  const block = (x: number, z: number, y: number, sx: number, sy: number, sz: number, color: number) =>
    add(root, new THREE.BoxGeometry(sx * MM, sy * MM, sz * MM),
      shiny.has(color) ? metal(color, 0.35) : plastic(color, 0.55), x * MM, y + (sy * MM) / 2, z * MM)

  // the board, with its four holes, standing on two rows of pins
  const shape = new THREE.Shape()
  shape.moveTo(-w / 2, -d / 2)
  shape.lineTo(w / 2, -d / 2)
  shape.lineTo(w / 2, d / 2)
  shape.lineTo(-w / 2, d / 2)
  shape.closePath()
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const hole = new THREE.Path()
      hole.absarc(sx * (w / 2 - 2.6 * MM), sz * (d / 2 - 2.6 * MM), 1.25 * MM, 0, Math.PI * 2, false)
      shape.holes.push(hole)
    }
  const pcb = new THREE.ExtrudeGeometry(shape, { depth: ESP32_PCB_H, bevelEnabled: false, curveSegments: 14 })
  pcb.rotateX(-Math.PI / 2)
  add(root, pcb, plastic(0x1c1d20, 0.5), 0, PCB, 0)
  for (const s of [-1, 1]) {
    block(0, s * 12.7, PCB - 2.5 * MM, 19 * 2.54, 2.5, 2.5, 0x18181a)
    for (let i = 0; i < 19; i++) block((i - 9) * 2.54, s * 12.7, 0, 0.64, PCB / MM + 1.9, 0.64, GOLD)
  }

  // ESP-WROOM-32: carrier with gold pads, shield, antenna end
  const left = 27.2 - 25.5
  block(left + 12.75, 0, TOP, 25.5, 0.8, 18, 0x161618)
  const carrier = TOP + 0.8 * MM
  for (let i = 0; i < 14; i++)
    for (const s of [-1, 1]) block(left + 1.5 + i * 1.27, s * 8.55, carrier, 0.9, 0.05, 0.9, GOLD)
  for (let i = 0; i < 10; i++) block(left + 0.45, -5.7 + i * 1.27, carrier, 0.9, 0.05, 0.9, GOLD)
  block(left + 10, 0, carrier, 17.6, 2.4, 16, 0xd9dce0)

  // micro-USB socket: a shell with a dark opening
  block(-25.25, 0, TOP, 5.9, 2.6, 7.5, 0xd4d8dd)
  block(-28.18, 0, TOP + 0.45 * MM, 0.1, 1.7, 6.2, 0x18181a)
  for (const z of [-7.6, 7.6]) {
    block(-22.2, z, TOP, 5.2, 1.6, 3.8, TIN)
    add(root, new THREE.CylinderGeometry(1.25 * MM, 1.25 * MM, 0.8 * MM, 20), plastic(0x2a2a2e, 0.5), -22.2 * MM, TOP + 2 * MM, z * MM)
  }
  // 3.3 V regulator, USB-to-serial chip, capacitors and the small parts
  block(-12.5, -4.6, TOP, 6.5, 1.6, 3.5, EPOXY)
  for (let i = -1; i <= 1; i++) block(-12.5 + i * 2.3, -2, TOP, 0.7, 0.3, 1.6, TIN)
  block(-12.5, -7.2, TOP, 3, 0.3, 1.6, TIN)
  block(-8, 2.6, TOP, 5, 0.9, 5, EPOXY)
  for (const x of [-6.5, -3]) {
    block(x, -6.6, TOP, 3.5, 1.9, 2.8, 0xe3a632)
    block(x - 1.2, -6.6, TOP + 1.9 * MM, 0.8, 0.03, 2.8, 0x8a5a1c)
  }
  for (const [x, z] of [[0.2, 2.2], [0, 9.2]]) block(x, z, TOP, 2.6, 1, 1.3, EPOXY)
  for (const [x, z, dark] of [
    [-2, -2, 1], [-2, -0.4, 0], [-2, 1.2, 1], [-4.5, 5.6, 0], [-6.8, 6.4, 1], [-14, 2.6, 0], [-14, 4.4, 1],
    [-17, -2.4, 0], [-17, 2.4, 0], [-9.5, -1.4, 1], [-0.5, -4.6, 0], [-0.5, 4, 1],
  ]) {
    block(x, z, TOP, 0.96, 0.5, 0.8, dark ? EPOXY : 0xbfa27a)
    for (const s of [-1, 1]) block(x + s * 0.64, z, TOP, 0.32, 0.5, 0.8, TIN)
  }

  const group = new THREE.Group()
  for (const m of mergeStatic([root])) group.add(m)
  const print = decal(
    (ctx, W, H) => {
      const u = W / (w / MM) // px per mm
      const X = (x: number) => W / 2 + x * u
      const Y = (z: number) => H / 2 + z * u
      ctx.fillStyle = '#f4f4f4'
      ctx.strokeStyle = '#f4f4f4'
      ctx.textBaseline = 'middle'
      ctx.font = `700 ${1.35 * u}px Helvetica, Arial, sans-serif`
      for (const [row, z] of [[ESP32_BACK, -ESP32_ROW / MM], [ESP32_FRONT, ESP32_ROW / MM]] as const)
        row.forEach(([, text], i) => {
          ctx.save()
          ctx.translate(X((i - 9) * 2.54), Y(z - Math.sign(z) * 1.35))
          ctx.rotate(-Math.PI / 2)
          ctx.textAlign = z < 0 ? 'right' : 'left'
          ctx.fillText(text, 0, 0)
          ctx.restore()
        })
      ctx.textAlign = 'left'
      ctx.fillText('EN', X(-18.9), Y(-7.6))
      ctx.fillText('BOOT', X(-18.9), Y(8.4))
    },
    w,
    d,
    46,
  )
  if (print) {
    print.position.y = TOP + 0.015
    group.add(print)
  }
  const shield = decal(
    (ctx, W) => {
      const u = W / 17.6
      ctx.fillStyle = '#34363a'
      ctx.textAlign = 'center'
      ctx.font = `700 ${1.9 * u}px Helvetica, Arial, sans-serif`
      ctx.fillText('ESP-WROOM-32', 8.8 * u, 5.4 * u)
      ctx.font = `700 ${1.2 * u}px Helvetica, Arial, sans-serif`
      ctx.fillText('Wi-Fi + Bluetooth', 8.8 * u, 8.4 * u)
      ctx.fillText('FCC ID: 2AC7Z-ESPWROOM32', 8.8 * u, 12.4 * u, 15 * u)
    },
    17.6 * MM,
    16 * MM,
    60,
  )
  if (shield) {
    shield.position.set((left + 10) * MM, carrier + 2.4 * MM + 0.015, 0)
    group.add(shield)
  }
  const antenna = decal(
    (ctx, W, H) => {
      ctx.strokeStyle = '#8a7440'
      ctx.lineWidth = W * 0.05
      ctx.beginPath()
      ctx.moveTo(W * 0.2, H * 0.1)
      for (let i = 0; i < 6; i++) {
        const y = H * (0.1 + 0.135 * i)
        ctx.lineTo(i % 2 ? W * 0.2 : W * 0.85, y)
        ctx.lineTo(i % 2 ? W * 0.2 : W * 0.85, y + H * 0.135)
      }
      ctx.stroke()
    },
    5.6 * MM,
    16 * MM,
    50,
  )
  if (antenna) {
    antenna.position.set(24 * MM, carrier + 0.015, 0)
    group.add(antenna)
  }

  // the red power light
  const lamp = new THREE.MeshStandardMaterial({ color: 0xd8352a, emissive: 0xff2a1a, emissiveIntensity: 0, roughness: 0.4 })
  add(group, new THREE.BoxGeometry(1.6 * MM, 0.7 * MM, 0.8 * MM), lamp, -1.5 * MM, TOP + 0.35 * MM, 6.2 * MM)

  // USB plug and cable, away from the breadboard and back
  const cable = new THREE.Group()
  const parts = new THREE.Group()
  const y = TOP + 1.3 * MM
  add(parts, new THREE.BoxGeometry(2.4, 0.75, 2.6), metal(0xd4d8dd, 0.4), -28.2 * MM - 1, y, 0)
  add(parts, new THREE.BoxGeometry(4.4, 2.4, 4), plastic(0x2b2d31, 0.6), -28.2 * MM - 4, y, 0)
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-28.2 * MM - 6, y, 0),
    new THREE.Vector3(-28.2 * MM - 8.5, y - 0.6, -0.4),
    new THREE.Vector3(-28.2 * MM - 11, 0.75, -3),
    new THREE.Vector3(-28.2 * MM - 12, 0.75, -9),
    new THREE.Vector3(-28.2 * MM - 12, 0.75, -15),
  ])
  add(parts, new THREE.TubeGeometry(path, 28, 0.6, 10), plastic(0x2b2d31, 0.6), 0, 0, 0)
  for (const m of mergeStatic([parts])) cable.add(m)
  group.add(cable)

  group.position.set(
    pinWorld[0].x - ESP32_SHAPE.terminals[0].x + w / 2,
    ESP32_BASE_Y,
    pinWorld[0].z - ESP32_SHAPE.terminals[0].z + d / 2,
  )
  const object = new THREE.Group()
  object.add(group)
  cable.visible = paramOf(comp.params, entry, 'usb') !== false
  return {
    object,
    pinWorld: pinWorld.map((p) => p.clone()),
    update: (c, e, tele) => {
      cable.visible = paramOf(c.params, e, 'usb') !== false
      lamp.emissiveIntensity = (tele?.board?.on ?? 0) * 1.6
    },
  }
}
