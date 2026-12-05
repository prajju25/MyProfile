import { Flow, Lesson, LessonStep, StageEdge } from "./learnTypes";

// Renderer-independent rules shared by the SVG (2D) and Three.js (3D) stages.

export type NodeState = "off" | "on" | "focus" | "warn" | "dim";

export const nodeState = (step: LessonStep, id: string): NodeState => {
  if (!step.show.includes(id)) return "off";
  if (step.warn?.includes(id)) return "warn";
  if (step.focus?.includes(id)) return "focus";
  if (step.dim?.includes(id)) return "dim";
  return "on";
};

export const edgeKey = (a: string, b: string): string => [a, b].sort((x, y) => x.localeCompare(y)).join("|");

/** Flows whose two ends are both on screen in this step. */
export const activeFlows = (step: LessonStep): Array<Flow> => {
  const shown = new Set(step.show);
  return (step.flows ?? []).filter((f) => shown.has(f.from) && shown.has(f.to));
};

export type EdgeView = { visible: boolean; active: boolean };

/** Optional edges only appear while a packet travels along them. */
export const edgeView = (edge: StageEdge, step: LessonStep, flows: Array<Flow>): EdgeView => {
  const key = edgeKey(edge.from, edge.to);
  const active = flows.some((f) => edgeKey(f.from, f.to) === key);
  const bothShown = step.show.includes(edge.from) && step.show.includes(edge.to);
  return { visible: bothShown && (!edge.optional || active), active };
};

/** The first labelled flow on each edge — one label per edge keeps the diagram readable. */
export const flowLabels = (flows: Array<Flow>): Array<Flow> => {
  const seen = new Set<string>();
  return flows.filter((f) => {
    const key = edgeKey(f.from, f.to);
    if (!f.label || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export const nodeTitle = (lesson: Lesson, step: LessonStep, id: string): string => {
  const node = lesson.nodes.find((n) => n.id === id);
  return step.nodeLabel?.[id] ?? node?.label ?? "";
};

export const nodeSubtitle = (lesson: Lesson, step: LessonStep, id: string): string => {
  const node = lesson.nodes.find((n) => n.id === id);
  return step.nodeSub?.[id] ?? node?.sub ?? "";
};

// Packets play one after another (request out, response back), then the sequence loops.
export const PACKET_SEGMENT_S = 1.15;
export const PACKET_HOLD_S = 0.9;

export const packetCycle = (count: number): number => count * PACKET_SEGMENT_S + PACKET_HOLD_S;

/** Where packet `index` is along its edge at time `t` (0–1), or null while it's idle. */
export const packetProgress = (index: number, count: number, t: number): number | null => {
  const local = ((t % packetCycle(count)) - index * PACKET_SEGMENT_S) / PACKET_SEGMENT_S;
  return local >= 0 && local <= 1 ? local : null;
};

/** The same window expressed as fractions of the loop, for SVG keyTimes. */
export const packetWindow = (index: number, count: number) => {
  const total = packetCycle(count);
  return {
    total,
    start: Math.max(0.0001, (index * PACKET_SEGMENT_S) / total),
    end: Math.min(0.9999, ((index + 1) * PACKET_SEGMENT_S) / total),
  };
};
