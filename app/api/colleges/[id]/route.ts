import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { NextRequest } from "next/server";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };

function parseId(id: string): number | null {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// GET /api/colleges/[id] — admin only (all data, any status)
export async function GET(_req: NextRequest, ctx: Ctx) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const { id } = await ctx.params;
  const numId = parseId(id);
  if (!numId) return Response.json({ error: "Invalid id" }, { status: 400 });

  try {
    const college = await (prisma as any).college.findUnique({
      where: { id: numId },
      include: { cells: { select: { columnId: true, value: true } } },
    });
    if (!college) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(college);
  } catch {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
}

// DELETE /api/colleges/[id]
export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const { id } = await ctx.params;
  const numId = parseId(id);
  if (!numId) return Response.json({ error: "Invalid id" }, { status: 400 });

  try {
    await prisma.college.delete({ where: { id: numId } });
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "P2025") {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    throw e;
  }

  return new Response(null, { status: 204 });
}

// PATCH /api/colleges/[id] — only rowOrder is patchable at the row level
// (cell values go through PATCH /api/cells)
export async function PATCH(request: NextRequest, ctx: Ctx) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const { id } = await ctx.params;
  const numId = parseId(id);
  if (!numId) return Response.json({ error: "Invalid id" }, { status: 400 });

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = z.object({ rowOrder: z.number().int().min(0) }).safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "rowOrder must be a non-negative integer" }, { status: 400 });
  }

  try {
    const college = await (prisma as any).college.update({
      where: { id: numId },
      data: { rowOrder: parsed.data.rowOrder },
    });
    return Response.json(college);
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "P2025") {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    return Response.json({ error: "Update failed" }, { status: 500 });
  }
}
