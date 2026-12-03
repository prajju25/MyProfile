import React from "react";
import RichText from "./RichText";

type Variant = "key" | "good";
const TITLE: Record<Variant, string> = { key: "KEY IDEA", good: "GOOD TO KNOW" };

const Callout = ({ variant, text }: { variant: Variant; text: string }) => (
  <div className={`ll-callout ${variant}`}>
    <span className="mono">{TITLE[variant]}</span>
    <p>
      <RichText text={text} />
    </p>
  </div>
);

export default Callout;
