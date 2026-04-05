"use client";

type College = {
  id: number;
  name: string;
  location: string;
  state: string;
  featured: boolean;
  coverImage: string;
  description: string;
  types: string[];
};

export default function CollegeCard({ college, index = 0 }: { college: College; index?: number }) {
  return (
    <article
      className="animate-fade-in"
      style={{
        background: "#fff",
        borderRadius: "16px",
        border: "1px solid #f4f4f5",
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
        transition: "transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease",
        cursor: "default",
        animationDelay: `${index * 50}ms`,
        animationFillMode: "both",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.transform = "translateY(-3px)";
        el.style.boxShadow = "0 12px 32px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06)";
        el.style.borderColor = "#e4e4e7";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.transform = "translateY(0)";
        el.style.boxShadow = "0 1px 3px rgba(0,0,0,0.06)";
        el.style.borderColor = "#f4f4f5";
      }}
    >
      {/* Image */}
      <div style={{ position: "relative", width: "100%", paddingTop: "56.25%", overflow: "hidden", background: "#f5f3ff" }}>
        {college.coverImage ? (
          <img
            src={college.coverImage}
            alt={college.name}
            style={{
              position: "absolute", inset: 0, width: "100%", height: "100%",
              objectFit: "cover", transition: "transform 0.45s ease",
            }}
            onMouseEnter={(e) => ((e.target as HTMLImageElement).style.transform = "scale(1.06)")}
            onMouseLeave={(e) => ((e.target as HTMLImageElement).style.transform = "scale(1)")}
          />
        ) : (
          <div style={{
            position: "absolute", inset: 0, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: "8px",
            background: "linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)",
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#c4b5fd" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span style={{ fontSize: "11px", color: "#c4b5fd", fontWeight: 500 }}>No image</span>
          </div>
        )}

        {college.featured && (
          <div style={{ position: "absolute", top: "12px", left: "12px", zIndex: 1 }}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "4px",
              background: "#7c3aed", color: "#fff",
              fontSize: "11px", fontWeight: 600,
              padding: "4px 10px", borderRadius: "999px",
              boxShadow: "0 2px 8px rgba(124,58,237,0.4)",
            }}>
              <span style={{ fontSize: "8px", lineHeight: 1 }}>★</span>
              Featured
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: "18px 20px 20px" }}>
        {/* Type tags */}
        {college.types.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px" }}>
            {college.types.slice(0, 2).map((t) => (
              <span key={t} style={{
                fontSize: "11px", fontWeight: 500,
                color: "#7c3aed", background: "#ede9fe",
                padding: "3px 8px", borderRadius: "6px",
              }}>{t}</span>
            ))}
            {college.types.length > 2 && (
              <span style={{
                fontSize: "11px", fontWeight: 500,
                color: "#a1a1aa", background: "#f4f4f5",
                padding: "3px 8px", borderRadius: "6px",
              }}>+{college.types.length - 2}</span>
            )}
          </div>
        )}

        {/* Name */}
        <h3 style={{
          fontSize: "14.5px", fontWeight: 600, color: "#18181b",
          lineHeight: 1.35, marginBottom: "8px",
          letterSpacing: "-0.1px",
        }}>
          {college.name}
        </h3>

        {/* Location */}
        <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "#a1a1aa", fontSize: "12px", marginBottom: "10px" }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {[college.location, college.state].filter(Boolean).join(", ")}
          </span>
        </div>

        {/* Description */}
        {college.description && (
          <p style={{
            fontSize: "12.5px", color: "#a1a1aa", lineHeight: 1.6,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}>
            {college.description}
          </p>
        )}
      </div>
    </article>
  );
}
