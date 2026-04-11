import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  title: "Scholarships — PathFinder",
  description:
    "Discover scholarships for Indian students. Find merit-based, need-based, and government scholarships.",
};

const scholarships = [
  {
    name: "INSPIRE Scholarship",
    provider: "Department of Science & Technology",
    type: "Merit-Based",
    amount: "₹80,000/year",
    eligibility: "Top 1% in Class 12 board exams, pursuing B.Sc/M.Sc/Integrated courses",
    deadline: "October 31",
    color: "#7c3aed",
  },
  {
    name: "Central Sector Scheme",
    provider: "Ministry of Education",
    type: "Merit-Based",
    amount: "₹20,000/year",
    eligibility: "Above 80th percentile in Class 12, family income below ₹8 LPA",
    deadline: "December 31",
    color: "#2563eb",
  },
  {
    name: "Post-Matric Scholarship (SC/ST)",
    provider: "Ministry of Social Justice",
    type: "Need-Based",
    amount: "Full tuition + maintenance",
    eligibility: "SC/ST students, family income below ₹2.5 LPA",
    deadline: "November 30",
    color: "#059669",
  },
  {
    name: "National Means-cum-Merit Scholarship",
    provider: "Ministry of Education",
    type: "Merit + Need",
    amount: "₹12,000/year",
    eligibility: "Class 8 students with 55%+ marks, family income below ₹3.5 LPA",
    deadline: "September 30",
    color: "#FF6B35",
  },
  {
    name: "Pragati Scholarship for Girls",
    provider: "AICTE",
    type: "Merit-Based",
    amount: "₹50,000/year",
    eligibility: "Female students in AICTE-approved technical degree programs",
    deadline: "December 15",
    color: "#dc2626",
  },
  {
    name: "Kishore Vaigyanik Protsahan Yojana (KVPY)",
    provider: "IISc Bangalore",
    type: "Merit-Based",
    amount: "₹5,000–₹7,000/month + contingency",
    eligibility: "Students in Class 11/12 or 1st year B.Sc pursuing basic sciences",
    deadline: "August 31",
    color: "#d97706",
  },
  {
    name: "AICTE Saksham Scholarship",
    provider: "AICTE",
    type: "Need-Based",
    amount: "₹50,000/year",
    eligibility: "Differently-abled students in AICTE institutions, income below ₹8 LPA",
    deadline: "December 31",
    color: "#7c3aed",
  },
  {
    name: "Prime Minister's Special Scholarship (J&K)",
    provider: "AICTE",
    type: "Region-Based",
    amount: "₹30,000–₹1,25,000/year",
    eligibility: "Students from J&K/Ladakh in institutions outside the region",
    deadline: "March 31",
    color: "#2563eb",
  },
];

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

export default function ScholarshipsPage() {
  return (
    <div
      style={{
        background: "#fff",
        minHeight: "100vh",
        fontFamily: "var(--font-geist-sans, system-ui, sans-serif)",
      }}
    >
      <Navbar />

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
              borderRadius: "50%",
              top: "-150px",
              right: "-100px",
              background:
                "radial-gradient(circle, rgba(255,107,53,0.1) 0%, transparent 70%)",
              filter: "blur(60px)",
              pointerEvents: "none",
            }}
          />
          <div style={{ position: "relative", zIndex: 1 }}>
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
              ✦ FINANCIAL AID
            </span>
            <h1
              style={{
                fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
                fontWeight: 800,
                color: "#fff",
                letterSpacing: "-1px",
                marginBottom: 12,
              }}
            >
              Scholarships & Financial Aid
            </h1>
            <p
              style={{
                color: "rgba(255,255,255,0.45)",
                fontSize: 15,
                maxWidth: 500,
                margin: "0 auto",
                lineHeight: 1.7,
              }}
            >
              Discover scholarships you&apos;re eligible for. We&apos;ve
              curated the most popular government and institutional
              scholarships for Indian students.
            </p>
          </div>
        </section>

        {/* Scholarships Grid */}
        <section
          style={{ padding: "48px 24px 64px", maxWidth: 1280, margin: "0 auto" }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
              gap: 20,
              marginBottom: 64,
            }}
          >
            {scholarships.map((s) => (
              <div
                key={s.name}
                className="feature-card"
                style={{
                  background: "#fff",
                  border: "1px solid #f0f0f0",
                  borderRadius: 16,
                  padding: 24,
                  cursor: "default",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "start",
                    marginBottom: 14,
                  }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: s.color,
                      background: `${s.color}15`,
                      padding: "4px 10px",
                      borderRadius: 6,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    {s.type}
                  </span>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#059669",
                    }}
                  >
                    {s.amount}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#18181b",
                    marginBottom: 6,
                    lineHeight: 1.3,
                  }}
                >
                  {s.name}
                </h3>
                <p
                  style={{
                    fontSize: 12,
                    color: "#71717a",
                    marginBottom: 14,
                  }}
                >
                  by {s.provider}
                </p>

                <div
                  style={{
                    fontSize: 12,
                    color: "#52525b",
                    lineHeight: 1.6,
                    marginBottom: 14,
                    padding: "10px 12px",
                    background: "#fafafa",
                    borderRadius: 8,
                  }}
                >
                  <span style={{ fontWeight: 600, color: "#18181b" }}>
                    Eligibility:
                  </span>{" "}
                  {s.eligibility}
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 12, color: "#a1a1aa" }}>
                    Deadline: <strong style={{ color: "#dc2626" }}>{s.deadline}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Tips Section */}
          <div>
            <h2
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: "#18181b",
                marginBottom: 24,
                letterSpacing: "-0.5px",
              }}
            >
              Tips for Scholarship Applications
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                gap: 16,
              }}
            >
              {tips.map((tip, i) => (
                <div
                  key={tip.title}
                  style={{
                    display: "flex",
                    gap: 14,
                    padding: 20,
                    background: "#fafafa",
                    borderRadius: 14,
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "#FF6B35",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {i + 1}
                  </div>
                  <div>
                    <h3
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "#18181b",
                        marginBottom: 4,
                      }}
                    >
                      {tip.title}
                    </h3>
                    <p
                      style={{
                        fontSize: 12,
                        color: "#71717a",
                        lineHeight: 1.6,
                      }}
                    >
                      {tip.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
