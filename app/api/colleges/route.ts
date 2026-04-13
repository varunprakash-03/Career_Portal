import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { NextRequest } from "next/server";

// GET /api/colleges
// Query params: search, page (default 1), limit (default 100), status (published|draft|all)
// Returns: { rows: Row[], total: number, page: number, limit: number }
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? "";
  const page   = Math.max(1, Number(searchParams.get("page")  ?? "1"));
  const limit  = Math.min(200, Math.max(1, Number(searchParams.get("limit") ?? "100")));
  const status = searchParams.get("status") ?? "all";

  // Drafts / unfiltered require admin auth
  if (status !== "published") {
    const unauth = await requireAuth();
    if (unauth) return unauth;
  }

  try {
    // Fetch colleges with cells (EAV pattern).
    const colleges = await (prisma as any).college.findMany({
      include: { cells: { select: { columnId: true, value: true } } },
      orderBy: [{ rowOrder: "asc" }, { createdAt: "desc" }],
      take: 2000,
    });

    // Find Name and Status column IDs for JS-level filtering
    const [nameCol, statusCol] = await Promise.all([
      (prisma as any).colColumn.findFirst({ where: { name: "Name" },   select: { id: true } }),
      (prisma as any).colColumn.findFirst({ where: { name: "Status" }, select: { id: true } }),
    ]);

    let filtered = colleges;

    // Status filter
    if (status !== "all" && statusCol) {
      filtered = filtered.filter((college: any) => {
        const cell = college.cells.find((c: any) => c.columnId === statusCol.id);
        if (!cell?.value || typeof cell.value !== "object") {
          return status === "draft";
        }
        return (cell.value as { id?: string }).id === status;
      });
    }

    // Search filter (Name column)
    if (search && nameCol) {
      const q = search.toLowerCase();
      filtered = filtered.filter((college: any) => {
        const cell = college.cells.find((c: any) => c.columnId === nameCol.id);
        return typeof cell?.value === "string" && cell.value.toLowerCase().includes(q);
      });
    }

    const total = filtered.length;
    const rows  = filtered.slice((page - 1) * limit, page * limit);

    return Response.json({ rows, total, page, limit });
  } catch {
    // EAV tables unavailable — return empty result set
    return Response.json({ rows: [], total: 0, page, limit });
  }
}

// POST /api/colleges — creates an empty college row
export async function POST() {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  try {
    const last = await (prisma as any).college.findFirst({ orderBy: { rowOrder: "desc" } });
    const rowOrder = (last?.rowOrder ?? -1) + 1;

    const college = await (prisma as any).college.create({
      data: { rowOrder },
      include: { cells: true },
    });

    return Response.json(college, { status: 201 });
  } catch (e) {
    return Response.json({ error: "Failed to create college", detail: String(e) }, { status: 500 });
  }
}
