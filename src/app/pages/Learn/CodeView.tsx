import React, { useEffect, useRef, useState } from "react";
import { CodeBlock } from "./learnTypes";

export const LANG_LABEL: Record<string, string> = {
  node: "Node.js",
  react: "React",
  java: "Java",
  python: "Python",
  nginx: "Nginx",
  browser: "Browser JS",
  http: "HTTP",
  yaml: "YAML",
};

const PREF_KEY = "pk-learn-lang";
const readPref = () => {
  try {
    return localStorage.getItem(PREF_KEY) || "node";
  } catch {
    return "node";
  }
};
const writePref = (lang: string) => {
  try {
    localStorage.setItem(PREF_KEY, lang);
  } catch {
    // ignore
  }
};

const KEYWORDS: Record<string, string> = {
  js: "const|let|var|function|return|if|else|for|of|in|while|await|async|import|from|export|new|try|catch|throw|class|extends|true|false|null|undefined|typeof",
  java: "public|private|protected|static|final|class|new|return|if|else|for|while|try|catch|throw|throws|import|package|void|null|true|false|this|var",
  python: "def|return|if|else|elif|for|in|while|import|from|as|try|except|raise|with|class|None|True|False|and|or|not|pass|continue",
  conf: "server|location|upstream|listen|proxy_pass|return|root|include",
};
const family = (lang: string) =>
  ["node", "react", "browser"].includes(lang) ? "js" : lang === "java" ? "java" : lang === "python" ? "python" : "conf";
const hashComments = (lang: string) => ["python", "nginx", "yaml", "http"].includes(lang) || lang === "java";

// Small, safe highlighter: produces React spans, never HTML strings.
const highlight = (line: string, lang: string) => {
  const fam = family(lang);
  const comment = lang === "java" ? "\\/\\/.*$|^\\s*#.*$" : hashComments(lang) ? "(?:^|\\s)#.*$" : "\\/\\/.*$";
  const re = new RegExp(
    `(${comment})|("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|\`(?:[^\`\\\\]|\\\\.)*\`)|\\b(${KEYWORDS[fam]})\\b|(@\\w+)|\\b(\\d[\\d_.]*)\\b`,
    "g"
  );
  const out: Array<React.ReactNode> = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "a" : "n";
    out.push(
      <span key={m.index} className={`tk-${cls}`}>
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
};

export const useCodeLang = (block?: CodeBlock) => {
  const [pref, setPref] = useState(readPref);
  const available = block?.snippets.map((s) => s.lang) ?? [];
  const lang = available.includes(pref) ? pref : available[0];
  const choose = (l: string) => {
    setPref(l);
    writePref(l);
  };
  return { lang, choose };
};

export const CodeTabs = ({ block, lang, onChoose }: { block: CodeBlock; lang: string; onChoose: (l: string) => void }) => (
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
        {s.label ?? LANG_LABEL[s.lang] ?? s.lang}
      </button>
    ))}
  </div>
);

export const CodePane = ({ block, lang }: { block: CodeBlock; lang: string }) => {
  const snippet = block.snippets.find((s) => s.lang === lang) ?? block.snippets[0];
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked — nothing else to do
    }
  };
  return (
    <div className="cv-pane">
      <button type="button" className="mini-btn cv-copy" onClick={copy}>
        {copied ? "COPIED ✓" : "COPY"}
      </button>
      <pre className="cv-pre" role="tabpanel" aria-label={snippet.label ?? LANG_LABEL[snippet.lang]}>
        <code>
          {snippet.lines.map((line, i) => (
            <span className="cv-line" key={i}>
              <span className="cv-ln" aria-hidden="true">
                {i + 1}
              </span>
              <span>{highlight(line, snippet.lang)}</span>
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
};

export const CodeModal = ({
  block,
  lang,
  onChoose,
  onClose,
}: {
  block: CodeBlock;
  lang: string;
  onChoose: (l: string) => void;
  onClose: () => void;
}) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="cv-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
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
