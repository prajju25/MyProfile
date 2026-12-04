import React, { forwardRef, useImperativeHandle, useLayoutEffect, useMemo, useRef } from "react";
import Icon from "../../../Components/Icons";
import { Flow, StageNode } from "../model/learnTypes";
import { activeFlows, edgeKey, edgeView, flowLabels, nodeState, nodeSubtitle, nodeTitle, packetWindow } from "../model/stageModel";
import { StageHandle, StageProps } from "./stageHandle";

// Flat SVG diagram. Packets use native SVG animation (SMIL); node states are CSS classes.

export const VIEW_W = 1000;
export const VIEW_H = 540;
const NODE_W = 136;
const NODE_H = 92;

type NodeMap = Map<string, StageNode>;

const Packet = ({ flow, index, count, nodes }: { flow: Flow; index: number; count: number; nodes: NodeMap }) => {
  const a = nodes.get(flow.from);
  const b = nodes.get(flow.to);
  if (!a || !b) return null;
  const { total, start, end } = packetWindow(index, count);
  const dur = `${total}s`;
  const s = start.toFixed(4);
  const e = end.toFixed(4);
  return (
    <circle r="8" className={`st-packet ${flow.kind}`} opacity="0">
      <animateMotion
        dur={dur}
        repeatCount="indefinite"
        path={`M${a.x},${a.y} L${b.x},${b.y}`}
        keyPoints="0;0;1;1"
        keyTimes={`0;${s};${e};1`}
        calcMode="linear"
      />
      <animate attributeName="opacity" dur={dur} repeatCount="indefinite" values="0;1;0" keyTimes={`0;${s};${e}`} calcMode="discrete" />
    </circle>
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

type NodeBoxProps = { node: StageNode; state: string; title: string; sub: string };

const NodeBox = ({ node, state, title, sub }: NodeBoxProps) => (
  <g className={`st-node ${state} tone-${node.tone}`} transform={`translate(${node.x},${node.y})`}>
    <g className="st-node-inner">
      {(state === "focus" || state === "warn") && (
        <rect className="st-ring" x={-NODE_W / 2 - 8} y={-NODE_H / 2 - 8} width={NODE_W + 16} height={NODE_H + 16} rx={20} />
      )}
      <rect className="st-box" x={-NODE_W / 2} y={-NODE_H / 2} width={NODE_W} height={NODE_H} rx={16} />
      <rect className="st-chip" x={-18} y={-NODE_H / 2 + 10} width={36} height={36} rx={10} />
      <g transform={`translate(-11,${-NODE_H / 2 + 17})`} className="st-icon">
        <Icon name={node.icon} size={22} strokeWidth={1.8} />
      </g>
      <text className="st-label" x={0} y={18} textAnchor="middle">
        {title}
      </text>
      {sub && (
        <text className="st-sub" x={0} y={35} textAnchor="middle">
          {sub}
        </text>
      )}
    </g>
  </g>
);

const StageSvg = forwardRef<StageHandle, StageProps>(({ lesson, step, stepIndex, paused }, ref) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const nodes: NodeMap = useMemo(() => new Map(lesson.nodes.map((n) => [n.id, n])), [lesson]);
  const flows = activeFlows(step);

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

  return (
    <svg ref={svgRef} className="stage-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={`Diagram: ${step.title}`}>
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
          const view = edgeView(e, step, flows);
          const cls = ["st-edge", view.visible && "on", view.active && "active"].filter(Boolean).join(" ");
          return <line key={edgeKey(e.from, e.to)} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={cls} />;
        })}
      </g>

      <g className="st-packets" key={stepIndex}>
        {flows.map((f, i) => (
          <Packet key={`${f.from}-${f.to}-${i}`} flow={f} index={i} count={flows.length} nodes={nodes} />
        ))}
      </g>

      <g className="st-nodes">
        {lesson.nodes.map((n) => (
          <NodeBox
            key={n.id}
            node={n}
            state={nodeState(step, n.id)}
            title={nodeTitle(lesson, step, n.id)}
            sub={nodeSubtitle(lesson, step, n.id)}
          />
        ))}
      </g>

      <g className="st-labels" key={`labels-${stepIndex}`}>
        {flowLabels(flows).map((f) => {
          const a = nodes.get(f.from);
          const b = nodes.get(f.to);
          if (!a || !b) return null;
          const lift = a.y === b.y ? NODE_H / 2 + 22 : 0;
          return (
            <Pill
              key={edgeKey(f.from, f.to)}
              x={(a.x + b.x) / 2}
              y={(a.y + b.y) / 2 - lift}
              text={f.label ?? ""}
              className={`flow ${f.kind}`}
            />
          );
        })}
        {(step.callouts ?? []).map((c) => {
          const n = nodes.get(c.node);
          if (!n || nodeState(step, c.node) === "off") return null;
          return (
            <Pill key={`c-${c.node}`} x={n.x} y={n.y + NODE_H / 2 + 24} text={c.text} className={`callout tone-${c.tone ?? "cyan"}`} />
          );
        })}
      </g>
    </svg>
  );
});

StageSvg.displayName = "StageSvg";

export default StageSvg;
