export type PageKey = "dashboard" | "transactions" | "invoices" | "vendors" | "findings" | "audit";

const PAGES: { key: PageKey; label: string; subtitle: string; roles: string[] }[] = [
  { key: "dashboard", label: "Dashboard", subtitle: "Overview of transactions, invoices and compliance findings", roles: ["Admin", "Compliance Officer", "Auditor", "Executive"] },
  { key: "transactions", label: "Transactions", subtitle: "Upload and review financial transactions", roles: ["Admin", "Compliance Officer", "Auditor", "Finance Staff"] },
  { key: "invoices", label: "Invoices", subtitle: "Upload invoices and track extracted details", roles: ["Admin", "Compliance Officer", "Auditor", "Finance Staff"] },
  { key: "vendors", label: "Vendors", subtitle: "Manage vendors and approval status", roles: ["Admin", "Compliance Officer", "Auditor", "Finance Staff"] },
  { key: "findings", label: "Findings", subtitle: "Run scans and review compliance findings", roles: ["Admin", "Compliance Officer", "Auditor", "Finance Staff"] },
  { key: "audit", label: "Audit Log", subtitle: "Tamper-evident record of every action", roles: ["Admin", "Compliance Officer", "Auditor"] },
];

export const pagesFor = (role: string) => PAGES.filter((p) => p.roles.includes(role));
export const pageMeta = (key: PageKey) => PAGES.find((p) => p.key === key);

interface Props { activePage: PageKey; onSelectPage: (p: PageKey) => void; role: string; email: string; onLogout: () => void }

function Shield() {
  return (
    <svg viewBox="0 0 64 72" aria-hidden="true">
      <defs><linearGradient id="nb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b82f6" /><stop offset="1" stopColor="#7c3aed" /></linearGradient></defs>
      <path d="M32 4 58 14v22c0 16-11 27-26 32C17 63 6 52 6 36V14z" fill="url(#nb)" />
      <path d="M20 36l8 8 17-18" fill="none" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Navbar({ activePage, onSelectPage, role, email, onLogout }: Props) {
  return (
    <nav className="topbar">
      <div className="brand"><Shield /><span>AuditGuard</span></div>
      <div className="tabs">
        {pagesFor(role).map((p) => (
          <button key={p.key} className={p.key === activePage ? "active" : ""} aria-current={p.key === activePage ? "page" : undefined} onClick={() => onSelectPage(p.key)}>{p.label}</button>
        ))}
      </div>
      <div className="userbox">
        <div className="user-meta"><span>{email}</span><small>{role}</small></div>
        <button className="logout" onClick={onLogout}>Logout</button>
      </div>
    </nav>
  );
}
