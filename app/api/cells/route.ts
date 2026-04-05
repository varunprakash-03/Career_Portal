import { prisma } from "@/lib/prisma";
import { Prisma } from "@/app/generated/prisma/client";
import { requireAuth } from "@/lib/api-auth";
import { NextRequest } from "next/server";

export async function PATCH(request: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  let body: { collegeId?: number; columnId?: number; value?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { collegeId, columnId, value } = body;

  if (!collegeId || typeof collegeId !== "number" || !Number.isInteger(collegeId) || collegeId < 1) {
    return Response.json({ error: "collegeId must be a positive integer" }, { status: 400 });
  }
  if (!columnId || typeof columnId !== "number" || !Number.isInteger(columnId) || columnId < 1) {
    return Response.json({ error: "columnId must be a positive integer" }, { status: 400 });
  }

  const [collegeExists, columnExists] = await Promise.all([
    prisma.college.findUnique({ where: { id: collegeId }, select: { id: true } }),
    prisma.colColumn.findUnique({ where: { id: columnId }, select: { id: true } }),
  ]);

  if (!collegeExists) return Response.json({ error: "College not found" }, { status: 404 });
  if (!columnExists)  return Response.json({ error: "Column not found" },  { status: 404 });

  const jsonValue = value === null || value === undefined ? Prisma.JsonNull : value;
  const cell = await prisma.colCell.upsert({
    where: { collegeId_columnId: { collegeId, columnId } },
    create: { collegeId, columnId, value: jsonValue },
    update: { value: jsonValue },
  });

  // Touch college.updatedAt so the row reflects the last edit time
  await prisma.college.update({
    where: { id: collegeId },
    data: { updatedAt: new Date() },
  });

  return Response.json(cell);
}
