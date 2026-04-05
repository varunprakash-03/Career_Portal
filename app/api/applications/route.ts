import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/api-auth";

const ApplicationSchema = z.object({
  name: z.string().min(1).max(120).trim(),
  phone: z.string().min(7).max(20).trim(),
  email: z.string().email().max(254).trim().toLowerCase(),
  city: z.string().min(1).max(100).trim(),
  percentage: z.number().min(0).max(100),
  course: z.string().min(1).max(120).trim(),
  stream: z.string().min(1).max(120).trim(),
  collegeName: z.string().max(200).trim().optional().default(""),
  collegeId: z.number().int().positive().optional().nullable(),
});

// GET — admin only (contains student PII)
export async function GET(request: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  const { searchParams } = new URL(request.url);
  const exported = searchParams.get("exported");
  const search = searchParams.get("search");

  const applications = await prisma.application.findMany({
    where: {
      ...(exported !== null ? { exported: exported === "true" } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { collegeName: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 500, // hard cap — use pagination for larger sets
  });

  return Response.json(applications);
}

// POST — public (student application form)
export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = ApplicationSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const application = await prisma.application.create({
    data: {
      name: data.name,
      phone: data.phone,
      email: data.email,
      city: data.city,
      percentage: data.percentage,
      course: data.course,
      stream: data.stream,
      collegeName: data.collegeName ?? "",
      collegeId: data.collegeId ?? null,
    },
    // Return only non-sensitive confirmation fields
    select: { id: true, createdAt: true },
  });

  return Response.json(application, { status: 201 });
}

// PATCH — admin only (bulk export marking)
export async function PATCH(request: NextRequest) {
  const unauth = await requireAuth();
  if (unauth) return unauth;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const body = raw as Record<string, unknown>;
  if (body.markAllNewExported === true) {
    await prisma.application.updateMany({
      where: { exported: false },
      data: { exported: true },
    });
    return Response.json({ ok: true });
  }

  return Response.json({ error: "Unknown action" }, { status: 400 });
}
