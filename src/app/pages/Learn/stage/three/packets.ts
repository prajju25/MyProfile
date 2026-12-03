import * as THREE from "three";
import { Flow } from "../../model/learnTypes";
import { FLOW_HEX, hexToNumber } from "../../model/theme";
import { packetProgress } from "../../model/stageModel";
import { toWorld } from "./coords";
import { disposeObject } from "./dispose";

// Glowing packets that arc between two nodes, one after another.

type Packet = { from: THREE.Vector3; to: THREE.Vector3; object: THREE.Group };

const makePacket = (color: number): THREE.Group => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshBasicMaterial({ color })));
  g.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 20, 14),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false })
    )
  );
  g.visible = false;
  return g;
};

export class PacketLayer {
  readonly group = new THREE.Group();
  private packets: Array<Packet> = [];

  setFlows(flows: Array<Flow>, positionOf: (id: string) => { x: number; y: number } | undefined) {
    this.clear();
    this.packets = flows.flatMap((f) => {
      const a = positionOf(f.from);
      const b = positionOf(f.to);
      if (!a || !b) return [];
      const object = makePacket(hexToNumber(FLOW_HEX[f.kind]));
      this.group.add(object);
      return [{ from: toWorld(a), to: toWorld(b), object }];
    });
  }

  update(time: number, now: number) {
    const count = this.packets.length;
    this.packets.forEach((p, i) => {
      const progress = packetProgress(i, count, time);
      p.object.visible = progress !== null;
      if (progress === null) return;
      const pos = p.from.clone().lerp(p.to, progress);
      pos.y = 0.45 + Math.sin(Math.PI * progress) * 1.1; // arc through the air
      p.object.position.copy(pos);
      p.object.scale.setScalar(1 + Math.sin(now / 90) * 0.12);
    });
  }

  clear() {
    this.packets.forEach((p) => {
      this.group.remove(p.object);
      disposeObject(p.object);
    });
    this.packets = [];
  }
}
