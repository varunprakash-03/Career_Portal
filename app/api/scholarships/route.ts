import { NextRequest } from "next/server";
import { getScholarships } from "@/lib/college-service";

/**
 * GET /api/scholarships
 * Public endpoint — returns all scholarships, optionally filtered by college.
 * Query params: collegeId (optional)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const collegeId = searchParams.get("collegeId")
    ? Number(searchParams.get("collegeId"))
    : undefined;

  try {
    const scholarships = await getScholarships(collegeId);
    return Response.json({ scholarships });
  } catch (error) {
    console.error("Scholarships API error:", error);
    return Response.json({ error: "Failed to fetch scholarships" }, { status: 500 });
  }
}