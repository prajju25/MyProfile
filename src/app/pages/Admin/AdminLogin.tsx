import React, { useState } from "react";

type Props = { onLogin: (password: string) => void; error: string; busy: boolean };

const AdminLogin = ({ onLogin, error, busy }: Props) => {
  const [password, setPassword] = useState("");
  return (
    <div className="container page">
      <form
        className="panel login-card"
        onSubmit={(e) => {
          e.preventDefault();
          onLogin(password);
        }}
      >
        <span className="eyebrow mono">// RESTRICTED · ADMIN CONSOLE</span>
        <h1 className="h2">Authenticate</h1>
        <div className="field">
          <label htmlFor="admin-password" className="field-label mono">
            Password
          </label>
          <input
            id="admin-password"
            className="input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
        </div>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn primary" disabled={busy || !password}>
          {busy ? "VERIFYING…" : "UNLOCK →"}
        </button>
      </form>
    </div>
  );
};

export default AdminLogin;
