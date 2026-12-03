import React, { useState } from "react";
import RichText from "./RichText";

/** Interview step: think first, then reveal the model answer. */
const AnswerReveal = ({ answer }: { answer: Array<string> }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="ll-answer">
      <button type="button" className="mini-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {open ? "HIDE MODEL ANSWER" : "REVEAL MODEL ANSWER"}
      </button>
      {open &&
        answer.map((a) => (
          <p key={a}>
            <RichText text={a} />
          </p>
        ))}
    </div>
  );
};

export default AnswerReveal;
