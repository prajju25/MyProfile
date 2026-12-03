import React from "react";
import { QuizOption } from "../model/learnTypes";

type Props = {
  question: string;
  options: Array<QuizOption>;
  picked: number | null;
  onPick: (index: number) => void;
};

const optionState = (option: QuizOption, index: number, picked: number | null): string => {
  if (picked === null) return "";
  if (option.correct) return " right";
  return index === picked ? " wrong" : " faded";
};

const Feedback = ({ options, picked }: { options: Array<QuizOption>; picked: number }) => {
  const chosen = options[picked];
  const best = options.find((o) => o.correct);
  return (
    <p className={`ll-feedback ${chosen.correct ? "right" : "wrong"}`} role="status">
      <strong>{chosen.correct ? "Spot on. " : "Not quite. "}</strong>
      {chosen.why}
      {!chosen.correct && best && (
        <span className="muted">
          {" "}
          The better call: <em>{best.text}</em> — the next step shows why.
        </span>
      )}
    </p>
  );
};

/** "Your call" question on a problem step: pick once, get instant feedback. */
const Quiz = ({ question, options, picked, onPick }: Props) => (
  <div className="ll-quiz">
    <span className="ll-quiz-label mono">YOUR CALL</span>
    <p className="ll-quiz-q">{question}</p>
    <div className="ll-options">
      {options.map((o, i) => (
        <button
          type="button"
          key={o.text}
          className={`ll-option${optionState(o, i, picked)}`}
          disabled={picked !== null}
          aria-pressed={picked === i}
          onClick={() => onPick(i)}
        >
          <span className="ll-option-key mono">{String.fromCharCode(65 + i)}</span>
          {o.text}
        </button>
      ))}
    </div>
    {picked !== null && <Feedback options={options} picked={picked} />}
  </div>
);

export default Quiz;
