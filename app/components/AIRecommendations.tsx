"use client";
import { useState } from "react";

const interests = [
  "Technology",
  "Design",
  "Business",
  "Research",
  "Healthcare",
  "Social Work",
  "Law",
  "Finance",
];

const streams = [
  "Engineering",
  "Medical",
  "Management",
  "Arts",
  "Science",
  "Commerce",
  "Law",
  "Architecture",
];

const locations = [
  "Any",
  "Delhi NCR",
  "Mumbai",
  "Bangalore",
  "Chennai",
  "Kolkata",
  "Pune",
  "Hyderabad",
];

export default function AIRecommendations() {
  const [selected, setSelected] = useState<string[]>([
    "Technology",
    "Design",
  ]);
  const [stream, setStream] = useState("Engineering");
  const [location, setLocation] = useState("Any");
  const [budget, setBudget] = useState(5);
  const [recommendations, setRecommendations] = useState<{
    id: number;
    name: string;
    location: string;
    state: string;
    types: string[];
    avgPackage: number | null;
    highestPackage: number | null;
  }[]>([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [searchError, setSearchError] = useState("");

  const toggle = (interest: string) => {
    setSelected((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest],
    );
  };

  const handleRecommend = async () => {
    setLoadingResults(true);
    setSearchError("");
    try {
      const params = new URLSearchParams();
      if (selected.length) params.set("search", selected.join(" "));
      if (stream) params.set("stream", stream);
      if (location !== "Any") params.set("state", location);
      params.set("budget", String(budget));
      params.set("limit", "10");

      const res = await fetch(`/api/public/colleges?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch recommendations");
      const data = await res.json();
      setRecommendations(data.colleges || []);
    } catch (error) {
      setSearchError(
        error instanceof Error ? error.message : "Unable to load recommendations",
      );
    } finally {
      setLoadingResults(false);
    }
  };

  return (
    <section
      id="ai-recommendations"
      style={{
        padding: "80px 24px",
        background:
          "linear-gradient(135deg, #0B0B1A 0%, #1a0a2e 50%, #0B0B1A 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative glow */}
      <div
        style={{
          position: "absolute",
          width: 400,
          height: 400,
          borderRadius: "50%",
          top: "-100px",
          right: "-100px",
          background:
            "radial-gradient(circle, rgba(255,107,53,0.08) 0%, transparent 70%)",
          filter: "blur(60px)",
          pointerEvents: "none",
        }}
      />

      <div style={{ maxWidth: 800, margin: "0 auto", position: "relative" }}>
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
              marginBottom: 16,
            }}
          >
            ★ POWERED BY AI
          </span>
          <h2
            style={{
              fontSize: "clamp(1.5rem, 4vw, 2.25rem)",
              fontWeight: 800,
              color: "#fff",
              letterSpacing: "-1px",
              marginBottom: 12,
            }}
          >
            Get Personalized Recommendations
          </h2>
          <p
            style={{
              color: "rgba(255,255,255,0.4)",
              fontSize: 14,
              lineHeight: 1.7,
              maxWidth: 480,
              margin: "0 auto",
            }}
          >
            Tell us about yourself and our AI will suggest the best colleges and
            courses for you.
          </p>
        </div>

        {/* Form Card */}
        <div
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 20,
            padding: "32px 28px",
            backdropFilter: "blur(20px)",
          }}
        >
          {/* Interests */}
          <div style={{ marginBottom: 28 }}>
            <label
              style={{
                display: "block",
                textAlign: "left",
                color: "rgba(255,255,255,0.5)",
                fontSize: 11,
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "1px",
                marginBottom: 14,
              }}
            >
              Your Interests (Select All That Apply)
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {interests.map((interest) => {
                const active = selected.includes(interest);
                return (
                  <button
                    key={interest}
                    onClick={() => toggle(interest)}
                    style={{
                      padding: "8px 18px",
                      borderRadius: 999,
                      fontSize: 13,
                      fontWeight: 500,
                      border: "1px solid",
                      borderColor: active
                        ? "#FF6B35"
                        : "rgba(255,255,255,0.12)",
                      background: active
                        ? "rgba(255,107,53,0.15)"
                        : "transparent",
                      color: active ? "#FF6B35" : "rgba(255,255,255,0.55)",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row: Stream, Location, Budget */}
          <div
            className="ai-form-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 20,
              alignItems: "end",
            }}
          >
            {/* Stream */}
            <div>
              <label
                style={{
                  display: "block",
                  textAlign: "left",
                  color: "rgba(255,255,255,0.5)",
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  marginBottom: 8,
                }}
              >
                Stream
              </label>
              <select
                value={stream}
                onChange={(e) => setStream(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "#fff",
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                {streams.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div>
              <label
                style={{
                  display: "block",
                  textAlign: "left",
                  color: "rgba(255,255,255,0.5)",
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  marginBottom: 8,
                }}
              >
                Preferred Location
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "#fff",
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                {locations.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            {/* Budget */}
            <div>
              <label
                style={{
                  display: "block",
                  textAlign: "left",
                  color: "rgba(255,255,255,0.5)",
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  marginBottom: 8,
                }}
              >
                Annual Budget (₹){" "}
                <span style={{ color: "#FF6B35", fontWeight: 700 }}>
                  ₹{budget}L
                </span>
              </label>
              <input
                type="range"
                min="1"
                max="25"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                style={{
                  width: "100%",
                  background: `linear-gradient(to right, #FF6B35 0%, #FF6B35 ${(budget / 25) * 100}%, rgba(255,255,255,0.1) ${(budget / 25) * 100}%, rgba(255,255,255,0.1) 100%)`,
                  marginTop: 8,
                }}
              />
            </div>
          </div>

          {/* CTA */}
          <div style={{ marginTop: 32, textAlign: "right" }}>
            <button
              onClick={handleRecommend}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                color: "#fff",
                padding: "14px 32px",
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 14,
                border: "none",
                cursor: "pointer",
                boxShadow: "0 4px 20px rgba(255,107,53,0.3)",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow =
                  "0 8px 30px rgba(255,107,53,0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 20px rgba(255,107,53,0.3)";
              }}
            >
              Get Recommendation
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </div>

          {/* Recommendations */}
          <div style={{ marginTop: 32 }}>
            {loadingResults ? (
              <div style={{ color: "#fff", fontSize: 14 }}>Finding matching colleges…</div>
            ) : searchError ? (
              <div style={{ color: "#fecaca", fontSize: 14 }}>{searchError}</div>
            ) : recommendations.length > 0 ? (
              <div
                style={{
                  marginTop: 24,
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 20,
                  padding: 20,
                  background: "rgba(255,255,255,0.03)",
                }}
              >
                <h3
                  style={{
                    color: "#fff",
                    fontSize: 18,
                    fontWeight: 700,
                    marginBottom: 16,
                  }}
                >
                  Recommended colleges
                </h3>
                <div style={{ display: "grid", gap: 16 }}>
                  {recommendations.slice(0, 4).map((college) => (
                    <div
                      key={college.id}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr auto",
                        gap: 16,
                        padding: 16,
                        borderRadius: 16,
                        background: "rgba(255,255,255,0.08)",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: "#fff",
                            marginBottom: 6,
                          }}
                        >
                          {college.name}
                        </div>
                        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
                          {[college.location, college.state].filter(Boolean).join(", ")}
                        </div>
                        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 6 }}>
                          {college.types.join(", ")}
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>
                          {college.avgPackage ? `Avg ${college.avgPackage.toFixed(1)}` : "Avg N/A"}
                        </div>
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>
                          {college.highestPackage ? `Top ${college.highestPackage.toFixed(1)}` : "Top N/A"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 14 }}>
                Use the form above to fetch tailored college recommendations from the database.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
