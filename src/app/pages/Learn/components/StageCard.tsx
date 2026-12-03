import React, { Suspense, forwardRef, lazy } from "react";
import { Lesson } from "../model/learnTypes";
import StageSvg from "../stage/StageSvg";
import { StageHandle } from "../stage/stageHandle";
import MetricsHud from "./MetricsHud";
import { SectionSize } from "./SizeControls";
import { Legend, StageControls, StageView, ViewToggle } from "./StageToolbar";

// Three.js is only downloaded when someone switches to the 3D view.
const Stage3D = lazy(() => import(/* webpackChunkName: "stage3d" */ "../stage/Stage3D"));

type Props = {
  lesson: Lesson;
  index: number;
  view: StageView;
  onView: (view: StageView) => void;
  paused: boolean;
  onTogglePause: () => void;
  onReplay: () => void;
  size: SectionSize;
  onSize: (size: SectionSize) => void;
};

/** The diagram, with metrics, view switch, legend and controls overlaid on its edges. */
const StageCard = forwardRef<StageHandle, Props>(
  ({ lesson, index, view, onView, paused, onTogglePause, onReplay, size, onSize }, ref) => {
    const step = lesson.steps[index];
    const previous = index > 0 ? (lesson.steps[index - 1].metrics ?? {}) : {};
    const stageProps = { lesson, step, stepIndex: index, paused };

    return (
      <div className={`ll-stage panel size-${size} side-left`}>
        <div className="ll-canvas">
          {view === "3d" ? (
            <Suspense fallback={<div className="st3-loading mono">LOADING 3D…</div>}>
              <Stage3D ref={ref} {...stageProps} onFail={() => onView("2d")} />
            </Suspense>
          ) : (
            <StageSvg ref={ref} {...stageProps} />
          )}
          <div className="ll-overlay top">
            <ViewToggle view={view} onView={onView} />
            <MetricsHud metrics={lesson.metrics} values={step.metrics ?? {}} previous={previous} />
          </div>
          <div className="ll-overlay bottom">
            <Legend />
            <StageControls paused={paused} onReplay={onReplay} onTogglePause={onTogglePause} size={size} onSize={onSize} />
          </div>
        </div>
      </div>
    );
  }
);

StageCard.displayName = "StageCard";

export default StageCard;
