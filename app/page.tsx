import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CollegeCard from "./components/CollegeCard";
import AIRecommendations from "./components/AIRecommendations";
import Link from "next/link";

export const metadata: Metadata = {
  title: "CareerMentorship — Find Your Perfect College & Career Path",
  description:
    "AI-powered recommendations, 1000+ colleges, real mentorship — everything you need to navigate India's higher education landscape.",
};

async function getPublishedColleges() {
  try {
    // Try EAV cell-based fetching first (admin stores data here)
    const cols = await (prisma as any).colColumn.findMany({
      where: {
        name: {
          in: ["Name", "Status", "Featured", "Location", "State", "Cover Image", "Description", "Types"],
        },
      },
      select: { id: true, name: true },
    });
    const colId = Object.fromEntries(cols.map((c: any) => [c.name, c.id]));

    const colleges = await prisma.college.findMany({
      include: {
        cells: {
          where: { columnId: { in: Object.values(colId).filter(Boolean) } },
          select: { columnId: true, value: true },
        },
      } as any,
      orderBy: [{ rowOrder: "asc" } as any, { createdAt: "desc" }],
    });

    type CellVal =
      | string | boolean
      | { id?: string; label?: string; url?: string }
      | Array<{ label?: string }>
      | null;
    const cell = (cells: { columnId: number; value: unknown }[], name: string): CellVal =>
      (cells.find((c) => c.columnId === colId[name])?.value as CellVal) ?? null;

    return colleges
      .filter((col: any) => {
        if (!colId["Status"]) return true;
        const v = cell(col.cells, "Status");
        return v !== null && typeof v === "object" && !Array.isArray(v) && (v as any).id === "published";
      })
      .map((col: any) => {
        const coverVal = cell(col.cells, "Cover Image");
        const stateVal = cell(col.cells, "State");
        const typesVal = cell(col.cells, "Types");
        return {
          id: col.id,
          name: (cell(col.cells, "Name") as string) ?? "",
          location: (cell(col.cells, "Location") as string) ?? "",
          state: stateVal && typeof stateVal === "object" && !Array.isArray(stateVal)
            ? ((stateVal as { label?: string }).label ?? "") : "",
          featured: cell(col.cells, "Featured") === true,
          coverImage: coverVal && typeof coverVal === "object" && !Array.isArray(coverVal)
            ? ((coverVal as { url?: string }).url ?? "") : "",
          description: (cell(col.cells, "Description") as string) ?? "",
          types: Array.isArray(typesVal)
            ? (typesVal as { label?: string }[]).map((t) => t.label ?? "").filter(Boolean) : [],
        };
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  } catch {
    // Fallback: read directly from College model fields
    const colleges = await prisma.college.findMany({
      where: { status: "published" },
      orderBy: [{ createdAt: "desc" }],
    });
    return colleges
      .map((col) => ({
        id: col.id,
        name: col.name || "",
        location: col.location || "",
        state: col.state || "",
        featured: col.featured,
        coverImage: col.coverImage || "",
        description: col.description || "",
        types: col.types || [],
      }))
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}

export default async function Home() {
  const colleges = await getPublishedColleges();
  const collegeCount = colleges.length > 0 ? colleges.length * 10 : 1200;

  return (
    <div
      style={{
        background: "#fff",
        minHeight: "100vh",
        fontFamily: "var(--font-geist-sans, system-ui, sans-serif)",
      }}
    >
      <Navbar />

      {/* ── Hero Section ─────────────────────────────────────── */}
      <section
        style={{
          position: "relative",
          minHeight: "100vh",
          background: "#0B0B1A",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          padding: "120px 24px 80px",
        }}
      >
        {/* Gradient orbs */}
        <div
          className="animate-glow"
          style={{
            position: "absolute",
            width: 700,
            height: 700,
            borderRadius: "50%",
            top: "-250px",
            left: "-150px",
            background:
              "radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)",
            filter: "blur(80px)",
            pointerEvents: "none",
          }}
        />
        <div
          className="animate-glow"
          style={{
            position: "absolute",
            width: 500,
            height: 500,
            borderRadius: "50%",
            bottom: "-100px",
            right: "-80px",
            background:
              "radial-gradient(circle, rgba(255,107,53,0.12) 0%, transparent 70%)",
            filter: "blur(80px)",
            pointerEvents: "none",
          }}
        />
        {/* Grid pattern overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            pointerEvents: "none",
          }}
        />

        <div
          className="hero-grid"
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            width: "100%",
            display: "grid",
            gridTemplateColumns: "1fr 420px",
            gap: 60,
            alignItems: "center",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Left Content */}
          <div>
            {/* Badge */}
            <div
              className="animate-slideUp"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                border: "1px solid rgba(255,107,53,0.3)",
                color: "#FF6B35",
                fontSize: 11,
                fontWeight: 600,
                textTransform: "uppercase",
                padding: "8px 18px",
                borderRadius: 999,
                marginBottom: 32,
                letterSpacing: "1.5px",
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#FF6B35",
                  display: "inline-block",
                }}
              />
              India&apos;s #1 College Discovery Platform
            </div>

            {/* Heading */}
            <h1
              className="animate-slideUp delay-100"
              style={{
                fontSize: "clamp(2.5rem, 5.5vw, 4.2rem)",
                fontWeight: 800,
                color: "#fff",
                lineHeight: 1.08,
                letterSpacing: "-2px",
                marginBottom: 24,
              }}
            >
              Find Your{" "}
              <em
                style={{
                  fontStyle: "italic",
                  background:
                    "linear-gradient(135deg, #FF6B35, #FF8F65, #FFB088)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Perfect
              </em>
              <br />
              College &amp; Career
              <br />
              Path
            </h1>

            {/* Sub */}
            <p
              className="animate-slideUp delay-200"
              style={{
                color: "rgba(255,255,255,0.45)",
                fontSize: 16,
                lineHeight: 1.8,
                maxWidth: 480,
                marginBottom: 40,
              }}
            >
              AI-powered recommendations, 1000+ colleges, real mentorship —
              everything you need to navigate India&apos;s higher education
              landscape.
            </p>

            {/* CTAs */}
            <div
              className="animate-slideUp delay-300"
              style={{
                display: "flex",
                gap: 16,
                flexWrap: "wrap",
                marginBottom: 56,
              }}
            >
              <Link
                href="#ai-recommendations"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                  color: "#fff",
                  padding: "15px 30px",
                  borderRadius: 999,
                  fontWeight: 600,
                  fontSize: 14,
                  textDecoration: "none",
                  boxShadow: "0 4px 24px rgba(255,107,53,0.35)",
                  transition: "all 0.3s ease",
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
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
                Get AI Recommendations
              </Link>
              <Link
                href="/colleges"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  background: "transparent",
                  color: "rgba(255,255,255,0.8)",
                  padding: "15px 30px",
                  borderRadius: 999,
                  fontWeight: 600,
                  fontSize: 14,
                  textDecoration: "none",
                  border: "1px solid rgba(255,255,255,0.15)",
                  transition: "all 0.3s ease",
                }}
              >
                Explore Colleges
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>

            {/* Stats */}
            <div
              className="animate-slideUp delay-400 stats-row"
              style={{ display: "flex", gap: 48, flexWrap: "wrap" }}
            >
              {[
                { value: `${collegeCount}+`, label: "Colleges Listed" },
                { value: "50K+", label: "Students Guided" },
                { value: "98%", label: "Satisfaction Rate" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 700,
                      color: "#fff",
                      letterSpacing: "-1px",
                    }}
                  >
                    {stat.value}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "rgba(255,255,255,0.35)",
                      marginTop: 4,
                      fontWeight: 500,
                    }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right - Floating Cards */}
          <div
            className="hero-floating-cards"
            style={{ position: "relative", height: 500 }}
          >
            {/* Card 1: AI Match */}
            <div
              className="animate-float"
              style={{
                position: "absolute",
                top: 20,
                right: 0,
                background: "rgba(255,255,255,0.97)",
                borderRadius: 16,
                padding: "18px 20px",
                width: 280,
                boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
                backdropFilter: "blur(20px)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: "#7c3aed",
                    background: "#ede9fe",
                    padding: "3px 10px",
                    borderRadius: 6,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  AI Match
                </span>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: "#059669",
                    background: "#d1fae5",
                    padding: "3px 10px",
                    borderRadius: 6,
                  }}
                >
                  NEW
                </span>
              </div>
              <h4
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: "#18181b",
                  marginBottom: 4,
                }}
              >
                IIT Bombay CSE
              </h4>
              <p style={{ fontSize: 12, color: "#71717a" }}>
                #1 Match &middot; AI Recommended
              </p>
            </div>

            {/* Card 2: Best in Budget */}
            <div
              className="animate-float-slow"
              style={{
                position: "absolute",
                top: 190,
                right: 50,
                background: "rgba(255,255,255,0.97)",
                borderRadius: 16,
                padding: "18px 20px",
                width: 260,
                boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
              }}
            >
              <div style={{ marginBottom: 10 }}>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: "#FF6B35",
                    background: "#FFF5F0",
                    padding: "3px 10px",
                    borderRadius: 6,
                    textTransform: "uppercase",
                    letterSpacing: "0.3px",
                  }}
                >
                  ★ Best In Your Budget
                </span>
              </div>
              <h4
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: "#18181b",
                  marginBottom: 4,
                }}
              >
                VIT Vellore
              </h4>
              <p style={{ fontSize: 12, color: "#71717a" }}>
                ★★★★☆ &middot; Engineering &middot; Ranked #11
              </p>
            </div>

            {/* Card 3: Key Date */}
            <div
              className="animate-float-reverse"
              style={{
                position: "absolute",
                top: 350,
                right: 15,
                background: "rgba(255,255,255,0.97)",
                borderRadius: 16,
                padding: "18px 20px",
                width: 240,
                boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
              }}
            >
              <div style={{ marginBottom: 10 }}>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: "#2563eb",
                    background: "#dbeafe",
                    padding: "3px 10px",
                    borderRadius: 6,
                    textTransform: "uppercase",
                    letterSpacing: "0.3px",
                  }}
                >
                  Key Date
                </span>
              </div>
              <h4
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: "#18181b",
                  marginBottom: 6,
                }}
              >
                JEE Mains — April
              </h4>
              <div
                style={{
                  width: "100%",
                  height: 4,
                  background: "#f0f0f0",
                  borderRadius: 4,
                  marginTop: 8,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: "65%",
                    height: "100%",
                    background: "linear-gradient(90deg, #FF6B35, #FF8F65)",
                    borderRadius: 4,
                  }}
                />
              </div>
              <p
                style={{ fontSize: 11, color: "#71717a", marginTop: 6 }}
              >
                Application In Progress
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── AI Recommendations ───────────────────────────────── */}
      <AIRecommendations />

      {/* ── Top Colleges ─────────────────────────────────────── */}
      <section
        id="colleges"
        style={{ padding: "80px 24px 96px", maxWidth: 1280, margin: "0 auto" }}
      >
        <div style={{ textAlign: "center", marginBottom: 48 }}>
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
              marginBottom: 12,
            }}
          >
            ✦ EXPLORE
          </span>
          <h2
            style={{
              fontSize: "clamp(1.5rem, 4vw, 2.5rem)",
              fontWeight: 800,
              color: "#18181b",
              letterSpacing: "-1px",
            }}
          >
            Top Colleges in India
          </h2>
        </div>

        {colleges.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: 24,
              }}
            >
              {colleges.slice(0, 6).map((college, i) => (
                <CollegeCard key={college.id} college={college} index={i} />
              ))}
            </div>
            {colleges.length > 6 && (
              <div style={{ textAlign: "center", marginTop: 48 }}>
                <Link
                  href="/colleges"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    background: "#18181b",
                    color: "#fff",
                    padding: "14px 32px",
                    borderRadius: 999,
                    fontWeight: 600,
                    fontSize: 14,
                    textDecoration: "none",
                    transition: "all 0.3s ease",
                  }}
                >
                  View All Colleges
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </Link>
              </div>
            )}
          </>
        )}
      </section>

      {/* ── Why PathFinder ───────────────────────────────────── */}
      <section
        id="about"
        style={{ padding: "80px 24px", background: "#FAFAFA" }}
      >
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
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
                marginBottom: 12,
              }}
            >
              ✦ WHY PATHFINDER
            </span>
            <h2
              style={{
                fontSize: "clamp(1.5rem, 4vw, 2.25rem)",
                fontWeight: 800,
                color: "#18181b",
                letterSpacing: "-1px",
              }}
            >
              Everything You Need to
              <br />
              Make the Right Choice
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: 24,
            }}
          >
            {[
              {
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FF6B35" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
                ),
                title: "AI-Powered Matching",
                desc: "Our AI analyzes your interests, budget, and goals to recommend the perfect colleges for you.",
              },
              {
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FF6B35" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
                ),
                title: "Compare Side by Side",
                desc: "Compare colleges on fees, placements, rankings, and more — all in one clear view.",
              },
              {
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FF6B35" strokeWidth="1.5"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                ),
                title: "1000+ Colleges",
                desc: "Browse India's largest database of verified college profiles with real, accurate data.",
              },
              {
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FF6B35" strokeWidth="1.5"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                ),
                title: "Scholarship Finder",
                desc: "Discover scholarships you're eligible for and never miss an important deadline.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="feature-card"
                style={{
                  background: "#fff",
                  borderRadius: 16,
                  padding: 28,
                  border: "1px solid #f0f0f0",
                  cursor: "default",
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    background: "#FFF5F0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 18,
                  }}
                >
                  {feature.icon}
                </div>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#18181b",
                    marginBottom: 8,
                  }}
                >
                  {feature.title}
                </h3>
                <p
                  style={{
                    fontSize: 13,
                    color: "#71717a",
                    lineHeight: 1.7,
                  }}
                >
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ──────────────────────────────────────── */}
      <section
        style={{
          padding: "80px 24px",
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
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(circle, rgba(255,107,53,0.08) 0%, transparent 70%)",
            filter: "blur(60px)",
            pointerEvents: "none",
          }}
        />
        <div style={{ position: "relative", zIndex: 1 }}>
          <h2
            style={{
              fontSize: "clamp(1.5rem, 4vw, 2.5rem)",
              fontWeight: 800,
              color: "#fff",
              letterSpacing: "-1px",
              marginBottom: 16,
            }}
          >
            Ready to Find Your Path?
          </h2>
          <p
            style={{
              color: "rgba(255,255,255,0.4)",
              fontSize: 16,
              marginBottom: 36,
              maxWidth: 480,
              margin: "0 auto 36px",
              lineHeight: 1.7,
            }}
          >
            Join thousands of students who found their perfect college with
            PathFinder.
          </p>
          <Link
            href="/colleges"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
              color: "#fff",
              padding: "16px 36px",
              borderRadius: 999,
              fontWeight: 600,
              fontSize: 15,
              textDecoration: "none",
              boxShadow: "0 4px 24px rgba(255,107,53,0.35)",
            }}
          >
            Start Exploring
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
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function EmptyState() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "80px 24px",
        border: "1.5px dashed #e4e4e7",
        borderRadius: 20,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "#FFF5F0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 16,
        }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FF6B35"
          strokeWidth="1.5"
        >
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      </div>
      <p style={{ fontSize: 15, fontWeight: 500, color: "#71717a" }}>
        No colleges available yet
      </p>
      <p style={{ fontSize: 13, color: "#a1a1aa", marginTop: 4 }}>
        Check back soon.
      </p>
    </div>
  );
}
