"use client";

import { useState, useEffect, useCallback, createContext, useContext, type ChangeEvent } from "react";
import { getAllAdminColleges, saveAdminCollege, deleteAdminCollege } from "./actions";

/* ═══════════════════════════════════════════════════════════
   DESIGN TOKENS — BRIGHT MODE
   ═══════════════════════════════════════════════════════════ */
const T = {
  bg: "#f6f7fb", surface: "#ffffff", raised: "#ffffff",
  inset: "#f0f2f7", border: "#e5e7ee", border2: "#d5d8e2",
  text: "#1a1d2b", text2: "#5a5f72", text3: "#9399ad",
  accent: "#7c3aed", accentDark: "#6d28d9", accentSoft: "#f5f3ff",
  blue: "#3b82f6", purple: "#8b5cf6", amber: "#f59e0b",
  green: "#10b981", greenSoft: "#ecfdf5",
  red: "#ef4444", redSoft: "#fef2f2", cyan: "#06b6d4",
  shadow: "0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.03)",
  shadowLg: "0 4px 16px rgba(0,0,0,0.06), 0 12px 32px rgba(0,0,0,0.04)",
  shadowHover: "0 8px 24px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)",
  radius: "12px",
};

/* ═══════════════════════════════════════════════════════════
   SNACKBAR CONTEXT
   ═══════════════════════════════════════════════════════════ */
type SnackType = "success" | "error" | "info";
type Snack = { id: number; msg: string; type: SnackType };
const SnackCtx = createContext<{ show: (msg: string, type?: SnackType) => void }>({ show: () => { } });

function SnackProvider({ children }: { children: any }) {
  const [snacks, setSnacks] = useState<Snack[]>([]);
  const show = useCallback((msg: string, type: SnackType = "info") => {
    const id = Date.now();
    setSnacks(p => [...p, { id, msg, type }]);
    setTimeout(() => setSnacks(p => p.filter(s => s.id !== id)), 3200);
  }, []);
  const colors = { success: { bg: T.greenSoft, border: T.green + "44", color: T.green, icon: "✓" }, error: { bg: T.redSoft, border: T.red + "44", color: T.red, icon: "!" }, info: { bg: "#eff6ff", border: T.blue + "44", color: T.blue, icon: "i" } };
  return (
    <SnackCtx.Provider value={{ show }}>
      {children}
      <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", flexDirection: "column-reverse", gap: 8 }}>
        {snacks.map(s => {
          const c = colors[s.type];
          return (
            <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 18px", borderRadius: 12, background: c.bg, border: `1px solid ${c.border}`, color: c.color, fontSize: 13, fontWeight: 500, fontFamily: "'DM Sans',sans-serif", boxShadow: T.shadowLg, animation: "snackIn .35s cubic-bezier(.34,1.56,.64,1) both", minWidth: 260 }}>
              <span style={{ width: 22, height: 22, borderRadius: "50%", background: c.color + "15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{c.icon}</span>
              {s.msg}
            </div>
          );
        })}
      </div>
    </SnackCtx.Provider>
  );
}

/* ═══════════════════════════════════════════════════════════
   ICONS
   ═══════════════════════════════════════════════════════════ */
const Ic = {
  plus: (p: any) => <svg {...p} width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  search: (p: any) => <svg {...p} width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
  dl: (p: any) => <svg {...p} width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
  edit: (p: any) => <svg {...p} width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
  del: (p: any) => <svg {...p} width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>,
  back: (p: any) => <svg {...p} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6" /></svg>,
  eye: (p: any) => <svg {...p} width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>,
  chevL: (p: any) => <svg {...p} width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6" /></svg>,
  chevR: (p: any) => <svg {...p} width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6" /></svg>,
  img: (p: any) => <svg {...p} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>,
};

/* ═══════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════ */
const STATES = ["Tamil Nadu", "Karnataka", "Kerala", "Maharashtra", "Delhi", "Uttar Pradesh", "Gujarat", "Rajasthan", "West Bengal", "Telangana", "Andhra Pradesh", "Punjab", "Haryana", "Bihar", "Madhya Pradesh", "Odisha", "Jharkhand", "Chhattisgarh", "Assam", "Goa"];
const COLLEGE_TYPES = ["Engineering", "Arts & Science", "Medical", "Law", "Management", "Polytechnic", "University", "Deemed University", "Autonomous"];
const STREAMS = ["Engineering", "Medical", "Arts", "Commerce", "Law", "Management", "Science", "Polytechnic"];
const DURATIONS = ["1 Year", "2 Years", "3 Years", "4 Years", "5 Years"];
const RANKING_BODIES = ["NIRF", "NAAC", "Times", "India Today", "Outlook", "QS", "THE"];
const DEF_AMENITIES = ["Hostel", "Library", "Lab", "Wi-Fi", "Sports", "Gym", "Cafeteria", "AC Classrooms", "Auditorium", "Transport", "Medical Facility", "Placement Cell"];
const PP = 10;

const fmt = (n: any) => { if (!n) return "0"; n = Number(n); if (n >= 10000000) return (n / 10000000).toFixed(1) + "Cr"; if (n >= 100000) return (n / 100000).toFixed(1) + "L"; if (n >= 1000) return Math.round(n / 1000) + "K"; return n.toString(); };

const downloadCSV = (filename: string, headers: string[], rows: any[][]) => {
  const csvRows = [headers.join(","), ...rows.map(r => r.map(c => typeof c === "string" && (c.includes(",") || c.includes('"')) ? `"${c.replace(/"/g, '""')}"` : c).join(","))];
  const blob = new Blob(["\ufeff" + csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
};

/* ═══════════════════════════════════════════════════════════
   CSS ANIMATIONS
   ═══════════════════════════════════════════════════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
@keyframes dropIn{from{opacity:0;transform:translateY(-6px) scaleY(.92)}to{opacity:1;transform:translateY(0) scaleY(1)}}
@keyframes snackIn{from{opacity:0;transform:translateX(30px) scale(.92)}to{opacity:1;transform:translateX(0) scale(1)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes toggleOn{from{transform:scale(.7)}to{transform:scale(1)}}

.ac-card{animation:fadeUp .4s cubic-bezier(.22,1,.36,1) both;transition:transform .22s cubic-bezier(.34,1.56,.64,1),box-shadow .28s ease,border-color .25s ease}
.ac-card:hover{transform:translateY(-5px);box-shadow:${T.shadowHover};border-color:${T.accent}33!important}
.ac-btn{transition:all .18s cubic-bezier(.34,1.56,.64,1);cursor:pointer;font-family:'DM Sans',sans-serif}
.ac-btn:hover{transform:translateY(-1px)}
.ac-btn:active{transform:translateY(0) scale(.97)}
.ac-input{transition:border-color .2s,box-shadow .2s;font-family:'DM Sans',sans-serif}
.ac-input:focus{border-color:${T.accent}!important;box-shadow:0 0 0 3px ${T.accent}18!important;outline:none}
.ac-section{animation:fadeUp .35s cubic-bezier(.22,1,.36,1) both;overflow:visible!important;position:relative}

.ac-dropdown{animation:dropIn .22s cubic-bezier(.22,1,.36,1) both;transform-origin:top center}
.ac-drop-item{transition:all .12s ease}
.ac-drop-item:hover{background:${T.accentSoft}!important;color:${T.accent}!important}

::selection{background:${T.accent}25}
*::-webkit-scrollbar{width:5px}*::-webkit-scrollbar-track{background:transparent}
*::-webkit-scrollbar-thumb{background:${T.border2};border-radius:99px}

@media(max-width:1024px){.ac-grid{grid-template-columns:1fr!important}.ac-3col{grid-template-columns:1fr 1fr!important}}
@media(max-width:768px){.ac-grid{grid-template-columns:1fr!important}.ac-2col,.ac-3col{grid-template-columns:1fr!important}.ac-hdr{flex-direction:column;align-items:flex-start!important;gap:10px!important}.ac-flt{flex-wrap:wrap!important}}
`;

/* ═══════════════════════════════════════════════════════════
   FORM PRIMITIVES
   ═══════════════════════════════════════════════════════════ */
const LS: any = { fontSize: 10, color: T.text3, display: "block", marginBottom: 4, fontWeight: 600, textTransform: "uppercase" as any, letterSpacing: ".6px", fontFamily: "'DM Sans',sans-serif" };
const IS: any = { width: "100%", padding: "10px 12px", borderRadius: 10, border: `1.5px solid ${T.border}`, background: T.surface, color: T.text, fontSize: 13, boxSizing: "border-box" as any, fontFamily: "'DM Sans',sans-serif", outline: "none" };

/* Custom toggle */
function Toggle({ checked, onChange, label, color = T.accent }: { checked: boolean; onChange: (v: boolean) => void; label: string; color?: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="ac-btn" style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", padding: 0, fontSize: 12, color: T.text2, fontFamily: "'DM Sans',sans-serif" }}>
      <div style={{ width: 36, height: 20, borderRadius: 99, background: checked ? color : T.border, transition: "background .25s cubic-bezier(.34,1.56,.64,1)", position: "relative", flexShrink: 0 }}>
        <div style={{ position: "absolute", top: 2, left: checked ? 18 : 2, width: 16, height: 16, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.15)", transition: "left .25s cubic-bezier(.34,1.56,.64,1)", animation: checked ? "toggleOn .25s ease" : "none" }} />
      </div>
      <span style={{ fontWeight: 500, color: checked ? T.text : T.text3 }}>{label}</span>
    </button>
  );
}

/* Tags */
function Tags({ tags = [], onChange, placeholder = "Type & Enter", suggestions = [] }: { tags?: string[]; onChange: any; placeholder?: string; suggestions?: string[] }) {
  const [v, setV] = useState(""); const [show, setShow] = useState(false);
  const fil = suggestions.filter(s => s.toLowerCase().includes(v.toLowerCase()) && !tags.includes(s));
  const add = (t: string) => { const x = t.trim(); if (x && !tags.includes(x)) onChange([...tags, x]); setV(""); setShow(false); };
  return (
    <div style={{ position: "relative", zIndex: show && fil.length > 0 ? 50 : 1 }}>
      <div className="ac-input" style={{ display: "flex", flexWrap: "wrap", gap: 5, padding: "7px 10px", border: `1.5px solid ${show ? T.accent : T.border}`, borderRadius: 10, background: T.surface, minHeight: 38, alignItems: "center", boxShadow: show ? `0 0 0 3px ${T.accent}12` : "none", transition: "border-color .2s, box-shadow .2s" }}>
        {tags.map((t, i) => (<span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 7, background: T.accentSoft, color: T.accentDark, fontSize: 11, fontWeight: 600, fontFamily: "'DM Sans',sans-serif", transition: "transform .15s" }}>{t}<span onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onChange(tags.filter((_, j) => j !== i)); }} style={{ cursor: "pointer", opacity: .5, fontSize: 14, lineHeight: 1, marginLeft: 2 }}>&times;</span></span>))}
        <input value={v} onChange={e => { setV(e.target.value); setShow(true); }} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); add(v); } }} onFocus={() => setShow(true)} onBlur={() => setTimeout(() => setShow(false), 180)}
          placeholder={tags.length === 0 ? placeholder : ""} style={{ flex: 1, minWidth: 60, background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 12, fontFamily: "'DM Sans',sans-serif" }} />
      </div>
      {show && fil.length > 0 && v && (
        <div className="ac-dropdown" style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, background: T.surface, border: `1.5px solid ${T.border}`, borderRadius: 12, zIndex: 9990, maxHeight: 200, overflowY: "auto", boxShadow: T.shadowLg, padding: 4 }}>
          {fil.slice(0, 8).map((s, i) => (
            <div key={i} className="ac-drop-item" onMouseDown={() => add(s)} style={{ padding: "9px 14px", cursor: "pointer", fontSize: 13, color: T.text2, fontFamily: "'DM Sans',sans-serif", borderRadius: 8, display: "flex", alignItems: "center", gap: 8, fontWeight: 500 }}>
              <span style={{ width: 20, height: 20, borderRadius: 6, border: `1.5px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: T.inset, fontSize: 10 }}>
                <svg width="10" height="10" fill="none" stroke={T.accent} strokeWidth="2.5" strokeLinecap="round" viewBox="0 0 24 24" style={{ opacity: 0.35 }}><polyline points="20 6 9 17 4 12" /></svg>
              </span>
              {s}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* Gallery */
function Gallery({ images = [], onChange }: { images?: string[]; onChange: any }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(130px,1fr))", gap: 8 }}>
      {images.map((url, i) => (
        <div key={i} style={{ borderRadius: 10, border: `1.5px solid ${T.border}`, overflow: "hidden", background: T.inset, position: "relative" }}>
          {url ? <img src={url} alt="" style={{ width: "100%", height: 80, objectFit: "cover", display: "block" }} onError={(e: any) => { e.target.style.display = "none"; }} /> :
            <div style={{ height: 80, display: "flex", alignItems: "center", justifyContent: "center", color: T.text3 }}><Ic.img /></div>}
          <input className="ac-input" value={url} onChange={e => { const a = [...images]; a[i] = e.target.value; onChange(a); }} placeholder="Image URL" style={{ width: "100%", padding: "5px 7px", border: "none", borderTop: `1px solid ${T.border}`, background: T.surface, color: T.text, fontSize: 10, boxSizing: "border-box" as any, outline: "none" }} />
          <button onClick={() => onChange(images.filter((_, j) => j !== i))} style={{ position: "absolute", top: 4, right: 4, width: 20, height: 20, borderRadius: "50%", background: "rgba(0,0,0,0.55)", border: "none", color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, transition: "background .15s" }}>&times;</button>
        </div>
      ))}
      <div className="ac-btn" onClick={() => onChange([...images, ""])} style={{ height: 110, borderRadius: 10, border: `1.5px dashed ${T.border2}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: T.accent, gap: 4, fontSize: 11, fontFamily: "'DM Sans',sans-serif", background: T.accentSoft + "55" }}>
        <Ic.plus /> Add photo
      </div>
    </div>
  );
}

/* Section wrapper — z decreases so earlier sections' dropdowns overlay later ones */
const Section = ({ children, delay = 0, z = 1 }: { children: any; delay?: number; z?: number }) => (
  <div className="ac-section" style={{ background: T.surface, borderRadius: 14, padding: "20px 22px", border: `1.5px solid ${T.border}`, marginBottom: 14, boxShadow: T.shadow, animationDelay: `${delay}ms`, position: "relative", overflow: "visible", zIndex: z }}>
    {children}
  </div>
);
const SH = (t: string, req?: boolean) => (
  <h3 style={{ fontSize: 13, fontWeight: 700, color: T.text, margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8, fontFamily: "'DM Sans',sans-serif" }}>
    {t}
    {req ? <span style={{ fontSize: 9, color: T.red, fontWeight: 700, letterSpacing: ".4px", padding: "2px 7px", background: T.redSoft, borderRadius: 5 }}>REQUIRED</span>
      : <span style={{ fontSize: 9, color: T.text3, fontWeight: 500, padding: "2px 7px", background: T.inset, borderRadius: 5 }}>OPTIONAL</span>}
  </h3>
);

/* Pagination */
function Pagination({ total, page, setPage }: { total: number; page: number; setPage: any }) {
  const pages = Math.ceil(total / PP); if (pages <= 1) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4, marginTop: 18, fontFamily: "'DM Sans',sans-serif" }}>
      <button className="ac-btn" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} style={{ padding: "7px 10px", borderRadius: 8, border: `1.5px solid ${T.border}`, background: T.surface, color: page === 1 ? T.text3 : T.text2, display: "flex", alignItems: "center", boxShadow: T.shadow }}><Ic.chevL /></button>
      {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
        <button key={p} className="ac-btn" onClick={() => setPage(p)} style={{ padding: "7px 12px", borderRadius: 8, border: "none", fontSize: 11, fontWeight: p === page ? 700 : 500, background: p === page ? T.accent : "transparent", color: p === page ? "#fff" : T.text3, transition: "all .2s" }}>{p}</button>
      ))}
      <button className="ac-btn" onClick={() => setPage(Math.min(pages, page + 1))} disabled={page === pages} style={{ padding: "7px 10px", borderRadius: 8, border: `1.5px solid ${T.border}`, background: T.surface, color: page === pages ? T.text3 : T.text2, display: "flex", alignItems: "center", boxShadow: T.shadow }}><Ic.chevR /></button>
      <span style={{ fontSize: 11, color: T.text3, marginLeft: 8 }}>{total} items</span>
    </div>
  );
}

/* StreamRow */
function StreamRow({ s, i, onChange, onRemove }: any) {
  const u = (f: string, val: any) => onChange({ ...s, [f]: val });
  return (
    <div style={{ background: T.inset, border: `1.5px solid ${T.border}`, borderRadius: 12, padding: 16, marginBottom: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ fontSize: 10, fontWeight: 700, color: T.accent, textTransform: "uppercase" as any, letterSpacing: ".7px", fontFamily: "'DM Sans',sans-serif" }}>Stream {i + 1}</span>
        <button className="ac-btn" onClick={onRemove} style={{ background: "none", border: "none", color: T.red, fontSize: 10, display: "flex", alignItems: "center", gap: 3, fontFamily: "'DM Sans',sans-serif", fontWeight: 600 }}><Ic.del /> Remove</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
        <div><label style={LS}>Stream name *</label><select className="ac-input" value={s.name} onChange={e => u("name", e.target.value)} style={IS}><option value="">Select</option>{STREAMS.map(x => <option key={x}>{x}</option>)}</select></div>
        <div><label style={LS}>Duration</label><select className="ac-input" value={s.duration || ""} onChange={e => u("duration", e.target.value)} style={IS}><option value="">Select</option>{DURATIONS.map(x => <option key={x}>{x}</option>)}</select></div>
      </div>
      <div style={{ marginBottom: 8 }}><label style={LS}>Courses *</label><Tags tags={s.courses || []} onChange={(v: any) => u("courses", v)} placeholder="Type course, Enter" /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div><label style={LS}>Annual fee min *</label><input className="ac-input" type="number" value={s.feeMin || ""} onChange={e => u("feeMin", Number(e.target.value))} placeholder="100000" style={IS} /></div>
        <div><label style={LS}>Annual fee max *</label><input className="ac-input" type="number" value={s.feeMax || ""} onChange={e => u("feeMax", Number(e.target.value))} placeholder="250000" style={IS} /></div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   COLLEGE LIST
   ═══════════════════════════════════════════════════════════ */
function CollegeList({ colleges, onEdit, onAdd, onDelete, loading }: any) {
  const [search, setSearch] = useState(""); const [filt, setFilt] = useState("all"); const [pg, setPg] = useState(1);
  const list = (colleges || []).filter((c: any) => (c.name.toLowerCase().includes(search.toLowerCase()) || c.location.toLowerCase().includes(search.toLowerCase())) && (filt === "all" || c.status === filt));
  const paged = list.slice((pg - 1) * PP, pg * PP);
  useEffect(() => setPg(1), [search, filt]);

  const exportColleges = () => {
    const h = ["S.No", "Name", "Location", "State", "Type", "Established", "Streams", "Fee Range", "Approvals", "Status"];
    const rows = colleges.map((c: any, i: number) => {
      const fees = c.streams || []; const minF = fees.length ? Math.min(...fees.map((s: any) => s.feeMin || 0)) : 0; const maxF = fees.length ? Math.max(...fees.map((s: any) => s.feeMax || 0)) : 0;
      return [i + 1, c.name, c.location, c.state, (c.types || []).join("; "), c.established || "", fees.map((s: any) => s.name).join(", "), `${fmt(minF)}-${fmt(maxF)}`, (c.approvals || []).join("; "), c.status];
    });
    downloadCSV(`colleges_${new Date().toISOString().slice(0, 10)}.csv`, h, rows);
  };

  if (loading) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 80, gap: 12 }}>
      <div style={{ width: 36, height: 36, border: `3px solid ${T.border}`, borderTopColor: T.accent, borderRadius: "50%", animation: "spin .8s linear infinite" }} />
      <span style={{ fontSize: 13, color: T.text3, fontFamily: "'DM Sans',sans-serif" }}>Loading colleges…</span>
    </div>
  );

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif" }}>
      <div className="ac-hdr" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: T.text, margin: 0, letterSpacing: "-0.6px" }}>Colleges</h1>
          <p style={{ fontSize: 13, color: T.text3, marginTop: 4 }}>{colleges.length} institutions in your catalog</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="ac-btn" onClick={exportColleges} style={{ display: "flex", alignItems: "center", gap: 5, padding: "10px 18px", borderRadius: 10, border: `1.5px solid ${T.border}`, background: T.surface, color: T.text2, fontSize: 12, fontWeight: 600, boxShadow: T.shadow }}><Ic.dl /> Export</button>
          <button className="ac-btn" onClick={onAdd} style={{ display: "flex", alignItems: "center", gap: 5, padding: "10px 20px", borderRadius: 10, background: `linear-gradient(135deg, ${T.accentDark}, ${T.accent})`, border: "none", color: "#fff", fontWeight: 700, fontSize: 12, boxShadow: `0 4px 14px ${T.accent}30` }}><Ic.plus /> Add college</button>
        </div>
      </div>

      <div className="ac-flt" style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <div style={{ flex: 1, position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: T.text3 }}><Ic.search /></span>
          <input className="ac-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search colleges…" style={{ ...IS, paddingLeft: 34, boxShadow: T.shadow }} />
        </div>
        {["all", "published", "draft"].map(s => (
          <button key={s} className="ac-btn" onClick={() => setFilt(s)} style={{
            padding: "9px 18px", borderRadius: 10,
            border: filt === s ? `1.5px solid ${T.accent}55` : `1.5px solid ${T.border}`,
            fontSize: 12, fontWeight: 600, textTransform: "capitalize" as any,
            background: filt === s ? T.accentSoft : T.surface,
            color: filt === s ? T.accent : T.text3,
            boxShadow: T.shadow
          }}>{s}</button>
        ))}
      </div>

      {paged.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60, color: T.text3, fontSize: 14, background: T.surface, borderRadius: 16, boxShadow: T.shadow, border: `1.5px dashed ${T.border2}` }}>No colleges found</div>
      ) : (
        <div className="ac-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {paged.map((c: any, idx: number) => {
            const fees = c.streams || []; const minF = fees.length ? Math.min(...fees.map((s: any) => s.feeMin || 0)) : 0; const maxF = fees.length ? Math.max(...fees.map((s: any) => s.feeMax || 0)) : 0;
            return (
              <div key={c.id} className="ac-card" style={{ background: T.surface, borderRadius: 14, border: `1.5px solid ${T.border}`, overflow: "hidden", boxShadow: T.shadow, animationDelay: `${idx * 50}ms` }}>
                <div style={{ height: 115, background: c.coverImage ? `linear-gradient(180deg,transparent 40%,${T.surface}),url(${c.coverImage}) center/cover` : `linear-gradient(135deg, #667eea, #764ba2)`, position: "relative" }}>
                  <div style={{ position: "absolute", top: 8, right: 8, display: "flex", gap: 5 }}>
                    <span style={{ padding: "3px 10px", borderRadius: 6, fontSize: 10, fontWeight: 700, backdropFilter: "blur(8px)", background: c.status === "published" ? "rgba(16,185,129,0.15)" : "rgba(245,158,11,0.15)", color: c.status === "published" ? T.green : T.amber, border: `1px solid ${c.status === "published" ? T.green + "33" : T.amber + "33"}`, fontFamily: "'DM Sans',sans-serif" }}>{c.status === "published" ? "Live" : "Draft"}</span>
                    {c.featured && <span style={{ padding: "3px 10px", borderRadius: 6, fontSize: 10, fontWeight: 700, background: "rgba(139,92,246,0.15)", color: T.purple, border: `1px solid ${T.purple}33`, backdropFilter: "blur(8px)", fontFamily: "'DM Sans',sans-serif" }}>★ Spotlight</span>}
                  </div>
                </div>
                <div style={{ padding: 14 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: T.text, margin: "0 0 4px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontFamily: "'DM Sans',sans-serif" }}>{c.name}</h3>
                  <p style={{ fontSize: 11, color: T.text3, margin: "0 0 10px", fontFamily: "'DM Sans',sans-serif" }}>{c.location}, {c.state} {c.established ? `· ${c.established}` : ""}</p>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 10 }}>
                    {(c.types || []).slice(0, 3).map((t: string, i: number) => (<span key={i} style={{ padding: "2px 8px", borderRadius: 5, fontSize: 10, background: T.inset, color: T.text2, fontWeight: 500, fontFamily: "'DM Sans',sans-serif" }}>{t}</span>))}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: T.text3, borderTop: `1px solid ${T.border}`, paddingTop: 10, fontFamily: "'DM Sans',sans-serif" }}>
                    <div style={{ display: "flex", gap: 10 }}>
                      <span>{fees.length} streams</span>
                      {minF > 0 && <span style={{ color: T.accent, fontWeight: 700 }}>₹{fmt(minF)}–{fmt(maxF)}</span>}
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="ac-btn" onClick={() => onEdit(c)} style={{ background: T.inset, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 8px", color: T.text2, display: "flex", alignItems: "center" }}><Ic.edit /></button>
                      <button className="ac-btn" onClick={() => onDelete(c.id)} style={{ background: T.inset, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 8px", color: T.red, display: "flex", alignItems: "center" }}><Ic.del /></button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Pagination total={list.length} page={pg} setPage={setPg} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   COLLEGE FORM
   ═══════════════════════════════════════════════════════════ */
function CollegeForm({ college, onSave, onBack }: any) {
  const isE = !!college; const [saving, setSaving] = useState(false);
  const snack = useContext(SnackCtx);
  const [f, setF] = useState(college || { name: "", location: "", state: "", types: [], established: "", status: "draft", featured: false, streams: [{ name: "", courses: [], feeMin: "", feeMax: "", duration: "" }], approvals: [], amenities: [], description: "", coverImage: "", galleryImages: [], rankings: [], avgPackage: "", highestPackage: "", placementPct: "", topRecruiters: [], admissionInfo: "", documentsRequired: [], cutoffs: [], contactPhone: "", contactEmail: "", website: "" });
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const u = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));
  const uS = (i: number, s: any) => { const a = [...(f.streams || [])]; a[i] = s; u("streams", a); };
  const rS = (i: number) => { const a = (f.streams || []).filter((_: any, j: number) => j !== i); u("streams", a.length ? a : [{ name: "", courses: [], feeMin: "", feeMax: "", duration: "" }]); };

  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const body = await res.json();
    if (!res.ok || !body?.url) {
      throw new Error(body?.error || "Upload failed");
    }
    return body.url as string;
  };

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const files = input.files;
    if (!files?.length) return;
    setUploadingCover(true);
    try {
      const url = await uploadFile(files[0]);
      u("coverImage", url);
      snack.show("Cover image uploaded", "success");
    } catch (error) {
      snack.show(String(error), "error");
    } finally {
      setUploadingCover(false);
      input.value = "";
    }
  };

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const files = input.files;
    if (!files?.length) return;
    setUploadingGallery(true);
    try {
      const urls = await Promise.all(Array.from(files).map(uploadFile));
      u("galleryImages", [...(f.galleryImages || []), ...urls]);
      snack.show("Gallery images uploaded", "success");
    } catch (error) {
      snack.show(String(error), "error");
    } finally {
      setUploadingGallery(false);
      input.value = "";
    }
  };

  const validate = () => {
    if (!f.name?.trim()) return "College name is required";
    if (!f.location?.trim()) return "City is required";
    if (!f.state) return "State is required";
    if (!f.types?.length) return "Select at least one college type";
    if (!f.streams?.[0]?.name) return "Add at least one stream";
    if (!f.streams?.[0]?.courses?.length) return "Add at least one course";
    if (!f.streams?.[0]?.feeMin || !f.streams?.[0]?.feeMax) return "Fee range is required";
    if (!f.coverImage?.trim()) return "Cover image URL is required";
    if (!f.description?.trim()) return "Description is required";
    return null;
  };

  const handleSave = async () => {
    const e = validate();
    if (e) { snack.show(e, "error"); return; }
    setSaving(true);
    try {
      await onSave(f);
      snack.show(isE ? "College updated successfully" : "College created successfully", "success");
    } catch {
      snack.show("Failed to save college", "error");
    } finally { setSaving(false); }
  };

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
        <button className="ac-btn" onClick={onBack} style={{ background: T.surface, border: `1.5px solid ${T.border}`, borderRadius: 10, padding: 8, color: T.text2, display: "flex", boxShadow: T.shadow }}><Ic.back /></button>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: T.text, margin: 0, letterSpacing: "-0.6px" }}>{isE ? "Edit college" : "Add new college"}</h1>
          <p style={{ fontSize: 12, color: T.text3, marginTop: 3 }}>Fields marked with * are mandatory</p>
        </div>
      </div>

      <Section delay={0} z={20}>{SH("Basic information", true)}
        <div className="ac-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div style={{ gridColumn: "span 2" }}><label style={LS}>College name *</label><input className="ac-input" value={f.name} onChange={e => u("name", e.target.value)} placeholder="e.g. VIT University" style={IS} /></div>
          <div><label style={LS}>City *</label><input className="ac-input" value={f.location} onChange={e => u("location", e.target.value)} placeholder="Vellore" style={IS} /></div>
          <div><label style={LS}>State *</label><select className="ac-input" value={f.state} onChange={e => u("state", e.target.value)} style={IS}><option value="">Select</option>{STATES.map(s => <option key={s}>{s}</option>)}</select></div>
          <div><label style={LS}>Established</label><input className="ac-input" type="number" value={f.established} onChange={e => u("established", e.target.value)} placeholder="1984" style={IS} /></div>
          <div><label style={LS}>College type *</label><Tags tags={f.types} onChange={(v: any) => u("types", v)} suggestions={COLLEGE_TYPES} /></div>
          <div style={{ display: "flex", gap: 20, alignItems: "center", paddingTop: 18, gridColumn: "span 2" }}>
            <Toggle checked={f.status === "published"} onChange={v => u("status", v ? "published" : "draft")} label="Publish live" />
            <Toggle checked={f.featured} onChange={v => u("featured", v)} label="Homepage spotlight" color={T.purple} />
          </div>
        </div>
      </Section>

      <Section delay={60} z={19}>{SH("Streams & courses", true)}<p style={{ fontSize: 11, color: T.text3, margin: "-10px 0 12px", fontStyle: "italic" }}>Fee per stream, not per course</p>
        {(f.streams || []).map((s: any, i: number) => <StreamRow key={i} s={s} i={i} onChange={(v: any) => uS(i, v)} onRemove={() => rS(i)} />)}
        <button className="ac-btn" onClick={() => u("streams", [...(f.streams || []), { name: "", courses: [], feeMin: "", feeMax: "", duration: "" }])} style={{ display: "flex", alignItems: "center", gap: 5, padding: 9, borderRadius: 10, border: `1.5px dashed ${T.border2}`, background: T.accentSoft + "33", color: T.accent, fontSize: 11, width: "100%", justifyContent: "center", fontWeight: 600 }}><Ic.plus /> Add stream</button>
      </Section>

      <Section delay={120} z={18}>{SH("Photos", true)}
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, marginBottom: 10, alignItems: "start" }}>
          <div>
            <label style={LS}>Cover image URL *</label>
            <input className="ac-input" value={f.coverImage} onChange={e => u("coverImage", e.target.value)} placeholder="Paste Cloudinary or image URL" style={IS} />
            {f.coverImage && <img src={f.coverImage} alt="" style={{ marginTop: 8, height: 75, borderRadius: 10, objectFit: "cover" }} onError={(e: any) => e.target.style.display = "none"} />}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, justifyContent: "flex-end" }}>
            <label className="ac-btn" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${T.border}`, background: T.surface, color: T.text2, fontSize: 12, fontWeight: 600, width: 180, textAlign: "center" }}>
              <input type="file" accept="image/*" onChange={handleCoverUpload} style={{ display: "none" }} />
              {uploadingCover ? "Uploading cover…" : "Upload cover image"}
            </label>
            <span style={{ fontSize: 11, color: T.text3, lineHeight: 1.4 }}>Upload an image from your computer and it will be stored on Cloudinary.</span>
          </div>
        </div>
        <div style={{ marginBottom: 10, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ flex: "1 1 auto" }}><label style={LS}>Gallery photos</label></div>
          <label className="ac-btn" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${T.border}`, background: T.surface, color: T.text2, fontSize: 12, fontWeight: 600, textAlign: "center" }}>
            <input type="file" accept="image/*" multiple onChange={handleGalleryUpload} style={{ display: "none" }} />
            {uploadingGallery ? "Uploading gallery…" : "Upload gallery images"}
          </label>
        </div>
        <Gallery images={f.galleryImages || []} onChange={(v: any) => u("galleryImages", v)} />
      </Section>

      <Section delay={180} z={17}>{SH("Approvals & rankings")}
        <div style={{ marginBottom: 10 }}><label style={LS}>Approvals</label><Tags tags={f.approvals || []} onChange={(v: any) => u("approvals", v)} suggestions={["AICTE", "UGC", "NAAC A++", "NAAC A+", "NAAC A", "NBA", "Autonomous"]} /></div>
        <label style={LS}>Rankings</label>
        {(f.rankings || []).map((r: any, i: number) => (
          <div key={i} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
            <select className="ac-input" value={r.body || ""} onChange={e => { const a = [...(f.rankings || [])]; a[i] = { ...r, body: e.target.value }; u("rankings", a); }} style={{ ...IS, flex: 1 }}><option value="">Body</option>{RANKING_BODIES.map(x => <option key={x}>{x}</option>)}</select>
            <input className="ac-input" value={r.rank || ""} onChange={e => { const a = [...(f.rankings || [])]; a[i] = { ...r, rank: e.target.value }; u("rankings", a); }} placeholder="Rank" style={{ ...IS, width: 75 }} />
            <input className="ac-input" type="number" value={r.year || ""} onChange={e => { const a = [...(f.rankings || [])]; a[i] = { ...r, year: e.target.value }; u("rankings", a); }} placeholder="Year" style={{ ...IS, width: 75 }} />
            <button className="ac-btn" onClick={() => u("rankings", (f.rankings || []).filter((_: any, j: number) => j !== i))} style={{ background: "none", border: "none", color: T.red, padding: 4 }}><Ic.del /></button>
          </div>
        ))}
        <button className="ac-btn" onClick={() => u("rankings", [...(f.rankings || []), { body: "", rank: "", year: "" }])} style={{ fontSize: 11, background: "none", border: "none", color: T.accent, fontWeight: 600, padding: "3px 0" }}>+ Add ranking</button>
      </Section>

      <Section delay={240} z={16}>{SH("Amenities")}<Tags tags={f.amenities || []} onChange={(v: any) => u("amenities", v)} suggestions={DEF_AMENITIES} /></Section>

      <Section delay={300} z={15}>{SH("Placements")}<p style={{ fontSize: 11, color: T.text3, margin: "-10px 0 12px", fontStyle: "italic" }}>Skip if data not available</p>
        <div className="ac-3col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 8 }}>
          <div><label style={LS}>Avg package</label><input className="ac-input" type="number" value={f.avgPackage} onChange={e => u("avgPackage", e.target.value)} placeholder="800000" style={IS} /></div>
          <div><label style={LS}>Highest</label><input className="ac-input" type="number" value={f.highestPackage} onChange={e => u("highestPackage", e.target.value)} placeholder="4400000" style={IS} /></div>
          <div><label style={LS}>Placement %</label><input className="ac-input" type="number" value={f.placementPct} onChange={e => u("placementPct", e.target.value)} placeholder="92" style={IS} /></div>
        </div>
        <div><label style={LS}>Top recruiters</label><Tags tags={f.topRecruiters || []} onChange={(v: any) => u("topRecruiters", v)} placeholder="TCS, Infosys" /></div>
      </Section>

      <Section delay={360} z={14}>{SH("Admissions")}<p style={{ fontSize: 11, color: T.text3, margin: "-10px 0 12px", fontStyle: "italic" }}>Skip if unavailable</p>
        <div style={{ marginBottom: 8 }}><label style={LS}>Admission process</label><textarea className="ac-input" value={f.admissionInfo || ""} onChange={e => u("admissionInfo", e.target.value)} placeholder="Describe the admission process…" rows={2} style={{ ...IS, resize: "vertical" as any }} /></div>
        <div><label style={LS}>Documents required</label><Tags tags={f.documentsRequired || []} onChange={(v: any) => u("documentsRequired", v)} placeholder="10th Marksheet, Aadhar" /></div>
      </Section>

      <Section delay={420} z={13}>{SH("Cutoffs")}<p style={{ fontSize: 11, color: T.text3, margin: "-10px 0 12px", fontStyle: "italic" }}>Skip if unavailable</p>
        {(f.cutoffs || []).map((c: any, i: number) => (
          <div key={i} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
            <input className="ac-input" value={c.exam || ""} onChange={e => { const a = [...(f.cutoffs || [])]; a[i] = { ...c, exam: e.target.value }; u("cutoffs", a); }} placeholder="Exam" style={{ ...IS, flex: 1 }} />
            <input className="ac-input" value={c.category || ""} onChange={e => { const a = [...(f.cutoffs || [])]; a[i] = { ...c, category: e.target.value }; u("cutoffs", a); }} placeholder="Category" style={{ ...IS, flex: 1 }} />
            <input className="ac-input" value={c.value || ""} onChange={e => { const a = [...(f.cutoffs || [])]; a[i] = { ...c, value: e.target.value }; u("cutoffs", a); }} placeholder="Cutoff" style={{ ...IS, width: 80 }} />
            <button className="ac-btn" onClick={() => u("cutoffs", (f.cutoffs || []).filter((_: any, j: number) => j !== i))} style={{ background: "none", border: "none", color: T.red }}><Ic.del /></button>
          </div>
        ))}
        <button className="ac-btn" onClick={() => u("cutoffs", [...(f.cutoffs || []), { exam: "", category: "", value: "" }])} style={{ fontSize: 11, background: "none", border: "none", color: T.accent, fontWeight: 600 }}>+ Add cutoff</button>
      </Section>

      <Section delay={480} z={12}>{SH("Description", true)}<textarea className="ac-input" value={f.description} onChange={e => u("description", e.target.value)} placeholder="About the college (2–3 paragraphs)…" rows={4} style={{ ...IS, resize: "vertical" as any }} /></Section>

      <Section delay={540} z={11}>{SH("Contact")}
        <div className="ac-3col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          <div><label style={LS}>Phone</label><input className="ac-input" value={f.contactPhone || ""} onChange={e => u("contactPhone", e.target.value)} placeholder="+91…" style={IS} /></div>
          <div><label style={LS}>Email</label><input className="ac-input" value={f.contactEmail || ""} onChange={e => u("contactEmail", e.target.value)} placeholder="info@…" style={IS} /></div>
          <div><label style={LS}>Website</label><input className="ac-input" value={f.website || ""} onChange={e => u("website", e.target.value)} placeholder="https://…" style={IS} /></div>
        </div>
      </Section>

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", padding: "10px 0 24px" }}>
        <button className="ac-btn" onClick={onBack} style={{ padding: "11px 24px", borderRadius: 10, border: `1.5px solid ${T.border}`, background: T.surface, color: T.text2, fontSize: 13, fontWeight: 600, boxShadow: T.shadow }}>Cancel</button>
        <button className="ac-btn" onClick={handleSave} disabled={saving} style={{ padding: "11px 28px", borderRadius: 10, border: "none", background: `linear-gradient(135deg, ${T.accentDark}, ${T.accent})`, color: "#fff", fontSize: 13, fontWeight: 700, opacity: saving ? .7 : 1, display: "flex", alignItems: "center", gap: 7, boxShadow: `0 4px 14px ${T.accent}30`, cursor: saving ? "wait" : "pointer" }}>
          {saving && <div style={{ width: 14, height: 14, border: "2.5px solid #fff4", borderTopColor: "#fff", borderRadius: "50%", animation: "spin .6s linear infinite" }} />}
          {saving ? "Saving…" : (isE ? "Update college" : "Save college")}
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════ */
export default function CollegesPage() {
  const [colleges, setColleges] = useState<any[]>([]);
  const [editC, setEditC] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState("colleges");

  useEffect(() => { loadColleges(); }, []);

  const loadColleges = async () => {
    setLoading(true);
    try { const data = await getAllAdminColleges(); setColleges(data); } catch (e) { console.error(e); }
    setLoading(false);
  };

  const save = async (f: any) => {
    await saveAdminCollege({ ...f, id: editC ? editC.id : Date.now() + Math.random() });
    await loadColleges();
    setEditC(null); setPage("colleges");
  };

  const del = async (id: number) => {
    if (confirm("Delete this college? This action cannot be undone.")) {
      try { await deleteAdminCollege(id); await loadColleges(); } catch (e) { alert("Error deleting"); }
    }
  };

  return (
    <SnackProvider>
      <div style={{ minHeight: "100%", background: T.bg, padding: 24 }}>
        <style>{CSS}</style>
        {page === "colleges" && <CollegeList colleges={colleges} onEdit={(c: any) => { setEditC(c); setPage("form"); }} onAdd={() => { setEditC(null); setPage("form"); }} onDelete={del} loading={loading} />}
        {page === "form" && <CollegeForm college={editC} onSave={save} onBack={() => { setEditC(null); setPage("colleges"); }} />}
      </div>
    </SnackProvider>
  );
}
