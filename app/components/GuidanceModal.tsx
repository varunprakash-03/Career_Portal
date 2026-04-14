"use client";
import { useState, useEffect } from "react";

const STREAMS = ["Engineering", "Medical", "Management", "Arts", "Commerce", "Law", "Science", "Polytechnic"];
const CITIES = ["Chennai", "Coimbatore", "Madurai", "Trichy", "Vellore", "Bangalore", "Hyderabad", "Mumbai", "Delhi", "Pune", "Kolkata", "Other"];

export default function GuidanceModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: "", phone: "", email: "", city: "", stream: "", course: "", percentage: "", collegeName: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState("");

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const u = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.phone || !form.email || !form.city || !form.stream || !form.percentage) {
      setError("Please fill in all required fields.");
      return;
    }
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          city: form.city,
          stream: form.stream,
          course: form.course || form.stream,
          percentage: Number(form.percentage),
          collegeName: form.collegeName || "",
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Submission failed");
      }
      setStatus("success");
      setForm({ name: "", phone: "", email: "", city: "", stream: "", course: "", percentage: "", collegeName: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (!isOpen) return null;

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "11px 14px",
    borderRadius: 10,
    border: "1.5px solid #e4e4e7",
    background: "#fff",
    color: "#18181b",
    fontSize: 13,
    outline: "none",
    fontFamily: "inherit",
    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: 11,
    fontWeight: 600,
    color: "#71717a",
    textTransform: "uppercase",
    letterSpacing: "0.8px",
    marginBottom: 5,
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(4px)",
        padding: 16,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
          setStatus("idle");
          setError("");
        }
      }}
    >
      <div
        className="animate-scale-in"
        style={{
          background: "#fff",
          borderRadius: 20,
          width: "100%",
          maxWidth: 540,
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
          position: "relative",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
            padding: "24px 28px 20px",
            borderRadius: "20px 20px 0 0",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 200,
              height: 200,
              borderRadius: "50%",
              top: "-80px",
              right: "-40px",
              background: "rgba(255,255,255,0.08)",
              pointerEvents: "none",
            }}
          />
          <button
            onClick={() => { onClose(); setStatus("idle"); setError(""); }}
            style={{
              position: "absolute",
              top: 14,
              right: 14,
              background: "rgba(255,255,255,0.15)",
              border: "none",
              borderRadius: 8,
              padding: "6px 8px",
              cursor: "pointer",
              color: "#fff",
              display: "flex",
              alignItems: "center",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#fff", marginBottom: 4, position: "relative" }}>
            Get Free Guidance
          </h2>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", lineHeight: 1.5, position: "relative" }}>
            Fill in your details and our counsellors will reach out within 24 hours.
          </p>
        </div>

        {/* Body */}
        <div style={{ padding: "24px 28px 28px" }}>
          {status === "success" ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{
                width: 56, height: 56, borderRadius: "50%",
                background: "#d1fae5", display: "flex", alignItems: "center",
                justifyContent: "center", margin: "0 auto 16px",
              }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: "#18181b", marginBottom: 8 }}>
                Application Received!
              </h3>
              <p style={{ fontSize: 13, color: "#71717a", lineHeight: 1.6, marginBottom: 20 }}>
                Thank you! Our counselling team will reach out within 24 hours to guide you through the best options.
              </p>
              <button
                onClick={() => { onClose(); setStatus("idle"); }}
                style={{
                  background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                  color: "#fff",
                  padding: "11px 28px",
                  borderRadius: 999,
                  fontWeight: 600,
                  fontSize: 13,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                <div>
                  <label style={labelStyle}>Full Name *</label>
                  <input
                    value={form.name} onChange={(e) => u("name", e.target.value)}
                    placeholder="Your name" style={inputStyle} required
                    onFocus={(e) => { e.target.style.borderColor = "#FF6B35"; e.target.style.boxShadow = "0 0 0 3px rgba(255,107,53,0.1)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "#e4e4e7"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Phone Number *</label>
                  <input
                    type="tel" value={form.phone} onChange={(e) => u("phone", e.target.value)}
                    placeholder="+91 98765 43210" style={inputStyle} required
                    onFocus={(e) => { e.target.style.borderColor = "#FF6B35"; e.target.style.boxShadow = "0 0 0 3px rgba(255,107,53,0.1)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "#e4e4e7"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                <div>
                  <label style={labelStyle}>Email Address *</label>
                  <input
                    type="email" value={form.email} onChange={(e) => u("email", e.target.value)}
                    placeholder="you@example.com" style={inputStyle} required
                    onFocus={(e) => { e.target.style.borderColor = "#FF6B35"; e.target.style.boxShadow = "0 0 0 3px rgba(255,107,53,0.1)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "#e4e4e7"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
                <div>
                  <label style={labelStyle}>City *</label>
                  <select value={form.city} onChange={(e) => u("city", e.target.value)} style={inputStyle} required>
                    <option value="">Select city</option>
                    {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                <div>
                  <label style={labelStyle}>Preferred Stream *</label>
                  <select value={form.stream} onChange={(e) => u("stream", e.target.value)} style={inputStyle} required>
                    <option value="">Select stream</option>
                    {STREAMS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>12th Percentage *</label>
                  <input
                    type="number" min="0" max="100" step="0.1"
                    value={form.percentage} onChange={(e) => u("percentage", e.target.value)}
                    placeholder="e.g. 87.5" style={inputStyle} required
                    onFocus={(e) => { e.target.style.borderColor = "#FF6B35"; e.target.style.boxShadow = "0 0 0 3px rgba(255,107,53,0.1)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "#e4e4e7"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
                <div>
                  <label style={labelStyle}>Preferred Course <span style={{ fontWeight: 400, textTransform: "none", opacity: 0.6 }}>(optional)</span></label>
                  <input
                    value={form.course} onChange={(e) => u("course", e.target.value)}
                    placeholder="e.g. B.Tech CSE" style={inputStyle}
                    onFocus={(e) => { e.target.style.borderColor = "#FF6B35"; e.target.style.boxShadow = "0 0 0 3px rgba(255,107,53,0.1)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "#e4e4e7"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Preferred College <span style={{ fontWeight: 400, textTransform: "none", opacity: 0.6 }}>(optional)</span></label>
                  <input
                    value={form.collegeName} onChange={(e) => u("collegeName", e.target.value)}
                    placeholder="e.g. VIT, NIT Trichy" style={inputStyle}
                    onFocus={(e) => { e.target.style.borderColor = "#FF6B35"; e.target.style.boxShadow = "0 0 0 3px rgba(255,107,53,0.1)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "#e4e4e7"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
              </div>

              {error && (
                <div style={{
                  background: "#fee2e2", border: "1px solid #fecaca",
                  borderRadius: 10, padding: "10px 14px", marginBottom: 14,
                  fontSize: 12, color: "#dc2626", fontWeight: 500,
                }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                style={{
                  width: "100%",
                  background: status === "submitting"
                    ? "#d4d4d8"
                    : "linear-gradient(135deg, #FF6B35, #FF8F65)",
                  color: "#fff",
                  padding: "13px 32px",
                  borderRadius: 12,
                  fontWeight: 700,
                  fontSize: 14,
                  border: "none",
                  cursor: status === "submitting" ? "not-allowed" : "pointer",
                  boxShadow: status === "submitting" ? "none" : "0 4px 20px rgba(255,107,53,0.3)",
                  transition: "all 0.3s ease",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                {status === "submitting" ? (
                  <>
                    <span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />
                    Submitting...
                  </>
                ) : (
                  <>
                    Get Free Guidance
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </>
                )}
              </button>

              <p style={{ textAlign: "center", fontSize: 11, color: "#a1a1aa", marginTop: 10 }}>
                No spam. Your data is private and will only be used for counselling.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
