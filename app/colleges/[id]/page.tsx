import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import CollegeDetail from "./CollegeDetail";

type Props = { params: Promise<{ id: string }> };

function parseId(id: string): number | null {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function getCollege(id: number) {
  try {
    // Try EAV cell-based fetching
    const cols = await (prisma as any).colColumn.findMany({
      where: {
        name: { in: ["Name", "Location", "State", "Cover Image", "Description", "Types"] },
      },
      select: { id: true, name: true },
    });
    const colId = Object.fromEntries(cols.map((c: any) => [c.name, c.id]));

    const college = await prisma.college.findUnique({
      where: { id },
      include: {
        cells: {
          where: { columnId: { in: Object.values(colId).filter(Boolean) } },
          select: { columnId: true, value: true },
        },
        streams: true,
        rankings: true,
        cutoffs: true,
      } as any,
    }) as any;
    if (!college) return null;

    const getCell = (name: string) =>
      college.cells?.find((c: any) => c.columnId === colId[name])?.value;

    const cellName = (getCell("Name") as string) || "";
    const cellLocation = (getCell("Location") as string) || "";
    const sv = getCell("State");
    const cellState = sv && typeof sv === "object" && !Array.isArray(sv)
      ? ((sv as any).label ?? "") : "";
    const cv = getCell("Cover Image");
    const cellCoverImage = cv && typeof cv === "object" && !Array.isArray(cv)
      ? ((cv as any).url ?? "") : "";
    const cellDescription = (getCell("Description") as string) || "";
    const tv = getCell("Types");
    const cellTypes = Array.isArray(tv)
      ? (tv as any[]).map((t) => t.label ?? "").filter(Boolean) : [];

    return buildCollegeData(college, {
      name: cellName, location: cellLocation, state: cellState,
      coverImage: cellCoverImage, description: cellDescription, types: cellTypes,
    });
  } catch {
    // EAV unavailable — return null (college page will show 404)
    return null;
  }
}

function buildCollegeData(college: any, cells: {
  name: string; location: string; state: string;
  coverImage: string; description: string; types: string[];
}) {
  return {
    id: college.id,
    name: cells.name || college.name || "",
    location: cells.location || college.location || "",
    state: cells.state || college.state || "",
    coverImage: cells.coverImage || college.coverImage || "",
    description: cells.description || college.description || "",
    types: cells.types.length > 0 ? cells.types : college.types || [],
    established: college.established ?? null,
    featured: college.featured ?? false,
    approvals: college.approvals || [],
    amenities: college.amenities || [],
    avgPackage: college.avgPackage ?? null,
    highestPackage: college.highestPackage ?? null,
    placementPct: college.placementPct ?? null,
    topRecruiters: college.topRecruiters || [],
    admissionInfo: college.admissionInfo || "",
    documentsRequired: college.documentsRequired || [],
    galleryImages: college.galleryImages || [],
    contactPhone: college.contactPhone || "",
    contactEmail: college.contactEmail || "",
    website: college.website || "",
    streams: (college.streams || []).map((s: any) => ({
      id: s.id, name: s.name, duration: s.duration || "",
      courses: s.courses || [], feeMin: s.feeMin, feeMax: s.feeMax,
    })),
    rankings: (college.rankings || []).map((r: any) => ({
      id: r.id, body: r.body, rank: r.rank, year: r.year,
    })),
    cutoffs: (college.cutoffs || []).map((c: any) => ({
      id: c.id, exam: c.exam, category: c.category, value: c.value,
    })),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const numId = parseId(id);
  if (!numId) return { title: "College Not Found" };
  const college = await getCollege(numId);
  if (!college) return { title: "College Not Found" };
  return {
    title: `${college.name} — PathFinder`,
    description: college.description?.slice(0, 160) || `Explore ${college.name}`,
  };
}

export default async function CollegePage({ params }: Props) {
  const { id } = await params;
  const numId = parseId(id);
  if (!numId) notFound();

  const college = await getCollege(numId);
  if (!college) notFound();

  return (
    <div
      style={{
        background: "#fff",
        minHeight: "100vh",
        fontFamily: "var(--font-geist-sans, system-ui, sans-serif)",
      }}
    >
      <Navbar />
      <CollegeDetail college={college} />
      <Footer />
    </div>
  );
}
