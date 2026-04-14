"use client";
import { useState, useEffect } from "react";

const colors = ["#7c3aed", "#2563eb", "#059669", "#FF6B35", "#dc2626", "#d97706"];

const tips = [
  {
    title: "Start Early",
    desc: "Most scholarship deadlines are months before the academic year. Research and apply as early as possible.",
  },
  {
    title: "Check Eligibility Carefully",
    desc: "Each scholarship has specific criteria — income limits, percentage requirements, and category restrictions.",
  },
  {
    title: "Keep Documents Ready",
    desc: "Income certificate, caste certificate, marksheets, Aadhaar — keep scanned copies ready.",
  },
  {
    title: "Apply to Multiple",
    desc: "Don't rely on a single scholarship. Apply to as many as you're eligible for to maximize chances.",
  },
];

type Scholarship = {
  id: number;
  name: string;
  provider: string;
  type: string;
  amount: string;
  eligibility: string;
  deadline: string | null;
};

export default function ScholarshipsContent() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchScholarships() {
      try {
        const res = await fetch("/api/scholarships");
        if (!res.ok) throw new Error("Failed to fetch scholarships");
        const data = await res.json();
        setScholarships(data.scholarships || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load scholarships");
      } finally {
        setLoading(false);
      }
    }
    fetchScholarships();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: "100px", textAlign: "center" }}>
        Loading scholarships...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "100px", textAlign: "center", color: "#dc2626" }}>
        {error}
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 64 }}>
      {/* Hero */}
      <section
        style={{
          padding: "56px 24px 48px",
          background:
            "linear-gradient(135deg, #0B0B1A 0%, #1a0a2e 50%, #0B0B1A 100%)",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 400,
            height: 400,
            background: "radial-gradient(circle, rgba(124, 58, 237, 0.1) 0%, transparent 70%)",
            borderRadius: "50%",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        />
        <h1
          style={{
            fontSize: 48,
            fontWeight: 700,
            color: "#fff",
            marginBottom: 16,
            position: "relative",
            zIndex: 1,
          }}
        >
          Scholarships
        </h1>
        <p
          style={{
            fontSize: 18,
            color: "#a1a1aa",
            maxWidth: 600,
            margin: "0 auto",
            position: "relative",
            zIndex: 1,
          }}
        >
          Discover scholarships for Indian students. Find merit-based, need-based, and government scholarships to fund your education.
        </p>
      </section>

      {/* Scholarships Grid */}
      <section style={{ padding: "64px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <h2
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: "#18181b",
              marginBottom: 32,
              textAlign: "center",
            }}
          >
            Available Scholarships
          </h2>

          {scholarships.length === 0 ? (
            <p style={{ textAlign: "center", color: "#a1a1aa", fontSize: 16 }}>
              No scholarships available at the moment.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
                gap: 24,
              }}
            >
              {scholarships.map((scholarship, index) => (
                <div
                  key={scholarship.id}
                  style={{
                    border: "1px solid #e4e4e7",
                    borderRadius: 16,
                    padding: 24,
                    background: "#fff",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    transition: "box-shadow 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = "0 10px 15px -3px rgba(0, 0, 0, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "0 4px 6px -1px rgba(0, 0, 0, 0.1)";
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: colors[index % colors.length],
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 16,
                      fontSize: 20,
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    {scholarship.name.charAt(0)}
                  </div>

                  <h3
                    style={{
                      fontSize: 20,
                      fontWeight: 700,
                      color: "#18181b",
                      marginBottom: 8,
                    }}
                  >
                    {scholarship.name}
                  </h3>

                  <p
                    style={{
                      fontSize: 14,
                      color: "#71717a",
                      marginBottom: 12,
                    }}
                  >
                    Provider: {scholarship.provider}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 12,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#fff",
                        background: colors[index % colors.length],
                        padding: "4px 8px",
                        borderRadius: 6,
                      }}
                    >
                      {scholarship.type}
                    </span>
                  </div>

                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: "#059669",
                      marginBottom: 12,
                    }}
                  >
                    {scholarship.amount}
                  </div>

                  <p
                    style={{
                      fontSize: 14,
                      color: "#374151",
                      marginBottom: 12,
                      lineHeight: 1.5,
                    }}
                  >
                    {scholarship.eligibility}
                  </p>

                  {scholarship.deadline && (
                    <p
                      style={{
                        fontSize: 14,
                        color: "#dc2626",
                        fontWeight: 600,
                      }}
                    >
                      Deadline: {scholarship.deadline}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Tips Section */}
      <section style={{ padding: "64px 24px", background: "#f8fafc" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <h2
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: "#18181b",
              marginBottom: 32,
              textAlign: "center",
            }}
          >
            Scholarship Tips
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 24,
            }}
          >
            {tips.map((tip, index) => (
              <div
                key={index}
                style={{
                  background: "#fff",
                  borderRadius: 16,
                  padding: 24,
                  border: "1px solid #e4e4e7",
                }}
              >
                <h3
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    color: "#18181b",
                    marginBottom: 12,
                  }}
                >
                  {tip.title}
                </h3>
                <p
                  style={{
                    fontSize: 14,
                    color: "#71717a",
                    lineHeight: 1.6,
                  }}
                >
                  {tip.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}