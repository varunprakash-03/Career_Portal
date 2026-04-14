import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { NextRequest } from "next/server";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };

const UpdateSchema = z.object({
  name: z.string().min(1).max(300).trim().optional(),
  provider: z.string().min(1).max(300).trim().optional(),
  type: z.string().min(1).max(100).trim().optional(),
  amount: z.string().min(1).max(100).trim().optional(),
  eligibility: z.string().min(1).trim().optional(),
  deadline: z.string().max(100).trim().optional().nullable(),
}).strict();

function parseId(id: string): number | null {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function PUT(request: NextRequest, ctx: Ctx) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const { id } = await ctx.params;
  const numId = parseId(id);
  if (!numId) return Response.json({ error: "Invalid id" }, { status: 400 });

  let raw: unknown;
  try { raw = await request.json(); } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = UpdateSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const scholarship = await prisma.scholarship.update({
      where: { id: numId },
      data: parsed.data,
    });
    return Response.json(scholarship);
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "P2025") {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    throw e;
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const { id } = await ctx.params;
  const numId = parseId(id);
  if (!numId) return Response.json({ error: "Invalid id" }, { status: 400 });

  try {
    await prisma.scholarship.delete({ where: { id: numId } });
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "P2025") {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    throw e;
  }

  return new Response(null, { status: 204 });
}
