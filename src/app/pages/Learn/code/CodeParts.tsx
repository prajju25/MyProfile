import React, { useState } from "react";
import { CodeBlock } from "../model/learnTypes";
import { langLabel } from "./languages";
import { highlightLine } from "./highlight";

type LangProps = { block: CodeBlock; lang: string };

export const CodeTabs = ({ block, lang, onChoose }: LangProps & { onChoose: (lang: string) => void }) => (
  <div className="cv-tabs" role="tablist" aria-label="Language">
    {block.snippets.map((s) => (
      <button
        type="button"
        role="tab"
        key={s.lang}
        aria-selected={s.lang === lang}
        className={`cv-tab mono${s.lang === lang ? " on" : ""}`}
        onClick={() => onChoose(s.lang)}
      >
        {langLabel(s.lang, s.label)}
      </button>
    ))}
  </div>
);

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked (insecure context / permissions) — nothing else to do
    }
  };
  return (
    <button type="button" className="mini-btn cv-copy" onClick={copy}>
      {copied ? "COPIED ✓" : "COPY"}
    </button>
  );
};

export const CodePane = ({ block, lang }: LangProps) => {
  const snippet = block.snippets.find((s) => s.lang === lang) ?? block.snippets[0];
  return (
    <div className="cv-pane">
      <CopyButton text={snippet.lines.join("\n")} />
      <pre className="cv-pre" role="tabpanel" aria-label={langLabel(snippet.lang, snippet.label)}>
        <code>
          {snippet.lines.map((line, i) => (
            // Lines are positional, so the index is a stable key for a given snippet.
            <span className="cv-line" key={i}>
              <span className="cv-ln" aria-hidden="true">
                {i + 1}
              </span>
              <span>{highlightLine(line, snippet.lang)}</span>
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
};
