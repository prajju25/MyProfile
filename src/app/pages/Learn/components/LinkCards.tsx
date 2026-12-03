import React from "react";
import { Link } from "react-router-dom";
import { CodeBlock } from "../model/learnTypes";
import { langLabel } from "../code/languages";

/** Opens the code modal for the current step. */
export const CodeCard = ({ block, onOpen }: { block: CodeBlock; onOpen: () => void }) => {
  const langs = block.snippets.map((s) => langLabel(s.lang, s.label).split(" ·")[0]).join(" · ");
  return (
    <button type="button" className="ll-code-card" onClick={onOpen}>
      <span className="ll-code-icon mono" aria-hidden="true">
        {"</>"}
      </span>
      <span className="ll-code-text">
        <strong>{block.title}</strong>
        <span className="mono">{langs}</span>
      </span>
      <span className="mono accent ll-code-open">OPEN ⤢</span>
    </button>
  );
};

/** Jump from a lesson to its real-world case file. */
export const CaseCard = ({ to, title }: { to: string; title: string }) => (
  <Link className="ll-case-card" to={to}>
    <span className="mono violet-text">REAL-WORLD PROBLEM</span>
    <strong>{title}</strong>
    <span className="muted">Put this lesson to work on a real product — plus an interview round.</span>
    <span className="mono accent">OPEN CASE FILE →</span>
  </Link>
);
