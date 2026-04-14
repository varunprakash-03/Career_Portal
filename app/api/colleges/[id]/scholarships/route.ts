import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { NextRequest } from "next/server";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };

const ScholarshipSchema = z.object({
  name: z.string().min(1).max(300).trim(),
  provider: z.string().min(1).max(300).trim(),
  type: z.string().min(1).max(100).trim(),
  amount: z.string().min(1).max(100).trim(),
  eligibility: z.string().min(1).trim(),
  deadline: z.string().max(100).trim().optional().nullable(),
});

function parseId(id: string): number | null {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  const numId = parseId(id);
  if (!numId) return Response.json({ error: "Invalid id" }, { status: 400 });

  const scholarships = await prisma.scholarship.findMany({
    where: { collegeId: numId },
    orderBy: { createdAt: "desc" },
  });
  return Response.json(scholarships);
}

export async function POST(request: NextRequest, ctx: Ctx) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const { id } = await ctx.params;
  const numId = parseId(id);
  if (!numId) return Response.json({ error: "Invalid id" }, { status: 400 });

  const college = await prisma.college.findUnique({ where: { id: numId }, select: { id: true } });
  if (!college) return Response.json({ error: "College not found" }, { status: 404 });

  let raw: unknown;
  try { raw = await request.json(); } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = ScholarshipSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const scholarship = await prisma.scholarship.create({
    data: { ...parsed.data, collegeId: numId },
  });

  return Response.json(scholarship, { status: 201 });
}
