import React from "react";

// Inline formatter for lesson copy: **bold**, *italic*, `code`. Everything else is plain text.
// Markers must hug their text (no space inside) and can't sit mid-word, so a lone asterisk
// as in "A* search" or "*123#" stays literal, and bold text may itself end in one ("**A***").
const BOLD = String.raw`(?<!\w)\*\*(?=\S)(?:[^*]|\*(?!\*))*?(?:[^\s*]|\S\*)\*\*(?!\*)`;
const ITALIC = String.raw`(?<![\w*])\*(?=[^\s*])[^*]+?(?<=[^\s*])\*(?![\w*])`;
const TOKEN = new RegExp(`(${BOLD}|${ITALIC}|\`[^\`]+\`)`, "g");

const renderToken = (part: string, key: number) => {
  if (part.startsWith("**")) return <strong key={key}>{part.slice(2, -2)}</strong>;
  if (part.startsWith("`")) return <code key={key}>{part.slice(1, -1)}</code>;
  if (part.startsWith("*")) return <em key={key}>{part.slice(1, -1)}</em>;
  return <React.Fragment key={key}>{part}</React.Fragment>;
};

const RichText = ({ text }: { text: string }) => <>{text.split(TOKEN).filter(Boolean).map(renderToken)}</>;

export default RichText;
