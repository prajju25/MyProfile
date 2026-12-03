import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ContentDoc, primeContent } from "../../hooks/useContent";
import { Loading } from "../../Components/StatusPanel";
import ProfileEditor from "./ProfileEditor";
import AppsEditor from "./AppsEditor";
import AdminLogin from "./AdminLogin";
import AdminToolbar from "./AdminToolbar";
import HistoryPanel from "./HistoryPanel";
import {
  AdminDocs,
  AdminError,
  DocSource,
  HistoryVersion,
  adminApi,
  downloadJson,
  rememberPassword,
  storedPassword,
} from "./adminApi";

type Toast = { kind: "ok" | "error"; text: string } | null;

const FILE_NAMES: Record<ContentDoc, string> = { profile: "myProfile.json", apps: "myApps.json" };

// Apps are shown in list order, so persist that order explicitly.
const normalise = <K extends ContentDoc>(doc: K, data: AdminDocs[K]): AdminDocs[K] =>
  doc === "apps" ? ((data as AdminDocs["apps"]).map((a, i) => ({ ...a, order: i + 1 })) as AdminDocs[K]) : data;

const looksLike = (doc: ContentDoc, parsed: unknown): boolean => {
  if (doc === "apps") return Array.isArray(parsed);
  const first = (parsed as { data?: Array<{ name?: string }> } | null)?.data?.[0];
  return Array.isArray((parsed as { data?: unknown })?.data) && !!first?.name;
};

const errorText = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

const Admin = () => {
  const [password, setPassword] = useState(storedPassword);
  const [authed, setAuthed] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<ContentDoc>("profile");
  const [saved, setSaved] = useState<Partial<AdminDocs>>({});
  const [draft, setDraft] = useState<Partial<AdminDocs>>({});
  const [source, setSource] = useState<Partial<Record<ContentDoc, DocSource>>>({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const [history, setHistory] = useState<Array<HistoryVersion> | null>(null);

  const api = useMemo(() => adminApi(password), [password]);

  const handleError = useCallback((e: unknown) => {
    if (e instanceof AdminError && e.status === 401) {
      rememberPassword("");
      setAuthed(false);
      setAuthError("Session expired or wrong password.");
      return;
    }
    setToast({ kind: "error", text: errorText(e, "Something went wrong") });
  }, []);

  /** Puts a document into both the saved and draft state (after load/save/restore). */
  const commit = useCallback(<K extends ContentDoc>(doc: K, data: AdminDocs[K], from: DocSource) => {
    setSaved((s) => ({ ...s, [doc]: data }));
    setDraft((d) => ({ ...d, [doc]: data }));
    setSource((s) => ({ ...s, [doc]: from }));
  }, []);

  const loadAll = useCallback(
    async (pw: string) => {
      const client = adminApi(pw);
      const [profile, apps] = await Promise.all([client.load("profile"), client.load("apps")]);
      commit("profile", profile.data, profile.source);
      commit("apps", apps.data, apps.source);
    },
    [commit]
  );

  const login = useCallback(
    async (pw: string) => {
      setAuthBusy(true);
      setAuthError("");
      try {
        await adminApi(pw).verify();
        await loadAll(pw);
        rememberPassword(pw);
        setPassword(pw);
        setAuthed(true);
      } catch (e) {
        rememberPassword("");
        setAuthError(e instanceof AdminError && e.status === 401 ? "Wrong password." : errorText(e, "Login failed"));
      } finally {
        setAuthBusy(false);
      }
    },
    [loadAll]
  );

  // Resume a session from this tab without asking again (mount only).
  useEffect(() => {
    if (password && !authed) login(password);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isDirty = (doc: ContentDoc) => JSON.stringify(saved[doc]) !== JSON.stringify(draft[doc]);
  const anyDirty = isDirty("profile") || isDirty("apps");

  useEffect(() => {
    if (!anyDirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [anyDirty]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => setHistory(null), [tab]);

  const save = async () => {
    const current = draft[tab];
    if (!current) return;
    const data = normalise(tab, current);
    setSaving(true);
    try {
      await api.save(tab, data);
      commit(tab, data, "blobs");
      primeContent(tab, data);
      setHistory(null);
      setToast({ kind: "ok", text: `${tab === "profile" ? "Profile" : "Apps"} saved — live on the site now.` });
    } catch (e) {
      handleError(e);
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    if (window.confirm("Discard all unsaved changes on this tab?")) setDraft((d) => ({ ...d, [tab]: saved[tab] }));
  };

  const toggleHistory = async () => {
    if (history) {
      setHistory(null);
      return;
    }
    try {
      setHistory((await api.history(tab)).versions);
    } catch (e) {
      handleError(e);
    }
  };

  const restore = async (v: HistoryVersion) => {
    const when = new Date(v.savedAt).toLocaleString();
    if (!window.confirm(`Restore the version from ${when}? The current live version is kept in history.`)) return;
    try {
      const { data } = await api.restore(tab, v.key);
      commit(tab, data, "blobs");
      primeContent(tab, data);
      setHistory((await api.history(tab)).versions);
      setToast({ kind: "ok", text: "Version restored." });
    } catch (e) {
      handleError(e);
    }
  };

  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!looksLike(tab, parsed)) throw new Error(`That file doesn't look like ${FILE_NAMES[tab]}.`);
      setDraft((d) => ({ ...d, [tab]: parsed }));
      setToast({ kind: "ok", text: "Imported into the editor — review, then Save to publish." });
    } catch (e) {
      setToast({ kind: "error", text: e instanceof SyntaxError ? "That file isn't valid JSON." : errorText(e, "Import failed") });
    }
  };

  const exportFile = () => {
    const current = draft[tab];
    if (current) downloadJson(FILE_NAMES[tab], normalise(tab, current));
  };

  const logout = () => {
    if (anyDirty && !window.confirm("You have unsaved changes. Log out anyway?")) return;
    rememberPassword("");
    setPassword("");
    setAuthed(false);
  };

  if (!authed) {
    if (authBusy && password) return <Loading label="Unlocking" />;
    return <AdminLogin onLogin={login} error={authError} busy={authBusy} />;
  }

  const profileDoc = draft.profile;
  const appsDoc = draft.apps;

  return (
    <div className="container page admin-page">
      <header className="admin-head">
        <div className="stack-sm">
          <span className="eyebrow mono">// ADMIN CONSOLE</span>
          <h1 className="page-title admin-title">Content editor</h1>
        </div>
        <div className="row-actions">
          <Link className="mini-btn" to={tab === "apps" ? "/apps" : "/profile"} target="_blank">
            VIEW SITE ↗
          </Link>
          <button type="button" className="mini-btn" onClick={logout}>
            LOG OUT
          </button>
        </div>
      </header>

      <AdminToolbar
        tab={tab}
        onTab={setTab}
        isDirty={isDirty}
        source={source[tab]}
        historyOpen={!!history}
        saving={saving}
        onExport={exportFile}
        onImport={importFile}
        onToggleHistory={toggleHistory}
        onDiscard={discard}
        onSave={save}
      />

      {history && <HistoryPanel versions={history} onRestore={restore} />}

      {tab === "profile" && profileDoc?.data?.[0] && (
        <ProfileEditor
          profile={profileDoc.data[0]}
          api={api}
          onChange={(p) => setDraft((d) => ({ ...d, profile: { ...profileDoc, data: [p, ...profileDoc.data.slice(1)] } }))}
        />
      )}
      {tab === "apps" && appsDoc && <AppsEditor apps={appsDoc} api={api} onChange={(apps) => setDraft((d) => ({ ...d, apps }))} />}

      {toast && (
        <div className={`toast ${toast.kind}`} role={toast.kind === "error" ? "alert" : "status"}>
          {toast.text}
        </div>
      )}
    </div>
  );
};

export default Admin;
