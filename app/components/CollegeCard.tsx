"use client";
import Link from "next/link";

type College = {
  id: number;
  name: string;
  location: string;
  state: string;
  featured: boolean;
  coverImage: string;
  description: string;
  types: string[];
  established: number | null;
  approvals: string[];
  avgPackage: number | null;
  placementPct: number | null;
  streams: { name: string; feeMin: number; feeMax: number }[];
  rankings: { body: string; rank: string; year: number | null }[];
};

function fmt(n: number | null): string {
  if (!n) return "";
  if (n >= 10000000) return (n / 10000000).toFixed(1) + " Cr";
  if (n >= 100000) return (n / 100000).toFixed(1) + " L";
  if (n >= 1000) return Math.round(n / 1000) + "K";
  return n.toString();
}

export default function CollegeCard({
  college,
  index = 0,
}: {
  college: College;
  index?: number;
}) {
  const isGovernment = college.types.some((t) =>
    t.toLowerCase().includes("government"),
  );

  // Fee range from streams
  const fees = college.streams || [];
  const minFee = fees.length ? Math.min(...fees.map((s) => s.feeMin)) : 0;
  const maxFee = fees.length ? Math.max(...fees.map((s) => s.feeMax)) : 0;

  // NIRF rank
  const nirfRanking = (college.rankings || []).find((r) =>
    r.body.toUpperCase().includes("NIRF"),
  );

  return (
    <Link
      href={`/colleges/${college.id}`}
      style={{ textDecoration: "none", display: "block" }}
    >
      <article
        className="animate-fade-in college-card"
        style={{
          background: "#fff",
          borderRadius: 16,
          overflow: "hidden",
          boxShadow:
            "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
          cursor: "pointer",
          animationDelay: `${index * 80}ms`,
          animationFillMode: "both",
          border: "1px solid #f0f0f0",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
        onMouseEnter={(e) => {
          const el = e.currentTarget;
          el.style.transform = "translateY(-6px) scale(1.01)";
          el.style.boxShadow =
            "0 20px 40px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.08)";
          el.style.borderColor = "#FF6B35";
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget;
          el.style.transform = "translateY(0) scale(1)";
          el.style.boxShadow =
            "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)";
          el.style.borderColor = "#f0f0f0";
        }}
      >
        {/* Image */}
        <div
          style={{
            position: "relative",
            width: "100%",
            paddingTop: "50%",
            overflow: "hidden",
            background: "#f5f5f5",
          }}
        >
          {college.coverImage ? (
            <img
              src={college.coverImage}
              alt={college.name}
              loading="lazy"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
              onMouseEnter={(e) =>
                ((e.target as HTMLImageElement).style.transform = "scale(1.08)")
              }
              onMouseLeave={(e) =>
                ((e.target as HTMLImageElement).style.transform = "scale(1)")
              }
            />
          ) : (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background:
                  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              }}
            >
              <svg
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke="rgba(255,255,255,0.7)"
                strokeWidth="1.5"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
              <span
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,0.6)",
                  fontWeight: 500,
                  marginTop: 8,
                }}
              >
                No Image
              </span>
            </div>
          )}

          {/* Top badges row */}
          <div
            style={{
              position: "absolute",
              top: 10,
              left: 10,
              right: 10,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              zIndex: 1,
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                background: isGovernment ? "#059669" : "#2563eb",
                color: "#fff",
                fontSize: 10,
                fontWeight: 700,
                padding: "4px 10px",
                borderRadius: 6,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              {isGovernment ? "Government" : college.types[0] || "College"}
            </span>

            {nirfRanking && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3,
                  background: "rgba(0,0,0,0.65)",
                  backdropFilter: "blur(8px)",
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "4px 9px",
                  borderRadius: 6,
                }}
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="#fbbf24"
                  stroke="none"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                NIRF #{nirfRanking.rank}
              </span>
            )}
          </div>

          {college.featured && (
            <div
              style={{ position: "absolute", bottom: 10, left: 10, zIndex: 1 }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  background: "rgba(255,255,255,0.95)",
                  color: "#FF6B35",
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "4px 10px",
                  borderRadius: 6,
                  backdropFilter: "blur(10px)",
                }}
              >
                ★ Featured
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div style={{ padding: "14px 16px 16px" }}>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: "#18181b",
              lineHeight: 1.3,
              marginBottom: 6,
              letterSpacing: "-0.2px",
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
            }}
          >
            {college.name}
          </h3>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              color: "#71717a",
              fontSize: 12,
              marginBottom: 10,
            }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              style={{ flexShrink: 0 }}
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {[college.location, college.state].filter(Boolean).join(", ")}
              {college.established ? ` · Est. ${college.established}` : ""}
            </span>
          </div>

          {/* Stats Row */}
          <div
            style={{
              display: "flex",
              gap: 6,
              marginBottom: 10,
              flexWrap: "wrap",
            }}
          >
            {minFee > 0 && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#059669",
                  background: "#ecfdf5",
                  padding: "3px 9px",
                  borderRadius: 20,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3,
                }}
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
                ₹{fmt(minFee)} – {fmt(maxFee)}
              </span>
            )}
            {college.placementPct != null && college.placementPct > 0 && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#7c3aed",
                  background: "#f5f3ff",
                  padding: "3px 9px",
                  borderRadius: 20,
                }}
              >
                {college.placementPct}% Placed
              </span>
            )}
            {college.avgPackage != null && college.avgPackage > 0 && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#2563eb",
                  background: "#eff6ff",
                  padding: "3px 9px",
                  borderRadius: 20,
                }}
              >
                Avg ₹{fmt(college.avgPackage)}
              </span>
            )}
          </div>

          {/* Tags */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {college.types.slice(0, 2).map((t) => (
              <span
                key={t}
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  color: "#FF6B35",
                  background: "#FFF5F0",
                  padding: "3px 9px",
                  borderRadius: 20,
                }}
              >
                {t}
              </span>
            ))}
            {(college.approvals || []).slice(0, 2).map((a) => (
              <span
                key={a}
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  color: "#71717a",
                  background: "#f4f4f5",
                  padding: "3px 9px",
                  borderRadius: 20,
                }}
              >
                {a}
              </span>
            ))}
          </div>
        </div>
      </article>
    </Link>
  );
}
