import { NextRequest } from "next/server";
import { getCollegesForCompare } from "@/lib/college-service";

/**
 * GET /api/public/colleges/compare?ids=1,2,3
 * Public endpoint — returns structured data for college comparison.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get("ids") ?? "";
  const ids = idsParam
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);

  if (ids.length < 1 || ids.length > 4) {
    return Response.json(
      { error: "Provide 1-4 college IDs separated by commas" },
      { status: 400 },
    );
  }

  try {
    const colleges = await getCollegesForCompare(ids);
    return Response.json({ colleges });
  } catch {
    return Response.json({ colleges: [] });
  }
}
