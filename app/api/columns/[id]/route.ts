import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { NextRequest } from "next/server";

type Ctx = { params: Promise<{ id: string }> };

const VALID_TYPES = new Set([
  "text", "number", "date", "select", "multi_select",
  "status", "boolean", "image", "gallery", "logo", "file", "url",
]);

function parseId(id: string): number | null {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function PATCH(request: NextRequest, ctx: Ctx) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const { id } = await ctx.params;
  const numId = parseId(id);
  if (!numId) return Response.json({ error: "Invalid id" }, { status: 400 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const allowed = ["name", "type", "options", "order", "width"] as const;
  const data: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) data[key] = body[key];
  }
  if (typeof data.name === "string") data.name = (data.name as string).trim();
  if (typeof data.name === "string" && !(data.name as string).length) {
    return Response.json({ error: "name cannot be empty" }, { status: 400 });
  }
  if (typeof data.type === "string" && !VALID_TYPES.has(data.type as string)) {
    return Response.json({ error: `type must be one of: ${[...VALID_TYPES].join(", ")}` }, { status: 400 });
  }

  try {
    const column = await prisma.colColumn.update({ where: { id: numId }, data });
    return Response.json(column);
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
    await prisma.colColumn.delete({ where: { id: numId } });
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "P2025") {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    throw e;
  }

  return new Response(null, { status: 204 });
}
