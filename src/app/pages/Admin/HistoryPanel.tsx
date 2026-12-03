import React from "react";
import { HistoryVersion } from "./adminApi";

/** Last saved versions of the current document, each restorable. */
const HistoryPanel = ({ versions, onRestore }: { versions: Array<HistoryVersion>; onRestore: (v: HistoryVersion) => void }) => (
  <div className="panel history">
    <span className="mono small muted">LAST {versions.length} SAVED VERSIONS (BEFORE EACH SAVE)</span>
    {versions.length === 0 && <p className="muted">No history yet — it starts with your first save.</p>}
    {versions.map((v) => (
      <div className="history-row" key={v.key}>
        <span>{new Date(v.savedAt).toLocaleString()}</span>
        <button type="button" className="mini-btn" onClick={() => onRestore(v)}>
          RESTORE
        </button>
      </div>
    ))}
  </div>
);

export default HistoryPanel;
