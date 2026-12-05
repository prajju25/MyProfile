import * as THREE from "three";
import { StageEdge, StageNode } from "../../model/learnTypes";
import { NodeState } from "../../model/stageModel";
import { hexToNumber, TONE_HEX, WARN_HEX } from "../../model/theme";
import { buildNodeBody } from "./shapes";
import { createNodeLabel, NodeLabel } from "./overlays";
import { toWorld } from "./coords";

// Scene objects that ease toward a target state every frame.

const WARN = hexToNumber(WARN_HEX);

const approach = (current: number, target: number, k: number) => current + (target - current) * k;

type NodeTargets = { scale: number; opacity: number; glow: number; lift: boolean; shake: boolean };

const TARGETS: Record<NodeState, NodeTargets> = {
  off: { scale: 0.001, opacity: 0, glow: 0.22, lift: false, shake: false },
  on: { scale: 1, opacity: 1, glow: 0.22, lift: false, shake: false },
  dim: { scale: 1, opacity: 0.28, glow: 0.22, lift: false, shake: false },
  focus: { scale: 1, opacity: 1, glow: 0.75, lift: true, shake: false },
  warn: { scale: 1, opacity: 1, glow: 0.9, lift: true, shake: true },
};

export class NodeActor {
  readonly group = new THREE.Group();
  readonly label: NodeLabel;
  private readonly body: THREE.Group;
  private readonly materials: Array<THREE.MeshStandardMaterial>;
  private readonly lines: Array<THREE.LineBasicMaterial>;
  private readonly tone: number;
  private state: NodeState = "off";
  private scale = 0.001;
  private opacity = 0;
  private glow = 0.22;
  private lift = 0;

  constructor(readonly node: StageNode) {
    this.tone = hexToNumber(TONE_HEX[node.tone]);
    const built = buildNodeBody(node.icon, this.tone);
    this.body = built.body;
    this.materials = built.materials;
    this.lines = built.lines;
    this.group.position.copy(toWorld(node));
    this.group.add(this.body);

    this.label = createNodeLabel(node.label);
    this.label.object.position.set(0, built.height + 0.3, 0);
    this.group.add(this.label.object);
  }

  setState(state: NodeState, title: string, subtitle: string) {
    this.state = state;
    this.label.setTitle(title);
    this.label.setSubtitle(subtitle);
  }

  update(k: number, now: number) {
    const t = TARGETS[this.state];
    this.scale = approach(this.scale, t.scale, k);
    this.opacity = approach(this.opacity, t.opacity, k);
    this.glow = approach(this.glow, t.glow, k);
    const bob = t.lift ? 0.18 + Math.sin(now / 320) * 0.08 : 0;
    this.lift = approach(this.lift, bob, k);
    const shake = t.shake ? Math.sin(now / 45) * 0.025 : 0;

    this.group.scale.setScalar(Math.max(0.001, this.scale));
    this.body.position.set(shake, this.lift, 0);

    const color = t.shake ? WARN : this.tone;
    this.materials.forEach((m) => {
      m.opacity = this.opacity;
      m.emissive.setHex(color);
      m.emissiveIntensity = this.glow;
    });
    this.lines.forEach((l) => {
      l.opacity = this.opacity;
      l.color.setHex(color);
    });
    this.label.setState({
      opacity: Math.max(0, (this.opacity - 0.05) / 0.95),
      focus: this.state === "focus",
      warn: this.state === "warn",
    });
  }
}

const EDGE_IDLE = 0x3a6a9a;
const EDGE_ACTIVE = 0x39e6ff;

export class EdgeActor {
  readonly mesh: THREE.Mesh;
  private readonly material = new THREE.MeshBasicMaterial({ color: EDGE_IDLE, transparent: true, opacity: 0 });
  private target = { visible: false, active: false };
  private opacity = 0;

  constructor(readonly edge: StageEdge, from: StageNode, to: StageNode) {
    const a = toWorld(from);
    const b = toWorld(to);
    this.mesh = new THREE.Mesh(new THREE.BoxGeometry(a.distanceTo(b), 0.02, 0.07), this.material);
    this.mesh.position.copy(a.clone().add(b).multiplyScalar(0.5)).setY(0.01);
    this.mesh.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
  }

  setTarget(visible: boolean, active: boolean) {
    this.target = { visible, active };
  }

  update(k: number) {
    let goal = 0;
    if (this.target.visible) goal = this.target.active ? 0.95 : 0.4;
    this.opacity = approach(this.opacity, goal, k);
    this.material.opacity = this.opacity;
    this.material.color.setHex(this.target.active ? EDGE_ACTIVE : EDGE_IDLE);
  }
}
