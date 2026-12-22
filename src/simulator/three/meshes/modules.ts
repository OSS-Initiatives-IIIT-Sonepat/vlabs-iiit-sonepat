/**
 * Actuators and dev boards: RGB LED, NTC, relay, DC motor, servo,
 * Arduino Nano, ESP32. Live state comes from sim telemetry.
 */

import * as THREE from 'three'
import type { ComponentInstance } from '../../model/types'
import type { CatalogEntry } from '../../model/catalog'
import { metal, plastic, topLabel } from './shared'
import type { BuildResult } from './shared'

function bounds(pins: THREE.Vector3[]) {
  let minX = Infinity
  let maxX = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity
  for (const p of pins) {
    minX = Math.min(minX, p.x)
    maxX = Math.max(maxX, p.x)
    minZ = Math.min(minZ, p.z)
    maxZ = Math.max(maxZ, p.z)
  }
  return { minX, maxX, minZ, maxZ }
}

function lead(group: THREE.Group, from: THREE.Vector3, to: THREE.Vector3) {
  const dir = new THREE.Vector3().subVectors(to, from)
  const len = Math.max(dir.length(), 0.05)
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, len, 6), metal())
  mesh.position.copy(from).add(to).multiplyScalar(0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
  group.add(mesh)
}

function legsDown(group: THREE.Group, pins: THREE.Vector3[], y: number) {
  for (const p of pins) lead(group, p, new THREE.Vector3(p.x, y, p.z))
}

export function buildRgbLed(
  _comp: ComponentInstance,
  _entry: CatalogEntry,
  pins: THREE.Vector3[],
): BuildResult {
  const group = new THREE.Group()
  const c = pins.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / pins.length)
  legsDown(group, pins, 0.35)
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 16, 12),
    plastic(0xd5ddd8, 0.35, 0),
  )
  dome.scale.set(1, 0.85, 1)
  dome.position.set(c.x, 0.7, c.z)
  group.add(dome)
  const dies = [
    new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x661111, emissive: 0xff2200, emissiveIntensity: 0 }),
    ),
    new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x116611, emissive: 0x33ff44, emissiveIntensity: 0 }),
    ),
    new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x113366, emissive: 0x2266ff, emissiveIntensity: 0 }),
    ),
  ]
  dies[0].position.set(c.x - 0.16, 0.62, c.z)
  dies[1].position.set(c.x + 0.16, 0.62, c.z)
  dies[2].position.set(c.x, 0.62, c.z + 0.16)
  for (const d of dies) group.add(d)
  const mats = dies.map((d) => d.material as THREE.MeshStandardMaterial)
  return {
    object: group,
    pinWorld: pins.map((p) => p.clone()),
    update: (_c, _e, tele) => {
      const rgb = tele?.rgb ?? { r: 0, g: 0, b: 0 }
      const ch = [rgb.r, rgb.g, rgb.b]
      for (let i = 0; i < 3; i++) mats[i].emissiveIntensity = ch[i] > 0.01 ? 0.4 + 6 * ch[i] : 0
    },
  }
}

export function buildNtc(
  _comp: ComponentInstance,
  _entry: CatalogEntry,
  pins: THREE.Vector3[],
): BuildResult {
  const group = new THREE.Group()
  const c = pins[0].clone().add(pins[1]).multiplyScalar(0.5)
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), plastic(0xc45a12, 0.45, 0))
  body.position.set(c.x, 0.55, c.z)
  group.add(body)
  legsDown(group, pins, 0.4)
  return { object: group, pinWorld: pins.map((p) => p.clone()) }
}

export function buildRelay(
  _comp: ComponentInstance,
  _entry: CatalogEntry,
  pins: THREE.Vector3[],
): BuildResult {
  const group = new THREE.Group()
  const b = bounds(pins)
  const cx = (b.minX + b.maxX) / 2
  const cz = (b.minZ + b.maxZ) / 2
  const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 1.7), plastic(0x1d4e89, 0.42, 0.02))
  box.position.set(cx, 0.85, cz)
  group.add(box)
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.18), metal(0xc0c4c8, 0.35))
  arm.position.set(cx, 1.5, cz)
  group.add(arm)
  legsDown(group, pins, 0.4)
  return {
    object: group,
    pinWorld: pins.map((p) => p.clone()),
    update: (_c, _e, tele) => {
      arm.rotation.z = tele?.outputs?.coil ? -0.5 : 0.15
    },
  }
}

/** Laminated iron core with the windings showing on both sides. */
export function buildTransformer(
  _comp: ComponentInstance,
  _entry: CatalogEntry,
  pins: THREE.Vector3[],
): BuildResult {
  const group = new THREE.Group()
  const b = bounds(pins)
  const cx = (b.minX + b.maxX) / 2
  const cz = (b.minZ + b.maxZ) / 2
  const core = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.9, 1.1), plastic(0x3c4046, 0.8, 0))
  core.position.set(cx, 1.35, cz)
  group.add(core)
  for (const [side, color] of [[-1, 0xb5651d], [1, 0xc98a3a]]) {
    const coil = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 0.5), plastic(color, 0.45, 0))
    coil.position.set(cx, 1.35, cz + side * 0.75)
    group.add(coil)
  }
  legsDown(group, pins, 0.45)
  return { object: group, pinWorld: pins.map((p) => p.clone()) }
}

/** Black block rectifier with its pin names on top. */
export function buildBridge(
  _comp: ComponentInstance,
  _entry: CatalogEntry,
  pins: THREE.Vector3[],
): BuildResult {
  const group = new THREE.Group()
  const b = bounds(pins)
  const cx = (b.minX + b.maxX) / 2
  const cz = (b.minZ + b.maxZ) / 2
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(Math.max(b.maxX - b.minX, 1.6) + 0.5, 0.8, 0.9),
    plastic(0x17181b, 0.5),
  )
  body.position.set(cx, 0.8, cz)
  group.add(body)
  const label = topLabel('~  ~  +  −', 1.8, 0.45)
  if (label) {
    label.position.set(cx, 1.21, cz)
    group.add(label)
  }
  legsDown(group, pins, 0.45)
  return { object: group, pinWorld: pins.map((p) => p.clone()) }
}

export function buildMotor(
  _comp: ComponentInstance,
  _entry: CatalogEntry,
  pins: THREE.Vector3[],
): BuildResult {
  const group = new THREE.Group()
  const c = pins[0].clone().add(pins[1]).multiplyScalar(0.5)
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.3, 20), metal(0xb7bcc2, 0.28))
  can.position.set(c.x, 0.85, c.z)
  group.add(can)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.7, 10), metal(0xeeeeee, 0.2))
  shaft.position.set(c.x, 1.75, c.z)
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.08), plastic(0xcc3333, 0.4, 0))
  flag.position.y = 0.28
  shaft.add(flag)
  group.add(shaft)
  legsDown(group, pins, 0.35)
  let last = performance.now()
  let ang = 0
  return {
    object: group,
    pinWorld: pins.map((p) => p.clone()),
    update: (_c, _e, tele) => {
      const now = performance.now()
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ang += (tele?.speed ?? 0) * dt
      shaft.rotation.y = ang
    },
  }
}

export function buildServo(
  _comp: ComponentInstance,
  _entry: CatalogEntry,
  pins: THREE.Vector3[],
): BuildResult {
  const group = new THREE.Group()
  const c = pins.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / pins.length)
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 1.15), plastic(0x2a2e33, 0.5, 0.05))
  body.position.set(c.x, 0.7, c.z)
  group.add(body)
  const hub = new THREE.Group()
  hub.position.set(c.x, 1.25, c.z)
  const horn = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.28), plastic(0xf2f2f2, 0.4, 0))
  hub.add(horn)
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12), plastic(0x111111, 0.4, 0))
  cap.position.y = 0.08
  hub.add(cap)
  group.add(hub)
  legsDown(group, pins, 0.35)
  return {
    object: group,
    pinWorld: pins.map((p) => p.clone()),
    update: (_c, _e, tele) => {
      const deg = tele?.angle ?? 90
      hub.rotation.y = THREE.MathUtils.degToRad(deg - 90)
    },
  }
}

function buildBoard(
  pins: THREE.Vector3[],
  entry: CatalogEntry,
  opts: {
    color: number
    ledPin: string
    ledColor: number
    label: string
    inset: number
  },
): BuildResult {
  const group = new THREE.Group()
  const b = bounds(pins)
  const cx = (b.minX + b.maxX) / 2
  const cz = (b.minZ + b.maxZ) / 2
  const w = Math.max(1.2, b.maxX - b.minX + 0.8)
  const d = Math.max(1.2, b.maxZ - b.minZ - opts.inset)
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, Math.max(0.8, d)), plastic(opts.color, 0.62, 0.04))
  pcb.position.set(cx, 0.38, cz)
  group.add(pcb)
  const lbl = topLabel(opts.label, Math.min(w * 0.7, 6), 0.7, { w: 256, h: 64, fg: '#f4f7f2' })
  if (lbl) {
    lbl.position.set(cx, 0.5, cz)
    group.add(lbl)
  }
  const li = entry.pins.indexOf(opts.ledPin)
  const lp = li >= 0 ? pins[li] : pins[0]
  const ledMat = new THREE.MeshStandardMaterial({
    color: opts.ledColor,
    emissive: opts.ledColor,
    emissiveIntensity: 0,
  })
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), ledMat)
  led.position.set(lp.x, 0.58, lp.z + (lp.z > cz ? -0.7 : 0.7))
  group.add(led)
  legsDown(group, pins, 0.3)
  return {
    object: group,
    pinWorld: pins.map((p) => p.clone()),
    update: (_c, _e, tele) => {
      const br = tele?.ledBrightness ?? 0
      ledMat.emissiveIntensity = br > 0.01 ? 0.5 + 5 * br : 0
    },
  }
}

export function buildNano(comp: ComponentInstance, entry: CatalogEntry, pins: THREE.Vector3[]): BuildResult {
  return buildBoard(pins, entry, {
    color: 0x1c6b3c,
    ledPin: 'D13',
    ledColor: 0xffe14a,
    label: comp.id || 'NANO',
    inset: 0.15,
  })
}

export function buildEsp32(comp: ComponentInstance, entry: CatalogEntry, pins: THREE.Vector3[]): BuildResult {
  return buildBoard(pins, entry, {
    color: 0x141414,
    ledPin: 'GPIO2',
    ledColor: 0x3dff7a,
    label: comp.id || 'ESP32',
    inset: 2.4,
  })
}
