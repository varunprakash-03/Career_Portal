import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { NextRequest } from "next/server";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };

const CutoffSchema = z.object({
  exam: z.string().min(1).max(200).trim(),
  category: z.string().min(1).max(100).trim(),
  value: z.string().min(1).max(100).trim(),
});

function parseId(id: string): number | null {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  const numId = parseId(id);
  if (!numId) return Response.json({ error: "Invalid id" }, { status: 400 });

  const cutoffs = await prisma.cutoff.findMany({
    where: { collegeId: numId },
    orderBy: { id: "asc" },
  });
  return Response.json(cutoffs);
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

  const parsed = CutoffSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const cutoff = await prisma.cutoff.create({
    data: { ...parsed.data, collegeId: numId },
  });

  return Response.json(cutoff, { status: 201 });
}
