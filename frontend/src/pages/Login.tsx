import { FormEvent, lazy, Suspense, useState } from "react";
import { login } from "../api";
import type { Session } from "../types";

const Backdrop = lazy(() => import("../components/Backdrop"));

function ShieldLogo() {
  return (
    <svg className="login-logo" viewBox="0 0 64 72" role="img" aria-label="AuditGuard logo">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b82f6" /><stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <path d="M32 4 58 14v22c0 16-11 27-26 32C17 63 6 52 6 36V14z" fill="url(#lg)" />
      <path d="M20 36l8 8 17-18" fill="none" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Login({ onSuccess, onBack }: { onSuccess: (s: Session) => void; onBack?: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try { onSuccess(await login(email, password)); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <div className="login-page">
      <Suspense fallback={null}><Backdrop /></Suspense>
      {onBack && <button type="button" className="login-back" onClick={onBack}>← Home</button>}

      <main className="login-card">
        <ShieldLogo />
        <h1 className="login-title">AuditGuard</h1>
        <p className="login-sub">Autonomous Financial Compliance &amp; Audit Copilot</p>

        <form onSubmit={submit} className="login-form">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" placeholder="you@company.com" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />

          <label htmlFor="password">Password</label>
          <div className="login-pass">
            <input id="password" type={show ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" className="login-eye" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
          </div>

          {error && <p className="login-err" role="alert">{error}</p>}
          <button className="home-btn login-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      </main>
    </div>
  );
}
