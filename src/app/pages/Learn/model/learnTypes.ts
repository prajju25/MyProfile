import type { IconName } from "../../../Components/Icons";

export type Tone = "cyan" | "violet" | "green" | "amber" | "pink" | "red";

export type StageNode = {
  id: string;
  label: string;
  sub?: string;
  icon: IconName;
  x: number;
  y: number;
  tone: Tone;
};

export type StageEdge = { from: string; to: string; optional?: boolean };

export type FlowKind = "request" | "response" | "handshake" | "hit" | "miss";
export type Flow = { from: string; to: string; kind: FlowKind; label?: string };

export type QuizOption = { text: string; correct?: boolean; why: string };

export type CodeSnippet = { lang: string; label?: string; lines: Array<string> };
export type CodeBlock = { title: string; note?: string; snippets: Array<CodeSnippet> };

export type StepKind = "problem" | "solution" | "concept" | "recap" | "brief" | "interview";

export type LessonStep = {
  kind: StepKind;
  title: string;
  body: Array<string>;
  show: Array<string>;
  focus?: Array<string>;
  warn?: Array<string>;
  dim?: Array<string>;
  nodeSub?: Record<string, string>;
  /** Per-step title override, e.g. the value an array cell holds right now. */
  nodeLabel?: Record<string, string>;
  flows?: Array<Flow>;
  callouts?: Array<{ node: string; text: string; tone?: Tone }>;
  metrics?: Record<string, string>;
  quiz?: { question: string; options: Array<QuizOption> };
  answer?: Array<string>;
  code?: CodeBlock;
  keyIdea?: string;
  goodToKnow?: string;
  caseLink?: boolean;
};

export type Lesson = {
  id: string;
  kind: "lesson" | "case";
  track: string;
  module: string;
  title: string;
  subtitle: string;
  minutes: number;
  level: string;
  caseId?: string;
  lessonIds?: Array<string>;
  learn: Array<{ text: string; step: number }>;
  metrics: Array<{ id: string; label: string }>;
  nodes: Array<StageNode>;
  edges: Array<StageEdge>;
  steps: Array<LessonStep>;
};

export type TrackLesson = {
  id: string;
  title: string;
  summary?: string;
  minutes?: number;
  level?: string;
  status: "ready" | "soon";
  caseId?: string;
  lessonIds?: Array<string>;
};

export type Track = {
  id: string;
  title: string;
  intro: string;
  modules: Array<{ id: string; title: string; lessons: Array<TrackLesson> }>;
  realWorld: { title: string; intro: string; cases: Array<TrackLesson> };
};

export type TrackSummary = {
  id: string;
  title: string;
  tagline: string;
  status: "live" | "soon";
  tone: Tone;
};
