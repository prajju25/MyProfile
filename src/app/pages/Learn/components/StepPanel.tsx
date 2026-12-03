import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LessonStep } from "../model/learnTypes";
import { STEP_KIND_LABEL } from "../model/theme";
import AnswerReveal from "./AnswerReveal";
import Callout from "./Callout";
import { CaseCard, CodeCard } from "./LinkCards";
import Quiz from "./Quiz";
import RichText from "./RichText";
import SizeControls, { SectionSize } from "./SizeControls";

type Props = {
  step: LessonStep;
  next?: LessonStep;
  index: number;
  size: SectionSize;
  onSize: (size: SectionSize) => void;
  onBack: () => void;
  onNext: () => void;
  onOpenCode: () => void;
  finishTo: string;
  caseLink?: { to: string; title: string };
};

const isReveal = (step: LessonStep, next?: LessonStep) => step.kind === "problem" && next?.kind === "solution";

const NextButton = ({ step, next, onNext, finishTo }: Pick<Props, "step" | "next" | "onNext" | "finishTo">) => {
  if (!next) {
    return (
      <Link className="btn primary" to={finishTo}>
        FINISH · BACK TO TRACK
      </Link>
    );
  }
  const reveal = isReveal(step, next);
  return (
    <button type="button" className={`btn primary${reveal ? " btn-reveal" : ""}`} onClick={onNext}>
      {reveal ? "REVEAL THE SOLUTION" : "NEXT"} →
    </button>
  );
};

/** Explanation for the current step: copy, quiz, code, callouts and navigation. */
const StepPanel = (props: Props) => {
  const { step, next, index, size, onSize, onBack, onOpenCode, caseLink } = props;
  const [picked, setPicked] = useState<number | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // A new step starts with an unanswered quiz, scrolled to the top.
  useEffect(() => {
    setPicked(null);
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step]);

  return (
    <div className={`ll-panel panel kind-${step.kind} size-${size} side-right`}>
      <div className="ll-panel-head">
        <span className={`ll-kind mono kind-${step.kind}`}>{STEP_KIND_LABEL[step.kind].toUpperCase()}</span>
        <SizeControls size={size} onSize={onSize} side="right" />
      </div>
      <div className="ll-panel-body" key={index} ref={bodyRef}>
        <h2 className="ll-step-title">{step.title}</h2>
        {step.body.map((p) => (
          <p key={p}>
            <RichText text={p} />
          </p>
        ))}
        {step.quiz && <Quiz question={step.quiz.question} options={step.quiz.options} picked={picked} onPick={setPicked} />}
        {step.answer && <AnswerReveal answer={step.answer} />}
        {step.code && <CodeCard block={step.code} onOpen={onOpenCode} />}
        {step.keyIdea && <Callout variant="key" text={step.keyIdea} />}
        {step.goodToKnow && <Callout variant="good" text={step.goodToKnow} />}
        {step.caseLink && caseLink && <CaseCard to={caseLink.to} title={caseLink.title} />}
      </div>
      <div className="ll-panel-foot">
        {next && <p className="ll-up-next mono muted">UP NEXT · {next.title}</p>}
        <div className="ll-nav">
          <button type="button" className="btn ghost" disabled={index === 0} onClick={onBack}>
            ← BACK
          </button>
          <NextButton {...props} />
        </div>
        <p className="ll-keys mono muted">← → STEP · R REPLAY · SPACE PAUSE · ESC RESTORE</p>
      </div>
    </div>
  );
};

export default StepPanel;
