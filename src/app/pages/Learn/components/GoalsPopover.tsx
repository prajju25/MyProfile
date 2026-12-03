import React, { useCallback, useRef, useState } from "react";
import { useDismiss } from "../../../hooks/useDismiss";

type Goal = { text: string; step: number };

/** "GOALS 3/5" button with the lesson's learning goals, ticked as steps are reached. */
const GoalsPopover = ({ goals, reached }: { goals: Array<Goal>; reached: number }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const done = goals.filter((g) => reached >= g.step).length;

  return (
    <div className="ll-goals" ref={ref}>
      <button type="button" className="ll-goals-btn mono" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        GOALS {done}/{goals.length} {open ? "▴" : "▾"}
      </button>
      {open && (
        <div className="ll-goals-pop panel">
          <span className="mono muted">YOU'LL LEARN</span>
          <ul>
            {goals.map((g) => (
              <li key={g.text} className={reached >= g.step ? "done" : ""}>
                {g.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default GoalsPopover;
