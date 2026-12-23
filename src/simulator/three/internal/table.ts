/**
 * The wooden tabletop under the bench: planks with grain, painted in code so
 * there is no picture to load. It is always a little larger than what stands on
 * it, and the page's white shows all around.
 */

import * as THREE from 'three'

/** just under the board's slab */
const TOP_Y = -1.2
const THICKNESS = 1.6
const CORNER = 2.5
const BEVEL = 0.18
/** wood left free around the board and the instruments */
const MARGIN = { side: 9, back: 7, front: 9 }

/** the painted square covers this many hole pitches, in this many planks */
const TILE = 72
const PLANKS = 6
const PIXELS = 1024

export interface Bounds {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export interface Table {
  object: THREE.Mesh
  /** resize for what stands on it now; cheap when nothing changed */
  fit(b: Bounds): void
  dispose(): void
}

/** small repeatable random source, so the wood is the same on every visit */
function random(seed: number): () => number {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

/** One square of planks that repeats without a seam in both directions. */
function paintWood(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = PIXELS
  const ctx = canvas.getContext('2d')!
  const rnd = random(7)
  const h = PIXELS / PLANKS
  for (let p = 0; p < PLANKS; p++) {
    const y0 = p * h
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, y0, PIXELS, h)
    ctx.clip()
    const light = 49 + rnd() * 6
    const hue = 27 + rnd() * 4
    ctx.fillStyle = `hsl(${hue} 30% ${light}%)`
    ctx.fillRect(0, y0, PIXELS, h)
    // the rings of the trunk: long lines that swell together around a heart
    const heart = y0 + h * (0.25 + rnd() * 0.5)
    const phase = rnd() * Math.PI * 2
    const swell = 5 + rnd() * 9
    for (let i = 0; i < 64; i++) {
      const y = y0 - 10 + ((h + 20) * i) / 63 + (rnd() - 0.5) * 3
      const near = Math.exp(-(((y - heart) / (h * 0.3)) ** 2))
      const dark = rnd()
      ctx.strokeStyle = `hsl(${hue - 5} 34% ${light - 10 - dark * 12}% / ${0.12 + dark * 0.3})`
      ctx.lineWidth = 0.6 + rnd() * 1.8
      ctx.beginPath()
      for (let x = 0; x <= PIXELS; x += 16) {
        // whole waves per tile, so the right edge meets the left one
        const t = (x / PIXELS) * Math.PI * 2
        const wave = Math.sin(t + phase) * swell * near * Math.sign(y - heart) + Math.sin(3 * t + phase * 2) * 1.4
        if (x === 0) ctx.moveTo(x, y + wave)
        else ctx.lineTo(x, y + wave)
      }
      ctx.stroke()
    }
    // pores: short dark dashes along the grain
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = `hsl(${hue - 6} 32% ${light - 22}% / ${0.12 + rnd() * 0.22})`
      ctx.fillRect(rnd() * PIXELS, y0 + rnd() * h, 6 + rnd() * 26, 1)
    }
    // the gaps: one along the plank, one where two boards meet end to end
    ctx.fillStyle = 'rgb(38 22 12 / 0.75)'
    ctx.fillRect(0, y0, PIXELS, 2)
    ctx.fillRect(Math.round((((p * 0.38 + 0.2) % 1) * PIXELS)), y0, 2, h)
    ctx.restore()
  }
  return canvas
}

function slab(b: Bounds): THREE.BufferGeometry {
  const x0 = b.minX - MARGIN.side
  const x1 = b.maxX + MARGIN.side
  // the shape is drawn flat and laid down, so its y is minus the bench's z
  const y0 = -(b.maxZ + MARGIN.front)
  const y1 = -(b.minZ - MARGIN.back)
  const s = new THREE.Shape()
  s.moveTo(x0 + CORNER, y0)
  s.lineTo(x1 - CORNER, y0)
  s.quadraticCurveTo(x1, y0, x1, y0 + CORNER)
  s.lineTo(x1, y1 - CORNER)
  s.quadraticCurveTo(x1, y1, x1 - CORNER, y1)
  s.lineTo(x0 + CORNER, y1)
  s.quadraticCurveTo(x0, y1, x0, y1 - CORNER)
  s.lineTo(x0, y0 + CORNER)
  s.quadraticCurveTo(x0, y0, x0 + CORNER, y0)
  const g = new THREE.ExtrudeGeometry(s, {
    depth: THICKNESS,
    bevelSize: BEVEL,
    bevelThickness: BEVEL,
    bevelSegments: 3,
    curveSegments: 8,
  })
  g.rotateX(-Math.PI / 2)
  g.translate(0, TOP_Y - THICKNESS - BEVEL, 0)
  return g
}

export function makeTable(anisotropy: number): Table {
  const wood = new THREE.CanvasTexture(paintWood())
  wood.colorSpace = THREE.SRGBColorSpace
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping
  wood.repeat.set(1 / TILE, 1 / TILE) // the slab's texture coordinates are hole pitches
  wood.anisotropy = anisotropy
  const material = new THREE.MeshPhysicalMaterial({ map: wood, roughness: 0.72, metalness: 0 })
  const object = new THREE.Mesh(new THREE.BufferGeometry(), material)
  object.name = 'table'
  object.receiveShadow = true
  object.raycast = () => {} // never in the way of a click on the bench
  let fitted = ''
  return {
    object,
    fit(b) {
      const key = [b.minX, b.maxX, b.minZ, b.maxZ].join()
      if (key === fitted) return
      fitted = key
      object.geometry.dispose()
      object.geometry = slab(b)
    },
    dispose() {
      object.geometry.dispose()
      material.dispose()
      wood.dispose()
    },
  }
}
