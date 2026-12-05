import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { Lesson, LessonStep } from "../model/learnTypes";
import { activeFlows, edgeView, flowLabels, nodeState, nodeSubtitle, nodeTitle } from "../model/stageModel";
import { StageHandle, StageProps } from "./stageHandle";
import { createSceneKit, SceneKit } from "./three/sceneKit";
import { EdgeActor, NodeActor } from "./three/actors";
import { PacketLayer } from "./three/packets";
import { createPill } from "./three/overlays";
import { toWorld } from "./three/coords";

// Isometric Three.js view of the same lesson data the SVG stage draws.

type World = {
  kit: SceneKit;
  nodes: Map<string, NodeActor>;
  edges: Array<EdgeActor>;
  packets: PacketLayer;
  overlays: Array<CSS2DObject>;
  time: number;
  paused: boolean;
};

const EASE_PER_SECOND = 0.0015; // fraction of the gap left after one second

const buildWorld = (host: HTMLElement, lesson: Lesson): World => {
  const interactive = !window.matchMedia("(max-width: 767px)").matches;
  const kit = createSceneKit(host, lesson.nodes, interactive);

  const nodes = new Map(lesson.nodes.map((n) => [n.id, new NodeActor(n)]));
  nodes.forEach((actor) => kit.scene.add(actor.group));

  const edges = lesson.edges.flatMap((e) => {
    const from = lesson.nodes.find((n) => n.id === e.from);
    const to = lesson.nodes.find((n) => n.id === e.to);
    return from && to ? [new EdgeActor(e, from, to)] : [];
  });
  edges.forEach((edge) => kit.scene.add(edge.mesh));

  const packets = new PacketLayer();
  kit.scene.add(packets.group);

  return { kit, nodes, edges, packets, overlays: [], time: 0, paused: false };
};

/** Flow labels between nodes and callouts under nodes, rebuilt for every step. */
const placeOverlays = (world: World, lesson: Lesson, step: LessonStep) => {
  world.overlays.forEach((o) => o.removeFromParent());
  world.overlays = [];
  const position = (id: string) => lesson.nodes.find((n) => n.id === id);

  flowLabels(activeFlows(step)).forEach((f) => {
    const a = position(f.from);
    const b = position(f.to);
    if (!a || !b) return;
    const pill = createPill(f.label ?? "", `flow ${f.kind}`);
    pill.position.copy(toWorld(a).add(toWorld(b)).multiplyScalar(0.5)).setY(1.9);
    world.kit.scene.add(pill);
    world.overlays.push(pill);
  });

  (step.callouts ?? []).forEach((c) => {
    const actor = world.nodes.get(c.node);
    if (!actor || nodeState(step, c.node) === "off") return;
    const pill = createPill(c.text, `callout tone-${c.tone ?? "cyan"}`, "below");
    pill.position.set(0, 0, 1.05);
    actor.group.add(pill);
    world.overlays.push(pill);
  });
};

const applyStep = (world: World, lesson: Lesson, step: LessonStep) => {
  const flows = activeFlows(step);
  world.nodes.forEach((actor, id) => actor.setState(nodeState(step, id), nodeTitle(lesson, step, id), nodeSubtitle(lesson, step, id)));
  world.edges.forEach((e) => {
    const view = edgeView(e.edge, step, flows);
    e.setTarget(view.visible, view.active);
  });
  world.packets.setFlows(flows, (id) => lesson.nodes.find((n) => n.id === id));
  placeOverlays(world, lesson, step);
  world.time = 0;
};

const Stage3D = forwardRef<StageHandle, StageProps & { onFail?: () => void }>(
  ({ lesson, step, stepIndex, paused, onFail }, ref) => {
    const hostRef = useRef<HTMLDivElement>(null);
    const worldRef = useRef<World>();
    // Kept in a ref so a new callback identity never rebuilds the scene.
    const onFailRef = useRef(onFail);
    onFailRef.current = onFail;

    useImperativeHandle(ref, () => ({
      replay: () => {
        const world = worldRef.current;
        if (!world) return;
        world.time = 0;
        world.kit.resetView();
      },
      setPaused: (p) => {
        if (worldRef.current) worldRef.current.paused = p;
      },
    }));

    // Build the scene once per lesson and run the render loop.
    useEffect(() => {
      const host = hostRef.current;
      if (!host) return;
      let world: World;
      try {
        world = buildWorld(host, lesson);
      } catch {
        onFailRef.current?.(); // no WebGL — fall back to the 2D stage
        return;
      }
      worldRef.current = world;

      let frame = 0;
      let last = performance.now();
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!world.paused) world.time += dt;
        const k = 1 - Math.pow(EASE_PER_SECOND, dt);
        world.nodes.forEach((n) => n.update(k, now));
        world.edges.forEach((e) => e.update(k));
        world.packets.update(world.time, now);
        world.kit.render();
      };
      frame = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(frame);
        world.packets.clear();
        world.kit.dispose();
        worldRef.current = undefined;
      };
    }, [lesson]);

    useEffect(() => {
      if (worldRef.current) applyStep(worldRef.current, lesson, step);
    }, [lesson, step, stepIndex]);

    useEffect(() => {
      if (worldRef.current) worldRef.current.paused = paused;
    }, [paused]);

    return (
      <div
        ref={hostRef}
        className="stage-3d"
        role="img"
        aria-label={`3D diagram: ${step.title}. Drag to rotate, scroll to zoom.`}
      />
    );
  }
);

Stage3D.displayName = "Stage3D";

export default Stage3D;
