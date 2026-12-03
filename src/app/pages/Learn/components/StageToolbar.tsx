import React from "react";
import { FLOW_LEGEND } from "../model/theme";
import SizeControls, { SectionSize } from "./SizeControls";

export type StageView = "2d" | "3d";
export const STAGE_VIEWS: ReadonlyArray<StageView> = ["2d", "3d"];

export const ViewToggle = ({ view, onView }: { view: StageView; onView: (v: StageView) => void }) => (
  <div className="ll-view mono" role="group" aria-label="Diagram style">
    {STAGE_VIEWS.map((v) => (
      <button
        type="button"
        key={v}
        className={view === v ? "on" : ""}
        aria-pressed={view === v}
        title={v === "3d" ? "3D — drag to rotate, scroll to zoom" : "Flat diagram"}
        onClick={() => onView(v)}
      >
        {v.toUpperCase()}
      </button>
    ))}
  </div>
);

export const Legend = () => (
  <div className="ll-legend mono" aria-hidden="true">
    {FLOW_LEGEND.map((l) => (
      <span key={l.kind} className={`lg ${l.kind}`}>
        {l.label}
      </span>
    ))}
  </div>
);

type ControlsProps = {
  paused: boolean;
  onReplay: () => void;
  onTogglePause: () => void;
  size: SectionSize;
  onSize: (size: SectionSize) => void;
};

export const StageControls = ({ paused, onReplay, onTogglePause, size, onSize }: ControlsProps) => (
  <div className="ll-controls">
    <button type="button" className="mini-btn icon" aria-label="Replay this step (R)" title="Replay (R)" onClick={onReplay}>
      ↺
    </button>
    <button
      type="button"
      className="mini-btn icon"
      aria-label={paused ? "Play animation (Space)" : "Pause animation (Space)"}
      title={paused ? "Play (Space)" : "Pause (Space)"}
      onClick={onTogglePause}
    >
      {paused ? "▶" : "❚❚"}
    </button>
    <SizeControls size={size} onSize={onSize} side="left" />
  </div>
);
