import { lazy, Suspense, useState } from "react";
import { getSession, setSession } from "./api";
import Navbar, { PageKey, pageMeta, pagesFor } from "./components/Navbar";
import AuditLogs from "./pages/AuditLogs";
import Dashboard from "./pages/Dashboard";
import Findings from "./pages/Findings";
import Invoices from "./pages/Invoices";
import Login from "./pages/Login";
import Transactions from "./pages/Transactions";
import Vendors from "./pages/Vendors";
import type { Session } from "./types";

const Home = lazy(() => import("./pages/Home"));

export default function App() {
  const [session, setSess] = useState<Session | null>(getSession());
  const [page, setPage] = useState<PageKey | null>(null);
  const [showLogin, setShowLogin] = useState(false);

  if (!session) {
    if (!showLogin) {
      return <Suspense fallback={null}><Home onSignIn={() => setShowLogin(true)} /></Suspense>;
    }
    return <Login onSuccess={(s) => { setSession(s); setSess(s); setPage(null); }} onBack={() => setShowLogin(false)} />;
  }
  const allowed = pagesFor(session.role);
  const active = page && allowed.some((p) => p.key === page) ? page : allowed[0]?.key ?? "findings";
  const logout = () => { setSession(null); setSess(null); setShowLogin(false); };

  return (
    <>
      <Navbar activePage={active} onSelectPage={setPage} role={session.role} email={session.email} onLogout={logout} />
      <main key={active}>
        <div className="page-head"><h2>{pageMeta(active)?.label}</h2><p>{pageMeta(active)?.subtitle}</p></div>
        {active === "dashboard" && <Dashboard />}
        {active === "transactions" && <Transactions role={session.role} />}
        {active === "invoices" && <Invoices />}
        {active === "vendors" && <Vendors role={session.role} />}
        {active === "findings" && <Findings role={session.role} />}
        {active === "audit" && <AuditLogs />}
      </main>
    </>
  );
}
