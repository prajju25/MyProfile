import React from "react";

// Inline formatter for lesson copy: **bold**, *italic*, `code`. Everything else is plain text.

const TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;

const renderToken = (part: string, key: number) => {
  if (part.startsWith("**")) return <strong key={key}>{part.slice(2, -2)}</strong>;
  if (part.startsWith("`")) return <code key={key}>{part.slice(1, -1)}</code>;
  if (part.startsWith("*")) return <em key={key}>{part.slice(1, -1)}</em>;
  return <React.Fragment key={key}>{part}</React.Fragment>;
};

const RichText = ({ text }: { text: string }) => <>{text.split(TOKEN).filter(Boolean).map(renderToken)}</>;

export default RichText;
