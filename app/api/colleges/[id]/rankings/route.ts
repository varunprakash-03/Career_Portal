import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { NextRequest } from "next/server";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };

const RankingSchema = z.object({
  body: z.string().min(1).max(200).trim(),
  rank: z.string().min(1).max(50).trim(),
  year: z.number().int().min(1900).max(2100).optional().nullable(),
});

function parseId(id: string): number | null {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  const numId = parseId(id);
  if (!numId) return Response.json({ error: "Invalid id" }, { status: 400 });

  const rankings = await prisma.ranking.findMany({
    where: { collegeId: numId },
    orderBy: { id: "asc" },
  });
  return Response.json(rankings);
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

  const parsed = RankingSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const ranking = await prisma.ranking.create({
    data: { ...parsed.data, collegeId: numId },
  });

  return Response.json(ranking, { status: 201 });
}
