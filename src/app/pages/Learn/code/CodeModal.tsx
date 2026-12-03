import React, { useEffect, useRef } from "react";
import { CodeBlock } from "../model/learnTypes";
import { CodePane, CodeTabs } from "./CodeParts";

type Props = {
  block: CodeBlock;
  lang: string;
  onChoose: (lang: string) => void;
  onClose: () => void;
};

/** Large code viewer: language tabs, highlighted code, copy. Esc / backdrop click closes. */
const CodeModal = ({ block, lang, onChoose, onClose }: Props) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="cv-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cv-modal panel" role="dialog" aria-modal="true" aria-labelledby="cv-title">
        <div className="cv-head">
          <div className="stack-xs">
            <span className="mono small accent">CODE</span>
            <h2 id="cv-title" className="cv-title">
              {block.title}
            </h2>
          </div>
          <button type="button" ref={closeRef} className="mini-btn" onClick={onClose}>
            CLOSE ✕
          </button>
        </div>
        {block.note && <p className="muted cv-note">{block.note}</p>}
        <CodeTabs block={block} lang={lang} onChoose={onChoose} />
        <CodePane block={block} lang={lang} />
      </div>
    </div>
  );
};

export default CodeModal;
