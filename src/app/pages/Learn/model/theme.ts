import { FlowKind, StepKind, Tone } from "./learnTypes";

// One palette for both renderers (CSS uses the same values in learn.css).
export const TONE_HEX: Record<Tone, string> = {
  cyan: "#39e6ff",
  violet: "#a77bff",
  green: "#4bffb0",
  amber: "#ffb547",
  pink: "#ff6fb5",
  red: "#ff5c7a",
};

export const FLOW_HEX: Record<FlowKind, string> = {
  request: "#ffb547",
  response: "#4bffb0",
  hit: "#39e6ff",
  miss: "#ff5c7a",
  handshake: "#a77bff",
};

export const WARN_HEX = TONE_HEX.red;

export const FLOW_LEGEND: ReadonlyArray<{ kind: FlowKind; label: string }> = [
  { kind: "request", label: "request" },
  { kind: "response", label: "response" },
  { kind: "hit", label: "cache hit" },
  { kind: "miss", label: "miss / purge" },
  { kind: "handshake", label: "event" },
];

export const STEP_KIND_LABEL: Record<StepKind, string> = {
  problem: "Problem",
  solution: "Solution",
  concept: "Concept",
  recap: "Recap",
  brief: "The brief",
  interview: "Interview",
};

/** "#39e6ff" → 0x39e6ff, for Three.js colours. */
export const hexToNumber = (hex: string): number => Number.parseInt(hex.slice(1), 16);
