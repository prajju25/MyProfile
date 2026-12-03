import React from "react";

export type SectionSize = "normal" | "half" | "full";

type Props = { size: SectionSize; onSize: (size: SectionSize) => void; side: "left" | "right" };

/** Half-window / full-window / restore buttons for an expandable section. */
const SizeControls = ({ size, onSize, side }: Props) => (
  <div className="ll-size" role="group" aria-label="Section size">
    {size !== "half" && (
      <button
        type="button"
        className="mini-btn icon btn-half"
        aria-label="Expand to half the window"
        title="Half window"
        onClick={() => onSize("half")}
      >
        {side === "left" ? "◧" : "◨"}
      </button>
    )}
    {size !== "full" && (
      <button type="button" className="mini-btn icon" aria-label="Expand to full window" title="Full window" onClick={() => onSize("full")}>
        ⤢
      </button>
    )}
    {size !== "normal" && (
      <button type="button" className="mini-btn icon" aria-label="Restore size (Esc)" title="Restore (Esc)" onClick={() => onSize("normal")}>
        ✕
      </button>
    )}
  </div>
);

export default SizeControls;
