"use client";
import { useState, useEffect, useCallback } from "react";

interface College {
  id: number;
  name: string;
}

interface Scholarship {
  id: number;
  collegeId: number;
  collegeName?: string;
  name: string;
  provider: string;
  amount: string;
  type: string;
  eligibility: string;
  deadline: string | null;
  createdAt: string;
}

const SC_TYPES = ["merit", "need-based", "government", "sports", "minority", "other"];
const BLANK: Omit<Scholarship, "id" | "collegeId" | "collegeName" | "createdAt"> = {
  name: "", provider: "", amount: "", type: "merit", eligibility: "", deadline: "",
};

export default function ScholarshipsAdminPage() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCollege, setFilterCollege] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Scholarship | null>(null);
  const [form, setForm] = useState<typeof BLANK & { collegeId: string }>({ ...BLANK, collegeId: "" });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Scholarship | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadColleges = useCallback(async () => {
    const res = await fetch("/api/public/colleges?limit=200");
    const data = await res.json();
    setColleges((data.colleges || []).map((c: { id: number; name: string }) => ({ id: c.id, name: c.name })));
  }, []);

  const loadScholarships = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/scholarships");
    const data = await res.json();
    // Merge college names
    const cols: Record<number, string> = {};
    colleges.forEach(c => { cols[c.id] = c.name; });
    const enriched = (Array.isArray(data) ? data : (data.scholarships || [])).map((s: Scholarship) => ({
      ...s,
      collegeName: cols[s.collegeId] || `College #${s.collegeId}`,
    }));
    setScholarships(enriched);
    setLoading(false);
  }, [colleges]);

  useEffect(() => { loadColleges(); }, [loadColleges]);
  useEffect(() => { if (colleges.length > 0) loadScholarships(); }, [colleges, loadScholarships]);

  function openAdd() {
    setEditTarget(null);
    setForm({ ...BLANK, collegeId: colleges[0]?.id?.toString() || "" });
    setShowForm(true);
  }

  function openEdit(sc: Scholarship) {
    setEditTarget(sc);
    setForm({
      name: sc.name, provider: sc.provider, amount: sc.amount,
      type: sc.type, eligibility: sc.eligibility, deadline: sc.deadline || "",
      collegeId: String(sc.collegeId),
    });
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.name || !form.provider || !form.amount || !form.collegeId) {
      showToast("Name, provider, amount, and college are required.", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name, provider: form.provider, amount: form.amount,
        type: form.type, eligibility: form.eligibility,
        deadline: form.deadline || null,
      };
      if (editTarget) {
        await fetch(`/api/scholarships/${editTarget.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        showToast("Scholarship updated.");
      } else {
        await fetch(`/api/colleges/${form.collegeId}/scholarships`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        showToast("Scholarship added.");
      }
      setShowForm(false);
      loadScholarships();
    } catch {
      showToast("Failed to save.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/scholarships/${deleteTarget.id}`, { method: "DELETE" });
      showToast("Scholarship deleted.");
      setDeleteTarget(null);
      loadScholarships();
    } catch {
      showToast("Failed to delete.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const filtered = scholarships.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !q || s.name.toLowerCase().includes(q) || s.provider.toLowerCase().includes(q) || (s.collegeName || "").toLowerCase().includes(q);
    const matchCollege = filterCollege === "all" || String(s.collegeId) === filterCollege;
    const matchType = filterType === "all" || s.type === filterType;
    return matchSearch && matchCollege && matchType;
  });

  const typeColors: Record<string, string> = {
    merit: "var(--purple)", "need-based": "var(--green)", government: "var(--amber)",
    sports: "var(--blue)", minority: "var(--pink)", other: "var(--text-muted)",
  };
  const typeBg: Record<string, string> = {
    merit: "var(--purple-soft)", "need-based": "var(--green-soft)", government: "color-mix(in srgb,var(--amber) 15%,transparent)",
    sports: "color-mix(in srgb,var(--blue) 15%,transparent)", minority: "color-mix(in srgb,var(--pink) 15%,transparent)", other: "var(--bg-surface)",
  };

  const iField: React.CSSProperties = {
    width: "100%", padding: "9px 12px", borderRadius: "var(--radius-sm)",
    border: "1.5px solid var(--border)", background: "var(--bg)",
    color: "var(--text-primary)", fontSize: 13, outline: "none",
    boxSizing: "border-box", fontFamily: "inherit",
  };

  return (
    <div style={{ padding: "28px 32px", maxWidth: 1200 }}>
      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", top: 20, right: 20, zIndex: 100, padding: "12px 18px", borderRadius: "var(--radius-lg)", background: toast.type === "success" ? "var(--green)" : "var(--red)", color: "#fff", fontSize: 13, fontWeight: 600, boxShadow: "var(--shadow-xl)" }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.4px", marginBottom: 4 }}>Scholarships</h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)" }}>{scholarships.length} total across {colleges.length} colleges</p>
        </div>
        <button onClick={openAdd} style={{
          display: "flex", alignItems: "center", gap: 6, padding: "9px 18px",
          borderRadius: "var(--radius-md)", background: "var(--purple)", border: "none",
          color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Scholarship
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
          <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search scholarships…"
            style={{ ...iField, paddingLeft: 32 }}
            onFocus={e => { e.target.style.borderColor = "var(--purple)"; e.target.style.boxShadow = "0 0 0 3px color-mix(in srgb,var(--purple) 10%,transparent)"; }}
            onBlur={e => { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }} />
        </div>
        <select value={filterCollege} onChange={e => setFilterCollege(e.target.value)}
          style={{ ...iField, width: "auto", minWidth: 180 }}>
          <option value="all">All Colleges</option>
          {colleges.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
        </select>
        <select value={filterType} onChange={e => setFilterType(e.target.value)}
          style={{ ...iField, width: "auto" }}>
          <option value="all">All Types</option>
          {SC_TYPES.map(t => <option key={t} value={t} style={{ textTransform: "capitalize" }}>{t}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "80px 0", gap: 12 }}>
          <div className="animate-spin" style={{ width: 22, height: 22, border: "2.5px solid var(--border)", borderTopColor: "var(--purple)", borderRadius: "50%" }} />
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Loading scholarships…</span>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ marginBottom: 12, opacity: 0.4 }}>
            <circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
          </svg>
          <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>No scholarships found</p>
          <p style={{ fontSize: 12 }}>Try adjusting your filters or add a new scholarship</p>
        </div>
      ) : (
        <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--bg-subtle)" }}>
                {["Scholarship", "College", "Provider", "Amount", "Type", "Deadline", ""].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "11px 16px", fontSize: 11, fontWeight: 600, color: "var(--text-muted)", letterSpacing: "0.4px", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(sc => (
                <tr key={sc.id} style={{ borderTop: "1px solid var(--border)", transition: "background 0.1s" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "var(--bg-subtle)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 2 }}>{sc.name}</div>
                    {sc.eligibility && <div style={{ fontSize: 11, color: "var(--text-muted)", maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sc.eligibility}</div>}
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--text-secondary)", maxWidth: 180 }}>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sc.collegeName}</div>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--text-secondary)" }}>{sc.provider}</td>
                  <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{sc.amount}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 600, background: typeBg[sc.type] || "var(--bg-surface)", color: typeColors[sc.type] || "var(--text-muted)", textTransform: "capitalize" }}>
                      {sc.type}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 11, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                    {sc.deadline ? sc.deadline : "—"}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button onClick={() => openEdit(sc)}
                        style={{ padding: "5px 8px", borderRadius: 7, border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text-secondary)", cursor: "pointer", display: "flex", alignItems: "center", transition: "all .15s" }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "var(--bg-surface)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "var(--bg)"; }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button onClick={() => setDeleteTarget(sc)}
                        style={{ padding: "5px 8px", borderRadius: 7, border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center", transition: "all .15s" }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "color-mix(in srgb,var(--red) 10%,transparent)"; (e.currentTarget as HTMLElement).style.color = "var(--red)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "var(--bg)"; (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(2px)", padding: 16 }}>
          <div className="animate-scale-in" style={{ background: "var(--bg)", borderRadius: "var(--radius-xl)", padding: 28, maxWidth: 480, width: "100%", boxShadow: "var(--shadow-xl)", maxHeight: "90vh", overflowY: "auto" }}>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: "var(--text-primary)", marginBottom: 20 }}>
              {editTarget ? "Edit Scholarship" : "Add New Scholarship"}
            </h3>

            {!editTarget && (
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.3px" }}>College *</label>
                <select value={form.collegeId} onChange={e => setForm(p => ({ ...p, collegeId: e.target.value }))} style={iField}>
                  <option value="">Select college…</option>
                  {colleges.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
                </select>
              </div>
            )}

            {[
              { k: "name", label: "Scholarship Name *", ph: "e.g. Merit Scholarship" },
              { k: "provider", label: "Provider *", ph: "e.g. Ministry of Education" },
              { k: "amount", label: "Amount *", ph: "e.g. ₹50,000/year" },
              { k: "eligibility", label: "Eligibility", ph: "e.g. CGPA > 8.0, income < 5 LPA" },
              { k: "deadline", label: "Deadline", ph: "e.g. 2025-09-30" },
            ].map(({ k, label, ph }) => (
              <div key={k} style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.3px" }}>{label}</label>
                <input
                  value={(form as Record<string, string>)[k] || ""}
                  onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
                  placeholder={ph}
                  style={iField}
                  onFocus={e => { e.target.style.borderColor = "var(--purple)"; e.target.style.boxShadow = "0 0 0 3px color-mix(in srgb,var(--purple) 10%,transparent)"; }}
                  onBlur={e => { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }}
                />
              </div>
            ))}

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.3px" }}>Type</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {SC_TYPES.map(t => (
                  <button key={t} onClick={() => setForm(p => ({ ...p, type: t }))}
                    style={{ padding: "6px 14px", borderRadius: 99, fontSize: 12, fontWeight: form.type === t ? 600 : 450, border: `1.5px solid ${form.type === t ? "var(--purple)" : "var(--border)"}`, background: form.type === t ? "var(--purple-soft)" : "var(--bg)", color: form.type === t ? "var(--purple)" : "var(--text-secondary)", cursor: "pointer", textTransform: "capitalize", transition: "all 0.15s" }}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setShowForm(false)} style={{ flex: 1, padding: 10, borderRadius: "var(--radius-md)", border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text-secondary)", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving} style={{ flex: 2, padding: 10, borderRadius: "var(--radius-md)", background: "var(--purple)", border: "none", color: "#fff", fontSize: 13, fontWeight: 600, cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                {saving ? (
                  <span className="animate-spin" style={{ display: "inline-block", width: 12, height: 12, border: "2px solid rgba(255,255,255,.4)", borderTopColor: "#fff", borderRadius: "50%" }} />
                ) : null}
                {saving ? "Saving…" : editTarget ? "Update Scholarship" : "Add Scholarship"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <div style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(2px)", padding: 16 }}>
          <div className="animate-scale-in" style={{ background: "var(--bg)", borderRadius: "var(--radius-xl)", padding: 28, maxWidth: 380, width: "100%", boxShadow: "var(--shadow-xl)" }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--red-soft)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--red)" strokeWidth="2.2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>Delete scholarship?</h3>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 24, lineHeight: 1.6 }}>
              <strong>{deleteTarget.name}</strong> will be permanently deleted.
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setDeleteTarget(null)} style={{ flex: 1, padding: 9, borderRadius: "var(--radius-md)", border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text-secondary)", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleting} style={{ flex: 1, padding: 9, borderRadius: "var(--radius-md)", background: "var(--red)", border: "none", color: "#fff", fontSize: 13, fontWeight: 600, cursor: deleting ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                {deleting ? <span className="animate-spin" style={{ display: "inline-block", width: 12, height: 12, border: "2px solid rgba(255,255,255,.4)", borderTopColor: "#fff", borderRadius: "50%" }} /> : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
