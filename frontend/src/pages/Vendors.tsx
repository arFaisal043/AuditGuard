import { FormEvent, useState } from "react";
import { apiRequest } from "../api";
import { useFetch } from "../hooks";
import type { Vendor } from "../types";

export default function Vendors({ role }: { role: string }) {
  const { data, error, loading, reload } = useFetch(() => apiRequest<Vendor[]>("/vendors/?limit=500"));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const canCreate = ["Admin", "Compliance Officer", "Finance Staff"].includes(role);
  const canApprove = role === "Admin" || role === "Compliance Officer";

  const create = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const body: Record<string, unknown> = { name: String(f.get("name") ?? "").trim() };
    for (const k of ["tax_id", "vat_reg_no", "bank_account"]) {
      const v = String(f.get(k) ?? "").trim();
      if (v) body[k] = v;
    }
    if (canApprove) body.is_approved = f.get("is_approved") === "on";
    setBusy(true); setMsg(null);
    try {
      await apiRequest("/vendors/", { method: "POST", body: JSON.stringify(body) });
      setMsg({ ok: true, text: "Vendor created" }); form.reset(); reload();
    } catch (err) { setMsg({ ok: false, text: (err as Error).message }); }
    finally { setBusy(false); }
  };

  const toggleApproval = async (v: Vendor) => {
    setMsg(null);
    try {
      await apiRequest(`/vendors/${v.id}`, { method: "PATCH", body: JSON.stringify({ is_approved: !v.is_approved }) });
      reload();
    } catch (err) { setMsg({ ok: false, text: (err as Error).message }); }
  };

  return (
    <>
      {canCreate && (
        <form className="card" onSubmit={create}>
          <h3>Add vendor</h3>
          <div className="row">
            <input name="name" placeholder="Vendor name" required />
            <input name="tax_id" placeholder="TIN (10-12 digits)" />
            <input name="vat_reg_no" placeholder="BIN (9 or 13 digits)" />
            <input name="bank_account" placeholder="Bank account" />
            {canApprove && <label><input type="checkbox" name="is_approved" /> Approved</label>}
            <button className="primary" disabled={busy}>{busy ? "Saving…" : "Add"}</button>
          </div>
          {msg && <p className={msg.ok ? "ok" : "err"}>{msg.text}</p>}
        </form>
      )}
      <div className="card">
        <h3>Vendors</h3>
        {!canCreate && msg && <p className="err">{msg.text}</p>}
        {loading ? <p>Loading…</p> : error ? <p className="err">{error}</p> : data?.length === 0 ? <p className="muted">No vendors.</p> : (
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>TIN</th><th>BIN</th><th>Bank</th><th>Status</th>{canApprove && <th>Action</th>}</tr></thead>
            <tbody>{data?.map((v) => (
              <tr key={v.id}>
                <td>{v.id}</td><td>{v.name}</td>
                <td>{v.tax_id_masked ?? "—"}</td><td>{v.vat_reg_no_masked ?? "—"}</td><td>{v.bank_account_masked ?? "—"}</td>
                <td><span className="badge">{v.is_approved ? "Approved" : "Not approved"}</span></td>
                {canApprove && <td><button className="small" onClick={() => toggleApproval(v)}>{v.is_approved ? "Revoke" : "Approve"}</button></td>}
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
