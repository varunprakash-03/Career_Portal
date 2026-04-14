import { NextRequest } from "next/server";
import { getCollegeDetail } from "@/lib/college-service";

type Ctx = { params: Promise<{ id: string }> };

/**
 * GET /api/public/colleges/[id]
 * Public endpoint — returns full college detail (published only).
 */
export async function GET(_req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId < 1) {
    return Response.json({ error: "Invalid id" }, { status: 400 });
  }

  const college = await getCollegeDetail(numId);
  if (!college) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json(college);
}
