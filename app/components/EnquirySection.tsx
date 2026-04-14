"use client";
import { useState } from "react";

const STREAMS = ["Engineering", "Medical", "Management", "Arts", "Commerce", "Law", "Science", "Polytechnic"];
const CITIES = ["Chennai", "Coimbatore", "Madurai", "Trichy", "Vellore", "Bangalore", "Hyderabad", "Mumbai", "Delhi", "Pune", "Kolkata", "Other"];

export default function EnquirySection() {
  const [form, setForm] = useState({
    name: "", phone: "", email: "", city: "", stream: "", course: "", percentage: "", collegeName: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const u = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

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

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 16px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.1)",
    background: "rgba(255,255,255,0.06)",
    color: "#fff",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
    transition: "border-color 0.2s ease",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: 11,
    fontWeight: 600,
    color: "rgba(255,255,255,0.5)",
    textTransform: "uppercase",
    letterSpacing: "1px",
    marginBottom: 6,
  };

  return (
    <section
      id="apply"
      style={{
        padding: "80px 24px",
        background: "linear-gradient(180deg, #0B0B1A 0%, #0d0b1f 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative glow */}
      <div style={{
        position: "absolute", width: 500, height: 500, borderRadius: "50%",
        bottom: "-150px", left: "-100px",
        background: "radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)",
        filter: "blur(60px)", pointerEvents: "none",
      }} />

      <div style={{ maxWidth: 760, margin: "0 auto", position: "relative" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            color: "#FF6B35", fontSize: 12, fontWeight: 600,
            textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: 16,
          }}>
            ✦ FREE COUNSELLING
          </span>
          <h2 style={{
            fontSize: "clamp(1.5rem, 4vw, 2.25rem)", fontWeight: 800, color: "#fff",
            letterSpacing: "-1px", marginBottom: 12,
          }}>
            Get Expert Guidance — Free
          </h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, lineHeight: 1.7, maxWidth: 480, margin: "0 auto" }}>
            Tell us about your interests and our counsellors will help you shortlist the best colleges for your profile.
          </p>
        </div>

        {status === "success" ? (
          <div style={{
            background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)",
            borderRadius: 20, padding: "48px 32px", textAlign: "center",
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
            <h3 style={{ color: "#10b981", fontSize: 22, fontWeight: 700, marginBottom: 10 }}>
              Application Received!
            </h3>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, lineHeight: 1.7, marginBottom: 24 }}>
              Thank you! Our counselling team will reach out within 24 hours to guide you through the best options.
            </p>
            <button
              onClick={() => setStatus("idle")}
              style={{
                background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)",
                color: "#10b981", padding: "10px 24px", borderRadius: 999, fontSize: 14,
                fontWeight: 600, cursor: "pointer",
              }}
            >
              Submit Another
            </button>
          </div>
        ) : (
          <div style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 20, padding: "32px 28px",
            backdropFilter: "blur(20px)",
          }}>
            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle}>Full Name *</label>
                  <input
                    value={form.name} onChange={e => u("name", e.target.value)}
                    placeholder="Your name" style={inputStyle} required
                    onFocus={e => { e.target.style.borderColor = "#FF6B35"; }}
                    onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Phone Number *</label>
                  <input
                    type="tel" value={form.phone} onChange={e => u("phone", e.target.value)}
                    placeholder="+91 98765 43210" style={inputStyle} required
                    onFocus={e => { e.target.style.borderColor = "#FF6B35"; }}
                    onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle}>Email Address *</label>
                  <input
                    type="email" value={form.email} onChange={e => u("email", e.target.value)}
                    placeholder="you@example.com" style={inputStyle} required
                    onFocus={e => { e.target.style.borderColor = "#FF6B35"; }}
                    onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                  />
                </div>
                <div>
                  <label style={labelStyle}>City *</label>
                  <select
                    value={form.city} onChange={e => u("city", e.target.value)}
                    style={inputStyle} required
                  >
                    <option value="" style={{ background: "#1a1a2e" }}>Select your city</option>
                    {CITIES.map(c => <option key={c} value={c} style={{ background: "#1a1a2e" }}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle}>Preferred Stream *</label>
                  <select
                    value={form.stream} onChange={e => u("stream", e.target.value)}
                    style={inputStyle} required
                  >
                    <option value="" style={{ background: "#1a1a2e" }}>Select stream</option>
                    {STREAMS.map(s => <option key={s} value={s} style={{ background: "#1a1a2e" }}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>12th Percentage *</label>
                  <input
                    type="number" min="0" max="100" step="0.1"
                    value={form.percentage} onChange={e => u("percentage", e.target.value)}
                    placeholder="e.g. 87.5" style={inputStyle} required
                    onFocus={e => { e.target.style.borderColor = "#FF6B35"; }}
                    onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
                <div>
                  <label style={labelStyle}>Preferred Course <span style={{ fontWeight: 400, textTransform: "none", opacity: 0.6 }}>(optional)</span></label>
                  <input
                    value={form.course} onChange={e => u("course", e.target.value)}
                    placeholder="e.g. B.Tech CSE" style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = "#FF6B35"; }}
                    onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Preferred College <span style={{ fontWeight: 400, textTransform: "none", opacity: 0.6 }}>(optional)</span></label>
                  <input
                    value={form.collegeName} onChange={e => u("collegeName", e.target.value)}
                    placeholder="e.g. VIT, NIT Trichy" style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = "#FF6B35"; }}
                    onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                  />
                </div>
              </div>

              {error && (
                <div style={{
                  background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
                  borderRadius: 10, padding: "10px 14px", marginBottom: 16,
                  fontSize: 13, color: "#fca5a5",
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
                    ? "rgba(255,107,53,0.5)"
                    : "linear-gradient(135deg, #FF6B35, #FF8F65)",
                  color: "#fff", padding: "15px 32px", borderRadius: 12,
                  fontWeight: 700, fontSize: 15, border: "none",
                  cursor: status === "submitting" ? "not-allowed" : "pointer",
                  boxShadow: "0 4px 20px rgba(255,107,53,0.3)",
                  transition: "all 0.3s ease",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                }}
                onMouseEnter={e => {
                  if (status !== "submitting") {
                    (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
                    (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 30px rgba(255,107,53,0.4)";
                  }
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 20px rgba(255,107,53,0.3)";
                }}
              >
                {status === "submitting" ? (
                  <>
                    <span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />
                    Submitting…
                  </>
                ) : (
                  <>
                    Get Free Counselling
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </>
                )}
              </button>

              <p style={{ textAlign: "center", fontSize: 12, color: "rgba(255,255,255,0.3)", marginTop: 12 }}>
                No spam. Your data is private and will only be used for counselling.
              </p>
            </form>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </section>
  );
}
