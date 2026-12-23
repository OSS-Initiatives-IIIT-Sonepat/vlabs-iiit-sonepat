/**
 * The default look: realistic, but painted on instead of lit per view.
 *
 * Every physical material keeps its colour, texture and shadow. Its highlight
 * is computed for ONE fixed viewpoint above the bench, so it stays put on the
 * surface while the camera orbits, and nothing samples an environment map,
 * reflects, or refracts. That removes most of the per-pixel work and all of
 * the shimmer.
 *
 * It applies whenever the scene has no environment map. Enhanced and Studio
 * set one, and get three's full physical shading back.
 */

import * as THREE from 'three'

const FIXED_SHADING = /* glsl */ `
#ifndef USE_ENVMAP

	void RE_Direct_Fixed( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

		vec3 irradiance = saturate( dot( geometryNormal, directLight.direction ) ) * directLight.color;
		reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

		// highlight as seen from a fixed spot in WORLD space, not from the camera
		vec3 fixedView = normalize( ( viewMatrix * vec4( 0.0, 0.75, 0.66, 0.0 ) ).xyz );
		float gloss = 1.0 - material.roughness;
		float lobe = pow( saturate( dot( geometryNormal, normalize( directLight.direction + fixedView ) ) ), 6.0 + 90.0 * gloss * gloss );
		vec3 tint = mix( vec3( 0.10 ), material.diffuseColor * 0.55, material.metalness );
		reflectedLight.directSpecular += irradiance * tint * lobe * gloss;

	}

	void RE_IndirectDiffuse_Fixed( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

		reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

	}

	#undef RE_Direct
	#undef RE_IndirectDiffuse
	#undef RE_IndirectSpecular
	#define RE_Direct RE_Direct_Fixed
	#define RE_IndirectDiffuse RE_IndirectDiffuse_Fixed

#endif
`

const NO_LAYERS = /* glsl */ `
#ifndef USE_ENVMAP
	#undef USE_CLEARCOAT
	#undef USE_CLEARCOAT_NORMALMAP
	#undef USE_TRANSMISSION
#endif
`

let installed = false

/** Teach three's physical shader the fixed look. Call before the first render. */
export function installFixedLook(): void {
  if (installed) return
  installed = true
  THREE.ShaderChunk.lights_physical_pars_fragment += FIXED_SHADING
  const physical = THREE.ShaderLib.physical
  physical.fragmentShader = NO_LAYERS + physical.fragmentShader
}

// ----------------------------------------------------------------- glass

/**
 * Real transmission makes three draw the whole scene a second time. In the
 * fixed look, glass is plain see-through plastic instead.
 */
let glassIsReal = true

export function setTransmission(m: THREE.MeshPhysicalMaterial, transmission: number): void {
  m.userData.transmission = transmission
  const seeThrough = !glassIsReal
  m.transmission = seeThrough ? 0 : transmission
  m.opacity = seeThrough ? 1 - 0.12 * transmission : 1
  if (m.transparent !== seeThrough) {
    m.transparent = seeThrough
    m.needsUpdate = true
  }
}

/** Switch every glass material in the scene, and all future ones. */
export function useRealGlass(real: boolean, scene: THREE.Scene): void {
  if (real === glassIsReal) return
  glassIsReal = real
  scene.traverse((o) => {
    const material = (o as THREE.Mesh).material
    for (const m of Array.isArray(material) ? material : [material]) {
      const t = m?.userData.transmission
      if (typeof t === 'number') setTransmission(m as THREE.MeshPhysicalMaterial, t)
    }
  })
}
