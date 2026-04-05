import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { NextRequest } from "next/server";

const VALID_TYPES = new Set([
  "text", "number", "date", "select", "multi_select",
  "status", "boolean", "image", "gallery", "logo", "file", "url",
]);

export async function GET() {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const columns = await prisma.colColumn.findMany({
    orderBy: { order: "asc" },
  });
  return Response.json(columns);
}

export async function POST(request: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  let body: { name?: string; type?: string; options?: unknown; width?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { name, type, options = null, width = 200 } = body;
  if (!name?.trim()) {
    return Response.json({ error: "name is required" }, { status: 400 });
  }
  if (!type || !VALID_TYPES.has(type)) {
    return Response.json({ error: `type must be one of: ${[...VALID_TYPES].join(", ")}` }, { status: 400 });
  }

  const last = await prisma.colColumn.findFirst({ orderBy: { order: "desc" } });
  const order = (last?.order ?? -1) + 1;

  const column = await prisma.colColumn.create({
    data: {
      name: name.trim(),
      type,
      options: options ?? undefined,
      order,
      width: width ?? 200,
    },
  });

  return Response.json(column, { status: 201 });
}
