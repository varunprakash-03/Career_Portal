import { NextRequest } from "next/server";
import { getPublishedColleges } from "@/lib/college-service";

/**
 * GET /api/public/colleges
 * Public endpoint — returns published colleges with optional filters.
 * Query params: search, state, stream, budget (lakhs), featured, page, limit
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const filters = {
    search: searchParams.get("search") || undefined,
    state: searchParams.get("state") || undefined,
    stream: searchParams.get("stream") || undefined,
    budgetMax: searchParams.get("budget")
      ? Number(searchParams.get("budget"))
      : undefined,
    featured: searchParams.get("featured") === "true" ? true : undefined,
    page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
    limit: searchParams.get("limit")
      ? Math.min(100, Math.max(1, Number(searchParams.get("limit"))))
      : 50,
  };

  try {
    const { colleges, total } = await getPublishedColleges(filters);
    return Response.json({
      colleges,
      total,
      page: filters.page,
      limit: filters.limit,
    });
  } catch {
    return Response.json({ colleges: [], total: 0, page: 1, limit: 50 });
  }
}
