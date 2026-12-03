import React from "react";
import { tokenPattern } from "./languages";

// Small, safe syntax highlighter: returns React nodes, never HTML strings.

const TOKEN_CLASS = ["c", "s", "k", "a", "n"]; // comment, string, keyword, annotation, number

const tokenClass = (match: RegExpExecArray): string => {
  const group = match.slice(1).findIndex((g) => g !== undefined);
  return TOKEN_CLASS[group] ?? "n";
};

export const highlightLine = (line: string, lang: string): Array<React.ReactNode> => {
  const re = tokenPattern(lang);
  const out: Array<React.ReactNode> = [];
  let last = 0;
  for (let m = re.exec(line); m !== null; m = re.exec(line)) {
    if (m[0].length === 0) {
      re.lastIndex++;
      continue;
    }
    if (m.index > last) out.push(line.slice(last, m.index));
    out.push(
      <span key={m.index} className={`tk-${tokenClass(m)}`}>
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
};
