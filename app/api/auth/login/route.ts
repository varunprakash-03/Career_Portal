import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { createSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

const LoginSchema = z.object({
  username: z.string().min(1).max(64).trim(),
  password: z.string().min(1).max(128),
});

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

export async function POST(request: NextRequest) {
  // Rate limit per IP: 10 attempts per 15 minutes
  const ip = getClientIp(request);
  const rlIp = rateLimit(`login:ip:${ip}`, { limit: 10, windowMs: 15 * 60 * 1000 });
  if (!rlIp.allowed) {
    return Response.json(
      { error: "Too many login attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rlIp.retryAfterSeconds) } }
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "Invalid credentials" }, { status: 400 });
  }

  const { username, password } = parsed.data;

  // Rate limit per username: 5 attempts per 15 minutes (blocks IP-rotation attacks)
  const rlUser = rateLimit(`login:user:${username.toLowerCase()}`, { limit: 5, windowMs: 15 * 60 * 1000 });
  if (!rlUser.allowed) {
    return Response.json(
      { error: "Too many login attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rlUser.retryAfterSeconds) } }
    );
  }

  const admin = await prisma.adminUser
    .findUnique({ where: { username } })
    .catch(() => null);

  // Always run bcrypt to prevent timing-based username enumeration
  const hashToCompare = admin?.passwordHash ?? "$2b$12$invalidhashfortimingprotection000000000000000000000000";
  const passwordValid = await bcrypt.compare(password, hashToCompare);

  if (!admin || !passwordValid) {
    return Response.json({ error: "Invalid credentials" }, { status: 401 });
  }

  await createSession(String(admin.id), admin.role);
  return Response.json({ ok: true });
}
