"use client";
import { useState, useEffect, useCallback } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Link from "next/link";
import Image from "next/image";

type CollegeBasic = {
  id: number;
  name: string;
  location: string;
  state: string;
  types: string[];
  coverImage: string;
  avgPackage: number | null;
  highestPackage: number | null;
  placementPct: number | null;
  approvals: string[];
  established: number | null;
  streams: { name: string; feeMin: number; feeMax: number }[];
  rankings: { body: string; rank: string; year: number | null }[];
};

function formatLPA(val: number | null): string {
  if (!val) return "\u2014";
  return `\u20B9${(val / 100000).toFixed(1)} LPA`;
}

function getBestValue(values: (number | null)[], mode: "high" | "low"): number | null {
  const valid = values.filter((v): v is number => v != null);
  if (valid.length === 0) return null;
  return mode === "high" ? Math.max(...valid) : Math.min(...valid);
}

export default function ComparePage() {
  const [allColleges, setAllColleges] = useState<CollegeBasic[]>([]);
  const [selected, setSelected] = useState<CollegeBasic[]>([]);
  const [search, setSearch] = useState("");
  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchStreamsForColleges = useCallback(async (colleges: CollegeBasic[]) => {
    if (colleges.length === 0) return;
    try {
      const ids = colleges.map((c) => c.id).join(",");
      const res = await fetch(`/api/public/colleges/compare?ids=${ids}`);
      if (!res.ok) return;
      const data = await res.json();
      const compareData: Array<CollegeBasic & { streams: CollegeBasic["streams"]; rankings: CollegeBasic["rankings"] }> = data.colleges || [];

      setAllColleges((prev) =>
        prev.map((college) => {
          const compareItem = compareData.find((item) => item.id === college.id);
          if (!compareItem) return college;
          return { ...college, streams: compareItem.streams || [], rankings: compareItem.rankings || [] };
        }),
      );
      setSelected((prev) =>
        prev.map((college) => {
          const compareItem = compareData.find((item) => item.id === college.id);
          if (!compareItem) return college;
          return { ...college, streams: compareItem.streams || [], rankings: compareItem.rankings || [] };
        }),
      );
    } catch (error) {
      console.error("Failed to fetch streams:", error);
    }
  }, []);

  const fetchColleges = useCallback(async () => {
    try {
      const res = await fetch("/api/public/colleges?limit=200");
      if (!res.ok) return;
      const data = await res.json();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const colleges: CollegeBasic[] = (data.colleges || []).map((c: any) => ({
        id: c.id,
        name: c.name || "",
        location: c.location || "",
        state: c.state || "",
        types: c.types || [],
        coverImage: c.coverImage || "",
        avgPackage: c.avgPackage,
        highestPackage: c.highestPackage,
        placementPct: c.placementPct,
        approvals: c.approvals || [],
        established: c.established,
        streams: [],
        rankings: [],
      }));
      setAllColleges(colleges);

      const params = new URLSearchParams(window.location.search);
      const ids = params.get("colleges")?.split(",").map(Number).filter(Boolean);
      if (ids?.length) {
        const selectedColleges = colleges.filter((c) => ids.includes(c.id));
        await fetchStreamsForColleges(selectedColleges);
        setSelected(selectedColleges);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [fetchStreamsForColleges]);

  useEffect(() => {
    fetchColleges();
  }, [fetchColleges]);

  const addCollege = async (college: CollegeBasic) => {
    if (selected.length >= 3) return;
    if (selected.some((s) => s.id === college.id)) return;
    setSelected((prev) => [...prev, college]);
    setShowPicker(false);
    setSearch("");
    await fetchStreamsForColleges([college]);
  };

  const removeCollege = (id: number) => {
    setSelected((prev) => prev.filter((c) => c.id !== id));
  };

  const searchResults = allColleges.filter(
    (c) =>
      !selected.some((s) => s.id === c.id) &&
      (c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.location.toLowerCase().includes(search.toLowerCase())),
  );

  const compareFields: {
    label: string;
    icon: React.ReactNode;
    render: (c: CollegeBasic) => string;
    highlight?: "high" | "low";
    getValue?: (c: CollegeBasic) => number | null;
  }[] = [
    {
      label: "Location",
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>,
      render: (c) => [c.location, c.state].filter(Boolean).join(", ") || "\u2014",
    },
    {
      label: "Established",
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
      render: (c) => c.established ? String(c.established) : "\u2014",
    },
    {
      label: "Type",
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>,
      render: (c) => c.types.join(", ") || "\u2014",
    },
    {
      label: "Approvals",
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>,
      render: (c) => c.approvals.join(", ") || "\u2014",
    },
    {
      label: "Avg Package",
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
      render: (c) => formatLPA(c.avgPackage),
      highlight: "high",
      getValue: (c) => c.avgPackage,
    },
    {
      label: "Highest Package",
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>,
      render: (c) => formatLPA(c.highestPackage),
      highlight: "high",
      getValue: (c) => c.highestPackage,
    },
    {
      label: "Placement %",
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
      render: (c) => c.placementPct ? `${c.placementPct}%` : "\u2014",
      highlight: "high",
      getValue: (c) => c.placementPct,
    },
    {
      label: "Fee Range",
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
      render: (c) => {
        if (c.streams.length === 0) return "\u2014";
        const min = Math.min(...c.streams.map((s) => s.feeMin));
        const max = Math.max(...c.streams.map((s) => s.feeMax));
        return `\u20B9${(min / 100000).toFixed(1)}L \u2013 \u20B9${(max / 100000).toFixed(1)}L`;
      },
    },
    {
      label: "Courses",
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>,
      render: (c) => c.streams.length > 0 ? c.streams.map((s) => s.name).join(", ") : "\u2014",
    },
    {
      label: "Rankings",
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
      render: (c) => c.rankings.length > 0 ? c.rankings.map((r) => `${r.body} #${r.rank}`).join(", ") : "\u2014",
    },
  ];

  return (
    <div
      style={{
        background: "#fff",
        minHeight: "100vh",
        fontFamily: "var(--font-geist-sans, system-ui, sans-serif)",
      }}
    >
      <Navbar />

      <div style={{ paddingTop: 64, maxWidth: 1280, margin: "0 auto", padding: "104px 24px 96px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "#FF6B35",
              fontSize: 12,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              marginBottom: 8,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
            </svg>
            COMPARE
          </span>
          <h1
            style={{
              fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
              fontWeight: 800,
              color: "#18181b",
              letterSpacing: "-1px",
              marginBottom: 8,
            }}
          >
            Compare Colleges
          </h1>
          <p style={{ color: "#71717a", fontSize: 15, maxWidth: 480, margin: "0 auto" }}>
            Add up to 3 colleges to compare side by side on fees, placements, rankings, and more.
          </p>
        </div>

        {/* College Selector Cards */}
        <div
          className="compare-selector"
          style={{
            display: "flex",
            gap: 16,
            marginBottom: 40,
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {selected.map((college) => (
            <div
              key={college.id}
              style={{
                background: "#fff",
                border: "2px solid #FF6B35",
                borderRadius: 16,
                padding: "16px 18px",
                display: "flex",
                alignItems: "center",
                gap: 12,
                minWidth: 220,
                maxWidth: 300,
                flex: "1 1 220px",
                position: "relative",
                boxShadow: "0 4px 16px rgba(255,107,53,0.1)",
              }}
            >
              {/* Cover image thumbnail */}
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  overflow: "hidden",
                  background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {college.coverImage ? (
                  <img
                    src={college.coverImage}
                    alt=""
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <span style={{ color: "#fff", fontSize: 16, fontWeight: 700 }}>
                    {college.name.charAt(0)}
                  </span>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#18181b",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {college.name}
                </div>
                <div style={{ fontSize: 11, color: "#a1a1aa", marginTop: 2 }}>
                  {[college.location, college.state].filter(Boolean).join(", ")}
                </div>
              </div>
              <button
                onClick={() => removeCollege(college.id)}
                style={{
                  position: "absolute",
                  top: -8,
                  right: -8,
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: "#ef4444",
                  border: "2px solid #fff",
                  cursor: "pointer",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}

          {selected.length < 3 && (
            <div style={{ position: "relative", flex: "1 1 220px", maxWidth: 300, minWidth: 220 }}>
              <button
                onClick={() => setShowPicker(!showPicker)}
                style={{
                  width: "100%",
                  background: "#fafafa",
                  border: "2px dashed #d4d4d8",
                  borderRadius: 16,
                  padding: "20px 24px",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  cursor: "pointer",
                  color: "#71717a",
                  fontSize: 13,
                  fontWeight: 500,
                  justifyContent: "center",
                  transition: "all 0.2s ease",
                  minHeight: 78,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#FF6B35";
                  e.currentTarget.style.background = "#FFF5F0";
                  e.currentTarget.style.color = "#FF6B35";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#d4d4d8";
                  e.currentTarget.style.background = "#fafafa";
                  e.currentTarget.style.color = "#71717a";
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    border: "2px dashed currentColor",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </div>
                Add College
              </button>

              {showPicker && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    marginTop: 8,
                    background: "#fff",
                    border: "1px solid #e4e4e7",
                    borderRadius: 14,
                    boxShadow: "0 12px 32px rgba(0,0,0,0.12)",
                    width: 320,
                    maxHeight: 360,
                    overflow: "hidden",
                    zIndex: 50,
                  }}
                >
                  <div style={{ padding: "12px 14px", borderBottom: "1px solid #f4f4f5" }}>
                    <input
                      type="text"
                      placeholder="Search colleges..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      autoFocus
                      style={{
                        width: "100%",
                        border: "1.5px solid #e4e4e7",
                        borderRadius: 10,
                        padding: "10px 14px",
                        fontSize: 13,
                        outline: "none",
                      }}
                      onFocus={(e) => { e.target.style.borderColor = "#FF6B35"; }}
                      onBlur={(e) => { e.target.style.borderColor = "#e4e4e7"; }}
                    />
                  </div>
                  <div style={{ maxHeight: 280, overflowY: "auto" }}>
                    {loading ? (
                      <div style={{ padding: 20, textAlign: "center", color: "#a1a1aa", fontSize: 13 }}>Loading...</div>
                    ) : searchResults.length === 0 ? (
                      <div style={{ padding: 20, textAlign: "center", color: "#a1a1aa", fontSize: 13 }}>No colleges found</div>
                    ) : (
                      searchResults.slice(0, 20).map((college) => (
                        <button
                          key={college.id}
                          onClick={() => addCollege(college)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            width: "100%",
                            padding: "10px 14px",
                            border: "none",
                            background: "none",
                            cursor: "pointer",
                            textAlign: "left",
                            borderBottom: "1px solid #f9f9f9",
                            transition: "background 0.15s",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = "#FFF5F0")}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
                        >
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 8,
                              background: college.coverImage ? "transparent" : "#FFF5F0",
                              overflow: "hidden",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#FF6B35",
                              fontSize: 12,
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {college.coverImage ? (
                              <img src={college.coverImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            ) : (
                              college.name.charAt(0)
                            )}
                          </div>
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 500, color: "#18181b" }}>
                              {college.name}
                            </div>
                            <div style={{ fontSize: 11, color: "#a1a1aa" }}>
                              {[college.location, college.state].filter(Boolean).join(", ")}
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Comparison Table */}
        {selected.length >= 2 ? (
          <div className="compare-table-wrap" style={{ borderRadius: 18, overflow: "hidden", border: "1px solid #e4e4e7" }}>
            {/* College header row with images */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `180px repeat(${selected.length}, 1fr)`,
                background: "linear-gradient(135deg, #0B0B1A, #1a0a2e)",
              }}
            >
              <div style={{ padding: "20px 20px", display: "flex", alignItems: "center" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.5)" }}>Compare</span>
              </div>
              {selected.map((c) => (
                <div key={c.id} style={{ padding: "20px 16px", textAlign: "center" }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      overflow: "hidden",
                      margin: "0 auto 10px",
                      border: "2px solid rgba(255,255,255,0.15)",
                      background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {c.coverImage ? (
                      <img src={c.coverImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <span style={{ color: "#fff", fontSize: 18, fontWeight: 700 }}>{c.name.charAt(0)}</span>
                    )}
                  </div>
                  <Link
                    href={`/colleges/${c.id}`}
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#fff",
                      textDecoration: "none",
                      display: "block",
                      marginBottom: 4,
                    }}
                  >
                    {c.name}
                  </Link>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)" }}>
                    {[c.location, c.state].filter(Boolean).join(", ")}
                  </div>
                </div>
              ))}
            </div>

            {/* Data rows */}
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <tbody>
                {compareFields.map((field, idx) => {
                  const bestVal = field.highlight && field.getValue
                    ? getBestValue(selected.map((c) => field.getValue!(c)), field.highlight)
                    : null;

                  return (
                    <tr
                      key={field.label}
                      style={{
                        background: idx % 2 === 0 ? "#fff" : "#fafafa",
                        transition: "background 0.15s",
                      }}
                    >
                      <td
                        style={{
                          padding: "14px 20px",
                          fontSize: 13,
                          fontWeight: 500,
                          color: "#71717a",
                          borderBottom: "1px solid #f4f4f5",
                          width: 180,
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                          <span style={{ color: "#FF6B35", display: "flex", alignItems: "center" }}>
                            {field.icon}
                          </span>
                          {field.label}
                        </span>
                      </td>
                      {selected.map((c) => {
                        const val = field.render(c);
                        const isBest =
                          bestVal != null && field.getValue && field.getValue(c) === bestVal;

                        return (
                          <td
                            key={c.id}
                            style={{
                              padding: "14px 20px",
                              fontSize: 13,
                              color: isBest ? "#059669" : "#18181b",
                              fontWeight: isBest ? 700 : 400,
                              borderBottom: "1px solid #f4f4f5",
                              position: "relative",
                            }}
                          >
                            {isBest && (
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 3,
                                  background: "#d1fae5",
                                  color: "#059669",
                                  fontSize: 9,
                                  fontWeight: 700,
                                  padding: "2px 6px",
                                  borderRadius: 4,
                                  marginRight: 6,
                                  textTransform: "uppercase",
                                  letterSpacing: "0.3px",
                                }}
                              >
                                Best
                              </span>
                            )}
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Action row */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `180px repeat(${selected.length}, 1fr)`,
                borderTop: "1px solid #e4e4e7",
                background: "#fafafa",
              }}
            >
              <div style={{ padding: "16px 20px" }} />
              {selected.map((c) => (
                <div key={c.id} style={{ padding: "16px 20px", textAlign: "center" }}>
                  <Link
                    href={`/colleges/${c.id}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                      color: "#fff",
                      padding: "9px 20px",
                      borderRadius: 999,
                      fontWeight: 600,
                      fontSize: 12,
                      textDecoration: "none",
                      boxShadow: "0 2px 8px rgba(255,107,53,0.25)",
                      transition: "all 0.2s ease",
                    }}
                  >
                    View Details
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                    </svg>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div
            style={{
              textAlign: "center",
              padding: "80px 24px",
              border: "2px dashed #e4e4e7",
              borderRadius: 24,
              background: "#fafafa",
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: "#FFF5F0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
              }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#FF6B35" strokeWidth="1.5">
                <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
              </svg>
            </div>
            <p style={{ fontSize: 17, fontWeight: 600, color: "#18181b", marginBottom: 6 }}>
              Add at least 2 colleges to compare
            </p>
            <p style={{ fontSize: 13, color: "#a1a1aa", marginBottom: 20 }}>
              Click &ldquo;Add College&rdquo; above to get started
            </p>
            <Link
              href="/colleges"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#18181b",
                color: "#fff",
                padding: "11px 24px",
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 13,
                textDecoration: "none",
              }}
            >
              Browse Colleges
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
