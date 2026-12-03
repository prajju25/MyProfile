import React from "react";

const dotClass = (i: number, active: number): string => {
  if (i === active) return "on";
  return i < active ? "done" : "";
};

/** Row of progress dots: past ones filled, the current one highlighted. */
const ProgressDots = ({ ids, active }: { ids: Array<string>; active: number }) => (
  <div className="story-dots" aria-hidden="true">
    {ids.map((id, i) => (
      <span key={id} className={dotClass(i, active)} />
    ))}
  </div>
);

export default ProgressDots;
