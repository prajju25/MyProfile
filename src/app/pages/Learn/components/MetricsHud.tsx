import React from "react";

type Props = {
  metrics: Array<{ id: string; label: string }>;
  values: Record<string, string>;
  previous: Record<string, string>;
};

/** Compact metric chips laid over the top of the diagram; changed values light up. */
const MetricsHud = ({ metrics, values, previous }: Props) => (
  <div className="ll-hud" aria-label="Metrics">
    {metrics.map((m) => {
      const value = values[m.id];
      const changed = value !== undefined && value !== previous[m.id];
      const cls = ["ll-chip", changed && "changed", m.id === "total" && "total"].filter(Boolean).join(" ");
      return (
        <div key={m.id} className={cls}>
          <span className="mono">{m.label.toUpperCase()}</span>
          <strong key={value}>{value ?? "—"}</strong>
        </div>
      );
    })}
  </div>
);

export default MetricsHud;
