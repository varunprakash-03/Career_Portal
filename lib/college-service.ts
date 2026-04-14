/**
 * College Service — reusable data layer that extracts structured college data
 * from the EAV (ColColumn/ColCell) system + relational child tables.
 *
 * Used by both server components and API routes.
 */

import { prisma } from "@/lib/prisma";

// ─── Types ───────────────────────────────────────────────────────────────────

export type CollegeListItem = {
  id: number;
  name: string;
  location: string;
  state: string;
  featured: boolean;
  coverImage: string;
  description: string;
  types: string[];
  established: number | null;
  contactPhone: string;
  contactEmail: string;
  website: string;
  // Enriched fields (also used on landing page cards)
  approvals: string[];
  amenities: string[];
  avgPackage: number | null;
  highestPackage: number | null;
  placementPct: number | null;
  streams: { name: string; feeMin: number; feeMax: number }[];
  rankings: { body: string; rank: string; year: number | null }[];
};

export type CollegeDetail = CollegeListItem & {
  topRecruiters: string[];
  admissionInfo: string;
  documentsRequired: string[];
  galleryImages: string[];
  // Override base streams/rankings with richer shapes that include id + extra fields
  streams: {
    id: number;
    name: string;
    duration: string;
    courses: string[];
    feeMin: number;
    feeMax: number;
  }[];
  rankings: { id: number; body: string; rank: string; year: number | null }[];
  cutoffs: { id: number; exam: string; category: string; value: string }[];
  scholarships: {
    id: number;
    name: string;
    provider: string;
    type: string;
    amount: string;
    eligibility: string;
    deadline: string | null;
  }[];
};

// CollegeCompareItem is now just an alias — CollegeListItem already has all needed fields
export type CollegeCompareItem = CollegeListItem;

// ─── EAV Column ID Cache ─────────────────────────────────────────────────────

type ColumnMap = Record<string, number>;

/** Fetches and caches EAV column IDs by name */
async function getColumnMap(): Promise<ColumnMap> {
  const cols = await prisma.colColumn.findMany({
    select: { id: true, name: true },
  });
  return Object.fromEntries(cols.map((c) => [c.name, c.id]));
}

// ─── EAV Cell Helpers ────────────────────────────────────────────────────────

type CellRow = { columnId: number; value: unknown };

function cellString(cells: CellRow[], colId: number | undefined): string {
  if (!colId) return "";
  const c = cells.find((x) => x.columnId === colId);
  if (typeof c?.value === "string") return c.value;
  return "";
}

function cellNumber(cells: CellRow[], colId: number | undefined): number | null {
  if (!colId) return null;
  const c = cells.find((x) => x.columnId === colId);
  if (typeof c?.value === "number") return c.value;
  if (typeof c?.value === "string") {
    const n = Number(c.value);
    return Number.isNaN(n) ? null : n;
  }
  return null;
}

function cellBoolean(cells: CellRow[], colId: number | undefined): boolean {
  if (!colId) return false;
  const c = cells.find((x) => x.columnId === colId);
  return c?.value === true;
}

function cellSelectLabel(cells: CellRow[], colId: number | undefined): string {
  if (!colId) return "";
  const c = cells.find((x) => x.columnId === colId);
  const v = c?.value;
  if (v && typeof v === "object" && !Array.isArray(v) && "label" in (v as Record<string, unknown>)) {
    return ((v as Record<string, unknown>).label as string) ?? "";
  }
  return "";
}

function cellSelectId(cells: CellRow[], colId: number | undefined): string {
  if (!colId) return "";
  const c = cells.find((x) => x.columnId === colId);
  const v = c?.value;
  if (v && typeof v === "object" && !Array.isArray(v) && "id" in (v as Record<string, unknown>)) {
    return ((v as Record<string, unknown>).id as string) ?? "";
  }
  return "";
}

function cellMultiSelectLabels(cells: CellRow[], colId: number | undefined): string[] {
  if (!colId) return [];
  const c = cells.find((x) => x.columnId === colId);
  if (!Array.isArray(c?.value)) return [];
  return (c.value as { label?: string }[])
    .map((t) => t.label ?? "")
    .filter(Boolean);
}

function cellImageUrl(cells: CellRow[], colId: number | undefined): string {
  if (!colId) return "";
  const c = cells.find((x) => x.columnId === colId);
  const v = c?.value;
  if (v && typeof v === "object" && !Array.isArray(v) && "url" in (v as Record<string, unknown>)) {
    return ((v as Record<string, unknown>).url as string) ?? "";
  }
  return "";
}

function cellGalleryUrls(cells: CellRow[], colId: number | undefined): string[] {
  if (!colId) return [];
  const c = cells.find((x) => x.columnId === colId);
  const v = c?.value;
  if (v && typeof v === "object" && !Array.isArray(v) && "items" in (v as Record<string, unknown>)) {
    const items = (v as { items: { url: string }[] }).items;
    return items.map((i) => i.url).filter(Boolean);
  }
  if (Array.isArray(v)) {
    return (v as { url?: string }[]).map((i) => i.url ?? "").filter(Boolean);
  }
  return [];
}

function cellStringArray(cells: CellRow[], colId: number | undefined): string[] {
  if (!colId) return [];
  const c = cells.find((x) => x.columnId === colId);
  if (Array.isArray(c?.value)) {
    return (c.value as unknown[]).map((x) => {
      if (typeof x === "string") return x;
      if (typeof x === "object" && x && "label" in (x as Record<string, unknown>)) {
        return (x as { label: string }).label;
      }
      return "";
    }).filter(Boolean);
  }
  return [];
}

// ─── Build structured data from EAV cells ────────────────────────────────────

function buildListItem(
  college: {
    id: number;
    cells: CellRow[];
    streams?: { name: string; feeMin: number; feeMax: number }[];
    rankings?: { body: string; rank: string; year: number | null }[];
  },
  colMap: ColumnMap,
): CollegeListItem {
  const c = college.cells;
  return {
    id: college.id,
    name: cellString(c, colMap["Name"]),
    location: cellString(c, colMap["Location"]),
    state: cellSelectLabel(c, colMap["State"]),
    featured: cellBoolean(c, colMap["Featured"]),
    coverImage: cellImageUrl(c, colMap["Cover Image"]),
    description: cellString(c, colMap["Description"]),
    types: cellMultiSelectLabels(c, colMap["Types"]),
    established: cellNumber(c, colMap["Established"]),
    contactPhone: cellString(c, colMap["Contact Phone"]),
    contactEmail: cellString(c, colMap["Contact Email"]),
    website: cellString(c, colMap["Website"]),
    approvals: cellStringArray(c, colMap["Approvals"]),
    amenities: cellStringArray(c, colMap["Amenities"]),
    avgPackage: cellNumber(c, colMap["Avg Package"]),
    highestPackage: cellNumber(c, colMap["Highest Package"]),
    placementPct: cellNumber(c, colMap["Placement %"]),
    streams: (college.streams ?? []).map((s) => ({
      name: s.name,
      feeMin: s.feeMin,
      feeMax: s.feeMax,
    })),
    rankings: (college.rankings ?? []).map((r) => ({
      body: r.body,
      rank: r.rank,
      year: r.year,
    })),
  };
}

function isPublished(cells: CellRow[], colMap: ColumnMap): boolean {
  if (!colMap["Status"]) return true;
  return cellSelectId(cells, colMap["Status"]) === "published";
}

// ─── Public Query Functions ──────────────────────────────────────────────────

export interface CollegeListFilters {
  search?: string;
  state?: string;
  stream?: string;
  budgetMax?: number; // max fee in lakhs
  featured?: boolean;
  page?: number;
  limit?: number;
}

/**
 * Get published colleges with optional filters.
 * Data comes from EAV cells, filtering is done in JS after DB fetch.
 */
export async function getPublishedColleges(
  filters: CollegeListFilters = {},
): Promise<{ colleges: CollegeListItem[]; total: number }> {
  const colMap = await getColumnMap();
  const columnIds = Object.values(colMap).filter(Boolean);

  const colleges = await prisma.college.findMany({
    include: {
      cells: {
        where: columnIds.length > 0 ? { columnId: { in: columnIds } } : undefined,
        select: { columnId: true, value: true },
      },
      streams: { select: { name: true, feeMin: true, feeMax: true } },
      rankings: { select: { body: true, rank: true, year: true } },
    },
    orderBy: [{ rowOrder: "asc" }, { createdAt: "desc" }],
  });

  let items = colleges
    .filter((col) => isPublished(col.cells as CellRow[], colMap))
    .map((col) => ({
      ...buildListItem(
        { id: col.id, cells: col.cells as CellRow[], streams: col.streams, rankings: col.rankings },
        colMap,
      ),
      _streams: col.streams,
    }));

  // Apply filters
  if (filters.search) {
    const q = filters.search.toLowerCase();
    items = items.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q),
    );
  }

  if (filters.state) {
    items = items.filter((c) => c.state === filters.state);
  }

  if (filters.stream) {
    const s = filters.stream.toLowerCase();
    items = items.filter(
      (c) =>
        c.types.some((t) => t.toLowerCase().includes(s)) ||
        c._streams.some((st) => st.name.toLowerCase().includes(s)),
    );
  }

  if (filters.budgetMax) {
    const maxFee = filters.budgetMax * 100000; // convert lakhs to absolute
    items = items.filter(
      (c) =>
        c._streams.length === 0 || c._streams.some((st) => st.feeMin <= maxFee),
    );
  }

  if (filters.featured) {
    items = items.filter((c) => c.featured);
  }

  // Sort: featured first
  items.sort((a, b) => Number(b.featured) - Number(a.featured));

  const total = items.length;
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 50;
  const paged = items.slice((page - 1) * limit, page * limit);

  // Strip internal _streams helper field
  const result: CollegeListItem[] = paged.map(({ _streams, ...rest }) => rest);

  return { colleges: result, total };
}

/**
 * Get a single college with full detail for the public detail page.
 * Combines EAV data + relational child tables.
 */
export async function getCollegeDetail(id: number): Promise<CollegeDetail | null> {
  const colMap = await getColumnMap();
  const columnIds = Object.values(colMap).filter(Boolean);

  const college = await prisma.college.findUnique({
    where: { id },
    include: {
      cells: {
        where: columnIds.length > 0 ? { columnId: { in: columnIds } } : undefined,
        select: { columnId: true, value: true },
      },
      streams: true,
      rankings: true,
      cutoffs: true,
      scholarships: true,
    },
  });

  if (!college) return null;

  const cells = college.cells as CellRow[];

  // Only show published colleges publicly
  if (!isPublished(cells, colMap)) return null;

  const base = buildListItem(
    { id: college.id, cells, streams: college.streams, rankings: college.rankings },
    colMap,
  );

  return {
    ...base,
    topRecruiters: cellStringArray(cells, colMap["Top Recruiters"]),
    admissionInfo: cellString(cells, colMap["Admission Info"]),
    documentsRequired: cellStringArray(cells, colMap["Documents Required"]),
    galleryImages: cellGalleryUrls(cells, colMap["Gallery"]),
    // Override with richer shapes that include id + extra fields
    streams: college.streams.map((s) => ({
      id: s.id,
      name: s.name,
      duration: s.duration ?? "",
      courses: s.courses,
      feeMin: s.feeMin,
      feeMax: s.feeMax,
    })),
    rankings: college.rankings.map((r) => ({
      id: r.id,
      body: r.body,
      rank: r.rank,
      year: r.year,
    })),
    cutoffs: college.cutoffs.map((c) => ({
      id: c.id,
      exam: c.exam,
      category: c.category,
      value: c.value,
    })),
    scholarships: college.scholarships.map((s) => ({
      id: s.id,
      name: s.name,
      provider: s.provider,
      type: s.type,
      amount: s.amount,
      eligibility: s.eligibility,
      deadline: s.deadline,
    })),
  };
}

/**
 * Get multiple colleges for comparison.
 */
export async function getCollegesForCompare(
  ids: number[],
): Promise<CollegeCompareItem[]> {
  const colMap = await getColumnMap();
  const columnIds = Object.values(colMap).filter(Boolean);

  const colleges = await prisma.college.findMany({
    where: { id: { in: ids } },
    include: {
      cells: {
        where: columnIds.length > 0 ? { columnId: { in: columnIds } } : undefined,
        select: { columnId: true, value: true },
      },
      streams: { select: { name: true, feeMin: true, feeMax: true } },
      rankings: { select: { body: true, rank: true, year: true } },
    },
  });

  return colleges.map((col) => {
    const cells = col.cells as CellRow[];
    return buildListItem(
      { id: col.id, cells, streams: col.streams, rankings: col.rankings },
      colMap,
    );
  });
}

/**
 * Get all scholarships, optionally filtered by college.
 */
export async function getScholarships(collegeId?: number) {
  return prisma.scholarship.findMany({
    where: collegeId ? { collegeId } : undefined,
    include: {
      college: {
        include: {
          cells: {
            select: { columnId: true, value: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Get all unique states from published colleges (for filter dropdowns).
 */
export async function getAvailableStates(): Promise<string[]> {
  const colMap = await getColumnMap();
  if (!colMap["State"] || !colMap["Status"]) return [];

  const colleges = await prisma.college.findMany({
    include: {
      cells: {
        where: { columnId: { in: [colMap["State"], colMap["Status"]].filter(Boolean) } },
        select: { columnId: true, value: true },
      },
    },
  });

  const states = new Set<string>();
  for (const col of colleges) {
    const cells = col.cells as CellRow[];
    if (!isPublished(cells, colMap)) continue;
    const state = cellSelectLabel(cells, colMap["State"]);
    if (state) states.add(state);
  }

  return Array.from(states).sort();
}
