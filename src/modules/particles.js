/**
 * particles.js
 * ─────────────────────────────────────────────────────────────
 * Beautiful background star / particle field.
 *
 * • ~3 000 points scattered uniformly inside a sphere (radius 50)
 * • Per-vertex random colour blend between violet and cyan
 * • Additive blending for a glowing, ethereal look
 * • Slow global rotation + subtle sine-wave "breathing" offset
 * • Fully disposable for clean teardown
 * ─────────────────────────────────────────────────────────────
 */

import * as THREE from 'three';

/* ── Config ─────────────────────────────────────────────────── */
const PARTICLE_COUNT  = 3000;
const SPHERE_RADIUS   = 50;
const POINT_SIZE      = 0.08;
const OPACITY         = 0.7;

// Design-token colours (linear-space floats)
const COLOR_VIOLET = { r: 0.54, g: 0.36, b: 0.96 };
const COLOR_CYAN   = { r: 0.02, g: 0.83, b: 0.78 };

// Rotation speeds (radians per frame at 60 fps)
const ROTATION_Y = 0.0001;
const ROTATION_X = 0.00005;

// Breathing wave parameters
const WAVE_AMP   = 0.06;  // maximum displacement per axis
const WAVE_FREQ  = 0.3;   // speed multiplier

/**
 * Generates a random point uniformly distributed inside a sphere
 * using rejection sampling (simple & unbiased).
 *
 * @param {number} radius
 * @returns {{ x: number, y: number, z: number }}
 */
function randomPointInSphere(radius) {
  let x, y, z;
  do {
    x = (Math.random() * 2 - 1);
    y = (Math.random() * 2 - 1);
    z = (Math.random() * 2 - 1);
  } while (x * x + y * y + z * z > 1);

  return { x: x * radius, y: y * radius, z: z * radius };
}

/**
 * Linearly interpolate between two values.
 * @param {number} a
 * @param {number} b
 * @param {number} t  – 0 → a, 1 → b
 * @returns {number}
 */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Creates the particle system and adds it to the supplied scene.
 *
 * @param {THREE.Scene} scene – the scene to add particles to
 * @returns {{ mesh: THREE.Points, update: (elapsedTime: number) => void, dispose: () => void }}
 */
export function createParticles(scene) {
  /* ── Geometry ──────────────────────────────────────────── */
  const geometry  = new THREE.BufferGeometry();
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors    = new Float32Array(PARTICLE_COUNT * 3);

  // Store original positions so the breathing wave can be
  // applied as an additive offset each frame.
  const basePositions = new Float32Array(PARTICLE_COUNT * 3);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;

    // Random position inside the sphere
    const p = randomPointInSphere(SPHERE_RADIUS);
    positions[i3]     = p.x;
    positions[i3 + 1] = p.y;
    positions[i3 + 2] = p.z;

    // Cache base position
    basePositions[i3]     = p.x;
    basePositions[i3 + 1] = p.y;
    basePositions[i3 + 2] = p.z;

    // Random blend between violet and cyan
    const t = Math.random();
    colors[i3]     = lerp(COLOR_VIOLET.r, COLOR_CYAN.r, t);
    colors[i3 + 1] = lerp(COLOR_VIOLET.g, COLOR_CYAN.g, t);
    colors[i3 + 2] = lerp(COLOR_VIOLET.b, COLOR_CYAN.b, t);
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color',    new THREE.BufferAttribute(colors, 3));

  /* ── Material ──────────────────────────────────────────── */
  const material = new THREE.PointsMaterial({
    size:            POINT_SIZE,
    vertexColors:    true,
    transparent:     true,
    opacity:         OPACITY,
    blending:        THREE.AdditiveBlending,
    depthWrite:      false,
    sizeAttenuation: true,
  });

  /* ── Points mesh ───────────────────────────────────────── */
  const mesh = new THREE.Points(geometry, material);
  mesh.frustumCulled = false; // particles span a large volume
  scene.add(mesh);

  /* ── Update (call every frame) ─────────────────────────── */
  function update(elapsedTime) {
    // Global slow rotation
    mesh.rotation.y += ROTATION_Y;
    mesh.rotation.x += ROTATION_X;

    // Subtle sine-wave breathing displacement
    const posAttr = geometry.attributes.position;
    const arr     = posAttr.array;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      // Unique phase per particle derived from its base position
      const phase = basePositions[i3] + basePositions[i3 + 1] + basePositions[i3 + 2];

      arr[i3]     = basePositions[i3]     + Math.sin(elapsedTime * WAVE_FREQ + phase) * WAVE_AMP;
      arr[i3 + 1] = basePositions[i3 + 1] + Math.cos(elapsedTime * WAVE_FREQ + phase * 0.7) * WAVE_AMP;
      arr[i3 + 2] = basePositions[i3 + 2] + Math.sin(elapsedTime * WAVE_FREQ * 0.8 + phase * 1.3) * WAVE_AMP;
    }

    posAttr.needsUpdate = true;
  }

  /* ── Dispose ───────────────────────────────────────────── */
  function dispose() {
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
  }

  return { mesh, update, dispose };
}
