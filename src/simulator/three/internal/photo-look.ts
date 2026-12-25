/**
 * The photo look: a small bench lit like a product shot.
 *
 * Real reflections from a soft-box room (made in code, no image to load), and
 * a warm key against a cool fill. It costs more per pixel than the fixed look,
 * so a host asks for it with setPhotoLook.
 */

import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export const PHOTO = {
  key: 0xfff1df,
  /** towards the lamp: on the left, so shadows fall sideways and no chip mirrors it */
  keyDir: new THREE.Vector3(-0.85, 1, 0.12).normalize(),
  keyIntensity: 3.4,
  fill: 0xdbe6ff,
  fillIntensity: 0.7,
  room: 0.34,
  exposure: 0.98,
  shadowMap: 4096,
  /** blur of the shadow edge, as from a large lamp */
  shadowRadius: 3.5,
} as const

export interface PhotoLook {
  dispose(): void
}

export function applyPhotoLook(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  key: THREE.DirectionalLight,
  fill: THREE.DirectionalLight,
  /** without a table, the page itself catches the shadows */
  shadowOnPage: boolean,
  /** without them only the lamp and its shadows stay, which is much cheaper */
  reflections: boolean,
): PhotoLook {
  let light: THREE.WebGLRenderTarget | null = null
  if (reflections) {
    const room = new RoomEnvironment()
    const pmrem = new THREE.PMREMGenerator(renderer)
    light = pmrem.fromScene(room, 0.04)
    pmrem.dispose()
    room.dispose()
    scene.environment = light.texture
    scene.environmentIntensity = PHOTO.room
  }

  key.color.setHex(PHOTO.key)
  fill.color.setHex(PHOTO.fill)
  fill.intensity = PHOTO.fillIntensity
  fill.position.set(30, 40, 45)
  key.shadow.radius = PHOTO.shadowRadius
  const size = Math.min(PHOTO.shadowMap, renderer.capabilities.maxTextureSize)
  key.shadow.mapSize.set(size, size)
  renderer.toneMappingExposure = PHOTO.exposure

  const page = new THREE.Mesh(
    new THREE.PlaneGeometry(600, 600),
    new THREE.ShadowMaterial({ color: 0x2b2620, opacity: 0.22 }),
  )
  if (shadowOnPage) {
    page.rotation.x = -Math.PI / 2
    page.position.y = -1.2 // under the board's slab
    page.receiveShadow = true
    page.raycast = () => {}
    scene.add(page)
  }

  return {
    dispose() {
      scene.remove(page)
      page.geometry.dispose()
      page.material.dispose()
      scene.environment = null
      light?.dispose()
    },
  }
}
