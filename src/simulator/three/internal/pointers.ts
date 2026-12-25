/** Arrows that come down onto places on the bench, for a guided tour. */
import * as THREE from 'three'

const COLOR = 0xe5342a
const HEAD = 1.5
const SHAFT = 2.6
/** clear of what it points at */
const GAP = 0.25

export interface BenchPoint {
  x: number
  y: number
  z: number
}

export class Pointers {
  readonly object = new THREE.Group()
  private readonly head = new THREE.ConeGeometry(0.62, HEAD, 24)
  private readonly shaft = new THREE.CylinderGeometry(0.2, 0.2, SHAFT, 16)
  private readonly material = new THREE.MeshStandardMaterial({
    color: COLOR,
    emissive: COLOR,
    emissiveIntensity: 0.35,
    roughness: 0.5,
  })

  constructor() {
    this.head.rotateX(Math.PI)
    // never in the way of a click on the part below
    this.object.raycast = () => {}
  }

  set(points: readonly BenchPoint[]): void {
    this.object.clear()
    for (const p of points) {
      const head = new THREE.Mesh(this.head, this.material)
      const shaft = new THREE.Mesh(this.shaft, this.material)
      head.position.set(p.x, p.y + GAP + HEAD / 2, p.z)
      shaft.position.set(p.x, p.y + GAP + HEAD + SHAFT / 2, p.z)
      this.object.add(head, shaft)
    }
  }

  dispose(): void {
    this.object.clear()
    this.head.dispose()
    this.shaft.dispose()
    this.material.dispose()
  }
}
