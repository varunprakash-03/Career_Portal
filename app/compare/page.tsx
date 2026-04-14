"use client";
import { useState, useEffect, useCallback } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Link from "next/link";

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
  if (!val) return "—";
  return `₹${(val / 100000).toFixed(1)} LPA`;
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
          return {
            ...college,
            streams: compareItem.streams || [],
            rankings: compareItem.rankings || [],
          };
        }),
      );

      setSelected((prev) =>
        prev.map((college) => {
          const compareItem = compareData.find((item) => item.id === college.id);
          if (!compareItem) return college;
          return {
            ...college,
            streams: compareItem.streams || [],
            rankings: compareItem.rankings || [],
          };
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
      const colleges: CollegeBasic[] = (data.colleges || []).map(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (c: any) => ({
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
          streams: [], // Will be populated when selected
          rankings: [], // Will be populated when selected
        }),
      );
      setAllColleges(colleges);

      // Auto-select from URL params
      const params = new URLSearchParams(window.location.search);
      const ids = params
        .get("colleges")
        ?.split(",")
        .map(Number)
        .filter(Boolean);
      if (ids?.length) {
        // For auto-selected colleges, fetch their streams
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

    // Fetch streams for the newly selected college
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
    render: (c: CollegeBasic) => string;
  }[] = [
    { label: "Location", render: (c) => [c.location, c.state].filter(Boolean).join(", ") || "—" },
    { label: "Established", render: (c) => c.established ? String(c.established) : "—" },
    { label: "Type", render: (c) => c.types.join(", ") || "—" },
    { label: "Approvals", render: (c) => c.approvals.join(", ") || "—" },
    { label: "Avg Package", render: (c) => formatLPA(c.avgPackage) },
    { label: "Highest Package", render: (c) => formatLPA(c.highestPackage) },
    { label: "Placement %", render: (c) => c.placementPct ? `${c.placementPct}%` : "—" },
    {
      label: "Fee Range",
      render: (c) => {
        if (c.streams.length === 0) return "—";
        const min = Math.min(...c.streams.map((s) => s.feeMin));
        const max = Math.max(...c.streams.map((s) => s.feeMax));
        return `₹${(min / 100000).toFixed(1)}L – ₹${(max / 100000).toFixed(1)}L`;
      },
    },
    {
      label: "Courses",
      render: (c) => c.streams.length > 0 ? c.streams.map((s) => s.name).join(", ") : "—",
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

      <div
        style={{
          paddingTop: 64,
          maxWidth: 1280,
          margin: "0 auto",
          padding: "104px 24px 96px",
        }}
      >
        {/* Header */}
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
          ✦ COMPARE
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
        <p style={{ color: "#71717a", fontSize: 15, marginBottom: 32 }}>
          Add up to 3 colleges to compare side by side
        </p>

        {/* College Selector */}
        <div
          style={{
            display: "flex",
            gap: 16,
            marginBottom: 40,
            flexWrap: "wrap",
          }}
        >
          {selected.map((college) => (
            <div
              key={college.id}
              style={{
                background: "#fff",
                border: "1px solid #e4e4e7",
                borderRadius: 14,
                padding: "14px 18px",
                display: "flex",
                alignItems: "center",
                gap: 12,
                minWidth: 200,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #7c3aed, #FF6B35)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {college.name.charAt(0)}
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
                <div style={{ fontSize: 11, color: "#a1a1aa" }}>
                  {college.location}
                </div>
              </div>
              <button
                onClick={() => removeCollege(college.id)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#a1a1aa",
                  padding: 4,
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}

          {selected.length < 3 && (
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setShowPicker(!showPicker)}
                style={{
                  background: "#fafafa",
                  border: "2px dashed #e4e4e7",
                  borderRadius: 14,
                  padding: "14px 24px",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  cursor: "pointer",
                  color: "#71717a",
                  fontSize: 13,
                  fontWeight: 500,
                  minWidth: 200,
                  justifyContent: "center",
                  transition: "all 0.2s ease",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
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
                        border: "1px solid #e4e4e7",
                        borderRadius: 10,
                        padding: "10px 14px",
                        fontSize: 13,
                        outline: "none",
                      }}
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
                          onMouseEnter={(e) => (e.currentTarget.style.background = "#fafafa")}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
                        >
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 8,
                              background: "#ede9fe",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#7c3aed",
                              fontSize: 12,
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {college.name.charAt(0)}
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
          <div
            style={{
              border: "1px solid #e4e4e7",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#fafafa" }}>
                  <th
                    style={{
                      padding: "16px 20px",
                      textAlign: "left",
                      fontWeight: 600,
                      fontSize: 13,
                      color: "#71717a",
                      borderBottom: "1px solid #e4e4e7",
                      width: 160,
                    }}
                  >
                    Feature
                  </th>
                  {selected.map((c) => (
                    <th
                      key={c.id}
                      style={{
                        padding: "16px 20px",
                        textAlign: "left",
                        borderBottom: "1px solid #e4e4e7",
                      }}
                    >
                      <Link
                        href={`/colleges/${c.id}`}
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "#18181b",
                          textDecoration: "none",
                        }}
                      >
                        {c.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compareFields.map((field) => (
                  <tr key={field.label}>
                    <td
                      style={{
                        padding: "14px 20px",
                        fontSize: 13,
                        fontWeight: 500,
                        color: "#71717a",
                        borderBottom: "1px solid #f4f4f5",
                        background: "#fafafa",
                      }}
                    >
                      {field.label}
                    </td>
                    {selected.map((c) => (
                      <td
                        key={c.id}
                        style={{
                          padding: "14px 20px",
                          fontSize: 13,
                          color: "#18181b",
                          borderBottom: "1px solid #f4f4f5",
                        }}
                      >
                        {field.render(c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div
            style={{
              textAlign: "center",
              padding: "60px 24px",
              border: "1.5px dashed #e4e4e7",
              borderRadius: 20,
            }}
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#d4d4d8"
              strokeWidth="1.5"
              style={{ marginBottom: 16 }}
            >
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
            </svg>
            <p
              style={{
                fontSize: 15,
                fontWeight: 500,
                color: "#71717a",
                marginBottom: 4,
              }}
            >
              Add at least 2 colleges to compare
            </p>
            <p style={{ fontSize: 13, color: "#a1a1aa" }}>
              Click &ldquo;Add College&rdquo; above to get started
            </p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
