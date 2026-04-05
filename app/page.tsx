import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import CollegeCard from "./components/CollegeCard";

export const metadata: Metadata = {
  title: "CareerMentor — Discover Your Dream College",
  description:
    "Explore verified colleges across India. Curated profiles, honest descriptions, and everything you need to make the right decision.",
};

async function getPublishedColleges() {
  // Look up the column IDs we need by name
  const cols = await prisma.colColumn.findMany({
    where: { name: { in: ["Name", "Status", "Featured", "Location", "State", "Cover Image", "Description", "Types"] } },
    select: { id: true, name: true },
  });
  const colId = Object.fromEntries(cols.map((c) => [c.name, c.id]));

  // Fetch all colleges with only the cells we need
  const colleges = await prisma.college.findMany({
    include: {
      cells: {
        where: { columnId: { in: Object.values(colId).filter(Boolean) } },
        select: { columnId: true, value: true },
      },
    },
    orderBy: [{ rowOrder: "asc" }, { createdAt: "desc" }],
  });

  type CellVal = string | boolean | { id?: string; label?: string; url?: string } | Array<{ label?: string }> | null;
  const cell = (cells: { columnId: number; value: unknown }[], name: string): CellVal =>
    (cells.find((c) => c.columnId === colId[name])?.value as CellVal) ?? null;

  // Filter to published only and reconstruct CollegeCard shape
  return colleges
    .filter((col) => {
      if (!colId["Status"]) return true;
      const v = cell(col.cells, "Status");
      return v !== null && typeof v === "object" && !Array.isArray(v) && (v as { id?: string }).id === "published";
    })
    .map((col) => {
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
}

export default async function Home() {
  const colleges = await getPublishedColleges();
  const featured = colleges.filter((c) => c.featured);
  const stateCount = new Set(colleges.map((c) => c.state).filter(Boolean)).size;

  return (
    <div style={{ minHeight: "100vh", background: "#fff", fontFamily: "var(--font-geist-sans, system-ui, sans-serif)" }}>

      {/* ── Nav ──────────────────────────────────────────────── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "rgba(255,255,255,0.88)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        borderBottom: "1px solid #f4f4f5",
      }}>
        <div style={{ maxWidth: "1152px", margin: "0 auto", padding: "0 24px", height: "56px", display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
            <span style={{ fontWeight: 600, fontSize: "14px", color: "#18181b", letterSpacing: "-0.2px" }}>CareerMentor</span>
          </div>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section style={{ position: "relative", padding: "72px 24px 80px", textAlign: "center", overflow: "hidden" }}>
        <div style={{
          position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none",
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, #ede9fe 0%, #ffffff 65%)",
        }} />

        <div style={{ position: "relative", zIndex: 1, maxWidth: "640px", margin: "0 auto" }}>

          {/* Badge */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "6px",
            background: "#fff", border: "1px solid #e9d5ff",
            color: "#7c3aed", fontSize: "11.5px", fontWeight: 600,
            padding: "6px 14px", borderRadius: "999px", marginBottom: "28px",
            boxShadow: "0 1px 4px rgba(124,58,237,0.10)",
          }}>
            <span style={{ fontSize: "8px" }}>✦</span>
            India&apos;s College Discovery Platform
          </div>

          {/* Heading */}
          <h1 style={{
            fontWeight: 800, color: "#18181b", letterSpacing: "-1.5px",
            lineHeight: 1.06, marginBottom: "20px",
            fontSize: "clamp(2.5rem, 5.5vw, 3.75rem)",
          }}>
            Discover Your<br />
            <span style={{ color: "#7c3aed" }}>Dream College</span>
          </h1>

          {/* Sub */}
          <p style={{
            color: "#a1a1aa", lineHeight: 1.7, marginBottom: "48px",
            fontSize: "16px", maxWidth: "480px", margin: "0 auto 48px",
          }}>
            Explore verified colleges across India — curated profiles, honest
            descriptions, and everything you need to make the right decision.
          </p>

          {/* Stats */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0" }}>
            {[
              { value: String(colleges.length), label: "Colleges" },
              { value: String(stateCount || "—"), label: "States" },
              { value: "Free", label: "Always" },
            ].map((s, i) => (
              <div key={s.label} style={{ display: "flex", alignItems: "center" }}>
                {i > 0 && (
                  <div style={{ width: "1px", height: "36px", background: "#e4e4e7", margin: "0 28px" }} />
                )}
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "26px", fontWeight: 700, color: "#18181b", letterSpacing: "-0.5px" }}>{s.value}</div>
                  <div style={{ fontSize: "11.5px", color: "#a1a1aa", marginTop: "3px", fontWeight: 500 }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ── Colleges ─────────────────────────────────────────── */}
      <div style={{ maxWidth: "1152px", margin: "0 auto", padding: "0 24px 96px" }}>

        {/* Featured */}
        {featured.length > 0 && (
          <section style={{ marginBottom: "56px" }}>
            <SectionHeader title="Featured" count={featured.length} star />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
              {featured.map((college, i) => (
                <CollegeCard key={college.id} college={college} index={i} />
              ))}
            </div>
          </section>
        )}

        {featured.length > 0 && (
          <div style={{ borderTop: "1px solid #f4f4f5", marginBottom: "56px" }} />
        )}

        {/* All */}
        <section>
          <SectionHeader title="All Colleges" count={colleges.length} />
          {colleges.length === 0 ? (
            <EmptyState />
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
              {colleges.map((college, i) => (
                <CollegeCard key={college.id} college={college} index={i} />
              ))}
            </div>
          )}
        </section>

      </div>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer style={{ borderTop: "1px solid #f4f4f5", padding: "28px 24px" }}>
        <div style={{ maxWidth: "1152px", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
            <span style={{ fontSize: "13px", fontWeight: 500, color: "#71717a" }}>CareerMentor</span>
          </div>
          <p style={{ fontSize: "12px", color: "#d4d4d8" }}>
            © {new Date().getFullYear()} Career Mentorship. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
}

function SectionHeader({ title, count, star }: { title: string; count: number; star?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px" }}>
      {star && <span style={{ color: "#fbbf24", fontSize: "14px", lineHeight: 1 }}>★</span>}
      <h2 style={{ fontSize: "15px", fontWeight: 600, color: "#18181b", letterSpacing: "-0.1px" }}>{title}</h2>
      <span style={{
        fontSize: "11px", fontWeight: 500, color: "#a1a1aa",
        background: "#f4f4f5", padding: "2px 8px", borderRadius: "999px",
      }}>{count}</span>
    </div>
  );
}

function EmptyState() {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "80px 24px", border: "1.5px dashed #e4e4e7", borderRadius: "20px",
    }}>
      <div style={{
        width: "48px", height: "48px", borderRadius: "50%", background: "#f5f3ff",
        display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px",
      }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      </div>
      <p style={{ fontSize: "14px", fontWeight: 500, color: "#71717a" }}>No colleges available yet</p>
      <p style={{ fontSize: "12px", color: "#a1a1aa", marginTop: "4px" }}>Check back soon.</p>
    </div>
  );
}
