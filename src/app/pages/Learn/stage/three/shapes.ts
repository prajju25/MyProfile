import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { IconName } from "../../../../Components/Icons";

// 3D bodies for diagram nodes. Each icon maps to a builder; add a shape by adding an entry.

export type NodeBody = {
  body: THREE.Group;
  materials: Array<THREE.MeshStandardMaterial>;
  lines: Array<THREE.LineBasicMaterial>;
  /** Top of the shape, used to place its label. */
  height: number;
};

class BodyBuilder {
  readonly group = new THREE.Group();
  readonly materials: Array<THREE.MeshStandardMaterial> = [];
  readonly lines: Array<THREE.LineBasicMaterial> = [];

  constructor(private readonly tone: number) {}

  /** A tinted, faintly glowing material. `shade` darkens the base colour (0–1). */
  material(shade = 0.35): THREE.MeshStandardMaterial {
    const m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.tone).multiplyScalar(shade),
      emissive: new THREE.Color(this.tone),
      emissiveIntensity: 0.25,
      roughness: 0.45,
      metalness: 0.2,
      transparent: true,
    });
    this.materials.push(m);
    return m;
  }

  /** Adds a mesh plus a neon outline of its edges. */
  part(geometry: THREE.BufferGeometry, material: THREE.Material, position: [number, number, number], rotationX = 0) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.rotation.x = rotationX;
    this.group.add(mesh);

    const lineMat = new THREE.LineBasicMaterial({ color: this.tone, transparent: true });
    this.lines.push(lineMat);
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 30), lineMat);
    outline.position.copy(mesh.position);
    outline.rotation.copy(mesh.rotation);
    this.group.add(outline);
    return mesh;
  }

  /** Unlit accent (LED strip, ring) that always shows the tone colour. */
  accent(mesh: THREE.Mesh) {
    this.group.add(mesh);
    return mesh;
  }

  /** Glowing floor tile every node stands on. */
  tile() {
    const tileMat = new THREE.MeshStandardMaterial({
      color: 0x0b0e1c,
      emissive: new THREE.Color(this.tone),
      emissiveIntensity: 0.08,
      transparent: true,
    });
    this.materials.push(tileMat);
    this.part(new RoundedBoxGeometry(2, 0.08, 1.75, 2, 0.04), tileMat, [0, -0.04, 0]);
  }

  build(height: number): NodeBody {
    this.tile();
    return { body: this.group, materials: this.materials, lines: this.lines, height };
  }
}

type ShapeFn = (b: BodyBuilder, tone: number) => number; // returns the shape's height

const SHAPES: Partial<Record<IconName, ShapeFn>> = {
  database: (b) => {
    for (let i = 0; i < 3; i++) {
      b.part(new THREE.CylinderGeometry(0.7, 0.7, 0.34, 40), b.material(0.3 + i * 0.05), [0, 0.22 + i * 0.4, 0]);
    }
    return 1.3;
  },
  server: (b, tone) => {
    for (let i = 0; i < 3; i++) {
      const y = 0.25 + i * 0.5;
      b.part(new RoundedBoxGeometry(1.25, 0.42, 1.1, 2, 0.06), b.material(0.3), [0, y, 0]);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.02), new THREE.MeshBasicMaterial({ color: tone }));
      led.position.set(-0.2, y, 0.56);
      b.accent(led);
    }
    return 1.55;
  },
  laptop: (b) => {
    b.part(new RoundedBoxGeometry(1.5, 0.12, 1.05, 2, 0.04), b.material(0.35), [0, 0.1, 0]);
    b.part(new RoundedBoxGeometry(1.5, 0.95, 0.07, 2, 0.03), b.material(0.25), [0, 0.62, -0.5], -0.18);
    return 1.15;
  },
  cloud: (b) => {
    const m = b.material(0.4);
    const puffs: Array<[number, number, number, number]> = [
      [0, 0.55, 0, 0.55],
      [-0.5, 0.42, 0.1, 0.4],
      [0.5, 0.42, 0.05, 0.42],
      [0.1, 0.4, 0.38, 0.38],
    ];
    puffs.forEach(([x, y, z, r]) => b.part(new THREE.SphereGeometry(r, 24, 16), m, [x, y, z]));
    return 1.15;
  },
  globe: (b, tone) => {
    b.part(new THREE.SphereGeometry(0.62, 28, 18), b.material(0.3), [0, 0.7, 0]);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.035, 8, 64), new THREE.MeshBasicMaterial({ color: tone }));
    ring.position.y = 0.7;
    ring.rotation.x = Math.PI / 2.4;
    b.accent(ring);
    return 1.4;
  },
  bolt: (b) => {
    b.part(new RoundedBoxGeometry(1.15, 0.55, 1.15, 3, 0.12), b.material(0.35), [0, 0.3, 0]);
    b.part(new THREE.OctahedronGeometry(0.28), b.material(0.6), [0, 0.95, 0]);
    return 1.25;
  },
  split: (b) => {
    b.part(new RoundedBoxGeometry(1.5, 0.5, 1.05, 3, 0.1), b.material(0.35), [0, 0.28, 0]);
    return 0.6;
  },
  shield: (b) => {
    b.part(new RoundedBoxGeometry(1.35, 0.75, 0.95, 3, 0.12), b.material(0.32), [0, 0.4, 0]);
    return 0.85;
  },
  flow: (b) => {
    b.part(new THREE.CylinderGeometry(0.75, 0.75, 0.4, 6), b.material(0.35), [0, 0.22, 0]);
    return 0.5;
  },
};

const defaultShape: ShapeFn = (b) => {
  b.part(new RoundedBoxGeometry(1.3, 0.7, 1.1, 3, 0.1), b.material(0.35), [0, 0.38, 0]);
  return 0.8;
};

export const buildNodeBody = (icon: IconName, tone: number): NodeBody => {
  const builder = new BodyBuilder(tone);
  const height = (SHAPES[icon] ?? defaultShape)(builder, tone);
  return builder.build(height);
};
