import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/public/scholarships
 * Public endpoint — returns all scholarships with college info.
 * Query params: collegeId (optional)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const collegeId = searchParams.get("collegeId");

  try {
    // Get column map for resolving college names from EAV
    const nameCol = await prisma.colColumn.findFirst({
      where: { name: "Name" },
      select: { id: true },
    });

    const scholarships = await prisma.scholarship.findMany({
      where: collegeId ? { collegeId: Number(collegeId) } : undefined,
      include: {
        college: {
          include: {
            cells: nameCol
              ? {
                  where: { columnId: nameCol.id },
                  select: { value: true },
                }
              : { select: { value: true }, take: 0 },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const result = scholarships.map((s) => {
      const collegeName =
        (s.college.cells[0]?.value as string) ?? `College #${s.collegeId}`;
      return {
        id: s.id,
        name: s.name,
        provider: s.provider,
        type: s.type,
        amount: s.amount,
        eligibility: s.eligibility,
        deadline: s.deadline,
        collegeId: s.collegeId,
        collegeName,
      };
    });

    return Response.json(result);
  } catch {
    return Response.json([]);
  }
}
