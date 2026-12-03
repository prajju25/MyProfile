import React, { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";
import Icon from "../../Components/Icons";
import { Flow, Lesson, LessonStep, StageNode } from "./learnTypes";

export const VIEW_W = 1000;
export const VIEW_H = 540;
const NODE_W = 136;
const NODE_H = 92;
const SEGMENT = 1.15; // seconds each packet takes to travel
const HOLD = 0.9; // pause before the sequence repeats

export type StageHandle = { replay: () => void; setPaused: (paused: boolean) => void };

const key = (a: string, b: string) => [a, b].sort().join("|");

// Packets travel one after another, so the flows read like a story: request out, response back.
const Packets = ({ flows, nodes }: { flows: Array<Flow>; nodes: Map<string, StageNode> }) => {
  const total = flows.length * SEGMENT + HOLD;
  return (
    <g className="st-packets">
      {flows.map((f, i) => {
        const a = nodes.get(f.from);
        const b = nodes.get(f.to);
        if (!a || !b) return null;
        const start = Math.max(0.0001, (i * SEGMENT) / total);
        const end = Math.min(0.9999, ((i + 1) * SEGMENT) / total);
        const d = `M${a.x},${a.y} L${b.x},${b.y}`;
        return (
          <circle key={i} r="8" className={`st-packet ${f.kind}`} opacity="0">
            <animateMotion
              dur={`${total}s`}
              repeatCount="indefinite"
              path={d}
              keyPoints="0;0;1;1"
              keyTimes={`0;${start.toFixed(4)};${end.toFixed(4)};1`}
              calcMode="linear"
            />
            <animate
              attributeName="opacity"
              dur={`${total}s`}
              repeatCount="indefinite"
              values="0;1;0"
              keyTimes={`0;${start.toFixed(4)};${end.toFixed(4)}`}
              calcMode="discrete"
            />
          </circle>
        );
      })}
    </g>
  );
};

const Pill = ({ x, y, text, className }: { x: number; y: number; text: string; className: string }) => {
  const w = Math.max(56, text.length * 7.4 + 22);
  return (
    <g className={`st-pill ${className}`} transform={`translate(${x},${y})`}>
      <rect x={-w / 2} y={-13} width={w} height={26} rx={13} />
      <text x={0} y={4.5} textAnchor="middle">
        {text}
      </text>
    </g>
  );
};

const Stage = forwardRef<StageHandle, { lesson: Lesson; step: LessonStep; stepIndex: number; paused: boolean }>(
  ({ lesson, step, stepIndex, paused }, ref) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const nodes = new Map(lesson.nodes.map((n) => [n.id, n]));
    const shown = new Set(step.show);
    const flows = (step.flows ?? []).filter((f) => shown.has(f.from) && shown.has(f.to));
    const flowing = new Set(flows.map((f) => key(f.from, f.to)));
    const state = (id: string) =>
      !shown.has(id)
        ? "off"
        : step.warn?.includes(id)
        ? "warn"
        : step.focus?.includes(id)
        ? "focus"
        : step.dim?.includes(id)
        ? "dim"
        : "on";

    useImperativeHandle(ref, () => ({
      replay: () => svgRef.current?.setCurrentTime(0),
      setPaused: (p) => (p ? svgRef.current?.pauseAnimations() : svgRef.current?.unpauseAnimations()),
    }));

    // Every step starts its packet sequence from the beginning.
    useLayoutEffect(() => {
      svgRef.current?.setCurrentTime(0);
    }, [stepIndex]);

    useLayoutEffect(() => {
      if (paused) svgRef.current?.pauseAnimations();
      else svgRef.current?.unpauseAnimations();
    }, [paused, stepIndex]);

    // Label each flowing edge once, at its midpoint.
    const labels = new Map<string, Flow>();
    flows.forEach((f) => f.label && !labels.has(key(f.from, f.to)) && labels.set(key(f.from, f.to), f));

    return (
      <svg
        ref={svgRef}
        className="stage-svg"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label={`Diagram: ${step.title}`}
      >
        <defs>
          <pattern id="st-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" className="st-grid-line" />
          </pattern>
          <filter id="st-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect width={VIEW_W} height={VIEW_H} fill="url(#st-grid)" />

        <g className="st-edges">
          {lesson.edges.map((e) => {
            const a = nodes.get(e.from);
            const b = nodes.get(e.to);
            if (!a || !b) return null;
            const visible =
              shown.has(e.from) && shown.has(e.to) && (!e.optional || flowing.has(key(e.from, e.to)));
            const active = flowing.has(key(e.from, e.to));
            return (
              <line
                key={key(e.from, e.to)}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                className={`st-edge${visible ? " on" : ""}${active ? " active" : ""}`}
              />
            );
          })}
        </g>

        <Packets key={stepIndex} flows={flows} nodes={nodes} />

        <g className="st-nodes">
          {lesson.nodes.map((n) => {
            const s = state(n.id);
            const sub = step.nodeSub?.[n.id] ?? n.sub;
            return (
              <g key={n.id} className={`st-node ${s} tone-${n.tone}`} transform={`translate(${n.x},${n.y})`}>
                <g className="st-node-inner">
                  {(s === "focus" || s === "warn") && (
                    <rect
                      className="st-ring"
                      x={-NODE_W / 2 - 8}
                      y={-NODE_H / 2 - 8}
                      width={NODE_W + 16}
                      height={NODE_H + 16}
                      rx={20}
                    />
                  )}
                  <rect className="st-box" x={-NODE_W / 2} y={-NODE_H / 2} width={NODE_W} height={NODE_H} rx={16} />
                  <rect className="st-chip" x={-18} y={-NODE_H / 2 + 10} width={36} height={36} rx={10} />
                  <g transform={`translate(-11,${-NODE_H / 2 + 17})`} className="st-icon">
                    <Icon name={n.icon} size={22} strokeWidth={1.8} />
                  </g>
                  <text className="st-label" x={0} y={18} textAnchor="middle">
                    {n.label}
                  </text>
                  {sub && (
                    <text className="st-sub" x={0} y={35} textAnchor="middle">
                      {sub}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
        </g>

        <g className="st-labels" key={`labels-${stepIndex}`}>
          {Array.from(labels.values()).map((f) => {
            const a = nodes.get(f.from)!;
            const b = nodes.get(f.to)!;
            return (
              <Pill
                key={key(f.from, f.to)}
                x={(a.x + b.x) / 2}
                y={(a.y + b.y) / 2 - (a.y === b.y ? NODE_H / 2 + 22 : 0)}
                text={f.label!}
                className={`flow ${f.kind}`}
              />
            );
          })}
          {(step.callouts ?? []).map((c) => {
            const n = nodes.get(c.node);
            if (!n || !shown.has(c.node)) return null;
            return (
              <Pill
                key={`c-${c.node}`}
                x={n.x}
                y={n.y + NODE_H / 2 + 24}
                text={c.text}
                className={`callout tone-${c.tone ?? "cyan"}`}
              />
            );
          })}
        </g>
      </svg>
    );
  }
);

export default Stage;
