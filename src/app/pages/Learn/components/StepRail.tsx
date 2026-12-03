import React from "react";
import { Lesson } from "../model/learnTypes";
import { STEP_KIND_LABEL } from "../model/theme";
import GoalsPopover from "./GoalsPopover";

type Props = {
  lesson: Lesson;
  index: number;
  reached: number;
  onGo: (index: number) => void;
};

/**
 * Slim progress bar under the diagram. Each segment is a step button; on hover or
 * keyboard focus the rail expands (over the diagram, so nothing reflows) to show numbers.
 */
const StepRail = ({ lesson, index, reached, onGo }: Props) => {
  const step = lesson.steps[index];
  return (
    <nav className="ll-rail panel" aria-label="Steps">
      <span className="ll-rail-meta mono">
        <span>
          {index + 1}/{lesson.steps.length}
        </span>
        <span className={`ll-rail-kind kind-${step.kind}`}>{STEP_KIND_LABEL[step.kind].toUpperCase()}</span>
      </span>
      <ol className="ll-rail-track">
        {lesson.steps.map((s, i) => {
          const cls = ["ll-seg", `kind-${s.kind}`, i === index && "on", i < reached && "done"].filter(Boolean).join(" ");
          return (
            <li key={s.title}>
              <button
                type="button"
                className={cls}
                aria-current={i === index ? "step" : undefined}
                aria-label={`Step ${i + 1}: ${s.title}`}
                title={s.title}
                onClick={() => onGo(i)}
              >
                <span className="ll-seg-num">{i + 1}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <GoalsPopover goals={lesson.learn} reached={reached} />
    </nav>
  );
};

export default StepRail;
