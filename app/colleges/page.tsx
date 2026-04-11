import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CollegeFilters from "./CollegeFilters";

export const metadata: Metadata = {
  title: "Explore Colleges — PathFinder",
  description:
    "Browse 1000+ verified colleges across India. Filter by location, stream, and fees.",
};

async function getPublishedColleges() {
  try {
    // Try EAV cell-based fetching first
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
    // EAV tables or direct columns unavailable — return empty
    return [];
  }
}

export default async function CollegesPage() {
  const colleges = await getPublishedColleges();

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
        {/* Header */}
        <section
          style={{
            padding: "48px 24px 0",
            maxWidth: 1280,
            margin: "0 auto",
          }}
        >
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
            ✦ EXPLORE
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
            Top Colleges in India
          </h1>
          <p style={{ color: "#71717a", fontSize: 15, marginBottom: 32 }}>
            Browse {colleges.length} verified colleges across India
          </p>
        </section>

        {/* Filters + Grid */}
        <CollegeFilters colleges={colleges} />
      </div>

      <Footer />
    </div>
  );
}
