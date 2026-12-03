import * as THREE from "three";

const UNIT = 1 / 62; // lesson coordinates (0–1000 × 0–540) → world units

/** Lesson (x, y) on the 2D canvas → a point on the 3D floor (x, 0, z). */
export const toWorld = (p: { x: number; y: number }): THREE.Vector3 =>
  new THREE.Vector3((p.x - 500) * UNIT, 0, (p.y - 270) * UNIT);
