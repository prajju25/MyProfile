import React, { useRef } from "react";
import type { ContentDoc } from "../../hooks/useContent";
import { DocSource } from "./adminApi";

export const ADMIN_TABS: ReadonlyArray<{ doc: ContentDoc; label: string }> = [
  { doc: "profile", label: "PROFILE" },
  { doc: "apps", label: "APPS" },
];

const saveLabel = (saving: boolean, dirty: boolean): string => {
  if (saving) return "SAVING…";
  return dirty ? "SAVE & PUBLISH" : "SAVED";
};

type Props = {
  tab: ContentDoc;
  onTab: (doc: ContentDoc) => void;
  isDirty: (doc: ContentDoc) => boolean;
  source?: DocSource;
  historyOpen: boolean;
  saving: boolean;
  onExport: () => void;
  onImport: (file?: File) => void;
  onToggleHistory: () => void;
  onDiscard: () => void;
  onSave: () => void;
};

/** Document tabs plus export / import / history / discard / save. */
const AdminToolbar = (props: Props) => {
  const { tab, onTab, isDirty, source, historyOpen, saving } = props;
  const importRef = useRef<HTMLInputElement>(null);
  const dirty = isDirty(tab);

  return (
    <div className="admin-toolbar panel">
      <div className="filters" role="tablist" aria-label="Document">
        {ADMIN_TABS.map((t) => (
          <button
            key={t.doc}
            type="button"
            role="tab"
            aria-selected={tab === t.doc}
            className={`chip-btn mono${tab === t.doc ? " on" : ""}`}
            onClick={() => onTab(t.doc)}
          >
            {t.label}
            {isDirty(t.doc) && <span className="dirty-dot" aria-label="unsaved changes" />}
          </button>
        ))}
      </div>
      <span className="mono small muted source-note">
        {source === "file" ? "SHOWING BUNDLED JSON · FIRST SAVE MOVES IT TO NETLIFY BLOBS" : "LIVE DATA · NETLIFY BLOBS"}
      </span>
      <div className="row-actions">
        <button type="button" className="mini-btn" onClick={props.onExport}>
          EXPORT
        </button>
        <button type="button" className="mini-btn" onClick={() => importRef.current?.click()}>
          IMPORT
        </button>
        <input
          ref={importRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            props.onImport(e.target.files?.[0]);
            e.target.value = ""; // allow importing the same file again
          }}
        />
        <button type="button" className="mini-btn" onClick={props.onToggleHistory}>
          {historyOpen ? "HIDE HISTORY" : "HISTORY"}
        </button>
        <button type="button" className="mini-btn" disabled={!dirty} onClick={props.onDiscard}>
          DISCARD
        </button>
        <button type="button" className="btn primary save-btn" disabled={!dirty || saving} onClick={props.onSave}>
          {saveLabel(saving, dirty)}
        </button>
      </div>
    </div>
  );
};

export default AdminToolbar;
